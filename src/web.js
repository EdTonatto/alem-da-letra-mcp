import {canonicalYoutube} from './media-links.js';
const html=String.raw`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Além da Letra Studio</title><link rel="stylesheet" href="/studio/style.css"><script defer src="/studio/app.js"></script></head><body>
<header><div class="brand"><span class="mark">“</span><div><strong>Além da Letra</strong><small>STUDIO WEB</small></div></div><div id="connection" class="pill">Conectando…</div><button id="logout" class="quiet" hidden>Sair</button></header>
<main><section id="login" class="login panel" hidden><h1>Entre no Studio</h1><p>Use a senha privada do seu MCP. Nenhuma chave é armazenada no navegador.</p><form id="loginForm"><label>Senha do proprietário<input type="password" required autocomplete="current-password" id="password"></label><button>Entrar</button></form></section>
<div id="workspace" hidden>
<aside><nav id="nav"><button data-page="drafts">Criar com IA</button><button data-page="projects">Projetos e vídeos</button><button data-page="media">Biblioteca local</button><button data-page="narrations">Narrações</button><button data-page="ideas">Ideias</button><button data-page="localFiles">Arquivos do PC</button><button data-page="assets">Arquivos cloud (opcional)</button><button data-page="jobs">Fila de tarefas</button><button data-page="usage">Uso</button></nav><p class="muted">Processamento e renderização no seu computador. Use o modo pessoal no PC para executar ordens autenticadas diretamente daqui.</p></aside>
<article><div class="heading"><div><h1 id="heading">Criar com IA</h1><p id="subtitle">Gerencie seus projetos do ChatGPT.</p></div><button class="quiet" id="refresh">Atualizar</button></div><div id="counts" class="counts"></div><div id="status" role="status" aria-live="polite"></div><div id="jobNotice" role="status" aria-live="polite" hidden></div><section id="activity" class="panel" hidden></section><section id="content"></section></article>
</div><p id="error" role="alert"></p></main></body></html>`;
const css=String.raw`*{box-sizing:border-box} [hidden]{display:none!important}:root{color-scheme:dark;--bg:#101113;--panel:#1b1d20;--line:#34373b;--ink:#f2f3f5;--muted:#a6a9af;--accent:#eea86d}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,sans-serif}header{display:flex;align-items:center;gap:14px;padding:16px 26px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:1}.brand{display:flex;align-items:center;gap:12px;margin-right:auto}.brand strong{font-size:19px}.brand small{display:block;letter-spacing:2px;font-size:10px;color:var(--muted)}.mark{font:700 48px/1 Georgia;color:var(--accent)}.pill{font-size:12px;border:1px solid var(--line);padding:6px 10px;border-radius:30px}.online{color:#80e1b4}main{max-width:1440px;margin:auto;padding:24px}#workspace{display:grid;grid-template-columns:225px minmax(0,1fr);gap:28px}aside{padding-right:20px;border-right:1px solid var(--line)}nav{display:grid;gap:6px}nav button{text-align:left;background:transparent;color:var(--muted);border:0}nav button.active{background:#332821;color:var(--accent)}article{min-width:0}.heading{display:flex;justify-content:space-between;align-items:center;gap:12px}.heading h1,h1{margin:0;font-size:28px;line-height:1.2}.heading p,p{margin:8px 0 14px;color:var(--muted)}.panel,.item,.count{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}.login{max-width:460px;margin:12vh auto}.counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.count strong{font-size:23px}.count small{display:block;color:var(--muted)}.list{display:grid;gap:10px}.item{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.item>div{flex:1;min-width:200px}.item h3{font-size:16px;margin:0;overflow-wrap:anywhere}.item p{font-size:13px;margin:4px 0 0;overflow-wrap:anywhere}button,.button{font:inherit;font-weight:600;color:#25170c;background:var(--accent);border:1px solid transparent;padding:10px 15px;border-radius:8px;cursor:pointer;text-decoration:none;display:inline-block}button:disabled{opacity:.5;cursor:not-allowed}.quiet{color:var(--ink);border-color:var(--line);background:transparent}.danger{color:#f6a29e;background:transparent;border-color:#724340}label{display:grid;gap:5px;margin:12px 0;color:var(--muted)}input,textarea,select{font:inherit;width:100%;min-width:0;background:#121315;color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px}textarea{min-height:120px;resize:vertical}textarea.code{font-family:monospace;min-height:220px}input[type=checkbox]{width:auto}.check{display:flex;align-items:center;gap:8px}.actions{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}.localPreview{width:100%;display:grid;gap:8px;margin-top:12px}.localPreview video,.localPreview img{width:100%;max-width:480px;max-height:65vh;object-fit:contain;background:#090909;border-radius:8px}.localPreview audio{width:100%;max-width:480px}.muted,#subtitle{color:var(--muted);font-size:13px}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:450px;overflow:auto;background:#111;padding:12px;border-radius:8px}#activity{margin:12px 0}#jobNotice{padding:12px;border:1px solid var(--accent);border-radius:8px;margin:12px 0;color:var(--ink);background:#26211d}progress{width:100%;accent-color:var(--accent);height:12px}.cutrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px}.cutrow label{margin:4px 0}.cutrow input{padding:6px}.step.done{color:#80e1b4;border-color:#426b58}.segment-player{background:#151619;border:1px solid var(--line);border-radius:8px;padding:10px;margin:10px 0}.segment-player .actions{margin:0;align-items:center}.segment-player p{margin:4px 0}.caption-editor{background:#151619;border:1px solid var(--line);border-radius:10px;padding:12px}.caption-example{height:170px;max-width:320px;margin:12px auto;background:linear-gradient(145deg,#252637,#101012);border:1px solid var(--line);border-radius:8px;display:flex;align-items:stretch;justify-content:center}.caption-example[data-theme=arcade]{background:#24365c}.caption-example[data-theme=minimal]{background:#252525}.caption-sample{font-weight:800;text-align:center;color:#fff;text-shadow:0 2px 4px #000;align-self:flex-end;padding:12px;line-height:1.1}.caption-sample.middle{align-self:center}.caption-sample.top{align-self:flex-start}.caption-sample.pop{transform:scale(1.05)}.caption-sample.highlight span:first-child{background:#332b47;border-radius:4px}.media-track{border:1px solid var(--line);border-radius:9px;padding:12px;margin:10px 0}.media-track .check{margin:0}.media-track p{margin:5px 0}.media-track a{display:inline-block;margin:5px 12px 5px 0}.media-track a[hidden]{display:none}.media-track button{margin-top:5px}.timelineCard{border-top:1px solid var(--line);padding:12px 0}details{margin:12px 0}summary{cursor:pointer;color:var(--accent)}#error,#status{color:#f6a29e;white-space:pre-wrap;margin:8px 0}.steps{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}.step{font-size:13px;border:1px solid var(--line);padding:8px;border-radius:8px}.step.current{color:var(--accent);border-color:var(--accent)}@media(max-width:720px){header{padding:12px;gap:8px}.brand strong{font-size:15px}.pill{font-size:10px}main{padding:14px}#workspace{display:block}aside{padding:0;border:0}aside p{display:none}nav{display:flex;overflow-x:auto;gap:5px;padding-bottom:12px}nav button{white-space:nowrap}.heading h1{font-size:22px}.counts{gap:6px}.count{padding:10px}.item{padding:13px}.item>div{min-width:130px}.panel{padding:13px}}`;
const js=String.raw`"use strict";
${canonicalYoutube.toString()}
const $=id=>document.getElementById(id), root=$("content"), names={drafts:"Criar com IA",projects:"Projetos e vídeos",media:"Biblioteca local",narrations:"Narrações",ideas:"Ideias",localFiles:"Arquivos do PC",assets:"Arquivos cloud",jobs:"Fila de tarefas",usage:"Uso"};
let page="drafts",offset=0,selection=null,automation={},online=false,knownJobs=null,polling=false;
const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=String(txt);if(cls)n.className=cls;return n};
function button(txt,fn,cls="quiet"){const b=node("button",txt,cls);b.type="button";b.onclick=async()=>{b.disabled=true;try{$("status").textContent="";await fn()}catch(e){$("status").textContent=e.message}finally{b.disabled=false}};return b}
async function api(path,opts={}){const r=await fetch("/api/v1"+path,{credentials:"same-origin",...opts});if(!r.ok){if(r.status===401){show(false);throw Error("Sessão expirada; entre novamente.")}const v=await r.json().catch(()=>({}));throw Error(v.error||"HTTP "+r.status)}return r.json()}
const send=(path,method,body)=>api(path,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
function show(active){$("login").hidden=active;$("workspace").hidden=!active;$("logout").hidden=!active;if(!active){stopAudio();$("connection").textContent="Não autenticado";root.replaceChildren();$("password").value="";knownJobs=null;$("activity").hidden=true;$("jobNotice").hidden=true}}
function field(parent,label,type="input",value=""){const l=node("label",label),el=node(type);el.value=value??"";l.append(el);parent.append(l);return el}
function details(parent,value){const d=node("details");d.append(node("summary","Dados completos"),node("pre",JSON.stringify(value,null,2)));parent.append(d)}
function item(list,title,sub){const card=node("div",null,"item"),body=node("div");body.append(node("h3",title),node("p",sub));card.append(body);list.append(card);return card}
async function refreshStatus(){const s=await api("/status");automation=s.automation||{};online=s.online;$("connection").textContent=s.online?(automation.personal?"PC · modo pessoal":"PC · supervisionado"):"PC offline";$("connection").classList.toggle("online",s.online);$("counts").replaceChildren();for(const [k,label] of [["drafts","Rascunhos"],["projects","Projetos"],["media","Mídias"]]){const c=node("div",null,"count");c.append(node("strong",s.counts[k]||0),node("small",label));$("counts").append(c)}}
async function navigate(p){page=p;offset=0;selection=null;await render()}
async function render(){stopAudio();selection=null;root.replaceChildren();$("heading").textContent=names[page];$("subtitle").textContent=page==="drafts"?"Roteiro → mídias → narração → montagem → publicar. A execução acontece no PC.":"Metadados disponíveis mesmo com o PC desligado. Arquivos exigem o PC conectado.";document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));await refreshStatus();
 if(page==="localFiles")return renderLocalFiles();if(page==="assets")return renderAssets();if(page==="jobs")return renderJobs();if(page==="usage"){const v=await api("/usage/main").catch(()=>null);root.append(node("pre",v?JSON.stringify(v.summary,null,2):"Ainda sem dados de uso."));return}
 if(page==="drafts")root.append(button("Novo projeto",createDraft,"button"));
 if(page==="ideas")root.append(button("Nova ideia",createIdea,"button"));
 const data=await api("/"+page+"?limit=50&offset="+offset),list=node("div",null,"list");root.append(list);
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
 const paid=["narration","prepare"].includes(kind);
 if(paid&&!confirm((kind==="narration"?"Gerar narração com a voz configurada (pode consumir créditos HeyGen)?":"Preparar a montagem (pode consumir créditos GPT)?")+(automation.personal?"":" O PC pedirá aprovação.")))return;
 if(kind==="mark_ready"&&!confirm("Marcar versão renderizada como pronta para publicar? Nenhuma postagem será feita."))return;
 queued(await send("/jobs","POST",{kind,id}));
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
 if(controls&&["error","rejected"].includes(j.status)&&["media_download","media_download_corrected","media_link","narration","prepare","render","timeline_edit","mark_ready","preview","caption_edit"].includes(j.kind))c.append(button("Tentar novamente",async()=>{if(confirm("Repetir esta tarefa? Narração e montagem podem consumir créditos novamente."))queued(await send("/jobs/"+j.id+"/retry","POST",{}))}));
 const project=j.result?.project_id,draft=j.result?.draft_id;
 if(project||draft)c.append(button("Abrir resultado",()=>openRecord(project?"projects":"drafts",project||draft)));
}
async function pollJobs(){
 if(polling||$("workspace").hidden)return;polling=true;
 try{
  const data=await api("/jobs"),items=data.items,statusBox=$("activity");
  const changed=knownJobs?items.filter(j=>terminal(j)&&knownJobs.has(j.id)&&knownJobs.get(j.id)!==j.status):[];
  knownJobs=new Map(items.map(j=>[j.id,j.status]));
  if(changed.length){const box=$("jobNotice");box.hidden=false;box.replaceChildren(node("strong",changed.map(j=>j.title+" — "+labels[j.status]).join(" · ")),node("p","Atualize o registro para ver o resultado sem perder edições em andamento."),button("Atualizar registro",()=>selection?openRecord(selection.collection,selection.id):render()),button("Dispensar",async()=>{box.hidden=true}))}
  const active=items.filter(j=>!terminal(j));statusBox.hidden=!active.length||page==="jobs";statusBox.replaceChildren();
  if(active.length){statusBox.append(node("h3","Produção · "+active.length+" tarefa(s)"),...(online?[]:[node("p","PC offline: as ordens permanecem na fila.")]));for(const j of active.slice(0,5))showJob(statusBox,j);if(active.length>5)statusBox.append(button("Ver fila completa",()=>navigate("jobs")))}
  if(page==="jobs"&&!selection&&$("jobsList")){const list=$("jobsList");list.replaceChildren();for(const j of items)showJob(list,j,true)}
 }finally{polling=false}
}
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
 const settings=JSON.parse(JSON.stringify(v.caption_settings)),isQuiz=v.video_type==="quiz";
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
 const edit=v.edit?JSON.parse(JSON.stringify(v.edit)):v.timeline?{timeline:JSON.parse(JSON.stringify(v.timeline))}:null;
 if(!edit){panel.append(node("p","Aguarde a preparação ou atualização do PC."));return;}
 captionEditor(panel,v,edit);
 const sources=v.audio_sources||{};if(!v.audio_sources&&!v.caption_settings)panel.append(node("p","Atualize o Studio PC e sincronize para ouvir os trechos e configurar legendas.","muted"));
 let sourceShift=false,shiftCheck;
 if(edit.timeline){
  for(const [i,s] of edit.timeline.segments.entries()){
   const c=node("div",null,"timelineCard");c.append(node("strong",(i+1)+" · "+(s.type==="music"?"Música "+(s.music_track||"A"):"Narração")+" · "+(s.output_start??"")+" – "+(s.output_end??"")+" s"));
   const r=node("div",null,"cutrow");const begin=numeric(r,"Origem início (s)",s,"start"),finish=numeric(r,"Origem fim (s)",s,"end"),bed=numeric(r,"Fundo musical (s)",s,"music_start");c.append(r);
   const src=sources[s.type==="music"?(s.music_track||"A"):"narration"];
   segmentPlayer(c,src,()=>[s.start,s.end],s.type==="music"?"Ouvir trecho":"Ouvir narração");
   if(s.type==="narration")segmentPlayer(c,sources[s.music_track||"A"],()=>[s.music_start,s.music_start+(s.output_end-s.output_start||s.end-s.start)],"Ouvir fundo musical");
   if(src){const fine=node("div",null,"actions");for(const d of [-.5,-.1,.1,.5])fine.append(button((d>0?"+":"")+d+" s",async()=>{stopAudio();const shift=Math.max(-s.start,d);s.start=Math.round((s.start+shift)*1000)/1000;s.end=Math.round((s.end+shift)*1000)/1000;if(s.type==="music")s.music_start=s.start;begin.value=s.start;finish.value=s.end;bed.value=s.music_start;sourceShift=true;if(shiftCheck)shiftCheck.checked=true}));c.append(fine)}

   if(s.captions?.length){const d=node("details");d.append(node("summary","Legendas do segmento"));for(const cue of s.captions){const f=field(d,"Legenda","input",cue.text);f.oninput=()=>cue.text=f.value;if(cue.translation_pt!=null){const t=field(d,"Tradução","input",cue.translation_pt);t.oninput=()=>cue.translation_pt=t.value}}c.append(d)}
   panel.append(c);
  }
  const label=node("label","Ajuste manual de origem mantendo os tempos de saída","check"),check=node("input");check.type="checkbox";shiftCheck=check;check.checked=sourceShift;check.onchange=()=>sourceShift=check.checked;label.prepend(check);panel.append(label);
 }else if(edit.tracks){for(const t of edit.tracks){const c=node("div",null,"timelineCard"),r=node("div",null,"cutrow");c.append(node("strong",t.track_id+" · "+(t.title||"")));numeric(r,"Duração (s)",t,"duration");numeric(r,"Início áudio (s)",t,"source_start",true);numeric(r,"Início vídeo (s)",t,"clip_start",true);c.append(r);segmentPlayer(c,sources[t.track_id],()=>[t.source_start,t.source_start+t.duration]);panel.append(c)}}
 else if(edit.cuts){for(const [key,t] of Object.entries(edit.cuts)){const c=node("div",null,"timelineCard"),r=node("div",null,"cutrow");c.append(node("strong",key+" · "+t.asset));numeric(r,"Início (s)",t,"start");numeric(r,"Duração (s)",t,"length");numeric(r,"Pausa (s)",t,"hold",true);c.append(r);segmentPlayer(c,sources[t.asset],()=>[t.start,t.start+t.length]);panel.append(c)}}
 panel.append(button("Salvar cortes e legendas no PC",async()=>queued(await send("/timeline","POST",{id:v.id,revision:v.revision,edit:{...edit,source_shift:sourceShift}})),"button"),button("Gerar prévia da montagem salva",async()=>{if(confirm("Gerar prévia completa no PC (pode demorar tanto quanto uma renderização)? Salve os cortes antes."))queued(await send("/preview","POST",{id:v.id,revision:v.revision}))}));
}

async function openRecord(collection,id){stopAudio();const v=await api("/"+collection+"/"+id);page=collection;selection={collection,id};$("activity").hidden=true;$("heading").textContent=names[collection];root.replaceChildren(button("Voltar",render));const p=node("div",null,"panel");root.append(p);p.append(node("h2",v.title||id),node("p",v.sync_state||v.status||"Registro cloud"));
 if(collection==="drafts"){const steps=node("div",null,"steps");for(const [i,k] of ["Roteiro","Mídias","Narração","Montagem"].entries())steps.append(node("span",(i+1)+". "+k,"step"+((i===0&&!v.wizard_step)||(["plan","media","voice","assembly"].indexOf(v.wizard_step)===i)?" current":"")));p.append(steps);if(!automation.production_version)p.append(node("p","Atualize o Studio PC para liberar downloads, edição e prévias remotas."));
 const desc=field(p,"Descrição e hashtags","textarea",v.description||v.plan?.description||"");let script,voice;if(["meaning","sample"].includes(v.kind)){script=field(p,"Roteiro","textarea",v.script||v.plan?.script||"");voice=field(p,"Narração limpa","textarea",v.narration||v.plan?.narration||"")}
 p.append(button("Salvar edição",async()=>{const patch={revision:v.cloud_revision};if(desc.value!==(v.description||v.plan?.description||""))patch.description=desc.value;if(script&&script.value!==(v.script||v.plan?.script||""))patch.script=script.value;if(voice&&voice.value!==(v.narration||v.plan?.narration||""))patch.narration=voice.value;if(Object.keys(patch).length===1)throw Error("Nenhuma alteração.");await send("/drafts/"+id,"PATCH",patch);await openRecord(collection,id)},"button"));
 const tracks=v.tracks||v.plan?.tracks||[];p.append(node("h3","Mídias a conferir"));const choicesDownload=[];
 for(const t of tracks){
  const box=node("div",null,"media-track"),linked=Boolean(v.selection?.[t.id]);
  const l=node("label",t.title+" · "+t.artist+(linked?" · vinculada":""),"check"),c=node("input");c.type="checkbox";l.prepend(c);box.append(l);
  const input=field(box,"Link do YouTube","input",t.youtube_url||"");input.type="url";input.placeholder="Cole o link correto do vídeo";input.disabled=linked;
  const hint=node("p",null,"muted"),source=node("a","Abrir referência","muted");source.target="_blank";source.rel="noopener noreferrer";
  const save=button("Salvar link",async()=>{
   const url=canonicalYoutube(input.value);if(!url)throw Error("Informe um link HTTPS de um vídeo do YouTube.");
   const job=await send("/media-link","POST",{id:v.id,track_id:t.id,url});
   if(job.id)queued(job);else $("status").textContent=job.message||"Link já salvo.";
   hint.textContent="Link enviado ao PC. Você também pode solicitar o download com este endereço.";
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
  p.append(button("Baixar mídias selecionadas no PC",async()=>{if(!check.checked)throw Error("Confirme a autorização.");const selected=choicesDownload.filter(x=>x.checkbox.checked&&!x.checkbox.disabled);if(!selected.length)throw Error("Marque uma faixa com link válido. Você pode colar ou corrigir o endereço acima.");const ids=selected.map(x=>x.id),links=Object.fromEntries(selected.filter(x=>canonicalYoutube(x.input.value)!==x.original).map(x=>[x.id,x.input.value]));const data=await send("/media-downloads","POST",{id:v.id,tracks:ids,links,format:format.value,quality:quality.value,authorized:true});if(!knownJobs)knownJobs=new Map();for(const j of data.items)knownJobs.set(j.id,j.status);$("status").textContent=data.items.length+" download(s) na fila local.";await pollJobs()},"button"));
 }
 if(v.local_revision&&tracks.every(t=>t.id)&&tracks.length){const selectPanel=node("details");selectPanel.append(node("summary","Conferir mídias e narração do Wizard"));selectPanel.open=true;
 const media=(await api("/media?limit=100")).items,voices=(await api("/narrations?limit=100")).items,choices={};
 for(const t of tracks){const select=field(selectPanel,t.id+" · "+t.title,"select");select.append(new Option("Não selecionada",""));for(const m of media.filter(m=>m.status==="done"))select.append(new Option(m.title+" ("+m.format+")",m.id));select.value=v.selection?.[t.id]||"";choices[t.id]=select}
 const voiceSelect=field(selectPanel,"Narração concluída","select");voiceSelect.append(new Option("Não selecionada",""));for(const n of voices.filter(n=>n.status==="done"))voiceSelect.append(new Option(n.title,n.id));voiceSelect.value=v.narration_job||"";
 const stage=field(selectPanel,"Etapa a salvar","select");for(const [k,t] of [["media","Mídias"],["voice","Narração"],["assembly","Montagem"]])stage.append(new Option(t,k));stage.value=v.wizard_step==="voice"?"assembly":v.wizard_step==="assembly"?"assembly":"voice";if(v.kind==="ranking"&&v.wizard_step!=="assembly")stage.value="assembly";
 selectPanel.append(button("Salvar seleção e avançar",async()=>{const media=Object.fromEntries(Object.entries(choices).filter(([k,s])=>s.value).map(([k,s])=>[k,s.value]));queued(await send("/wizard/bind","POST",{id:v.id,revision:v.local_revision,media,narration_job:voiceSelect.value||null,step:stage.value}))}));p.append(selectPanel);}
 const actions=node("div",null,"actions");if(v.kind!=="ranking"){const narration=button("Gerar narração no PC",()=>requestJob("narration",id));narration.disabled=!["voice","assembly"].includes(v.wizard_step);actions.append(narration)}const prepare=button("Preparar montagem no PC",()=>requestJob("prepare",id));prepare.disabled=v.wizard_step!=="assembly";actions.append(prepare,button("Abrir montagem vinculada",async()=>{if(!v.project_id)throw Error("Prepare a montagem primeiro.");await openRecord("projects",v.project_id)}));p.append(actions);
 }else if(collection==="projects"){timelineEditor(p,v);if(v.publication){p.append(node("h3","Pronto para publicar"),node("p",[v.publication.description,v.publication.hashtags].filter(Boolean).join(" ")));p.append(button("Copiar descrição",()=>navigator.clipboard.writeText([v.publication.description,v.publication.hashtags].filter(Boolean).join(" "))))}if(["ready","done"].includes(v.status))p.append(button("Renderizar no PC e conferir vídeo",()=>requestJob("render",id)));if(v.status==="done"&&!v.ready)p.append(button("Pronto para publicar",()=>requestJob("mark_ready",id),"button"))}
 const live=await api("/local-files/status").catch(()=>({online:false}));
 if(live.online){
  if(collection==="drafts"&&v.has_cover)fileActions(p,"draft_cover",id,"image/jpeg",v.title);
  if(collection==="projects"&&v.has_preview){const preview=node("div");preview.append(node("h3","Prévia completa da montagem"));fileActions(preview,"preview",id,"video/mp4",v.title);p.append(preview)}
  if(collection==="projects"&&v.status==="done"){fileActions(p,"video",id,"video/mp4",v.title);if(v.publication?.has_cover){const cover=node("div");cover.append(node("h3","Capa de publicação"));fileActions(cover,"publication_cover",id,"image/jpeg",v.title);p.append(cover);}}
  if(collection==="media"&&v.status==="done")fileActions(p,"media",id,v.format==="mp4"?"video/mp4":"audio/mpeg",v.title);
  if(collection==="narrations"&&v.status==="done")fileActions(p,"narration",id,"audio/mpeg",v.title);
 }
 details(p,v);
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
$("refresh").onclick=()=>render().catch(e=>$("status").textContent=e.message);
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>navigate(b.dataset.page).catch(e=>$("status").textContent=e.message));
(async()=>{try{await api("/session");show(true);await render();await pollJobs()}catch{show(false)}})();
setInterval(()=>{if(!$("workspace").hidden){refreshStatus().catch(()=>{});pollJobs().catch(()=>{})}},5000);
`;
export function web(path){
 const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' blob:; media-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
 const [body,type]=path.endsWith(".js")?[js,"text/javascript"]:path.endsWith(".css")?[css,"text/css"]:[html,"text/html"];
 return new Response(body,{headers:{...headers,"Content-Type":type+"; charset=utf-8"}});
}
