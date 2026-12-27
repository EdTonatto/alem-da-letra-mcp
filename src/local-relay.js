// Ephemeral, authenticated pass-through. No file bytes stored in D1/R2/DO storage.
import { DurableObject } from "cloudflare:workers";
import * as store from "./store.js";
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const kinds=new Set(["draft_cover","publication_cover","video","narration","media","preview","project_audio"]);
const types=new Set(["image/jpeg","audio/mpeg","audio/wav","video/mp4"]);
const CHUNK=256*1024,MAX=1024*1024*1024;
const fail=(message,status=503)=>store.json({error:message},status);
const key=async token=>Array.from(await store.digest(token),b=>b.toString(16).padStart(2,"0")).join("");
export async function stub(env){
 if(!env.LOCAL_RELAY||typeof env.STUDIO_SYNC_TOKEN!=="string"||env.STUDIO_SYNC_TOKEN.length<32)return null;
 return env.LOCAL_RELAY.get(env.LOCAL_RELAY.idFromName(await key(env.STUDIO_SYNC_TOKEN)));
}
export async function connect(req,env){
 const s=await stub(env);if(!s)return fail("Canal local indisponível.");
 return s.fetch(new Request("https://relay.internal/connect",{headers:{"Upgrade":req.headers.get("Upgrade")||""}}));
}
export async function serve(req,env,path){
 const s=await stub(env);if(!s)return fail("Canal local indisponível.");
 const url=new URL(req.url);const headers=new Headers();
 if(req.headers.has("Range"))headers.set("Range",req.headers.get("Range"));
 return s.fetch(new Request("https://relay.internal"+path+url.search,{method:"GET",headers}));
}
export class LocalRelay extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);this.ctx=ctx;this.pending=new Map();
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping","pong"));
 }
 socket(){return this.ctx.getWebSockets("local").find(ws=>ws.readyState===1)}
 async fetch(req){
  const u=new URL(req.url),path=u.pathname;
  if(path==="/connect"){
   if(req.headers.get("Upgrade")?.toLowerCase()!=="websocket")return fail("WebSocket obrigatório.",426);
   for(const old of this.ctx.getWebSockets("local")){this.abortSocket(old);try{old.close(1000,"replaced")}catch{}}
   const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1],["local"]);
   return new Response(null,{status:101,webSocket:pair[0]});
  }
  const ws=this.socket();
  if(path==="/local-files/status")return store.json({online:!!ws});
  if(!ws)return fail("Worker local offline ou acesso remoto desativado.");
  if(this.pending.size>=4)return fail("Muitas transferências simultâneas.",429);
  const id=crypto.randomUUID();
  if(path==="/local-files"){
   const offset=Number(u.searchParams.get("offset")||0);
   if(!Number.isSafeInteger(offset)||offset<0||offset>100000)return fail("Página inválida.",400);
   return this.request(ws,id,{op:"list",offset},null);
  }
  const match=path.match(/^\/local-files\/([a-z_]+)\/([a-f0-9-]{36})$/i);
  if(!match||!kinds.has(match[1])||!UUID.test(match[2]))return fail("Arquivo inválido.",404);
  const range=req.headers.get("Range");
  if(range&&!/^bytes=(?:[0-9]{1,12}-[0-9]{0,12}|-[0-9]{1,12})$/.test(range))return fail("Intervalo inválido.",416);
  return this.request(ws,id,{op:"open",kind:match[1],file_id:match[2],range},u.searchParams.get("download")==="1");
 }
 request(ws,id,query,download){
  return new Promise(resolve=>{
   const p={id,ws,query,download,resolve,remaining:0,controller:null,readDone:null,timer:null};
   this.pending.set(id,p);
   this.arm(p,12000);
   try{ws.send(JSON.stringify({id,...query}))}catch{this.finish(p,"Worker desconectado.")}
  });
 }
 arm(p,ms){clearTimeout(p.timer);p.timer=setTimeout(()=>this.finish(p,"Tempo de transferência esgotado."),ms)}
 finish(p,error=null){
  if(!this.pending.has(p.id))return;
  clearTimeout(p.timer);this.pending.delete(p.id);
  try{if(p.ws.readyState===1)p.ws.send(JSON.stringify({op:"close",id:p.id}))}catch{}
  if(p.resolve){p.resolve(fail(error||"Transferência encerrada."));p.resolve=null;}
  if(p.controller){try{if(error)p.controller.error(new Error(error));else p.controller.close()}catch{}}
  if(p.readDone){p.readDone();p.readDone=null;}
 }
 abortSocket(ws){for(const p of this.pending.values())if(p.ws===ws)this.finish(p,"Worker desconectado.")}
 webSocketClose(ws){this.abortSocket(ws);try{ws.close()}catch{}}
 webSocketError(ws){this.abortSocket(ws)}
 webSocketMessage(ws,message){
  if(typeof message!=="string"){
   const raw=new Uint8Array(message);if(raw.length<=36||raw.length>36+CHUNK)return;
   const id=new TextDecoder().decode(raw.subarray(0,36)),p=this.pending.get(id);
   if(!p||p.ws!==ws||!p.readDone||!p.controller)return;
   const bytes=raw.subarray(36);
   if(bytes.length>p.remaining){this.finish(p,"Transferência inválida.");return;}
   clearTimeout(p.timer);p.remaining-=bytes.length;
   try{p.controller.enqueue(bytes)}catch{this.finish(p,"Transferência cancelada.");return;}
   const done=p.readDone;p.readDone=null;done();
   if(!p.remaining)this.finish(p);else this.arm(p,30000);return;
  }
  if(message.length>100000)return;
  let d;try{d=JSON.parse(message)}catch{return}
  const p=this.pending.get(d.id);if(!p||p.ws!==ws)return;
  if(d.op==="error"){
   if(p.resolve){p.resolve(fail("Arquivo indisponível no worker local.",d.status===404?404:d.status===416?416:503));p.resolve=null;this.finish(p);}
   else this.finish(p,"Arquivo local indisponível.");
   return;
  }
  if(!p.resolve)return;
  if(p.query.op==="list"&&d.op==="list"){
   const items=Array.isArray(d.items)?d.items.slice(0,100).filter(x=>x&&kinds.has(x.kind)&&UUID.test(x.id)&&types.has(x.mime)&&Number.isSafeInteger(x.size)&&x.size>0&&x.size<=MAX).map(x=>({id:x.id,kind:x.kind,title:String(x.title||"Arquivo").slice(0,180),mime:x.mime,size:x.size})):[];
   p.resolve(store.json({items,more:!!d.more}));p.resolve=null;this.finish(p);return;
  }
  if(p.query.op!=="open"||d.op!=="meta")return;
  if(!types.has(d.mime)||!Number.isSafeInteger(d.size)||d.size<=0||d.size>MAX||!Number.isSafeInteger(d.start)||!Number.isSafeInteger(d.end)||d.start<0||d.end<d.start||d.end>=d.size||(!p.query.range&&(d.start!==0||d.end!==d.size-1))){
   this.finish(p,"Metadados inválidos.");return;
  }
  p.remaining=d.end-d.start+1;
  const name=String(d.name||"arquivo").slice(0,180).replace(/[^\p{L}\p{N}._ -]/gu,"_"),h=new Headers({"Content-Type":d.mime,"Content-Length":String(p.remaining),"Accept-Ranges":"bytes","Cache-Control":"private, no-store, no-transform","X-Content-Type-Options":"nosniff","Content-Disposition":(p.download?"attachment":"inline")+"; filename*=UTF-8''"+encodeURIComponent(name)});
  if(p.query.range)h.set("Content-Range",`bytes ${d.start}-${d.end}/${d.size}`);
  const stream=new ReadableStream({
   start:controller=>{p.controller=controller;},
   pull:()=>new Promise(resolve=>{
    if(!this.pending.has(p.id)){resolve();return;}
    p.readDone=resolve;this.arm(p,20000);
    try{ws.send(JSON.stringify({op:"read",id:p.id,limit:Math.min(CHUNK,p.remaining)}))}catch{this.finish(p,"Worker desconectado.")}
   }),
   cancel:()=>this.finish(p,"Transferência cancelada.")
  },{highWaterMark:1});
  clearTimeout(p.timer);this.arm(p,30000);const fixed=new FixedLengthStream(p.remaining);this.ctx.waitUntil(stream.pipeTo(fixed.writable).catch(()=>this.finish(p,"Transferência interrompida.")));p.resolve(new Response(fixed.readable,{status:p.query.range?206:200,headers:h}));p.resolve=null;
 }
}
