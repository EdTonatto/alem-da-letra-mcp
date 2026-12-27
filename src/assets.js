// Private R2 objects. No URL fetching, no public bucket, no auto-upload.
import * as store from './store.js';
import {CoreError} from './core.js';
export const CHUNK=8*1024*1024,MAX=300*1024*1024,QUOTA=1024*1024*1024;
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const extensions={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","audio/mpeg":"mp3","audio/wav":"wav","video/mp4":"mp4"};
const fail=(m,s=400)=>{throw new CoreError(m,s)};
export async function ready(env){
 await env.DB.batch([
  env.DB.prepare("CREATE TABLE IF NOT EXISTS cloud_assets (id TEXT PRIMARY KEY,name TEXT NOT NULL,mime TEXT NOT NULL,size INTEGER NOT NULL,draft_id TEXT,status TEXT NOT NULL,upload_id TEXT,created INTEGER NOT NULL)"),
  env.DB.prepare("CREATE TABLE IF NOT EXISTS cloud_asset_parts (id TEXT NOT NULL,part INTEGER NOT NULL,etag TEXT NOT NULL,PRIMARY KEY(id,part))")]);
}
const pub=r=>({id:r.id,name:r.name,mime:r.mime,size:r.size,draft_id:r.draft_id,status:r.status,created:r.created});
async function row(env,id){if(!UUID.test(id))fail("ID inválido.");const r=await env.DB.prepare("SELECT * FROM cloud_assets WHERE id=?").bind(id).first();if(!r)fail("Arquivo não encontrado.",404);return r;}
const key=id=>"studio/"+id;
export async function status(env){await ready(env);const r=await env.DB.prepare("SELECT coalesce(sum(size),0) AS bytes FROM cloud_assets").first();return {enabled:!!env.ASSETS,bytes:r.bytes,quota:QUOTA,chunk:CHUNK,max:MAX};}
function gate(env){if(!env.ASSETS)fail("R2 ainda não conectado.",503);}
export async function list(env){await ready(env);return (await env.DB.prepare("SELECT * FROM cloud_assets ORDER BY created DESC LIMIT 200").all()).results.map(pub);}
export async function begin(env,a){
 gate(env);await ready(env);
 if(!Number.isSafeInteger(a.size)||a.size<1||a.size>MAX||!extensions[a.mime]||typeof a.name!=="string"||!a.name.trim()||a.name.length>180||a.authorized!==true)fail("Arquivo inválido ou autorização ausente.");
 if(a.mime.startsWith("image/")&&a.size>20*1024*1024)fail("Imagem excede 20 MB.");
 if(a.draft_id!=null&&(!UUID.test(a.draft_id)||!await env.DB.prepare("SELECT id FROM core_entities WHERE collection='drafts' AND id=?").bind(a.draft_id).first()))fail("Rascunho não encontrado.");
 const id=crypto.randomUUID(),name=a.name.replace(/[\\/\x00-\x1f<>:"|?*]/g,"_"),now=Date.now();
 const res=await env.DB.prepare("INSERT INTO cloud_assets(id,name,mime,size,draft_id,status,created) SELECT ?,?,?,?,?,'uploading',? WHERE (SELECT coalesce(sum(size),0) FROM cloud_assets)+?<=?").bind(id,name,a.mime,a.size,a.draft_id||null,now,a.size,QUOTA).run();
 if(!res.meta.changes)fail("Cota privada de 1 GB atingida.",409);
 try{const u=await env.ASSETS.createMultipartUpload(key(id),{httpMetadata:{contentType:a.mime}});await env.DB.prepare("UPDATE cloud_assets SET upload_id=? WHERE id=?").bind(u.uploadId,id).run();}catch(e){await env.DB.prepare("DELETE FROM cloud_assets WHERE id=?").bind(id).run();throw e;}
 return {...pub(await row(env,id)),chunk:CHUNK};
}
export async function part(env,id,n,req){
 gate(env);const r=await row(env,id);
 const count=Math.ceil(r.size/CHUNK),expected=n===count?r.size-(count-1)*CHUNK:CHUNK;
 if(r.status!=="uploading"||!r.upload_id||!Number.isInteger(n)||n<1||n>count)fail("Parte inválida.");
 if(Number(req.headers.get("Content-Length"))!==expected)fail("Tamanho da parte inválido.",413);
 const bytes=await req.arrayBuffer();if(bytes.byteLength!==expected)fail("Tamanho da parte inválido.");
 const u=env.ASSETS.resumeMultipartUpload(key(id),r.upload_id),p=await u.uploadPart(n,bytes);
 await env.DB.prepare("INSERT INTO cloud_asset_parts(id,part,etag) VALUES(?,?,?) ON CONFLICT(id,part) DO UPDATE SET etag=excluded.etag").bind(id,n,p.etag).run();
 return {ok:true,part:n};
}
export async function finish(env,id){
 gate(env);const r=await row(env,id);if(r.status==="ready")return pub(r);
 const parts=(await env.DB.prepare("SELECT part AS partNumber,etag FROM cloud_asset_parts WHERE id=? ORDER BY part").bind(id).all()).results;
 if(parts.length!==Math.ceil(r.size/CHUNK)||parts.some((p,i)=>p.partNumber!==i+1))fail("Upload incompleto.");
 let obj=await env.ASSETS.head(key(id));
 if(!obj)obj=await env.ASSETS.resumeMultipartUpload(key(id),r.upload_id).complete(parts);
 if(obj.size!==r.size)fail("Tamanho não confere.");
 await env.DB.batch([env.DB.prepare("UPDATE cloud_assets SET status='ready',upload_id=NULL WHERE id=?").bind(id),env.DB.prepare("DELETE FROM cloud_asset_parts WHERE id=?").bind(id)]);
 return pub(await row(env,id));
}
export async function remove(env,id){
 gate(env);const r=await row(env,id);
 if(r.status==="uploading"&&r.upload_id)await env.ASSETS.resumeMultipartUpload(key(id),r.upload_id).abort().catch(()=>{});
 await env.ASSETS.delete(key(id));
 await env.DB.batch([env.DB.prepare("DELETE FROM cloud_asset_parts WHERE id=?").bind(id),env.DB.prepare("DELETE FROM cloud_assets WHERE id=?").bind(id)]);
 return {ok:true};
}
export async function download(env,id){
 gate(env);const r=await row(env,id);if(r.status!=="ready")fail("Arquivo incompleto.",409);
 const obj=await env.ASSETS.get(key(id));if(!obj)fail("Arquivo não encontrado.",404);
 return new Response(obj.body,{headers:{"Content-Type":r.mime,"Content-Length":String(r.size),"Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(r.name),"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
export async function requestImport(env,id){
 gate(env);const r=await row(env,id);if(r.status!=="ready")fail("Arquivo incompleto.");
 const image=r.mime.startsWith("image/");
 if(image&&!r.draft_id)fail("Associe a capa a um rascunho.");
 if(!image&&!["video/mp4","audio/mpeg"].includes(r.mime))fail("Importação local aceita MP3, MP4 ou capa; WAV pode ser baixado manualmente.");
 return store.queue(env.DB,"asset_import","Importar arquivo privado",{asset_id:r.id,id:r.draft_id,name:r.name,mime:r.mime,size:r.size});
}
export async function saveMcpCover(env,id,draftId,asset){
 if(!env.ASSETS)return false;
 await ready(env);
 const prior=await env.DB.prepare("SELECT status FROM cloud_assets WHERE id=?").bind(id).first();if(prior?.status==="ready")return true;
 const res=await env.DB.prepare("INSERT OR IGNORE INTO cloud_assets(id,name,mime,size,draft_id,status,created) SELECT ?,?,?,?,?, 'uploading',? WHERE (SELECT coalesce(sum(size),0) FROM cloud_assets)+?<=?").bind(id,"capa-"+id+"."+extensions[asset.mime],asset.mime,asset.size,draftId,Date.now(),asset.size,QUOTA).run();
 if(!res.meta.changes&&!prior)return false;
 const raw=new Uint8Array(asset.size);let offset=0;for(const p of asset.parts){const bytes=Uint8Array.from(atob(p),c=>c.charCodeAt(0));raw.set(bytes,offset);offset+=bytes.length;}
 await env.ASSETS.put(key(id),raw,{httpMetadata:{contentType:asset.mime}});
 await env.DB.prepare("UPDATE cloud_assets SET status='ready' WHERE id=?").bind(id).run();return true;
}
