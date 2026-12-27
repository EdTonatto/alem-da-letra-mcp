import fs from "node:fs";
import os from 'node:os';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
const orig=os.networkInterfaces;
try{orig()}catch{os.networkInterfaces=()=>({lo:[{address:"127.0.0.1",family:"IPv4",internal:true,netmask:"255.0.0.0",cidr:"127.0.0.1/8",mac:"00:00:00:00:00:00"}]})}
const {Miniflare,convertV4MiniflareOptions}=await import('miniflare');
const mf=new Miniflare(convertV4MiniflareOptions({publicUrl:"https://alem-da-letra-mcp.edtonatto.workers.dev",workers:[{modules:[{type:"ESModule",path:"test-wrapper.js",contents:"import app from \"./index.js\";\nexport {LocalRelay} from \"./index.js\";\nexport default {fetch(request,env,ctx){const headers=new Headers(request.headers);headers.set(\"Host\",new URL(request.url).host);return app.fetch(new Request(request,{headers}),env,ctx)}}\n"},{type:"ESModule",path:"index.js",contents:fs.readFileSync("dist/index.js","utf8")}],compatibilityDate:"2026-12-26",compatibilityFlags:["nodejs_compat"],d1Databases:["DB"],r2Buckets:["ASSETS"],durableObjects:{LOCAL_RELAY:{className:"LocalRelay",useSQLite:true}},kvNamespaces:["OAUTH_KV"],bindings:{OWNER_PASSWORD:"a".repeat(40),STUDIO_SYNC_TOKEN:"b".repeat(40)}}]}));
const base="https://alem-da-letra-mcp.edtonatto.workers.dev", redirect="https://chatgpt.com/connector_platform_oauth_redirect";
const get=(path,options)=>mf.dispatchFetch(base+path,options);
const post=(path,data,headers={},form=false)=>get(path,{method:"POST",headers:{"Content-Type":form?"application/x-www-form-urlencoded":"application/json",...headers},body:form?new URLSearchParams(data).toString():JSON.stringify(data),redirect:"manual"});
try{
 let r=await get("/health");assert.equal(r.status,200);assert.equal((await r.json()).mode,"oauth");
 r=await get("/sync/pull");assert.equal(r.status,401);
 const sync={Authorization:"Bearer "+"b".repeat(40)};
 r=await get("/sync/pull",{headers:sync});assert.equal(r.status,200);assert.deepEqual((await r.json()).tasks,[]);
 r=await post("/mcp",{jsonrpc:"2.0",id:1,method:"tools/list",params:{}},{Accept:"application/json, text/event-stream"});assert.equal(r.status,401);
 r=await get("/.well-known/oauth-authorization-server");assert.equal(r.status,200);
 r=await post("/register",{client_name:"Test ChatGPT",redirect_uris:[redirect],token_endpoint_auth_method:"none",grant_types:["authorization_code","refresh_token"],response_types:["code"]});
 assert.equal(r.status,201);const client=await r.json();
 const verifier="x".repeat(48), challenge=createHash("sha256").update(verifier).digest("base64url");
 const q=new URLSearchParams({client_id:client.client_id,response_type:"code",redirect_uri:redirect,scope:"studio",state:"test-state",code_challenge:challenge,code_challenge_method:"S256",resource:base+"/mcp"});
 r=await get("/authorize?"+q,{redirect:"manual"});assert.equal(r.status,200);
 const html=await r.text(),handle=html.match(/name="handle" value="([^"]+)"/)[1],cookie=r.headers.get("set-cookie").split(";")[0];
 r=await post("/authorize",{handle,decision:"approve",password:"a".repeat(40)},{Cookie:cookie,Origin:base},true);
 if(r.status!==302)console.log("authorize status",r.status,await r.clone().text());
 assert.equal(r.status,302);const code=new URL(r.headers.get("location")).searchParams.get("code");
 r=await post("/oauth/token",{grant_type:"authorization_code",client_id:client.client_id,code,redirect_uri:redirect,code_verifier:verifier,resource:base+"/mcp"},{},true);
 if(r.status!==200)console.log("token status",r.status,await r.clone().text());
 assert.equal(r.status,200);const {access_token}=await r.json();assert.ok(access_token);
 const auth={Host:new URL(base).host,Authorization:"Bearer "+access_token,Accept:"application/json, text/event-stream","MCP-Protocol-Version":"2025-11-25"};
 r=await post("/mcp",{jsonrpc:"2.0",id:1,method:"initialize",params:{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"test",version:"1"}}},auth);
 if(r.status!==200)console.log("MCP initialize",r.status,await r.clone().text());
 assert.equal(r.status,200);
 r=await post("/mcp",{jsonrpc:"2.0",id:2,method:"tools/list",params:{}},auth);
 assert.equal(r.status,200);assert.ok((await r.text()).includes("create_project"));
 r=await post("/mcp",{jsonrpc:"2.0",id:3,method:"tools/call",params:{name:"create_idea",arguments:{title:"Teste fictício",notes:"Teste local"}}},auth);
 assert.equal(r.status,200);assert.ok((await r.text()).includes("pending"));
 r=await get("/sync/pull",{headers:sync});const tasks=(await r.json()).tasks;assert.equal(tasks.length,1);
 r=await post("/sync/result",{id:tasks[0].id,status:"awaiting_approval",result:{}},sync);assert.equal(r.status,200);
 r=await post("/sync/result",{id:tasks[0].id,status:"done",result:{idea_id:"test"}},sync);assert.equal(r.status,200);
 r=await post("/sync/result",{id:tasks[0].id,status:"running",result:{}},sync);assert.equal((await r.json()).status,"done");
 r=await post("/sync/snapshot",{drafts:[],projects:[],media:[],narrations:[],ideas:[],usage:{}},sync);assert.equal(r.status,200);
 const rpc=async(name,args)=>{
  const res=await post("/mcp",{jsonrpc:"2.0",id:9,method:"tools/call",params:{name,arguments:args}},auth);
  assert.equal(res.status,200);const raw=await res.text();
  const v=JSON.parse(raw.trim().startsWith("{")?raw:raw.split("\n").find(x=>x.startsWith("data: ")).slice(6));
  assert.ok(!v.result.isError,JSON.stringify(v.result));return JSON.parse(v.result.content[0].text);
 };
 const draft=await rpc("create_project",{kind:"meaning",title:"Projeto fictício",prompt:"Teste fictício",plan_json:JSON.stringify({title:"Projeto fictício",description:"Descrição #teste",script:"Original",narration:"Original",tracks:[]})});
 const upload_id=randomUUID(), raw=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a5T8AAAAASUVORK5CYII=","base64");
 const sha256=createHash("sha256").update(raw).digest("hex");
 const cut=24;const chunks=[raw.subarray(0,cut),raw.subarray(cut)];
 for(let index=0;index<chunks.length;index++)await rpc("upload_cover_chunk",{upload_id,draft_id:draft.id,index,total:chunks.length,data:chunks[index].toString("base64")});
 const cover=await rpc("attach_cover",{upload_id,draft_id:draft.id,sha256});assert.equal(cover.kind,"cover_asset");
 r=await get("/sync/covers/"+upload_id);assert.equal(r.status,401);
 r=await get("/sync/covers/"+upload_id,{headers:sync});assert.equal(r.status,200);const image=await r.json();assert.equal(image.sha256,sha256);assert.deepEqual(Buffer.concat(image.parts.map(x=>Buffer.from(x,"base64"))),raw);
 r=await post("/sync/result",{id:upload_id,status:"done",result:{draft_id:draft.id}},sync);assert.equal(r.status,200);
 r=await get("/sync/covers/"+upload_id,{headers:sync});assert.equal(r.status,400);
 // Cloud catalogue persists independently of the local Studio.
 const offline=await rpc("get_project",{id:draft.id});
 assert.equal(offline.description,"Descrição #teste");assert.equal(offline.revision,"cloud:1");
 assert.equal((await get("/api/v1/drafts")).status,401);
 assert.equal((await post("/api/v1/session",{password:"a".repeat(40)})).status,403);
 r=await post("/api/v1/session",{password:"a".repeat(40)},{Origin:base});assert.equal(r.status,200);
 const web={Cookie:r.headers.get("set-cookie").split(";")[0],Origin:base};
 assert.ok((await r.clone().text()).includes("authenticated"));
 r=await get("/api/v1/drafts/"+draft.id,{headers:web});assert.equal(r.status,200);
 const edit=await rpc("update_project",{id:draft.id,revision:offline.revision,description:"Nova descrição #teste"});
 assert.equal(edit.cloud_revision,"cloud:2");
 r=await get("/sync/pull",{headers:sync});assert.ok(!(await r.json()).tasks.some(t=>t.id===edit.id));
 r=await get("/sync/pull?core=1",{headers:sync});assert.ok((await r.json()).tasks.some(t=>t.id===edit.id));
 r=await get("/api/v1/drafts/"+draft.id,{method:"PATCH",headers:{...web,"Content-Type":"application/json"},body:JSON.stringify({revision:"cloud:1",description:"stale"})});assert.equal(r.status,409);
 const local={id:draft.id,title:"Projeto fictício",kind:"meaning",description:"Descrição #teste",revision:"local1",script:"Original",narration:"Original"};
 r=await post("/sync/core/import",{drafts:[local]},sync);assert.equal(r.status,200);
 assert.equal((await rpc("get_project",{id:draft.id})).description,"Nova descrição #teste");
 r=await post("/sync/result",{id:edit.id,status:"done",result:{}},sync);assert.equal(r.status,200);
 r=await post("/sync/core/import",{drafts:[{...local,description:"Nova descrição #teste",revision:"local2"}]},sync);assert.equal(r.status,200);
 assert.equal((await rpc("get_project",{id:draft.id})).sync_state,"synced");
 r=await post("/sync/core/import",{drafts:[]},sync);assert.equal(r.status,200);
 assert.equal((await rpc("get_project",{id:draft.id})).description,"Nova descrição #teste");
 // Production v3: rights-gated batch, deduplication, progress and compatibility.
 const productionDraft={...local,revision:"local3",description:"Nova descrição #teste",tracks:[{id:"A",title:"Synthetic",youtube_url:"https://www.youtube.com/watch?v=abcdefghijk"}]};
 r=await post("/sync/core/import",{drafts:[productionDraft]},sync);assert.equal(r.status,200);
 const request={id:draft.id,tracks:["A"],format:"mp4",quality:"720",authorized:true};
 r=await post("/api/v1/media-downloads",{...request,authorized:false},web);assert.equal(r.status,400);
 r=await post("/api/v1/media-downloads",request,web);assert.equal(r.status,202,await r.clone().text());const download=(await r.json()).items[0];
 r=await post("/api/v1/media-downloads",request,web);assert.equal((await r.json()).items[0].id,download.id);
 r=await get("/sync/pull?core=2",{headers:sync});assert.ok(!(await r.json()).tasks.some(t=>t.id===download.id));
 r=await get("/sync/pull?core=3",{headers:sync});assert.ok((await r.json()).tasks.some(t=>t.id===download.id));
 r=await post("/sync/result",{id:download.id,status:"running",result:{progress:42,message:"Synthetic"}},sync);assert.equal(r.status,200);
 r=await get("/api/v1/jobs",{headers:web});assert.equal((await r.json()).items.find(t=>t.id===download.id).result.progress,42);
 r=await post("/api/v1/jobs/"+download.id+"/cancel",{},web);assert.equal(r.status,202);
 r=await post("/sync/result",{id:download.id,status:"error",result:{message:"Cancelled synthetic"}},sync);assert.equal(r.status,200);
 r=await post("/api/v1/jobs/"+download.id+"/retry",{},web);assert.equal(r.status,202);assert.notEqual((await r.json()).id,download.id);
 const projectId=randomUUID();
 r=await post("/sync/core/import",{projects:[{id:projectId,title:"Synthetic",status:"ready",revision:7,video_type:"meaning",timeline:{segments:[],notes:""}}]},sync);assert.equal(r.status,200);
 r=await post("/api/v1/preview",{id:projectId,revision:6},web);assert.equal(r.status,409);
 r=await post("/api/v1/preview",{id:projectId,revision:7},web);assert.equal(r.status,202);
 r=await post("/api/v1/timeline",{id:projectId,revision:7,edit:{timeline:{segments:[],notes:""}}},web);assert.equal(r.status,202);
 const settings={mode:"pop",music_mode:"karaoke",font:"Arial",size:56,position:"bottom",highlight:"#aa91ff",words_per_group:5};
 r=await post("/sync/core/import",{projects:[{id:projectId,title:"Synthetic",status:"ready",revision:8,video_type:"meaning",caption_settings:settings,audio_sources:{A:{id:randomUUID(),mime:"audio/wav",title:"Synthetic"}}}]},sync);assert.equal(r.status,200);
 const editPayload={id:projectId,revision:8,edit:{timeline:{segments:[],notes:""},caption_settings:settings}};
 r=await post("/api/v1/timeline",{...editPayload,edit:{...editPayload.edit,caption_settings:{...settings,size:1000}}},web);assert.equal(r.status,400);
 r=await post("/api/v1/timeline",editPayload,web);assert.equal(r.status,202,await r.clone().text());const caption=await r.json();assert.equal(caption.kind,"caption_edit");
 r=await get("/sync/pull?core=3",{headers:sync});assert.ok(!(await r.json()).tasks.some(t=>t.id===caption.id));
 r=await get("/sync/pull?core=4",{headers:sync});assert.ok((await r.json()).tasks.some(t=>t.id===caption.id&&t.payload.edit.caption_settings.mode==="pop"));
 r=await get("/api/v1/projects/"+projectId,{headers:web});assert.equal((await r.json()).caption_settings.mode,"pop");
 // Missing URL can be corrected manually, without inventing or fetching music in tests.
 r=await post("/sync/core/import",{drafts:[{...productionDraft,revision:"local4",tracks:[{id:"A",title:"Synthetic",youtube_url:null}]}]},sync);assert.equal(r.status,200);
 r=await post("/api/v1/media-link",{id:draft.id,track_id:"A",url:"https://evil.example/watch?v=abcdefghijk"},web);assert.equal(r.status,400);
 r=await post("/api/v1/media-link",{id:draft.id,track_id:"A",url:"https://youtu.be/abcdefghijk?si=xyz"},web);assert.equal(r.status,202,await r.clone().text());const linkTask=await r.json();assert.equal(linkTask.payload.url,"https://www.youtube.com/watch?v=abcdefghijk");assert.equal(linkTask.payload.expected_url,null);
 r=await post("/api/v1/media-downloads",{...request,links:{A:"https://youtu.be/abcdefghijk"},authorized:false},web);assert.equal(r.status,400);
 r=await post("/api/v1/media-downloads",{...request,links:{A:"https://youtu.be/abcdefghijk"}},web);assert.equal(r.status,202,await r.clone().text());const corrected=(await r.json()).items[0];assert.equal(corrected.kind,"media_download_corrected");
 r=await get("/sync/pull?core=4",{headers:sync});assert.ok(!(await r.json()).tasks.some(t=>[linkTask.id,corrected.id].includes(t.id)));
 r=await get("/sync/pull?core=5",{headers:sync});assert.ok((await r.json()).tasks.some(t=>t.id===corrected.id));
 r=await post("/sync/result",{id:corrected.id,status:"running",result:{}},sync);assert.equal(r.status,200);
 r=await post("/api/v1/jobs/"+corrected.id+"/cancel",{},web);assert.equal(r.status,202);
 // A linked draft must enqueue a fresh assembly, including when given the assembly ID.
 r=await post("/sync/core/import",{drafts:[{...productionDraft,revision:"local5",project_id:projectId}]},sync);assert.equal(r.status,200);
 const rebuild=await rpc("prepare_timeline",{id:projectId});assert.equal(rebuild.kind,"rebuild");assert.equal(rebuild.payload.previous_project_id,projectId);
 r=await post("/api/v1/jobs",{id:draft.id,kind:"prepare"},web);assert.equal(r.status,202);assert.equal((await r.json()).id,rebuild.id);
 r=await get("/sync/pull?core=5",{headers:sync});assert.ok(!(await r.json()).tasks.some(t=>t.id===rebuild.id));
 r=await get("/sync/pull?core=6",{headers:sync});assert.ok((await r.json()).tasks.some(t=>t.id===rebuild.id));
 console.log("PASS new analysis by draft or montage ID, deduplication and legacy gating");
 console.log("PASS manual link correction, canonicalization, authorization, legacy compatibility");
 console.log("PASS v4 caption validation, sync, metadata, legacy worker exclusion");
 console.log("PASS v3 production authorization, deduplication, progress, cancellation, retry, timeline and preview revision");
 // Studio Web is public HTML only, its private data and R2 are authenticated.
 r=await get("/studio");assert.equal(r.status,200);assert.ok((await r.text()).includes("Studio"));
 assert.equal((await get("/studio/app.js")).status,200);
 assert.equal((await get("/api/v1/assets")).status,401);
 r=await get("/api/v1/assets/status",{headers:web});assert.equal(r.status,200);assert.equal((await r.json()).enabled,true);
 r=await get("/api/v1/assets/"+upload_id+"/file",{headers:web});assert.equal(r.status,200);assert.equal(createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex"),sha256);
 const bytes=Buffer.alloc(8*1024*1024+11,42);
 r=await post("/api/v1/assets",{name:"ficticio.mp4",mime:"video/mp4",size:bytes.length,authorized:true},web);assert.equal(r.status,201);const asset=await r.json();
 for(let i=0,pos=0;pos<bytes.length;i++,pos+=asset.chunk){const b=bytes.subarray(pos,pos+asset.chunk);r=await get("/api/v1/assets/"+asset.id+"/parts/"+(i+1),{method:"PUT",headers:{...web,"Content-Length":String(b.length)},body:b});assert.equal(r.status,200,await r.clone().text())}
 r=await post("/api/v1/assets/"+asset.id+"/finish",{},web);assert.equal(r.status,200,await r.clone().text());assert.equal((await r.json()).status,"ready");
 assert.equal((await get("/api/v1/assets/"+asset.id+"/file")).status,401);
 r=await get("/sync/assets/"+asset.id+"/file",{headers:sync});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);
 r=await post("/api/v1/assets/"+asset.id+"/import",{},web);assert.equal(r.status,202);const imp=await r.json();
 r=await get("/sync/pull?core=1",{headers:sync});assert.ok(!(await r.json()).tasks.some(x=>x.id===imp.id));
 r=await get("/sync/pull?core=2",{headers:sync});assert.ok((await r.json()).tasks.some(x=>x.id===imp.id));
 r=await post("/api/v1/jobs",{kind:"narration",id:draft.id},web);assert.equal(r.status,202);assert.equal((await r.json()).status,"pending");
 r=await get("/api/v1/assets/"+asset.id,{method:"DELETE",headers:web});assert.equal(r.status,200);
 assert.equal((await get("/api/v1/assets/"+asset.id+"/file",{headers:web})).status,404);
 // The web wizard can save a selection for local review, not execute work.
 const mediaId=randomUUID();
 r=await post("/sync/core/import",{drafts:[{...local,revision:"local3",tracks:[{id:"A",title:"Fictício"}]}],media:[{id:mediaId,title:"Mídia fictícia",status:"done",format:"mp4"}]},sync);assert.equal(r.status,200);
 r=await post("/api/v1/wizard/bind",{id:draft.id,revision:"stale",media:{A:mediaId},step:"voice"},web);assert.equal(r.status,409);
 r=await post("/api/v1/wizard/bind",{id:draft.id,revision:"local3",media:{A:mediaId},step:"voice"},web);assert.equal(r.status,202);const bind=await r.json();
 r=await get("/sync/pull?core=1",{headers:sync});assert.ok(!(await r.json()).tasks.some(x=>x.id===bind.id));
 r=await get("/sync/pull?core=2",{headers:sync});assert.ok((await r.json()).tasks.some(x=>x.id===bind.id));
 // Live relay: no R2 or D1 binary storage, only authenticated outbound socket.
 assert.equal((await get("/api/v1/local-files")).status,401);
 r=await get("/api/v1/local-files/status",{headers:web});assert.equal(r.status,200);assert.equal((await r.json()).online,false);
 assert.equal((await get("/api/v1/local-files",{headers:web})).status,503);
 assert.equal((await get("/sync/relay",{headers:{Upgrade:"websocket"}})).status,401);
 r=await get("/sync/relay",{headers:{...sync,Upgrade:"websocket"}});
 assert.equal(r.status,101);const ws=r.webSocket;ws.accept();
 const liveId=randomUUID(),content=Buffer.alloc(900000,13),transfers=new Map();
 ws.addEventListener("message",ev=>{
  const d=JSON.parse(ev.data);if(d.op==="list"){ws.send(JSON.stringify({op:"list",id:d.id,items:[{kind:"video",id:liveId,title:"Fictício",mime:"video/mp4",size:content.length,path:"private"}]}));}
  if(d.op==="open"){
   if(d.file_id!==liveId){ws.send(JSON.stringify({op:"error",id:d.id,status:404}));return}
   const [start,end]=d.range?[100,700000]:[0,content.length-1];transfers.set(d.id,{pos:start,end});
   ws.send(JSON.stringify({op:"meta",id:d.id,mime:d.kind==="project_audio"?"audio/wav":"video/mp4",name:d.kind==="project_audio"?"synthetic.wav":"ficticio.mp4",size:content.length,start,end}));
  }
  if(d.op==="read"){const x=transfers.get(d.id),b=content.subarray(x.pos,x.pos+d.limit);x.pos+=b.length;ws.send(Buffer.concat([Buffer.from(d.id),b]));}
  if(d.op==="close")transfers.delete(d.id);
 });
 r=await get("/api/v1/local-files/status",{headers:web});assert.equal((await r.json()).online,true);
 r=await get("/api/v1/local-files",{headers:web});assert.equal(r.status,200);const files=await r.json();assert.equal(files.items[0].id,liveId);assert.equal(files.items[0].path,undefined);
 r=await get("/api/v1/local-files/video/"+liveId+"?download=1",{headers:web});assert.equal(r.status,200);assert.match(r.headers.get("content-disposition"),/^attachment/);assert.deepEqual(Buffer.from(await r.arrayBuffer()),content);
 r=await get("/api/v1/local-files/video/"+liveId,{headers:{...web,Range:"bytes=100-700000"}});assert.equal(r.status,206);assert.equal(r.headers.get("content-range"),"bytes 100-700000/900000");assert.deepEqual(Buffer.from(await r.arrayBuffer()),content.subarray(100,700001));
 r=await get("/api/v1/local-files/project_audio/"+liveId,{headers:{...web,Range:"bytes=100-700000"}});assert.equal(r.status,206);assert.equal(r.headers.get("content-type"),"audio/wav");assert.deepEqual(Buffer.from(await r.arrayBuffer()),content.subarray(100,700001));
 r=await get("/api/v1/local-files/video/"+randomUUID(),{headers:web});assert.equal(r.status,404);
 r=await get("/api/v1/local-files/video/"+liveId,{headers:{...web,Range:"bytes=0-1,3-4"}});assert.equal(r.status,416);
 ws.close();await new Promise(resolve=>setTimeout(resolve,100));
 r=await get("/api/v1/local-files/status",{headers:web});assert.equal((await r.json()).online,false);
 console.log("PASS private live local relay: authenticated socket, list, binary and range streaming, offline");
 console.log("PASS private multipart R2, MCP cover persistence, web auth, queue compatibility and deletion");
 console.log("PASS Cloud Core offline, private REST, optimistic revision, legacy compatibility, safe import");
 console.log("PASS private cover chunk transfer, hash, task, cleanup");
 console.log("PASS OAuth DCR+PKCE, unauthorized denial, authenticated MCP calls, D1 durable queue, terminal idempotence, snapshot");
}finally{await mf.dispose()}
