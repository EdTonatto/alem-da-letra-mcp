import * as store from './store.js';
import * as core from './core.js';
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
 if(path==="/status"&&req.method==="GET"){const snap=await store.snapshot(env.DB);return store.json({core_version:1,online:snap.online,updated:snap.updated,counts:await core.counts(env.DB)});}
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
