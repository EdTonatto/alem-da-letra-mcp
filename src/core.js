// Cloud Core v1: durable catalogue + optimistic revision + local sync handoff.
// Never infer deletion from a partial snapshot. Media bytes remain on the Studio.
import * as store from './store.js';
export const collections=["drafts","projects","media","narrations","ideas","tags","boards","usage"];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kinds=new Set(["meaning","sample","quiz","ranking"]);
const schema=[
 "CREATE TABLE IF NOT EXISTS core_entities (collection TEXT NOT NULL,id TEXT NOT NULL,body TEXT NOT NULL,local_body TEXT,version INTEGER NOT NULL DEFAULT 1,pending_task TEXT,created INTEGER NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(collection,id))",
 "CREATE INDEX IF NOT EXISTS core_entities_collection_updated ON core_entities(collection,updated DESC,id)",
 "CREATE TABLE IF NOT EXISTS core_meta (key TEXT PRIMARY KEY,value TEXT NOT NULL)",
 "CREATE TABLE IF NOT EXISTS core_sessions (token_hash TEXT PRIMARY KEY,owner_hash TEXT NOT NULL,expires INTEGER NOT NULL)"
];
export class CoreError extends Error{constructor(message,status=400){super(message);this.status=status;}}
const fail=(s,status=400)=>{throw new CoreError(s,status)};
const now=()=>Date.now();
const json=x=>JSON.stringify(x);
const object=x=>x&&typeof x==="object"&&!Array.isArray(x);
const bounded=(v,max,name,required=false)=>{if(typeof v!=="string"||v.length>max||(required&&!v.trim()))fail(name+" inválido.");return v};
const hydrate=r=>{if(!r)return null;const body=JSON.parse(r.body),local=r.local_body?JSON.parse(r.local_body):null;
 const sync_state=r.pending_task?(r.task_status==="done"?"awaiting_snapshot":(["error","rejected"].includes(r.task_status)?"conflict":r.task_status||"pending")):(local?"synced":"cloud");
 return {...body,id:r.id,...(r.collection==="drafts"?{revision:"cloud:"+r.version}:{}),cloud_revision:"cloud:"+r.version,sync_state,pending_task:r.pending_task||null,local_revision:local?.revision||null,cloud_updated:r.updated,...(sync_state==="conflict"?{local_version:local}:{} )};
};
const select="SELECT e.*,t.status AS task_status FROM core_entities e LEFT JOIN tasks t ON t.id=e.pending_task";
export async function ready(db){
 await db.batch(schema.map(s=>db.prepare(s)));
 const migrated=await db.prepare("SELECT value FROM core_meta WHERE key='legacy_tasks_v1'").first();
 if(!migrated){await db.batch([
  db.prepare(`INSERT OR IGNORE INTO core_entities(collection,id,body,version,pending_task,created,updated)
 SELECT 'drafts',id,json_object('id',id,'title',title,'kind',json_extract(payload,'$.kind'),'prompt',json_extract(payload,'$.prompt'),
 'script',coalesce(json_extract(payload,'$.plan.script'),''),'narration',coalesce(json_extract(payload,'$.plan.narration'),''),'description',coalesce(json_extract(payload,'$.plan.description'),''),
 'plan',json_extract(payload,'$.plan'),'created_at',datetime(created/1000,'unixepoch')),1,id,created,updated FROM tasks WHERE kind='import_draft'`),
  db.prepare(`INSERT OR IGNORE INTO core_entities(collection,id,body,version,pending_task,created,updated)
 SELECT 'ideas',id,json_object('id',id,'title',title,'notes',coalesce(json_extract(payload,'$.notes'),'')),1,id,created,updated FROM tasks WHERE kind='create_idea'`),
  db.prepare("SELECT 1")
 ]);
 const snapshot=await store.snapshot(db);if(snapshot.updated)await ingestSnapshot(db,snapshot);
 await db.prepare("INSERT OR IGNORE INTO core_meta(key,value) VALUES('legacy_tasks_v1','done')").run();
 }
}
export async function get(db,collection,id){
 return hydrate(await db.prepare(select+" WHERE e.collection=? AND e.id=?").bind(collection,id).first());
}
// Accept either draft ID or its currently linked assembly ID.
export async function queuePreparation(db,id){
 const direct=await get(db,"drafts",id);
 const row=direct?null:await db.prepare("SELECT id FROM core_entities WHERE collection='drafts' AND json_extract(body,'$.project_id')=? LIMIT 1").bind(id).first();
 const draft=direct||(row?await get(db,"drafts",row.id):null);
 if(!draft)fail("Não há rascunho vinculando esta montagem.",404);
 const rebuild=!!draft.project_id;
 return store.queueOnce(db,rebuild?"rebuild":"prepare",rebuild?"Refazer análise da montagem":"Preparar montagem",{id:draft.id,...(rebuild?{previous_project_id:draft.project_id}:{})});
}
export async function list(db,collection,{limit=100,offset=0,summary=false}={}){
 if(!collections.includes(collection))fail("Coleção inválida.",404);
 limit=Math.max(1,Math.min(100,Number(limit)||100));offset=Math.max(0,Math.min(1000000,Number(offset)||0));
 const rows=(await db.prepare(select+" WHERE e.collection=? ORDER BY e.updated DESC,e.id LIMIT ? OFFSET ?").bind(collection,limit,offset).all()).results;
 return rows.map(r=>{const item=hydrate(r);if(!summary)return item;const {plan,script,narration,voice_direction,kit,timeline,description,metadata,selection,edit,audio_sources,caption_settings,local_version,...rest}=item;return rest});
}
export async function counts(db){
 const rows=(await db.prepare("SELECT collection,count(*) AS count FROM core_entities GROUP BY collection").all()).results;
 return Object.fromEntries(rows.map(r=>[r.collection,r.count]));
}
function insertTask(db,id,kind,title,payload,timestamp){
 const raw=json(payload);if(raw.length>150000)fail("Plano excede limite.");
 return db.prepare("INSERT INTO tasks(id,kind,title,payload,created,updated) VALUES(?,?,?,?,?,?)").bind(id,kind,title.slice(0,200),raw,timestamp,timestamp);
}
export function validateVoiceDirection(plan,kind){
 if(plan.voice_direction===undefined)return;
 const rows=plan.voice_direction;
 const spoken=kind==="quiz"?[...(plan.kit?.questions||[]).map(q=>q.answer_voice),plan.kit?.outro].join(" "):kind==="ranking"?"":plan.narration;
 const norm=x=>typeof x==="string"?x.trim().replace(/\s+/g," "):"";
 if(!Array.isArray(rows)||rows.length>60||(!rows.length&&norm(spoken)))fail("Direção vocal incompleta.");
 const ranges={speed:[.75,1.25],expressiveness:[0,1],pitch_shift:[-4,4],pitch_variance:[.5,2],pause_after_ms:[0,1000]};
 for(const r of rows){
  if(!object(r)||typeof r.text!=="string"||!r.text.trim()||r.text.length>10000||typeof r.emotion!=="string"||r.emotion.length>120||!["excited","sad","whispers",null].includes(r.tag)||!Number.isInteger(r.pause_after_ms)||Object.entries(ranges).some(([k,[a,b]])=>typeof r[k]!=="number"||!Number.isFinite(r[k])||r[k]<a||r[k]>b))fail("Parâmetros de direção vocal inválidos.");
 }
 if(norm(rows.map(r=>r.text).join(" "))!==norm(spoken))fail("Direção vocal não corresponde à narração limpa.");
}
export async function createProject(db,a){
 if(!kinds.has(a.kind))fail("Tipo de vídeo inválido.");
 const title=bounded(a.title,200,"Título",true),prompt=bounded(a.prompt,6000,"Prompt",true),plan=a.plan;
 if(!object(plan)||json(plan).length>140000)fail("Plano inválido.");
 // The Studio still performs the full existing skill normalization before materializing.
 if(typeof plan.title!=="string")fail("Plano sem título.");
 validateVoiceDirection(plan,a.kind);
 for(const [key,max] of [["script",30000],["narration",10000],["description",10000]])if(plan[key]!==undefined)bounded(plan[key],max,key);
 const id=crypto.randomUUID(),t=now(),body={id,kind:a.kind,title,prompt,plan,...(plan.voice_direction!==undefined?{voice_direction:plan.voice_direction}:{}),script:plan.script||"",narration:plan.narration||"",description:plan.description||"",created_at:new Date(t).toISOString()};
 await db.batch([
  db.prepare("INSERT INTO core_entities(collection,id,body,version,pending_task,created,updated) VALUES('drafts',?,?,1,?,?,?)").bind(id,json(body),id,t,t),
  insertTask(db,id,"import_draft",title,{kind:a.kind,prompt,plan},t)
 ]);
 return {...await store.get(db,id),cloud_revision:"cloud:1"};
}
export async function createIdea(db,a){
 const title=bounded(a.title,200,"Título",true),notes=bounded(a.notes??"",4000,"Anotações");
 const id=crypto.randomUUID(),t=now(),body={id,title,notes,created_at:new Date(t).toISOString()};
 await db.batch([db.prepare("INSERT INTO core_entities(collection,id,body,version,pending_task,created,updated) VALUES('ideas',?,?,1,?,?,?)").bind(id,json(body),id,t,t),insertTask(db,id,"create_idea",title,{title,notes},t)]);
 return {...await store.get(db,id),cloud_revision:"cloud:1"};
}
export async function patchProject(db,id,a){
 const row=await db.prepare(select+" WHERE e.collection='drafts' AND e.id=?").bind(id).first();
 if(!row)fail("Rascunho não encontrado.",404);
 const item=hydrate(row),body=JSON.parse(row.body),local=row.local_body?JSON.parse(row.local_body):null;
 if(typeof a.revision!=="string"||!a.revision||(a.revision!==item.cloud_revision&&a.revision!==local?.revision))fail("Revisão desatualizada. Reabra o projeto.",409);
 if(row.pending_task&&row.pending_task!==id&&!["error","rejected"].includes(row.task_status))fail("Existe uma alteração aguardando confirmação local.",409);
 const changes={};
 if(a.description!==undefined)changes.description=bounded(a.description,10000,"Descrição");
 for(const [k,max] of [["script",30000],["narration",10000]])if(a[k]!==undefined){
  if(!["meaning","sample"].includes(body.kind))fail("Edite o roteiro de quiz/ranking no editor; descrição pode ser alterada.");
  changes[k]=bounded(a[k],max,k,true);
 }
 if(!Object.keys(changes).length||Object.entries(changes).every(([k,v])=>String(body[k]??"").trim()===v.trim()))fail("Nenhuma alteração informada.");
 const base=Object.fromEntries(Object.keys(changes).map(k=>[k,String((local||body)[k]??"").trim()]));
 const task_id=crypto.randomUUID(),t=now(),next={...body,...changes};
 if(object(next.plan))next.plan={...next.plan,...changes};
 if("narration" in changes){delete next.voice_direction;if(next.plan)delete next.plan.voice_direction;}
 const payload={id,changes,base,revision:local?.revision||null,cloud_revision:"cloud:"+(row.version+1)};
 // Conditional insert and version update share a D1 transaction; no orphan
 // tasks or lost edits when two browser sessions save simultaneously.
 const result=await db.batch([
  db.prepare("INSERT INTO tasks(id,kind,title,payload,created,updated) SELECT ?,'core_edit','Revisar projeto',?,?,? WHERE EXISTS (SELECT 1 FROM core_entities WHERE collection='drafts' AND id=? AND version=?)").bind(task_id,json(payload),t,t,id,row.version),
  db.prepare("UPDATE core_entities SET body=?,version=version+1,pending_task=?,updated=? WHERE collection='drafts' AND id=? AND version=?").bind(json(next),task_id,t,id,row.version)
 ]);
 if(!result[1].meta.changes)fail("Revisão desatualizada. Reabra o projeto.",409);
 return {...await store.get(db,task_id),cloud_revision:"cloud:"+(row.version+1)};
}
// Accept only explicitly selected metadata from the authorized Studio. The
// uploader supplies stable IDs and omits paths, credentials and binary files.
const fields={
 drafts:["id","title","kind","prompt","script","narration","description","project_id","previous_project_ids","created_at","revision","has_cover","tracks","kit","metadata","selection","narration_job","wizard_step","model","metadata_omitted","voice_direction"],
 projects:["id","title","artist","video_type","status","revision","duration","created_at","ready","timeline","publication","settings","timeline_omitted","edit","message","has_preview","audio_sources","caption_settings"],
 media:["id","title","format","status","url","size","created_at","source"],
 narrations:["id","title","status","created_at","voice_name","model","kind","duration","text","voice_direction","completed_phrases"],
 ideas:["id","title","notes","column","column_id","tag_id"],
 tags:["id","name"],boards:["id","revision","columns"],usage:["id","summary"]
};
function safeObject(value,depth=0){
 if(depth>20)fail("Metadados aninhados demais.");
 if(Array.isArray(value))return value.map(x=>safeObject(x,depth+1));
 if(object(value)){
  const out={};
  for(const [k,v] of Object.entries(value)){
   if(["__proto__","constructor","prototype"].includes(k)||/password|secret|(?:^|_)(?:access_token|refresh_token|sync_token|token|authorization|credential|api_key|apiKey|path|file|filename)$/i.test(k))continue;
   out[k]=safeObject(v,depth+1);
  }
  return out;
 }return value;
}
function clean(collection,r){
 if(!object(r)||typeof r.id!=="string"||(!UUID.test(r.id)&&!(["boards","usage"].includes(collection)&&r.id==="main")))return null;
 const result=safeObject(Object.fromEntries(fields[collection].filter(k=>r[k]!==undefined).map(k=>[k,r[k]])));
 if(json(result).length>300000)fail("Registro excede limite de metadados.");
 return result;
}
export async function ingest(db,records){
 if(!object(records))fail("Importação inválida.");
 const statements=[],t=now();
 for(const collection of collections){
  if(!Array.isArray(records[collection]))continue;
  const rows=records[collection].slice(0,200).map(r=>clean(collection,r)).filter(Boolean);
  if(!rows.length)continue;
  const raw=json(rows);
  statements.push(db.prepare(`INSERT INTO core_entities(collection,id,body,local_body,version,created,updated)
  SELECT ?,json_extract(value,'$.id'),value,value,1,?,? FROM json_each(?) WHERE true
  ON CONFLICT(collection,id) DO UPDATE SET
  body=CASE WHEN core_entities.pending_task IS NULL OR (SELECT status FROM tasks WHERE id=core_entities.pending_task)='done'
      THEN json_patch(core_entities.body,excluded.body) ELSE core_entities.body END,
  local_body=CASE WHEN core_entities.local_body IS NULL THEN excluded.local_body ELSE json_patch(core_entities.local_body,excluded.local_body) END,
  version=core_entities.version+1,
  pending_task=CASE WHEN (SELECT status FROM tasks WHERE id=core_entities.pending_task)='done' THEN NULL ELSE core_entities.pending_task END,
  updated=excluded.updated
  WHERE core_entities.local_body IS NOT (CASE WHEN core_entities.local_body IS NULL THEN excluded.local_body ELSE json_patch(core_entities.local_body,excluded.local_body) END) OR (SELECT status FROM tasks WHERE id=core_entities.pending_task)='done'`).bind(collection,t,t,raw));
 }
 if(statements.length)await db.batch(statements);
 return {ok:true};
}
export async function ingestSnapshot(db,snapshot){
 const {drafts,projects,media,narrations,ideas,usage}=snapshot;
 return ingest(db,{drafts,projects,media,narrations,ideas,usage:usage?[{id:"main",summary:usage}]:[]});
}
