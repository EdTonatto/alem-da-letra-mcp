// Private, bounded image transport. No URL fetching and no public object URLs.
import * as store from './store.js';
const MAX_PARTS=32, MAX_CHARS=64000, MAX_BYTES=1536000, TTL=30*86400000;
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
export const coverSchema=[
 "CREATE TABLE IF NOT EXISTS cover_uploads (id TEXT PRIMARY KEY, draft_id TEXT NOT NULL, total INTEGER NOT NULL, created INTEGER NOT NULL, finalized INTEGER NOT NULL DEFAULT 0)",
 "CREATE TABLE IF NOT EXISTS cover_parts (upload_id TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(upload_id,idx))"
];
function decode(s){if(typeof s!=="string"||s.length>MAX_CHARS||!s.length||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))throw Error("Parte base64 inválida.");return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
export async function put(db,a){
 await db.batch(coverSchema.map(s=>db.prepare(s)));
 if(a.total<1||a.total>MAX_PARTS||a.index<0||a.index>=a.total)throw Error("Índice ou total inválido.");
 decode(a.data);
 const draft=await store.get(db,a.draft_id),snapshot=await store.snapshot(db);
 if(draft?.kind!=="import_draft"&&!snapshot.drafts?.some(d=>d.id===a.draft_id))throw Error("Rascunho não localizado.");
 await db.batch([
  db.prepare("DELETE FROM cover_parts WHERE upload_id IN (SELECT id FROM cover_uploads WHERE created<? AND finalized=0)").bind(Date.now()-TTL),
  db.prepare("DELETE FROM cover_uploads WHERE created<? AND finalized=0").bind(Date.now()-TTL),
  db.prepare("INSERT OR IGNORE INTO cover_uploads(id,draft_id,total,created) VALUES(?,?,?,?)").bind(a.upload_id,a.draft_id,a.total,Date.now())
 ]);
 const u=await db.prepare("SELECT * FROM cover_uploads WHERE id=?").bind(a.upload_id).first();
 if(!u||u.draft_id!==a.draft_id||u.total!==a.total||u.finalized)throw Error("Upload incompatível ou já finalizado.");
 await db.prepare("INSERT OR IGNORE INTO cover_parts(upload_id,idx,data) VALUES(?,?,?)").bind(a.upload_id,a.index,a.data).run();
 const part=await db.prepare("SELECT data FROM cover_parts WHERE upload_id=? AND idx=?").bind(a.upload_id,a.index).first();
 if(part?.data!==a.data)throw Error("Parte já enviada com conteúdo diferente; use outro ID.");
 return {upload_id:a.upload_id,index:a.index,ok:true};
}
async function parts(db,u){
 const rows=(await db.prepare("SELECT idx,data FROM cover_parts WHERE upload_id=? ORDER BY idx").bind(u.id).all()).results;
 if(rows.length!==u.total||rows.some((r,i)=>r.idx!==i))throw Error("Ainda faltam partes da imagem.");
 const arrays=rows.map(r=>decode(r.data)),len=arrays.reduce((n,b)=>n+b.length,0);
 if(!len||len>MAX_BYTES)throw Error("Capa excede 1,5 MB.");
 const raw=new Uint8Array(len);let offset=0;for(const b of arrays){raw.set(b,offset);offset+=b.length;}
 const mime=raw[0]===255&&raw[1]===216&&raw[2]===255?"image/jpeg":raw[0]===137&&raw[1]===80&&raw[2]===78&&raw[3]===71?"image/png":String.fromCharCode(...raw.slice(0,4))==="RIFF"&&String.fromCharCode(...raw.slice(8,12))==="WEBP"?"image/webp":null;
 if(!mime)throw Error("Formato de imagem inválido.");
 return {parts:rows.map(r=>r.data),size:len,mime,sha256:hex(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)))};
}
export async function finish(db,a){
 await db.batch(coverSchema.map(s=>db.prepare(s)));
 const old=await store.get(db,a.upload_id);
 if(old){if(old.kind!=="cover_asset"||old.payload.id!==a.draft_id||old.payload.sha256!==a.sha256)throw Error("ID já utilizado.");return old;}
 const u=await db.prepare("SELECT * FROM cover_uploads WHERE id=?").bind(a.upload_id).first();
 if(!u||u.draft_id!==a.draft_id)throw Error("Upload não localizado.");
 const asset=await parts(db,u);
 if(asset.sha256!==a.sha256)throw Error("Hash da imagem não confere.");
 // Freeze the parts before creating the durable task; retry is safe.
 await db.prepare("UPDATE cover_uploads SET finalized=1 WHERE id=?").bind(u.id).run();
 return store.queue(db,"cover_asset","Capa de publicação",{id:a.draft_id,upload_id:a.upload_id,sha256:asset.sha256,size:asset.size,mime:asset.mime},u.id);
}
export async function read(db,id){
 const task=await store.get(db,id);
 if(!task||task.kind!=="cover_asset"||!["pending","awaiting_approval","running"].includes(task.status))throw Error("Capa não disponível.");
 const u=await db.prepare("SELECT * FROM cover_uploads WHERE id=? AND finalized=1").bind(id).first();
 if(!u)throw Error("Capa não disponível.");
 const asset=await parts(db,u);
 if(asset.sha256!==task.payload.sha256)throw Error("Integridade inválida.");
 return asset;
}
export async function cleanup(db,id){
 await db.batch([db.prepare("DELETE FROM cover_parts WHERE upload_id=?").bind(id),db.prepare("DELETE FROM cover_uploads WHERE id=?").bind(id)]);
}
