import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import OAuthProvider from '@cloudflare/workers-oauth-provider';
import { z } from 'zod';
import * as db from './store.js';
import * as covers from './covers.js';
import * as core from './core.js';
import * as coreApi from './core-api.js';
import * as assets from './assets.js';
import {web} from './web.js';
import * as relay from './local-relay.js';
export {LocalRelay} from './local-relay.js';
import { contracts } from './contracts.js';
import formats from './skill-formats.json';
const origin="https://alem-da-letra-mcp.edtonatto.workers.dev";
const version="0.9.0";
const ownerKey=async env=>Array.from(await db.digest(env.OWNER_PASSWORD||"")).map(x=>x.toString(16).padStart(2,"0")).join("");
const textResult=x=>({content:[{type:"text",text:JSON.stringify(x)}]});
const ro={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const wr={readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false};
const kinds=z.enum(["meaning","sample","quiz","ranking"]);
const id=z.string().uuid(), short=z.string().min(1).max(200);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
function tools(env,authorized){
 const s=new McpServer({name:"alem-da-letra-studio",version});
 const register=(name,description,inputSchema,fn,write=false)=>s.registerTool(name,{description,inputSchema,annotations:write?wr:ro},async a=>{
   try{return textResult(await fn(a));}catch(e){return {isError:true,content:[{type:"text",text:"Não foi possível executar a operação: "+String(e.message||"erro").slice(0,250)}]};}
 });
 register("studio_ping","Verifica a conexão MCP; não indica que o computador está online.",z.object({}),()=>({ok:true,service:"alem-da-letra-mcp",version,mode:authorized?"authenticated":"diagnostic-only"}));
 if(!authorized)return s;
 const snap=async()=>{await db.ready(env.DB);return db.snapshot(env.DB)};
 const catalog=async()=>{await db.ready(env.DB);await core.ready(env.DB);return env.DB};
 const tasks=async()=>{await db.ready(env.DB);return db.list(env.DB)};
 const queue=async(kind,title,payload)=>{await db.ready(env.DB);return db.queueOnce(env.DB,kind,title,payload)};
 register("studio_status","Último heartbeat e contagens sincronizadas. Dados podem estar desatualizados se PC offline.",z.object({}),async()=>{const p=await snap(),c=await core.counts(await catalog());return {online:p.online,updated:p.updated,projects:c.projects||0,drafts:c.drafts||0,media:c.media||0,automation:p.automation||{personal:false},core_version:1};});
 register("list_skills","Lista as cinco skills e contratos de integração; capa gera direção de arte e permite anexar imagem já gerada.",z.object({}),()=>Object.keys(contracts).map(k=>({kind:k,...contracts[k]})));
 register("get_skill_contract","Contrato JSON para preparar plano no ChatGPT, usando a skill correspondente.",z.object({kind:z.enum(["meaning","sample","quiz","ranking","cover"])}),({kind})=>({...contracts[kind],...formats[kind]}));
 register("list_projects","Lista projetos locais sincronizados e projetos remotos pendentes.",z.object({}),async()=>{const p=await snap();return {online:p.online,updated:p.updated,projects:await core.list(await catalog(),"projects",{summary:true}),drafts:await core.list(await catalog(),"drafts",{summary:true}),remote:(await tasks()).filter(t=>t.kind==="import_draft").map(({payload,...r})=>r)};});
 register("get_project","Consulta projeto ou rascunho por ID; para rascunhos inclui texto e revisão.",z.object({id}),async({id})=>{const p=await snap();const c=await catalog();return await core.get(c,"drafts",id)||await core.get(c,"projects",id)||await db.get(env.DB,id)||{found:false};});
 register("list_media","Consulta metadados da biblioteca local sincronizada, sem acesso a arquivos ou downloads.",z.object({}),async()=>{const p=await snap();return {online:p.online,updated:p.updated,media:await core.list(await catalog(),"media",{summary:true})};});
 register("list_narrations","Consulta narrações locais, sem enviar áudio ou credenciais.",z.object({}),async()=>{const p=await snap();return {online:p.online,narrations:await core.list(await catalog(),"narrations",{summary:true})};});
 register("list_finished_videos","Consulta metadados de vídeos finalizados.",z.object({}),async()=>{const p=await snap();return {online:p.online,videos:(await core.list(await catalog(),"projects",{summary:true})).filter(x=>x.status==="done")};});
 register("list_ideas","Consulta Kanban sincronizado.",z.object({}),async()=>{const p=await snap();return {online:p.online,ideas:await core.list(await catalog(),"ideas",{summary:true})};});
 register("get_usage","Consulta resumo local de uso, não chaves de API.",z.object({}),async()=>{const p=await snap();return {online:p.online,usage:p.usage};});
 register("create_project","Cria um plano remoto que será importado automaticamente no Wizard; use get_skill_contract antes. plan_json é o objeto bruto do contrato. Não baixa música, não gera narração nem renderiza.",z.object({kind:kinds,title:short,prompt:z.string().min(3).max(6000),plan_json:z.string().max(140000)}),async a=>{const plan=JSON.parse(a.plan_json);if(!plan||typeof plan!=="object"||Array.isArray(plan))throw Error("Plano inválido");return core.createProject(await catalog(),{kind:a.kind,title:a.title,prompt:a.prompt,plan});},true);
 register("update_project","Altera rascunho central com revisão cloud exata; sincronização local segue o modo pessoal ou supervisionado. Descrição pode ser editada nos quatro formatos.",z.object({id,revision:z.string().min(1).max(100),script:z.string().max(30000).optional(),narration:z.string().max(10000).optional(),description:z.string().max(10000).optional()}),async a=>core.patchProject(await catalog(),a.id,a),true);
 register("create_idea","Enfileira ideia para o Kanban local, respeitando o modo pessoal ou supervisionado.",z.object({title:short,notes:z.string().max(4000).default("")}),async a=>core.createIdea(await catalog(),a),true);
 register("generate_narration","Solicita narração de um rascunho existente. Pode consumir créditos; no modo pessoal usa a voz configurada, no modo supervisionado exige aprovação.",z.object({id}),a=>queue("narration","Gerar narração",a),true);
 register("prepare_timeline","Analisa a montagem do rascunho ou projeto vinculado. Se já existe montagem, cria nova versão e preserva a anterior até concluir; pode consumir créditos GPT. Sem fontes ou narração, encaminha ao Wizard.",z.object({id}),async a=>core.queuePreparation(await catalog(),a.id),true);
 register("render_video","Solicita revisão/renderização local de um projeto existente. O usuário confirma no Studio.",z.object({id}),a=>queue("render","Renderizar vídeo",a),true);
 register("prepare_cover","Enfileira briefing de capa original vinculada a um projeto. Sem gerar imagem nesta ferramenta.",z.object({id,brief:z.string().min(5).max(4000)}),a=>queue("cover","Capa de publicação",a),true);
 register("upload_cover_chunk","Envia uma parte base64 de arquivo de capa original já disponível, sem buscar URLs. Gere UUID upload_id, use o mesmo draft_id, numere de 0, até 32 partes de 64000 caracteres base64 cada; máximo 1,5 MB de imagem PNG/JPG/WebP. Depois chame attach_cover com SHA-256 dos bytes completos.",z.object({upload_id:id,draft_id:id,index:z.number().int().min(0).max(31),total:z.number().int().min(1).max(32),data:z.string().min(4).max(64000)}),async a=>{await db.ready(env.DB);return covers.put(env.DB,a)},true);
 register("attach_cover","Valida e enfileira a capa original já enviada para o rascunho, inclusive com PC desligado. SHA-256 hexadecimal dos bytes completos. Não gera imagem nem publica.",z.object({upload_id:id,draft_id:id,sha256:z.string().regex(/^[a-f0-9]{64}$/)}),async a=>{await db.ready(env.DB);const task=await covers.finish(env.DB,a);let stored=false;
 if(env.ASSETS&&["pending","awaiting_approval"].includes(task.status)){try{stored=await assets.saveMcpCover(env,a.upload_id,a.draft_id,await covers.read(env.DB,a.upload_id))}catch{}}
 return {...task,cloud_asset:stored}},true);
 register("list_cloud_assets","Lista arquivos privados explicitamente enviados ao R2; não retorna links públicos.",z.object({}),async()=>({storage:await assets.status(env),items:await assets.list(env)}));
 register("import_cloud_asset","Solicita importação local de arquivo autorizado; requer aprovação no Studio.",z.object({id}),async({id})=>assets.requestImport(env,id),true);
 register("list_jobs","Lista fila remota e resultados.",z.object({}),async()=> (await tasks()).map(({payload,...r})=>r));
 register("get_job_status","Consulta tarefa remota pelo ID.",z.object({id}),async({id})=>{await db.ready(env.DB);return await db.get(env.DB,id)||{found:false};});
 return s;
}
async function sync(req,env){
 const token=req.headers.get("Authorization")?.replace(/^Bearer /,"");
 if(!await db.equal(token,env.STUDIO_SYNC_TOKEN))return db.json({error:"Não autorizado"},401);
 await db.ready(env.DB);
 const path=new URL(req.url).pathname;
 if(path==="/sync/relay"&&req.method==="GET")return relay.connect(req,env);
 if(path==="/sync/pull"&&req.method==="GET")return db.json({tasks:await db.list(env.DB,true,["1","2","3","4","5","6"].includes(new URL(req.url).searchParams.get("core")),["2","3","4","5","6"].includes(new URL(req.url).searchParams.get("core")),["3","4","5","6"].includes(new URL(req.url).searchParams.get("core")),["4","5","6"].includes(new URL(req.url).searchParams.get("core")),["5","6"].includes(new URL(req.url).searchParams.get("core")),new URL(req.url).searchParams.get("core")==="6"),core_version:1,asset_version:1,storage:!!env.ASSETS});
 if(path==="/sync/assets/status"&&req.method==="GET")return db.json(await assets.status(env));
 if(path==="/sync/assets"&&req.method==="POST")return db.json(await assets.begin(env,await db.parse(req,12000)));
 const file=path.match(/^\/sync\/assets\/([a-f0-9-]{36})(?:\/(parts\/([0-9]+)|finish|file))?$/i);
 if(file){await assets.ready(env);const [,id,op,part]=file;
  if(req.method==="PUT"&&part)return db.json(await assets.part(env,id,Number(part),req));
  if(req.method==="POST"&&op==="finish")return db.json(await assets.finish(env,id));
  if(req.method==="GET"&&op==="file")return assets.download(env,id);
  if(req.method==="DELETE"&&!op)return db.json(await assets.remove(env,id));
 }
 if(path==="/sync/snapshot"&&req.method==="POST"){const v=await db.parse(req);await db.saveSnapshot(env.DB,v);await core.ready(env.DB);if(new URL(req.url).searchParams.get("core")!=="1")await core.ingestSnapshot(env.DB,v);return db.json({ok:true});}
 if(path==="/sync/core/import"&&req.method==="POST"){await core.ready(env.DB);return db.json(await core.ingest(env.DB,await db.parse(req,700000)));}
 if(path==="/sync/result"&&req.method==="POST"){const v=await db.parse(req,20000);const result=await db.transition(env.DB,v.id,v.status,v.result);if(result.kind==="cover_asset"&&["done","rejected"].includes(result.status))await covers.cleanup(env.DB,result.id);return db.json(result);}
 const assetPath=path.match(/^\/sync\/covers\/([a-f0-9-]{36})$/);
 if(assetPath&&req.method==="GET")return db.json(await covers.read(env.DB,assetPath[1]));
 return db.json({error:"Não encontrado"},404);
}
const defaultHandler={async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path!=="/authorize")return db.json({error:"Não encontrado"},404);
 if(!env.OWNER_PASSWORD||env.OWNER_PASSWORD.length<32)return db.json({error:"Autenticação não configurada"},503);
 const oauth=env.OAUTH_PROVIDER;
 try{
  if(req.method==="GET"){
   const parsed=await oauth.parseAuthRequest(req);
   const details=await oauth.describeConsent(parsed);
   const consent=await oauth.beginConsent(parsed);
   consent.headers.set("Content-Type","text/html; charset=utf-8");
   consent.headers.set("Cache-Control","no-store");
   return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Além da Letra Studio</title><h1>Autorizar integração privada</h1><p>Cliente: ${esc(details.clientName)} (${esc(details.clientDomain||"nome não verificado")})</p><p>Destino: <strong>${esc(details.redirectHost)}</strong></p><p>Permissões: leitura de metadados e criação de tarefas para revisão no Studio. Capas enviadas explicitamente podem ser sincronizadas; áudio e vídeo não são transferidos.</p><form method="post"><input type="hidden" name="handle" value="${esc(consent.handle)}"><label>Senha exclusiva do Studio <input type="password" autocomplete="current-password" name="password" required maxlength="4096"></label><button name="decision" value="approve">Autorizar</button><button name="decision" value="deny" formnovalidate>Negar</button></form>`,{headers:consent.headers});
  }
  if(req.method!=="POST")return db.json({error:"Método inválido"},405);
  if(req.headers.get("origin")!==origin)return db.json({error:"Origem inválida"},403);
  const form=await req.formData(), handle=String(form.get("handle")||"");
  if(form.get("decision")!=="approve"){const denied=await oauth.denyConsent(req,handle);return new Response(null,{status:302,headers:denied.headers});}
  await db.ready(env.DB);
  const epoch=Math.floor(Date.now()/600000), ip=req.headers.get("CF-Connecting-IP")||"unknown";
  const hash=Array.from(await db.digest(ip)).map(x=>x.toString(16).padStart(2,"0")).join("");
  const row=await env.DB.prepare("INSERT INTO login_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts").bind(hash+":"+epoch,epoch+2).first();
  if(row.attempts>8)return db.json({error:"Muitas tentativas; aguarde 10 minutos."},429);
  if(!await db.equal(String(form.get("password")||""),env.OWNER_PASSWORD))return db.json({error:"Senha incorreta; reinicie a conexão."},403);
  const approved=await oauth.approveConsent(req,handle,{scope:["studio"]});
  const target=new URL(approved.request.redirectUri);
  if(target.protocol!=="https:"||!["chatgpt.com","chat.openai.com","platform.openai.com","developers.openai.com"].includes(target.hostname))return db.json({error:"Cliente não autorizado para esta instalação privada"},403);
  const result=await oauth.completeAuthorization({request:approved.request,userId:"owner",metadata:{},scope:["studio"],props:{userId:"owner",key:await ownerKey(env)}});
  approved.headers.set("Location",result.redirectTo);return new Response(null,{status:302,headers:approved.headers});
 }catch(e){return db.json({error:"Autorização inválida ou expirada; reinicie a conexão."},400);}
}};
const oauth=new OAuthProvider({apiRoute:"/mcp",apiHandler:{async fetch(req,env,ctx){
 if(ctx.props?.userId!=="owner"||ctx.props?.key!==await ownerKey(env)||!ctx.auth?.scope?.includes("studio"))return db.json({error:"Sem permissão"},403);
 return createMcpHandler(()=>tools(env,true))(req,env,ctx);
}},defaultHandler,authorizeEndpoint:"/authorize",tokenEndpoint:"/oauth/token",clientRegistrationEndpoint:"/register",clientIdMetadataDocumentEnabled:false,scopesSupported:["studio"],requiredScopes:["studio"],resourceMetadata:{resource:origin+"/mcp",authorization_servers:[origin]},accessTokenTTL:3600,refreshTokenTTL:2592000});
const diagnostic=createMcpHandler(()=>tools(null,false));
export default {async fetch(req,env,ctx){
 const path=new URL(req.url).pathname;
 if(req.method==="GET"&&(path==="/"||path==="/health"))return db.json({ok:true,service:"alem-da-letra-mcp",version,mode:env.OAUTH_KV&&env.OWNER_PASSWORD?.length>=32?"oauth":"diagnostic-only"});
 if(req.method==="GET"&&(path==="/studio"||path==="/studio/"||path==="/studio/app.js"||path==="/studio/style.css"))return web(path);
 if(path==="/api/v1"||path.startsWith("/api/v1/")){try{return await coreApi.serve(req,env)}catch(e){return db.json({error:e instanceof core.CoreError?e.message:"Falha na operação cloud."},e instanceof core.CoreError?e.status:400);}}
 if(path.startsWith("/sync/")){try{return await sync(req,env)}catch(e){return db.json({error:"Falha de sincronização"},400);}}
 if(!env.OAUTH_KV||!env.OWNER_PASSWORD||env.OWNER_PASSWORD.length<32){
  if(path==="/mcp")return diagnostic(req,env,ctx);
  return db.json({error:"Autenticação não configurada"},503);
 }
 return oauth.fetch(req,env,ctx);
}};
