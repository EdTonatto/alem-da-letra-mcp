const schema = [
 "CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', result TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL)",
 "CREATE INDEX IF NOT EXISTS tasks_status_created ON tasks(status,created)",
 "CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL, updated INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS login_limits (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL)"
];
export async function ready(db) { await db.batch(schema.map(s=>db.prepare(s))); }
export const json=(x,status=200)=>Response.json(x,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const terminal=new Set(["done","error","rejected"]);
export const types=["import_draft","edit_draft","create_idea","narration","prepare","rebuild","render","cover","cover_asset","core_edit","asset_import","wizard_bind","media_download","timeline_edit","mark_ready","cancel_media","preview","caption_edit","media_link","media_download_corrected"];
export async function queue(db,kind,title,payload,id=crypto.randomUUID()){
 if(!types.includes(kind))throw Error("Ação inválida");
 const p=JSON.stringify(payload);
 if(p.length>150000)throw Error("Plano excede limite de 150 KB");
 const now=Date.now();
 await db.prepare("INSERT OR IGNORE INTO tasks(id,kind,title,payload,created,updated) VALUES(?,?,?,?,?,?)").bind(id,kind,title.slice(0,200),p,now,now).run();
 return await get(db,id);
}
function decode(row){return row?{...row,payload:JSON.parse(row.payload),result:row.result?JSON.parse(row.result):null}:null;}
export async function get(db,id){return decode(await db.prepare("SELECT * FROM tasks WHERE id=?").bind(id).first());}
export async function queueOnce(db,kind,title,payload){
 const id=crypto.randomUUID(),p=JSON.stringify(payload),now=Date.now();
 if(!types.includes(kind)||p.length>150000)throw Error("Ação inválida ou extensa demais.");
 await db.prepare("INSERT INTO tasks(id,kind,title,payload,created,updated) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE kind=? AND payload=? AND status IN ('pending','awaiting_approval','running'))").bind(id,kind,title.slice(0,200),p,now,now,kind,p).run();
 return decode(await db.prepare("SELECT * FROM tasks WHERE kind=? AND payload=? AND (id=? OR status IN ('pending','awaiting_approval','running')) ORDER BY created DESC LIMIT 1").bind(kind,p,id).first()) || decode(await db.prepare("SELECT * FROM tasks WHERE kind=? AND payload=? ORDER BY created DESC LIMIT 1").bind(kind,p).first());
}
export async function list(db,active=false,coreCapable=true,assetCapable=false,productionCapable=false,captionCapable=false,linksCapable=false,rebuildCapable=false){
 const q=active?"SELECT * FROM tasks WHERE status IN ('pending','awaiting_approval','running') "+(coreCapable?"":"AND kind<>'core_edit' ")+(assetCapable?"":"AND kind NOT IN ('asset_import','wizard_bind') ")+(productionCapable?"":"AND kind NOT IN ('media_download','timeline_edit','mark_ready','cancel_media','preview') ")+(captionCapable?"":"AND kind<>'caption_edit' ")+(linksCapable?"":"AND kind NOT IN ('media_link','media_download_corrected') ")+(rebuildCapable?"":"AND kind<>'rebuild' ")+"ORDER BY CASE kind WHEN 'cancel_media' THEN 0 ELSE 1 END, CASE status WHEN 'pending' THEN 0 WHEN 'running' THEN 1 ELSE 2 END, created, CASE kind WHEN 'import_draft' THEN 0 ELSE 1 END LIMIT 15":"SELECT * FROM tasks ORDER BY created DESC LIMIT 100";
 return (await db.prepare(q).all()).results.map(decode);
}
export async function transition(db,id,status,result){
 if(!["awaiting_approval","running","done","error","rejected"].includes(status))throw Error("Status inválido");
 const old=await get(db,id);
 if(!old)throw Error("Tarefa não encontrada");
 if(terminal.has(old.status))return old;
 const allowed={pending:["awaiting_approval","running","done","error","rejected"],awaiting_approval:["running","done","error","rejected"],running:["running","done","error"]};
 if(!allowed[old.status]?.includes(status))throw Error("Transição inválida");
 const data=JSON.stringify(result??{});
 if(data.length>12000)throw Error("Resultado excede limite");
 await db.prepare("UPDATE tasks SET status=?,result=?,updated=? WHERE id=? AND status=?").bind(status,data,Date.now(),id,old.status).run();
 return await get(db,id);
}
export async function snapshot(db){
 const row=await db.prepare("SELECT data,updated FROM snapshot WHERE id=1").first();
 return row?{...JSON.parse(row.data),updated:row.updated,online:Date.now()-row.updated<120000}:{online:false,updated:null,projects:[],drafts:[],media:[],narrations:[],ideas:[],usage:null};
}
export async function saveSnapshot(db,value){
 const raw=JSON.stringify(value);
 if(raw.length>800000)throw Error("Snapshot excede limite");
 await db.prepare("INSERT INTO snapshot(id,data,updated) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(raw,Date.now()).run();
}
export async function parse(req,max=800000){
 const text=await req.text();if(text.length>max)throw Error("Corpo excede limite");
 const value=JSON.parse(text);if(!value||typeof value!=="object"||Array.isArray(value))throw Error("JSON inválido");return value;
}
export async function digest(value){return new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));}
export async function equal(a,b){
 if(typeof a!=="string"||typeof b!=="string"||b.length<32||a.length>4096)return false;
 const aa=await digest(a),bb=await digest(b);let x=0;for(let i=0;i<aa.length;i++)x|=aa[i]^bb[i];return x===0;
}
