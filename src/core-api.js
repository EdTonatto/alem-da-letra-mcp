import * as store from './store.js';
import * as core from './core.js';
import * as assets from './assets.js';
import * as relay from './local-relay.js';
import {canonicalYoutube} from './media-links.js';
const ORIGIN="https://alem-da-letra-mcp.edtonatto.workers.dev";
const COOKIE="__Secure-studio_session",TTL=86400;
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const hash=async text=>hex(await store.digest(text));
const cookie=req=>req.headers.get("Cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
const headers=(value,maxAge=TTL)=>({"Set-Cookie":COOKIE+"="+value+"; Max-Age="+maxAge+"; Path=/api/v1; Secure; HttpOnly; SameSite=Strict","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
const jsonCookie=(data,value,status=200,maxAge=TTL)=>Response.json(data,{status,headers:headers(value,maxAge)});
async function authenticate(req,env){
 const value=cookie(req);if(!value||!/^[a-f0-9]{64}$/.test(value))return null;
 const token_hash=await hash(value);
 const row=await env.DB.prepare("SELECT owner_hash,expires FROM core_sessions WHERE token_hash=?").bind(token_hash).first();
 return row&&row.expires>Date.now()&&row.owner_hash===await hash(env.OWNER_PASSWORD)?token_hash:null;
}
export async function serve(req,env){
 const url=new URL(req.url),path=url.pathname.slice("/api/v1".length)||"/";
 if(typeof env.OWNER_PASSWORD!=="string"||env.OWNER_PASSWORD.length<32)return store.json({error:"Autenticação não configurada."},503);
 if(req.method!=="GET"&&req.headers.get("Origin")!==ORIGIN)return store.json({error:"Origem não autorizada."},403);
 if(path==="/session"&&req.method==="POST"){
  if(!req.headers.get("Content-Type")?.startsWith("application/json"))return store.json({error:"JSON obrigatório."},415);
  await store.ready(env.DB);await core.ready(env.DB);
  const ip=req.headers.get("CF-Connecting-IP")||"unknown",epoch=Math.floor(Date.now()/600000);
  const bucket="web:"+await hash(ip)+":"+epoch;
  const attempt=await env.DB.prepare("INSERT INTO login_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts").bind(bucket,epoch+2).first();
  if(attempt.attempts>8)return store.json({error:"Aguarde 10 minutos."},429);
  const data=await store.parse(req,12000);
  if(!await store.equal(data.password,env.OWNER_PASSWORD))return store.json({error:"Credenciais inválidas."},401);
  const value=hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
   env.DB.prepare("DELETE FROM core_sessions WHERE expires<=?").bind(Date.now()),
   env.DB.prepare("DELETE FROM login_limits WHERE expires<?").bind(epoch),
   env.DB.prepare("INSERT INTO core_sessions(token_hash,owner_hash,expires) VALUES(?,?,?)").bind(await hash(value),await hash(env.OWNER_PASSWORD),Date.now()+TTL*1000)
  ]);
  return jsonCookie({authenticated:true},value);
 }
 if(!cookie(req))return store.json({error:"Não autorizado."},401);
 await store.ready(env.DB);await core.ready(env.DB);
 const session=await authenticate(req,env);
 if(!session)return store.json({error:"Sessão inválida ou expirada."},401);
 if(path==="/session"&&req.method==="DELETE"){await env.DB.prepare("DELETE FROM core_sessions WHERE token_hash=?").bind(session).run();return jsonCookie({authenticated:false},"",200,0);}
 if(path==="/session"&&req.method==="GET")return store.json({authenticated:true});
 if(req.method==="GET"&&(path==="/local-files"||path.startsWith("/local-files/")))return relay.serve(req,env,path);
 if(path==="/assets/status"&&req.method==="GET")return store.json(await assets.status(env));
 if(path==="/assets"&&req.method==="GET")return store.json({items:await assets.list(env)});
 if(path==="/assets"&&req.method==="POST")return store.json(await assets.begin(env,await store.parse(req,12000)),201);
 const file=path.match(/^\/assets\/([a-f0-9-]{36})(?:\/(parts\/([0-9]+)|finish|file|import))?$/i);
 if(file){await assets.ready(env);const [,id,op,part]=file;
  if(req.method==="PUT"&&part)return store.json(await assets.part(env,id,Number(part),req));
  if(req.method==="POST"&&op==="finish")return store.json(await assets.finish(env,id));
  if(req.method==="POST"&&op==="import")return store.json(await assets.requestImport(env,id),202);
  if(req.method==="GET"&&op==="file")return assets.download(env,id);
  if(req.method==="DELETE"&&!op)return store.json(await assets.remove(env,id));
 }
 if(path==="/jobs"&&req.method==="GET")return store.json({items:(await store.list(env.DB)).map(({payload,...r})=>({...r,target_id:payload.id||null}))});
 const control=path.match(/^\/jobs\/([a-f0-9-]{36})\/(retry|cancel)$/i);
 if(control&&req.method==="POST"){
  const j=await store.get(env.DB,control[1]);if(!j)return store.json({error:"Tarefa não encontrada."},404);
  if(control[2]==="retry"&&["error","rejected"].includes(j.status)&&["media_download","media_download_corrected","media_link","narration","prepare","rebuild","render","timeline_edit","mark_ready","preview","caption_edit"].includes(j.kind))
   return store.json(await store.queueOnce(env.DB,j.kind,j.title,j.payload),202);
  if(control[2]==="cancel"&&["media_download","media_download_corrected"].includes(j.kind)&&j.status==="running")
   return store.json(await store.queueOnce(env.DB,"cancel_media","Cancelar download",{task_id:j.id}),202);
  return store.json({error:"Operação não disponível para este estado."},409);
 }
 if(path==="/media-link"&&req.method==="POST"){
  const a=await store.parse(req,12000),v=await core.get(env.DB,"drafts",a.id),t=v?.tracks?.find(t=>t.id===a.track_id),url=canonicalYoutube(a.url);
  if(!v?.local_revision||!t||!url)return store.json({error:"Informe o link HTTPS de um vídeo individual do YouTube."},400);
  if(v.selection?.[t.id]&&t.youtube_url!==url)return store.json({error:"Já existe uma mídia vinculada. Remova a seleção primeiro."},409);
  if(t.youtube_url===url)return store.json({status:"done",message:"O link já está correto."});
  return store.json(await store.queueOnce(env.DB,"media_link","Corrigir link · "+t.title,{id:v.id,track_id:t.id,expected_url:t.youtube_url??null,url}),202);
 }
 if(path==="/media-downloads"&&req.method==="POST"){
  const a=await store.parse(req,150000),v=await core.get(env.DB,"drafts",a.id);
  if(!v?.local_revision||a.authorized!==true||!["mp3","mp4"].includes(a.format)||!["480","720","1080"].includes(a.quality)||!Array.isArray(a.tracks)||!a.tracks.length||a.tracks.length>60)return store.json({error:"Selecione faixas e confirme a autorização."},400);
  const links=a.links??{};
  if(!links||typeof links!=="object"||Array.isArray(links)||Object.keys(links).some(k=>!a.tracks.includes(k)))return store.json({error:"Links inválidos."},400);
  const rows=[...new Set(a.tracks)].map(id=>(v.tracks||[]).find(t=>t.id===id));
  const requests=[];
  for(const t of rows){
   if(!t||v.selection?.[t.id])return store.json({error:"Faixa inválida ou já vinculada."},400);
   const url=canonicalYoutube(Object.hasOwn(links,t.id)?links[t.id]:t.youtube_url);
   if(!url)return store.json({error:"Informe um link válido para "+t.title+"."},400);
   const corrected=url!==t.youtube_url;
   requests.push({kind:corrected?"media_download_corrected":"media_download",title:"Baixar · "+t.title,payload:{id:v.id,track_id:t.id,url,format:a.format,quality:a.quality,authorized:true,...(corrected?{expected_url:t.youtube_url??null}:{})}});
  }
  const items=[];for(const r of requests)items.push(await store.queueOnce(env.DB,r.kind,r.title,r.payload));
  return store.json({items},202);
 }
 if(path==="/preview"&&req.method==="POST"){
  const a=await store.parse(req,12000),v=await core.get(env.DB,"projects",a.id);
  if(!v||!Number.isInteger(a.revision)||a.revision!==v.revision||!["ready","done"].includes(v.status))return store.json({error:"Montagem indisponível ou revisão mudou."},409);
  return store.json(await store.queueOnce(env.DB,"preview","Gerar prévia da montagem",{id:v.id,revision:a.revision}),202);
 }
 if(path==="/timeline"&&req.method==="POST"){
  const a=await store.parse(req,150000),v=await core.get(env.DB,"projects",a.id);
  if(!v||!Number.isInteger(a.revision)||a.revision!==v.revision||!["ready","done"].includes(v.status)||!a.edit||typeof a.edit!=="object")return store.json({error:"Montagem indisponível ou revisão mudou."},409);
  const type=v.video_type;const edit=type==="quiz"?{cuts:a.edit.cuts}:type==="ranking"?{tracks:a.edit.tracks}:{timeline:a.edit.timeline,source_shift:a.edit.source_shift===true};
  if(Object.values(edit).some(x=>x===undefined))return store.json({error:"Edição incompleta."},400);
  let kind="timeline_edit";
  if(a.edit.caption_settings!==undefined){
   const c=a.edit.caption_settings,modes=["classic","karaoke","highlight","pop","word"];
   if(!v.caption_settings||!c||typeof c!=="object"||Array.isArray(c)||type==="ranking")return store.json({error:"Configurações de legenda indisponíveis. Atualize o PC."},409);
   if(type==="quiz"){
    if(Object.keys(c).some(k=>!["captions","karaoke","theme","renderer"].includes(k))||typeof c.captions!=="boolean"||typeof c.karaoke!=="boolean"||!["rock","arcade","minimal"].includes(c.theme)||!["motion","cards"].includes(c.renderer))return store.json({error:"Estilo de quiz inválido."},400);
   }else if(Object.keys(c).some(k=>!["mode","music_mode","font","size","position","highlight","words_per_group"].includes(k))||!modes.includes(c.mode)||!["follow",...modes].includes(c.music_mode)||!["Arial","Verdana","Tahoma"].includes(c.font)||!["bottom","middle","top"].includes(c.position)||!/^#[0-9a-f]{6}$/i.test(c.highlight)||!Number.isInteger(c.size)||c.size<36||c.size>82||!Number.isInteger(c.words_per_group)||c.words_per_group<2||c.words_per_group>8)return store.json({error:"Estilo de legenda inválido."},400);
   edit.caption_settings=c;kind="caption_edit";
  }
  return store.json(await store.queueOnce(env.DB,kind,"Salvar montagem",{id:v.id,revision:a.revision,edit}),202);
 }
 if(path==="/wizard/bind"&&req.method==="POST"){
  const a=await store.parse(req,24000),v=await core.get(env.DB,"drafts",a.id);
  if(!v||!a.revision||a.revision!==v.local_revision||!["media","voice","assembly"].includes(a.step)||!a.media||typeof a.media!=="object"||Array.isArray(a.media)||Object.keys(a.media).length>60)return store.json({error:"Rascunho mudou ou ainda não sincronizou."},409);
  const ids=new Set((v.tracks||[]).map(t=>t.id));
  for(const [track,id] of Object.entries(a.media)){if(!ids.has(track)||typeof id!=="string"||!(await core.get(env.DB,"media",id)))return store.json({error:"Mídia não localizada."},400);}
  if(a.narration_job&&!(await core.get(env.DB,"narrations",a.narration_job)))return store.json({error:"Narração não localizada."},400);
  return store.json(await store.queueOnce(env.DB,"wizard_bind","Conferir seleção do Wizard",{id:v.id,revision:a.revision,media:a.media,narration_job:a.narration_job||null,step:a.step}),202);
 }
 if(path==="/jobs"&&req.method==="POST"){
  const a=await store.parse(req,12000),kind=a.kind,id=a.id;
  if(["prepare","rebuild"].includes(kind)&&typeof id==="string")return store.json(await core.queuePreparation(env.DB,id),202);
  if(!["narration","prepare","rebuild","render","mark_ready"].includes(kind)||typeof id!=="string"||!await core.get(env.DB,["render","mark_ready"].includes(kind)?"projects":"drafts",id))return store.json({error:"Projeto ou operação inválida."},400);
  return store.json(await store.queueOnce(env.DB,kind,({narration:"Gerar narração",prepare:"Preparar montagem",render:"Renderizar vídeo",mark_ready:"Marcar pronto para publicar"})[kind],{id}),202);
 }
 if(path==="/status"&&req.method==="GET"){const snap=await store.snapshot(env.DB);return store.json({core_version:1,online:snap.online,updated:snap.updated,automation:snap.automation||{personal:false,voice_configured:false},counts:await core.counts(env.DB)});}
 if(path==="/drafts"&&req.method==="POST")return store.json(await core.createProject(env.DB,await store.parse(req,150000)),201);
 if(path==="/ideas"&&req.method==="POST")return store.json(await core.createIdea(env.DB,await store.parse(req,12000)),201);
 const match=path.match(/^\/([a-z]+)(?:\/([a-f0-9-]{36}|main))?$/i);
 if(match&&core.collections.includes(match[1])){
  const [_,collection,id]=match;
  if(req.method==="GET"&&!id)return store.json({items:await core.list(env.DB,collection,{limit:url.searchParams.get("limit"),offset:url.searchParams.get("offset"),summary:true})});
  if(req.method==="GET"&&id){const value=await core.get(env.DB,collection,id);return value?store.json(value):store.json({error:"Registro não encontrado."},404);}
  if(req.method==="PATCH"&&collection==="drafts"&&id)return store.json(await core.patchProject(env.DB,id,await store.parse(req,120000)),202);
 }
 return store.json({error:"Não encontrado."},404);
}
