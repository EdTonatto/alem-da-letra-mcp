import {canonicalYoutube} from './media-links.js';
const html=String.raw`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Além da Letra Studio</title><link rel="stylesheet" href="/studio/style.css"><script defer src="/studio/app.js"></script></head><body>
<header><div class="brand"><span class="mark">“</span><div><strong>Além da Letra</strong><small>STUDIO WEB</small></div></div><div id="connection" class="pill">Conectando…</div><button id="logout" class="quiet" hidden>Sair</button></header>
<main><section id="login" class="login panel" hidden><h1>Entre no Studio</h1><p>Use a senha privada do seu MCP. Nenhuma chave é armazenada no navegador.</p><form id="loginForm"><label>Senha do proprietário<input type="password" required autocomplete="current-password" id="password"></label><button>Entrar</button></form></section>
<div id="workspace" hidden>
<aside><nav id="nav"><button data-page="home">Início</button><button data-page="drafts">Criar com IA</button><button data-page="projects">Vídeos</button><button data-page="media">Mídias</button><button data-page="jobs">Tarefas</button><details class="more"><summary>Mais</summary><button data-page="narrations">Narrações</button><button data-page="ideas">Ideias</button><button data-page="localFiles">Arquivos do PC</button><button data-page="assets">Arquivos cloud</button><button data-page="usage">Uso</button></details></nav><p class="muted">Processamento e renderização no seu computador. Use o modo pessoal no PC para executar ordens autenticadas diretamente daqui.</p></aside>
<article><div class="heading"><div><h1 id="heading">Criar com IA</h1><p id="subtitle">Gerencie seus projetos do ChatGPT.</p></div><button class="quiet" id="refresh">Atualizar</button></div><div id="counts" class="counts"></div><div id="status" role="status" aria-live="polite"></div><div id="jobNotice" role="status" aria-live="polite" hidden></div><section id="activity" class="panel" hidden></section><section id="content"></section></article>
</div><p id="error" role="alert"></p></main></body></html>`;
const css=String.raw`*{box-sizing:border-box} [hidden]{display:none!important}:root{color-scheme:dark;--bg:#101113;--panel:#1b1d20;--line:#34373b;--ink:#f2f3f5;--muted:#a6a9af;--accent:#eea86d}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,sans-serif}header{display:flex;align-items:center;gap:14px;padding:16px 26px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:1}.brand{display:flex;align-items:center;gap:12px;margin-right:auto}.brand strong{font-size:19px}.brand small{display:block;letter-spacing:2px;font-size:10px;color:var(--muted)}.mark{font:700 48px/1 Georgia;color:var(--accent)}.pill{font-size:12px;border:1px solid var(--line);padding:6px 10px;border-radius:30px}.online{color:#80e1b4}main{max-width:1440px;margin:auto;padding:24px}#workspace{display:grid;grid-template-columns:225px minmax(0,1fr);gap:28px}aside{padding-right:20px;border-right:1px solid var(--line)}nav{display:grid;gap:6px}nav button{text-align:left;background:transparent;color:var(--muted);border:0}nav button.active{background:#332821;color:var(--accent)}article{min-width:0}.heading{display:flex;justify-content:space-between;align-items:center;gap:12px}.heading h1,h1{margin:0;font-size:28px;line-height:1.2}.heading p,p{margin:8px 0 14px;color:var(--muted)}.panel,.item,.count{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}.login{max-width:460px;margin:12vh auto}.counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.count strong{font-size:23px}.count small{display:block;color:var(--muted)}.list{display:grid;gap:10px}.item{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.item>div{flex:1;min-width:200px}.item h3{font-size:16px;margin:0;overflow-wrap:anywhere}.item p{font-size:13px;margin:4px 0 0;overflow-wrap:anywhere}button,.button{font:inherit;font-weight:600;color:#25170c;background:var(--accent);border:1px solid transparent;padding:10px 15px;border-radius:8px;cursor:pointer;text-decoration:none;display:inline-block}button:disabled{opacity:.5;cursor:not-allowed}.quiet{color:var(--ink);border-color:var(--line);background:transparent}.danger{color:#f6a29e;background:transparent;border-color:#724340}label{display:grid;gap:5px;margin:12px 0;color:var(--muted)}input,textarea,select{font:inherit;width:100%;min-width:0;background:#121315;color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px}textarea{min-height:120px;resize:vertical}textarea.code{font-family:monospace;min-height:220px}input[type=checkbox]{width:auto}.check{display:flex;align-items:center;gap:8px}.actions{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}.localPreview{width:100%;display:grid;gap:8px;margin-top:12px}.localPreview video,.localPreview img{width:100%;max-width:480px;max-height:65vh;object-fit:contain;background:#090909;border-radius:8px}.localPreview audio{width:100%;max-width:480px}.muted,#subtitle{color:var(--muted);font-size:13px}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:450px;overflow:auto;background:#111;padding:12px;border-radius:8px}#activity{margin:12px 0}#jobNotice{padding:12px;border:1px solid var(--accent);border-radius:8px;margin:12px 0;color:var(--ink);background:#26211d}progress{width:100%;accent-color:var(--accent);height:12px}.cutrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px}.cutrow label{margin:4px 0}.cutrow input{padding:6px}.step.done{color:#80e1b4;border-color:#426b58}.segment-player{background:#151619;border:1px solid var(--line);border-radius:8px;padding:10px;margin:10px 0}.segment-player .actions{margin:0;align-items:center}.segment-player p{margin:4px 0}.caption-editor{background:#151619;border:1px solid var(--line);border-radius:10px;padding:12px}.caption-example{height:170px;max-width:320px;margin:12px auto;background:linear-gradient(145deg,#252637,#101012);border:1px solid var(--line);border-radius:8px;display:flex;align-items:stretch;justify-content:center}.caption-example[data-theme=arcade]{background:#24365c}.caption-example[data-theme=minimal]{background:#252525}.caption-sample{font-weight:800;text-align:center;color:#fff;text-shadow:0 2px 4px #000;align-self:flex-end;padding:12px;line-height:1.1}.caption-sample.middle{align-self:center}.caption-sample.top{align-self:flex-start}.caption-sample.pop{transform:scale(1.05)}.caption-sample.highlight span:first-child{background:#332b47;border-radius:4px}.media-track{border:1px solid var(--line);border-radius:9px;padding:12px;margin:10px 0}.media-track .check{margin:0}.media-track p{margin:5px 0}.media-track a{display:inline-block;margin:5px 12px 5px 0}.media-track a[hidden]{display:none}.media-track button{margin-top:5px}.timelineCard{border-top:1px solid var(--line);padding:12px 0}details{margin:12px 0}summary{cursor:pointer;color:var(--accent)}#error,#status{color:#f6a29e;white-space:pre-wrap;margin:8px 0}.steps{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}.step{font-size:13px;border:1px solid var(--line);padding:8px;border-radius:8px}.step.current{color:var(--accent);border-color:var(--accent)}@media(max-width:720px){header{padding:12px;gap:8px}.brand strong{font-size:15px}.pill{font-size:10px}main{padding:14px}#workspace{display:block}aside{padding:0;border:0}aside p{display:none}nav{display:flex;overflow-x:auto;gap:5px;padding-bottom:12px}nav button{white-space:nowrap}.heading h1{font-size:22px}.counts{gap:6px}.count{padding:10px}.item{padding:13px}.item>div{min-width:130px}.panel{padding:13px}}`;
const extraCss=String.raw`
.more{position:relative}.more button{display:block;width:100%}.wizardFooter{position:sticky;bottom:0;background:var(--panel);padding:12px 0 3px;margin-top:18px;border-top:1px solid var(--line);display:flex;justify-content:flex-end;z-index:2}.steps{display:flex;overflow-x:auto;flex-wrap:nowrap}.step{white-space:nowrap;background:transparent;color:var(--muted);font-weight:500}.step.current{background:#332821}.timelineCard{margin:8px 0;padding:12px;border:1px solid var(--line);border-radius:8px}.timelineCard summary{color:var(--ink);font-weight:600}.timelineOverview{display:flex;gap:4px;overflow:auto;padding:5px 0}.timelineOverview button{min-width:38px;padding:6px}.timelineOverview .music{border-color:#c38c59;color:var(--accent)}.timelineOverview .voice{border-color:#457b72;color:#a1ded0}#activity{padding:8px 14px}#activity details{margin:4px 0}#activity summary{color:var(--ink)}#counts[hidden]{display:none!important}
@media(max-width:720px){body{padding-bottom:calc(70px + env(safe-area-inset-bottom))}aside{position:fixed;bottom:0;left:0;right:0;background:var(--bg);border-top:1px solid var(--line);z-index:5;padding:5px 4px env(safe-area-inset-bottom)}nav{display:flex;justify-content:space-around;overflow:visible;padding:0;gap:1px;align-items:center}nav button,nav summary{padding:10px 6px;font-size:12px}.more{margin:0}.more[open]{background:var(--panel)}.more[open] button{position:relative;background:var(--panel);text-align:left}.more[open]{position:absolute;bottom:100%;right:0;min-width:155px;border:1px solid var(--line);border-radius:10px;padding:8px}.wizardFooter{bottom:0}.heading p:empty{display:none}.step{padding:8px 10px}.panel h2{margin:0 0 10px}}
`;
const js=String.raw`"use strict";
${canonicalYoutube.toString()}
const $=id=>document.getElementById(id), root=$("content"), names={home:"Início",drafts:"Criar com IA",projects:"Projetos e vídeos",media:"Biblioteca local",narrations:"Narrações",ideas:"Ideias",localFiles:"Arquivos do PC",assets:"Arquivos cloud",jobs:"Fila de tarefas",usage:"Uso"};
let page="home",offset=0,selection=null,automation={},online=false,knownJobs=null,polling=false,dirty=false,pendingRefresh=0;
const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=String(txt);if(cls)n.className=cls;return n};
function button(txt,fn,cls="quiet"){const b=node("button",txt,cls);b.type="button";b.onclick=async()=>{b.disabled=true;try{$("status").textContent="";await fn()}catch(e){$("status").textContent=e.message}finally{b.disabled=false}};return b}
async function api(path,opts={}){const r=await fetch("/api/v1"+path,{credentials:"same-origin",...opts});if(!r.ok){if(r.status===401){show(false);throw Error("Sessão expirada; entre novamente.")}const v=await r.json().catch(()=>({}));throw Error(v.error||"HTTP "+r.status)}return r.json()}
const send=(path,method,body)=>api(path,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
function show(active){$("login").hidden=active;$("workspace").hidden=!active;$("logout").hidden=!active;if(!active){stopAudio();$("connection").textContent="Não autenticado";root.replaceChildren();$("password").value="";knownJobs=null;$("activity").hidden=true;$("jobNotice").hidden=true}}
function field(parent,label,type="input",value=""){const l=node("label",label),el=node(type);el.value=value??"";l.append(el);parent.append(l);return el}
function details(parent,value){const d=node("details");d.append(node("summary","Dados completos"),node("pre",JSON.stringify(value,null,2)));parent.append(d)}
function item(list,title,sub){const card=node("div",null,"item"),body=node("div");body.append(node("h3",title),node("p",sub));card.append(body);list.append(card);return card}
async function refreshStatus(){const s=await api("/status");automation=s.automation||{};online=s.online;$("connection").textContent=s.online?(automation.personal?"PC · modo pessoal":"PC · supervisionado"):"PC offline";$("connection").classList.toggle("online",s.online);$("counts").replaceChildren();for(const [k,label] of [["drafts","Rascunhos"],["projects","Projetos"],["media","Mídias"]]){const c=node("div",null,"count");c.append(node("strong",s.counts[k]||0),node("small",label));$("counts").append(c)}}
function mayLeave(){return !dirty||confirm("Há ajustes ainda não enviados. Deseja sair? Roteiro e cortes ficam recuperáveis neste navegador quando a revisão não mudou.")}
async function navigate(p){if(!mayLeave())return;page=p;offset=0;selection=null;document.querySelector(".more").open=false;await render()}
function cacheKey(v,kind){return "studio-edit:"+kind+":"+v.id+":"+(v.local_revision||v.revision||v.cloud_revision)}
function cached(v,kind,fallback){try{return JSON.parse(sessionStorage.getItem(cacheKey(v,kind)))||fallback}catch{return fallback}}
function recover(v,kind,value){try{sessionStorage.setItem(cacheKey(v,kind),JSON.stringify(value))}catch{}dirty=true}
function forget(v,kind){try{sessionStorage.removeItem(cacheKey(v,kind))}catch{}dirty=false}
root.addEventListener("input",()=>{if(selection)dirty=true});
const stageNames={plan:"Roteiro",media:"Mídias",voice:"Narração",assembly:"Montagem",publish:"Publicar"};
async function renderHome(){
 const [d,projects,jobs]=await Promise.all([api("/drafts?limit=100"),api("/projects?limit=100"),api("/jobs")]);
 const linked=new Map(projects.items.map(x=>[x.id,x]));
 const ready=projects.items.filter(x=>x.status==="done");
 const pending=d.items.filter(x=>!linked.get(x.project_id)||linked.get(x.project_id).status!=="done");
 root.append(button("Novo projeto",createDraft,"button"));
 const list=node("div",null,"list");root.append(node("h2","Continuar produção"),list);
 for(const x of pending.slice(0,8)){const pr=linked.get(x.project_id);const c=item(list,x.title,stageNames[x.wizard_step||"plan"]+(pr?" · "+projectStatus(pr.status):""));c.append(button("Continuar",()=>openRecord("drafts",x.id)))}
 if(!pending.length)list.append(node("p","Nenhuma produção em andamento."));
 const done=node("div",null,"list");root.append(node("h2","Vídeos renderizados"),done);
 for(const x of ready.slice(0,5)){const c=item(done,x.title,x.ready?"Pronto para publicar":"Aguardando conferência");c.append(button("Conferir",()=>openRecord("projects",x.id,"publish")))}
 if(!ready.length)done.append(node("p","Nenhum vídeo renderizado ainda."));
}
const projectStatus=s=>({ready:"Montagem preparada",done:"Renderizado",error:"Falhou",planning:"Analisando",rendering:"Renderizando"})[s]||s||"";

async function render(){stopAudio();selection=null;dirty=false;root.replaceChildren();$("heading").textContent=names[page];$("subtitle").textContent=page==="drafts"?"Roteiro → mídias → narração → montagem → publicar.":page==="home"?"":"Metadados disponíveis com o PC desligado.";document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));await refreshStatus();$("counts").hidden=page!=="home";
 if(page==="home")return renderHome();if(page==="localFiles")return renderLocalFiles();if(page==="assets")return renderAssets();if(page==="jobs")return renderJobs();if(page==="usage"){const v=await api("/usage/main").catch(()=>null);root.append(node("pre",v?JSON.stringify(v.summary,null,2):"Ainda sem dados de uso."));return}
 if(page==="drafts")root.append(button("Novo projeto",createDraft,"button"));
 if(page==="ideas")root.append(button("Nova ideia",createIdea,"button"));
 const data=await api("/"+page+"?limit=50&offset="+offset),list=node("div",null,"list");
 if(["drafts","projects","media"].includes(page)){const search=field(root,"Buscar nesta página");search.placeholder="Título";search.addEventListener("input",()=>{for(const card of list.children)card.hidden=!card.textContent.toLowerCase().includes(search.value.toLowerCase())});}root.append(list);
 for(const x of data.items){const card=item(list,x.title||x.name||x.id,[x.kind||x.video_type||x.format,x.status||x.sync_state,x.column].filter(Boolean).join(" · "));card.append(button("Abrir",()=>openRecord(page,x.id)))}
 if(!data.items.length)list.append(node("p","Nenhum registro nesta página."));
 const actions=node("div",null,"actions");if(offset)actions.append(button("Anterior",async()=>{offset-=50;await render()}));if(data.items.length===50)actions.append(button("Próxima",async()=>{offset+=50;await render()}));root.append(actions);
}
async function createDraft(){root.replaceChildren(button("Voltar",render));const p=node("section",null,"panel");root.append(p);p.append(node("h2","Novo projeto"));const kind=field(p,"Formato","select");for(const [v,t] of [["meaning","Significado"],["sample","Sample"],["quiz","Quiz"],["ranking","Ranking"]])kind.append(new Option(t,v));const title=field(p,"Título"),prompt=field(p,"Instrução / contexto","textarea"),plan=field(p,"Plano JSON da skill (cole o objeto completo)","textarea");plan.className="code";plan.placeholder='{"title":"…","description":"…","script":"…","narration":"…","tracks":[]}';p.append(button("Salvar e enviar ao Studio",async()=>{const payload=JSON.parse(plan.value);if(!title.value.trim()||!prompt.value.trim())throw Error("Preencha título e instrução.");const v=await send("/drafts","POST",{kind:kind.value,title:title.value,prompt:prompt.value,plan:payload});await openRecord("drafts",v.id)},"button"))}
async function createIdea(){root.replaceChildren(button("Voltar",render));const p=node("div",null,"panel");root.append(p);const title=field(p,"Título"),notes=field(p,"Anotações","textarea");p.append(button("Salvar ideia",async()=>{await send("/ideas","POST",{title:title.value,notes:notes.value});await render()},"button"))}
const labels={pending:"Na fila",awaiting_approval:"Aguardando revisão no PC",running:"Em execução",done:"Concluído",error:"Falhou",rejected:"Recusado"};
const terminal=j=>["done","error","rejected"].includes(j.status);
function queued(j){if(!knownJobs)knownJobs=new Map();knownJobs.set(j.id,j.status);$("status").textContent=(online?"Tarefa enviada: ":"PC offline; tarefa persistida: ")+(labels[j.status]||j.status);pollJobs().catch(()=>{})}
async function requestJob(kind,id){
 const paid=["narration","prepare","rebuild"].includes(kind);
 if(paid&&!confirm((kind==="narration"?"Gerar narração com a voz configurada (pode consumir créditos HeyGen)?":kind==="rebuild"?"Refazer a análise em uma nova versão? A anterior será preservada. Pode consumir créditos GPT.":"Preparar a montagem (pode consumir créditos GPT)?")+(automation.personal?"":" O PC pedirá aprovação.")))return;
 if(kind==="mark_ready"&&!confirm("Marcar versão renderizada como pronta para publicar? Nenhuma postagem será feita."))return;
 queued(await send("/jobs","POST",{kind,id}));if(kind==="rebuild"&&automation.production_version<4)$("status").textContent="Nova análise na fila. Atualize o Studio PC para executar.";
}
function showJob(container,j,controls=false){
 const c=item(container,j.title,(labels[j.status]||j.status)+" · "+new Date(j.updated).toLocaleString());
 if(j.result?.message)c.firstChild.append(node("p",j.result.message));
 if(j.status==="running"){
  let value=j.result?.progress,sp=j.result?.stage_progress;
  if(sp&&Number.isFinite(sp.completed)&&sp.total>0){value=100*sp.completed/sp.total;c.firstChild.append(node("p",sp.stage+" · "+sp.completed+"/"+sp.total+" "+(sp.unit||"")))}
  const bar=node("progress");bar.max=100;if(Number.isFinite(value)){bar.value=Math.max(0,Math.min(100,value));c.firstChild.append(node("p",Math.round(bar.value)+"%"+(sp?" desta etapa":"")))}else bar.removeAttribute("value");c.firstChild.append(bar);
 }
 if(controls&&["media_download","media_download_corrected"].includes(j.kind)&&j.status==="running")c.append(button("Cancelar",async()=>{if(confirm("Cancelar este download local?"))queued(await send("/jobs/"+j.id+"/cancel","POST",{}))},"danger"));
 if(controls&&["error","rejected"].includes(j.status)&&["media_download","media_download_corrected","media_link","narration","prepare","rebuild","render","timeline_edit","mark_ready","preview","caption_edit"].includes(j.kind))c.append(button("Tentar novamente",async()=>{if(confirm("Repetir esta tarefa? Narração e montagem podem consumir créditos novamente."))queued(await send("/jobs/"+j.id+"/retry","POST",{}))}));
 const project=j.result?.project_id,draft=j.result?.draft_id;
 if(project||draft)c.append(button("Abrir resultado",()=>openRecord(project?"projects":"drafts",project||draft)));
}
async function pollJobs(){
 if(polling||$("workspace").hidden)return;polling=true;
 try{
  const data=await api("/jobs"),items=data.items,statusBox=$("activity");
  const changed=knownJobs?items.filter(j=>terminal(j)&&knownJobs.has(j.id)&&knownJobs.get(j.id)!==j.status):[];
  knownJobs=new Map(items.map(j=>[j.id,j.status]));
  if(changed.length){const box=$("jobNotice");box.hidden=false;box.replaceChildren(node("strong",changed.map(j=>j.title+" — "+labels[j.status]).join(" · ")),node("p",changed.map(j=>j.result?.message||"").filter(Boolean).join(" · ")),button("Atualizar registro",async()=>{if(mayLeave())await refreshRecord()}),button("Dispensar",async()=>{box.hidden=true}));if(changed.some(j=>j.status==="done"&&(!selection||[j.target_id,j.result?.draft_id,j.result?.project_id].some(id=>id&&(id===selection.id||id===selection.linked)))))pendingRefresh=2;}
  if(pendingRefresh&&!dirty){pendingRefresh--;await refreshRecord()}
  const active=items.filter(j=>!terminal(j));statusBox.hidden=!active.length||page==="jobs";
  const wasOpen=statusBox.querySelector("details")?.open;statusBox.replaceChildren();
  if(active.length){const d=node("details");d.open=!!wasOpen;d.append(node("summary",active.length+" tarefa(s) · "+active[0].title+" · "+labels[active[0].status]));if(!online)d.append(node("p","PC offline: ordens na fila."));for(const j of active.slice(0,5))showJob(d,j);if(active.length>5)d.append(button("Ver fila completa",()=>navigate("jobs")));statusBox.append(d)}
  if(page==="jobs"&&!selection&&$("jobsList")){const list=$("jobsList");list.replaceChildren();for(const j of items)showJob(list,j,true)}
 }finally{polling=false}
}
async function refreshRecord(){if(selection){const {collection,id,step,origin}=selection;await openRecord(collection,id,step,origin)}else await render()}
function numeric(parent,label,row,key,nullable=false){
 const input=field(parent,label,"input",row[key]??"");input.type="number";input.step=".01";input.min="0";
 input.oninput=()=>{row[key]=input.value===""&&nullable?null:Number(input.value)};return input;
}
let activeAudio=null;
function stopAudio(){
 if(!activeAudio)return;
 const a=activeAudio;activeAudio=null;clearInterval(a.timer);a.player.pause();a.player.removeAttribute("src");a.player.load();a.playButton.textContent=a.label;a.status.textContent="Reprodução encerrada.";
}
function segmentPlayer(parent,source,range,label="Ouvir trecho"){
 if(!source||!(/^[a-f0-9-]{36}$/i.test(source.id)))return;
 const box=node("div",null,"segment-player"),actions=node("div",null,"actions"),status=node("p","", "muted"),progress=node("progress");progress.max=1;progress.value=0;
 const loop=node("input");loop.type="checkbox";const loopLabel=node("label","Repetir","check");loopLabel.prepend(loop);
 const play=node("button",label,"quiet");play.type="button";
 play.onclick=()=>{
  if(activeAudio?.playButton===play){stopAudio();play.textContent=label;return}
  stopAudio();
  const [start,end]=range();
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start){status.textContent="Informe início e fim válidos.";return}
  const player=new Audio();player.preload="metadata";player.muted=true;
  const state={player,playButton:play,status,label,timer:null};activeAudio=state;
  const current=()=>activeAudio===state;
  function fail(message){if(!current())return;stopAudio();play.textContent=label;status.textContent=message;}
  function seek(){if(!current())return;try{player.currentTime=start;}catch{fail("Não foi possível acessar este ponto do áudio.");}}
  player.onloadedmetadata=()=>{if(!current())return;if(!Number.isFinite(player.duration)||end>player.duration+.03){fail("O trecho ultrapassa a duração da fonte.");return}seek()};
  player.onseeked=()=>{if(current()&&Math.abs(player.currentTime-start)<.2)player.muted=false};
  function tick(){
   if(!current())return;
   const t=player.currentTime;
   if(!player.seeking&&player.readyState>=2&&t>=start-.03&&t<end)player.muted=false;
   progress.value=Math.max(0,Math.min(1,(t-start)/(end-start)));
   if(!player.seeking&&t>=end-.015){
    player.muted=true;
    if(loop.checked){seek();if(player.paused)player.play().catch(()=>fail("Toque novamente para continuar."))}
    else{stopAudio();play.textContent=label;progress.value=1;status.textContent="Trecho concluído."}
    return;
   }
   if(!player.muted)status.textContent=t.toFixed(2)+" / "+end.toFixed(2)+" s";
  }
  player.onerror=()=>fail("Áudio indisponível. Confira se o PC está ligado e o acesso remoto ativado.");
  player.onended=()=>{if(!current())return;if(loop.checked){seek();player.play().catch(()=>fail("Toque novamente para continuar."))}else{stopAudio();play.textContent=label;progress.value=1;status.textContent="Trecho concluído."}};
  player.ontimeupdate=tick;state.timer=setInterval(tick,25);
  player.src="/api/v1/local-files/project_audio/"+encodeURIComponent(source.id);
  try{player.currentTime=start}catch{}
  play.textContent="Parar";status.textContent="Carregando áudio do PC…";progress.value=0;
  // Call play in the user's click handler (including on iOS). Keep muted until seek finishes.
  player.play().catch(()=>fail("Não foi possível iniciar. Confira o acesso remoto ao PC e tente novamente."));
 };
 actions.append(play,loopLabel);box.append(actions,progress,status);parent.append(box);
}
function captionEditor(panel,v,edit){
 if(!v.caption_settings)return;
 const settings=JSON.parse(JSON.stringify(edit.caption_settings||v.caption_settings)),isQuiz=v.video_type==="quiz";
 const p=node("details",null,"caption-editor");p.open=true;p.append(node("summary","Estilo de legenda"));
 const preview=node("div",null,"caption-example"),sample=node("div",null,"caption-sample"),word=node("span"),rest=node("span"," conta uma história");
 word.textContent="Cada música";sample.append(word,rest);preview.append(sample);
 const controls=node("div",null,"cutrow");
 function select(label,key,options){
  const el=field(controls,label,"select");for(const [value,name] of options)el.append(new Option(name,value));el.value=settings[key];el.onchange=()=>{settings[key]=el.value;change()};return el;
 }
 function toggle(label,key){const l=node("label",label,"check"),el=node("input");el.type="checkbox";el.checked=!!settings[key];l.prepend(el);controls.append(l);el.onchange=()=>{settings[key]=el.checked;change()};return el}
 const modes=[["classic","Clássico"],["karaoke","Karaokê"],["highlight","Destaque"],["pop","Pop"],["word","Palavra por palavra"]];
 function paint(){
  const mode=isQuiz?(settings.karaoke?"karaoke":"classic"):settings.mode;
  sample.className="caption-sample "+(settings.position||"bottom")+" "+mode;
  sample.hidden=isQuiz&&!settings.captions;
  sample.style.fontFamily=settings.font||"Arial";
  sample.style.fontSize=((settings.size||56)/2.4)+"px";
  word.style.color=mode==="classic"?"#ffffff":settings.highlight||"#aa91ff";
  rest.hidden=mode==="word";
  preview.dataset.theme=isQuiz?settings.theme:"default";
 }
 function change(){edit.caption_settings={...settings};paint()}
 if(isQuiz){
  toggle("Exibir legendas", "captions");toggle("Karaokê", "karaoke");
  select("Tema do quiz","theme",[["rock","Rock"],["arcade","Arcade"],["minimal","Minimalista"]]);
  p.append(node("p","As opções seguem o motor de quiz configurado no Studio PC.","muted"));
 }else{
  select("Narração","mode",modes);select("Música","music_mode",[["follow","Igual à narração"],...modes]);
  select("Fonte","font",["Arial","Verdana","Tahoma"].map(x=>[x,x]));select("Posição","position",[["bottom","Inferior"],["middle","Central"],["top","Superior"]]);
  for(const [k,title,min,max] of [["size","Tamanho",36,82],["words_per_group","Palavras por grupo",2,8]]){
   const input=field(controls,title,"input",settings[k]);input.type="number";input.min=min;input.max=max;input.step=1;input.onchange=()=>{settings[k]=Math.max(min,Math.min(max,Math.round(Number(input.value)||min)));input.value=settings[k];change()};
  }
  const color=field(controls,"Cor de destaque","input",settings.highlight);color.type="color";color.oninput=()=>{settings.highlight=color.value;change()};
 }
 p.append(controls,preview,node("p","Prévia visual aproximada. Salve a montagem para aplicar as configurações no motor local.","muted"));panel.append(p);paint();
}

function timelineEditor(p,v){
 if(!["ready","done"].includes(v.status))return;
 const panel=node("section");p.append(panel);panel.append(node("h3","Montagem sincronizada"));
 const edit=cached(v,"timeline",v.edit?JSON.parse(JSON.stringify(v.edit)):v.timeline?{timeline:JSON.parse(JSON.stringify(v.timeline))}:null);
 if(cached(v,"timeline",null))dirty=true;
 if(!edit){panel.append(node("p","Aguarde a preparação ou atualização do PC."));return;}
 captionEditor(panel,v,edit);panel.addEventListener("input",()=>recover(v,"timeline",edit));panel.addEventListener("change",()=>recover(v,"timeline",edit));
 const sources=v.audio_sources||{};if(!v.audio_sources&&!v.caption_settings)panel.append(node("p","Atualize o Studio PC e sincronize para ouvir os trechos e configurar legendas.","muted"));
 let sourceShift=!!edit.source_shift,shiftCheck;
 if(edit.timeline){
  const total=edit.timeline.segments.reduce((m,x)=>Math.max(m,Number(x.output_end)||0),0);
  panel.append(node("p",edit.timeline.segments.length+" segmentos · "+total.toFixed(1)+" s","muted"));
  const overview=node("div",null,"timelineOverview");
  for(const [i,seg] of edit.timeline.segments.entries()){const b=button(String(i+1),async()=>{const card=panel.querySelectorAll(".timelineCard")[i];if(card){card.open=true;card.scrollIntoView({block:"nearest"})}},"quiet "+(seg.type==="music"?"music":"voice"));b.title=(seg.type==="music"?"Música":"Narração")+" · "+seg.output_start+"–"+seg.output_end+" s";overview.append(b)}panel.append(overview);
  for(const [i,s] of edit.timeline.segments.entries()){
   const c=node("details",null,"timelineCard");c.append(node("summary",(i+1)+" · "+(s.type==="music"?"Música "+(s.music_track||"A"):"Narração")+" · "+(s.output_start??"")+" – "+(s.output_end??"")+" s"));
   const r=node("div",null,"cutrow");const begin=numeric(r,"Origem início (s)",s,"start"),finish=numeric(r,"Origem fim (s)",s,"end"),bed=numeric(r,"Fundo musical (s)",s,"music_start");c.append(r);
   const src=sources[s.type==="music"?(s.music_track||"A"):"narration"];
   segmentPlayer(c,src,()=>[s.start,s.end],s.type==="music"?"Ouvir trecho":"Ouvir narração");
   if(s.type==="narration")segmentPlayer(c,sources[s.music_track||"A"],()=>[s.music_start,s.music_start+(s.output_end-s.output_start||s.end-s.start)],"Ouvir fundo musical");
   if(src){const fine=node("div",null,"actions");for(const d of [-.5,-.1,.1,.5])fine.append(button((d>0?"+":"")+d+" s",async()=>{stopAudio();const shift=Math.max(-s.start,d);s.start=Math.round((s.start+shift)*1000)/1000;s.end=Math.round((s.end+shift)*1000)/1000;if(s.type==="music")s.music_start=s.start;begin.value=s.start;finish.value=s.end;bed.value=s.music_start;sourceShift=true;edit.source_shift=true;recover(v,"timeline",edit);if(shiftCheck)shiftCheck.checked=true}));c.append(fine)}

   if(s.captions?.length){const d=node("details");d.append(node("summary","Legendas do segmento"));for(const cue of s.captions){const f=field(d,"Legenda","input",cue.text);f.oninput=()=>cue.text=f.value;if(cue.translation_pt!=null){const t=field(d,"Tradução","input",cue.translation_pt);t.oninput=()=>cue.translation_pt=t.value}}c.append(d)}
   panel.append(c);
  }
  const label=node("label","Ajuste manual de origem mantendo os tempos de saída","check"),check=node("input");check.type="checkbox";shiftCheck=check;check.checked=sourceShift;check.onchange=()=>{sourceShift=check.checked;edit.source_shift=sourceShift;recover(v,"timeline",edit)};label.prepend(check);panel.append(label);
 }else if(edit.tracks){for(const t of edit.tracks){const c=node("div",null,"timelineCard"),r=node("div",null,"cutrow");c.append(node("strong",t.track_id+" · "+(t.title||"")));numeric(r,"Duração (s)",t,"duration");numeric(r,"Início áudio (s)",t,"source_start",true);numeric(r,"Início vídeo (s)",t,"clip_start",true);c.append(r);segmentPlayer(c,sources[t.track_id],()=>[t.source_start,t.source_start+t.duration]);panel.append(c)}}
 else if(edit.cuts){for(const [key,t] of Object.entries(edit.cuts)){const c=node("div",null,"timelineCard"),r=node("div",null,"cutrow");c.append(node("strong",key+" · "+t.asset));numeric(r,"Início (s)",t,"start");numeric(r,"Duração (s)",t,"length");numeric(r,"Pausa (s)",t,"hold",true);c.append(r);segmentPlayer(c,sources[t.asset],()=>[t.start,t.start+t.length]);panel.append(c)}}
 panel.append(button("Salvar cortes e legendas no PC",async()=>{queued(await send("/timeline","POST",{id:v.id,revision:v.revision,edit:{...edit,source_shift:sourceShift}}));forget(v,"timeline")},"button"),button("Gerar prévia da montagem salva",async()=>{if(dirty)throw Error("Salve os cortes antes de gerar a prévia.");if(confirm("Gerar prévia completa no PC (pode demorar tanto quanto uma renderização)? Salve os cortes antes."))queued(await send("/preview","POST",{id:v.id,revision:v.revision}))}));
}

async function openRecord(collection,id,requestedStep=null,origin=null){
 stopAudio();const v=await api("/"+collection+"/"+id);page=collection;dirty=false;selection={collection,id,step:requestedStep,origin};document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("counts").hidden=true;$("heading").textContent=names[collection];$("subtitle").textContent="";root.replaceChildren(button(origin?"Voltar à produção":"Voltar",async()=>{if(!mayLeave())return;if(origin)return openRecord("drafts",origin);await render()}));
 const p=node("div",null,"panel");root.append(p);p.append(node("h2",v.title||id));
 const live=await api("/local-files/status").catch(()=>({online:false}));
 if(collection==="drafts"){
  const linked=v.project_id?await api("/projects/"+v.project_id).catch(()=>null):null;selection.linked=v.project_id;
  const stages=v.kind==="ranking"?["plan","media","assembly","publish"]:["plan","media","voice","assembly","publish"];
  const current=v.wizard_step||"plan",reached=linked?.status==="done"?"publish":current;
  const max=Math.max(0,stages.indexOf(reached));
  const step=requestedStep&&stages.indexOf(requestedStep)<=max?requestedStep:reached;
  selection.step=requestedStep;const bar=node("div",null,"steps");
  for(const [i,k] of stages.entries()){const b=button(stageNames[k],async()=>{if(mayLeave())await openRecord("drafts",id,k)},"step"+(k===step?" current":i<max?" done":""));b.disabled=i>max;bar.append(b)}p.append(bar);
  if(v.pending_task)p.append(node("p","Sincronização do roteiro pendente.","muted"));if(!v.local_revision)p.append(node("p","Aguardando sincronização com o PC. Você pode revisar o roteiro enquanto isso."));
  const tracks=v.tracks||v.plan?.tracks||[];
  const footer=node("div",null,"wizardFooter");
  async function advance(next,media=v.selection||{},narration=v.narration_job||null){
   if(!v.local_revision)throw Error("Aguarde a sincronização do PC.");
   queued(await send("/wizard/bind","POST",{id:v.id,revision:v.local_revision,media,narration_job:narration,step:next}));
   selection.step=null;dirty=false;
  }
  if(step==="plan"){
   const old={description:v.description||v.plan?.description||"",script:v.script||v.plan?.script||"",narration:v.narration||v.plan?.narration||""};
   const draft=cached(v,"plan",old);if(JSON.stringify(draft)!==JSON.stringify(old))dirty=true;const desc=field(p,"Descrição e hashtags","textarea",draft.description),script=field(p,"Roteiro","textarea",draft.script),voice=field(p,"Narração limpa","textarea",draft.narration);
   if(!["meaning","sample"].includes(v.kind)){script.readOnly=true;voice.readOnly=true}
   const values=()=>({description:desc.value,script:script.value,narration:voice.value});for(const el of [desc,script,voice])el.addEventListener("input",()=>recover(v,"plan",values()));
   if(live.online&&v.has_cover){p.append(node("h3","Capa recebida"));fileActions(p,"draft_cover",id,"image/jpeg",v.title)}
   const save=button("Salvar alterações",async()=>{const patch={revision:v.cloud_revision};for(const [k,val] of Object.entries(values()))if(val!==old[k])patch[k]=val;if(Object.keys(patch).length===1)throw Error("Nenhuma alteração.");await send("/drafts/"+id,"PATCH",patch);forget(v,"plan");pendingRefresh=2;await openRecord("drafts",id,"plan");$("status").textContent="Alterações enviadas; aguarde a sincronização."});
   p.append(save);
   footer.append(button("Continuar para mídias",async()=>{if(JSON.stringify(values())!==JSON.stringify(old))throw Error("Salve as alterações antes de continuar.");if(v.pending_task)throw Error("Aguarde a sincronização do roteiro.");if(max>0){await openRecord("drafts",id,"media");return}await advance("media")},"button"));
  }else if(step==="media"){
p.append(node("h3","Mídias a conferir"));const choicesDownload=[];
 for(const t of tracks){
  const box=node("div",null,"media-track"),linked=Boolean(v.selection?.[t.id]);
  const l=node("label",t.title+" · "+t.artist+(linked?" · vinculada":""),"check"),c=node("input");c.type="checkbox";l.prepend(c);box.append(l);
  const input=field(box,"Link do YouTube","input",t.youtube_url||"");input.type="url";input.placeholder="Cole o link correto do vídeo";input.disabled=linked;
  const hint=node("p",null,"muted"),source=node("a","Abrir referência","muted");source.target="_blank";source.rel="noopener noreferrer";
  const save=button("Salvar link",async()=>{
   const url=canonicalYoutube(input.value);if(!url)throw Error("Informe um link HTTPS de um vídeo do YouTube.");
   const job=await send("/media-link","POST",{id:v.id,track_id:t.id,url});
   if(job.id)queued(job);else $("status").textContent=job.message||"Link já salvo.";
   dirty=false;hint.textContent="Link enviado ao PC. Você também pode solicitar o download com este endereço.";
  });
  function update(autoCheck=false){
   const url=canonicalYoutube(input.value);
   c.disabled=linked||!url;c.checked=!c.disabled&&(autoCheck||c.checked);
   save.disabled=linked||!url||!v.local_revision||url===t.youtube_url;
   source.hidden=!url;if(url)source.href=url;else source.removeAttribute("href");
   hint.textContent=linked?"Mídia já vinculada. Para trocar a origem, remova a seleção no Wizard.":url?(url===t.youtube_url?"Link cadastrado. Se não abrir, cole outro.":"Link com formato válido; confirme que corresponde à faixa."):(input.value.trim()?"Link inválido. Use um vídeo individual do YouTube.":"Sem link cadastrado. Cole um link para habilitar a seleção.");
  }
  input.oninput=()=>update(true);update(true);box.append(hint,source,save);p.append(box);
  choicesDownload.push({id:t.id,checkbox:c,input,original:t.youtube_url});
 }
 if(v.local_revision&&tracks.some(t=>!t.youtube_url)&&!(automation.production_version>=3))p.append(node("p","A correção manual requer a nova versão do Studio PC; a ordem ficará na fila até a atualização.","muted"));
 if(v.local_revision&&tracks.length){
  const format=field(p,"Formato do download","select");format.append(new Option("MP4 · vídeo e áudio","mp4"),new Option("MP3 · apenas áudio","mp3"));
  const quality=field(p,"Qualidade máxima","select");for(const q of ["480","720","1080"])quality.append(new Option(q+"p",q));quality.value="720";
  const auth=node("label","Tenho autorização para baixar e utilizar estas mídias.","check"),check=node("input");check.type="checkbox";auth.prepend(check);p.append(auth);
  p.append(button("Baixar mídias selecionadas no PC",async()=>{if(!check.checked)throw Error("Confirme a autorização.");const selected=choicesDownload.filter(x=>x.checkbox.checked&&!x.checkbox.disabled);if(!selected.length)throw Error("Marque uma faixa com link válido. Você pode colar ou corrigir o endereço acima.");const ids=selected.map(x=>x.id),links=Object.fromEntries(selected.filter(x=>canonicalYoutube(x.input.value)!==x.original).map(x=>[x.id,x.input.value]));const data=await send("/media-downloads","POST",{id:v.id,tracks:ids,links,format:format.value,quality:quality.value,authorized:true});if(!knownJobs)knownJobs=new Map();for(const j of data.items)knownJobs.set(j.id,j.status);$("status").textContent=data.items.length+" download(s) na fila local.";dirty=false;await pollJobs()},"button"));
 }

   if(tracks.length&&v.local_revision){const list=(await api("/media?limit=100")).items,choices={};p.append(node("h3","Conferir arquivos locais"));
    for(const t of tracks){const el=field(p,t.title,"select");el.append(new Option("Não selecionada",""));for(const m of list.filter(x=>x.status==="done"))el.append(new Option(m.title+" ("+m.format+")",m.id));el.value=v.selection?.[t.id]||"";choices[t.id]=el}
    footer.append(button(v.kind==="ranking"?"Continuar para montagem":"Continuar para narração",async()=>{const media=Object.fromEntries(Object.entries(choices).map(([k,el])=>[k,el.value]));if(Object.values(media).some(x=>!x))throw Error("Confirme uma mídia local para cada faixa.");await advance(v.kind==="ranking"?"assembly":"voice",media)},"button"))}
  }else if(step==="voice"){
   p.append(node("h3","Narração"),node("p",v.narration||v.plan?.narration||""));
   const direction=v.voice_direction||v.plan?.voice_direction||[];if(direction.length)p.append(node("p","Direção vocal importada: "+direction.length+" frases. Uma chamada HeyGen por frase; selecione modelo compatível no Studio.","hint"));
   p.append(button("Gerar narração no PC",()=>requestJob("narration",id),"button"));
   const voices=(await api("/narrations?limit=100")).items;const select=field(p,"Narração concluída","select");select.append(new Option("Não selecionada",""));for(const n of voices.filter(x=>x.status==="done"))select.append(new Option(n.title,n.id));select.value=v.narration_job||"";
   if(live.online&&v.narration_job)fileActions(p,"narration",v.narration_job,"audio/mpeg",v.title);
   footer.append(button("Continuar para montagem",async()=>{if(!select.value)throw Error("Selecione a narração concluída.");await advance("assembly",v.selection||{},select.value)},"button"));
  }else if(step==="assembly"){
   p.append(button(linked?"Refazer análise da montagem":"Analisar e preparar montagem",()=>requestJob(linked?"rebuild":"prepare",id),"button"));
   if(linked){p.append(node("p",projectStatus(linked.status)));projectPanel(p,linked,"assembly",live,id);if(linked.status==="done")footer.append(button("Conferir publicação",()=>openRecord("drafts",id,"publish"),"button"))}
   if(v.previous_project_ids?.length){const d=node("details");d.append(node("summary","Versões anteriores"));for(const old of v.previous_project_ids)d.append(button(old.slice(0,8),()=>openRecord("projects",old,"assembly",id)));p.append(d)}
  }else if(step==="publish"&&linked){projectPanel(p,linked,"publish",live,id,v)}
  if(footer.childNodes.length)p.append(footer);
 }else if(collection==="projects"){
  const mode=requestedStep==="publish"&&v.status==="done"?"publish":"assembly";const tabs=node("div",null,"steps");tabs.append(button("Montagem",()=>{if(mayLeave())return openRecord(collection,id,"assembly",origin)},"step"+(mode==="assembly"?" current":"")));const pub=button("Publicar",()=>{if(mayLeave())return openRecord(collection,id,"publish",origin)},"step"+(mode==="publish"?" current":""));pub.disabled=v.status!=="done";tabs.append(pub);p.append(tabs);projectPanel(p,v,mode,live,origin);
 }else{
  p.append(node("p",v.status||v.sync_state||""));
  if(live.online&&collection==="media"&&v.status==="done")fileActions(p,"media",id,v.format==="mp4"?"video/mp4":"audio/mpeg",v.title);
  if(live.online&&collection==="narrations"&&v.status==="done")fileActions(p,"narration",id,"audio/mpeg",v.title);
  details(p,v);
 }
}
function projectPanel(p,v,mode,live,origin,draft=null){
 if(mode==="assembly"){timelineEditor(p,v);if(live.online&&v.has_preview){const preview=node("div");preview.append(node("h3","Prévia completa"));fileActions(preview,"preview",v.id,"video/mp4",v.title);p.append(preview)}
 if(["ready","done"].includes(v.status))p.append(button("Renderizar vídeo no PC",()=>{if(dirty)throw Error("Salve os cortes antes de renderizar.");return requestJob("render",v.id)},"button"));return;}
 if(v.publication||draft){const description=[v.publication?.description,v.publication?.hashtags].filter(Boolean).join(" ")||draft?.description||draft?.plan?.description||"";p.append(node("h3","Descrição e hashtags"),node("p",description),button("Copiar descrição",()=>navigator.clipboard.writeText(description)))}
 if(live.online){p.append(node("h3","Vídeo final"));fileActions(p,"video",v.id,"video/mp4",v.title);if(v.publication?.has_cover){const cover=node("div");cover.append(node("h3","Capa de publicação"));fileActions(cover,"publication_cover",v.id,"image/jpeg",v.title);p.append(cover)}else if(draft?.has_cover){const cover=node("div");cover.append(node("h3","Capa recebida"));fileActions(cover,"draft_cover",draft.id,"image/jpeg",draft.title);p.append(cover)}}
 if(!live.online)p.append(node("p","Ligue o PC para acessar os arquivos."));
 if(!v.ready)p.append(button("Pronto para publicar",()=>requestJob("mark_ready",v.id),"button"));else p.append(node("p","Pronto para publicar"));
}
async function renderJobs(){const data=await api("/jobs"),list=node("div",null,"list");list.id="jobsList";root.append(node("p","Fila persistente, atualizada automaticamente a cada 5 segundos."),list);for(const j of data.items)showJob(list,j,true)}
function fileActions(container,kind,id,mime,title){
 const uri="/api/v1/local-files/"+encodeURIComponent(kind)+"/"+encodeURIComponent(id);
 const actions=node("div",null,"actions");
 const download=node("a","Baixar","button quiet");download.href=uri+"?download=1";download.download="";
 actions.append(button("Visualizar",async()=>{
  const old=container.querySelector(".localPreview");if(old){old.remove();return}
  const st=await api("/local-files/status");if(!st.online)throw Error("PC offline ou acesso remoto desativado.");
  const wrap=node("div",null,"localPreview");const player=node(mime.startsWith("image/")?"img":mime.startsWith("audio/")?"audio":"video");
  if(player.tagName==="IMG")player.alt=title||"Capa";else{player.controls=true;player.preload="metadata";if(player.tagName==="VIDEO")player.playsInline=true;}
  player.src=uri;player.onerror=()=>{$("status").textContent="Arquivo indisponível ou conexão interrompida. Confira o Studio local.";};
  wrap.append(player,button("Fechar",()=>wrap.remove()));container.append(wrap);
 }),download);container.append(actions);
}
async function renderLocalFiles(){
 const st=await api("/local-files/status");
 if(!st.online){root.append(node("p","Worker local offline ou acesso remoto desativado. Abra o Studio no PC e ative Integração ChatGPT/MCP → Acesso remoto a arquivos."));return;}
 root.append(node("p","Conexão privada ativa. Arquivos permanecem no seu computador; a transmissão ocorre somente quando você visualiza ou baixa."));
 const data=await api("/local-files?offset="+offset),list=node("div",null,"list");root.append(list);
 const labels={preview:"Prévia da montagem",video:"Vídeo final",draft_cover:"Capa do rascunho",publication_cover:"Capa de publicação",narration:"Narração",media:"Mídia base"};
 for(const f of data.items){const c=item(list,f.title,(labels[f.kind]||f.kind)+" · "+(f.size/1048576).toFixed(1)+" MB");fileActions(c,f.kind,f.id,f.mime,f.title)}
 if(!data.items.length)list.append(node("p","Nenhum arquivo disponível."));
 const actions=node("div",null,"actions");if(offset)actions.append(button("Anterior",async()=>{offset-=100;await render()}));if(data.more)actions.append(button("Próxima",async()=>{offset+=100;await render()}));root.append(actions);
}
async function renderAssets(){const st=await api("/assets/status");root.append(node("p",st.enabled?"Armazenamento privado: "+Math.round(st.bytes/1048576)+" MB de "+Math.round(st.quota/1048576)+" MB.":"R2 ainda não conectado ao Worker. O restante do Studio continua disponível."));
 if(st.enabled){const p=node("div",null,"panel");root.append(p);p.append(node("h2","Enviar arquivo"));const f=field(p,"Arquivo");f.type="file";f.accept="image/png,image/jpeg,image/webp,audio/mpeg,audio/wav,video/mp4";const draft=field(p,"ID do rascunho (para capa)");draft.id="assetDraft";const a=field(p,"Confirme que possui autorização para armazenar este arquivo.");a.type="checkbox";a.parentElement.className="check";const progress=node("p");p.append(progress,button("Enviar ao R2",async()=>{const file=f.files[0];if(!file||!a.checked)throw Error("Selecione o arquivo e confirme autorização.");const mime=file.type||({"mp3":"audio/mpeg","mp4":"video/mp4","wav":"audio/wav","jpg":"image/jpeg","png":"image/png","webp":"image/webp"})[file.name.split(".").pop().toLowerCase()];const x=await send("/assets","POST",{name:file.name,mime,size:file.size,draft_id:draft.value.trim()||null,authorized:true});try{for(let i=0,pos=0;pos<file.size;i++,pos+=x.chunk){await api("/assets/"+x.id+"/parts/"+(i+1),{method:"PUT",body:file.slice(pos,pos+x.chunk)});progress.textContent="Enviando: "+Math.round(Math.min(file.size,pos+x.chunk)*100/file.size)+"%"}await send("/assets/"+x.id+"/finish","POST",{});await render()}catch(e){progress.textContent="Envio interrompido. Você pode excluir o upload incompleto e tentar novamente.";throw e}},"button"))}
 const list=node("div",null,"list");root.append(list);const data=await api("/assets");for(const x of data.items){const c=item(list,x.name,x.status+" · "+(x.size/1048576).toFixed(1)+" MB"+(x.draft_id?" · vinculado a rascunho":""));if(x.status==="ready"&&st.enabled){const a=node("a","Baixar","button quiet");a.href="/api/v1/assets/"+x.id+"/file";c.append(a,button("Importar no PC",async()=>{if(confirm("Solicitar importação deste arquivo no PC?")){await send("/assets/"+x.id+"/import","POST",{});$("status").textContent="Importação aguardando aprovação local."}}))}if(st.enabled)c.append(button("Excluir",async()=>{if(confirm("Excluir apenas a cópia na nuvem?")){await api("/assets/"+x.id,{method:"DELETE"});await render()}},"danger"))}
}
$("loginForm").onsubmit=async e=>{e.preventDefault();$("error").textContent="";try{await send("/session","POST",{password:$("password").value});$("password").value="";show(true);await render();await pollJobs()}catch(e){$("error").textContent=e.message}};
$("logout").onclick=async()=>{try{await api("/session",{method:"DELETE"})}finally{show(false)}};
$("refresh").onclick=()=>{if(mayLeave())refreshRecord().catch(e=>$("status").textContent=e.message)};
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>navigate(b.dataset.page).catch(e=>$("status").textContent=e.message));
(async()=>{try{await api("/session");show(true);await render();await pollJobs()}catch{show(false)}})();
setInterval(()=>{if(!$("workspace").hidden){refreshStatus().catch(()=>{});pollJobs().catch(()=>{})}},5000);
`;
export function web(path){
 const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' blob:; media-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
 const [body,type]=path.endsWith(".js")?[js,"text/javascript"]:path.endsWith(".css")?[css+extraCss,"text/css"]:[html,"text/html"];
 return new Response(body,{headers:{...headers,"Content-Type":type+"; charset=utf-8"}});
}
