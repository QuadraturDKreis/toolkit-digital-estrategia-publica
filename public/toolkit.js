import {meetingEnabled,cards,esc,icon,stageHref,copyText} from './shared.js';
import {header,hero,progressPanel,catalogue,footer} from './home.js';
import {createData,progressFor} from './model.js';
import {askAccess,showPrivacy} from './access.js';
import {renderEditor} from './editor.js';
import {stagePage,setPromptVariant} from './stage.js';
import {renderIssues,renderPreview} from './reviews.js';
import {buildReport,downloadReport} from './export.js';

import {openMeeting,clearMeeting} from './governance.js';

import {openStudio, resetStudio} from './studio.js';
import {example} from './portfolio.js';
const examplePlan=example();
function studio(start,stage,code){
 const original=data;
 openStudio({data,title,local,started:!!mode,id:strategyId||'local',account:accountAllowed(),example:examplePlan,
 call:body=>api('workspace','POST',{...body,consentVersion}),
 login:accountClick,
 replace:next=>{if(!mode||original!==data)throw Error('Confira a estratégia ativa.');data=next;notifyChange();render()}
 },start,stage,code)
}
const main=document.querySelector('#main');
const local=document.body.dataset.localInstall==='1';
const consentVersion='2026-12-14';
let data=createData(), title='Minha estratégia de IA', mode=null, user=null, strategyId=null, revision=0;
let dirty=0, persisted=0, saveTimer, saving=null, saveError='', conflict=false;
let sessionKnown=false, resources=[], auditPrompt='', filter=-1, severity='todas', toastTimer, accountLoad=0, accessPending=false;
let currentStage=1;
let openIntent=0, creating=false, pendingCreate=null;
const tabKey='estrategia-ia:conta:v1';
const memory={get(){try{return JSON.parse(sessionStorage.getItem(tabKey)||'null')}catch{return null}},set(id){try{sessionStorage.setItem(tabKey,JSON.stringify({version:consentVersion,user:user?.id,id}))}catch{}},clear(){try{sessionStorage.removeItem(tabKey)}catch{}}};
function toast(message){const node=document.querySelector('#toast');node.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{node.textContent=''},4800)}
function go(url){if(location.hash===url)render();else location.hash=url}
function theme(value){document.documentElement.dataset.theme=value;document.querySelectorAll('[data-action="theme"]').forEach(b=>{b.innerHTML=icon(value==='dark'?'Sun':'Moon');b.setAttribute('aria-label',value==='dark'?'Ativar modo claro':'Ativar modo escuro')})}
function currentTheme(){try{return localStorage.getItem('estrategia:theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch{return 'light'}}
function hashParts(){try{return location.hash.replace(/^#/,'').split('/').map(decodeURIComponent)}catch{return ['inicio']}}
function pageName(){return hashParts()[0]||'inicio'}
function progress(){return progressFor(data)}
function saveLabel(){return mode==='guest'?'Rascunho temporário nesta aba':saveError||((saving||dirty!==persisted)?'Salvamento em andamento…':'Salvo na conta')}
function paintStatus(){
 document.querySelectorAll('[data-save-status],#stage-save-status').forEach(el=>el.textContent=saveLabel());
 const box=document.querySelector('#save-alert');
 if(box){box.hidden=!saveError;if(saveError)box.innerHTML=esc(saveError)+' '+(conflict?'<button class="btn" data-action="save-copy">Salvar como nova estratégia</button><button class="btn" data-action="reload-record">Reabrir versão da conta</button>':'<button class="btn" data-action="retry-save">Tentar salvar</button>')+' <a href="#rascunho">Exportar rascunho</a>'}
}
function notifyChange(){
 dirty++;if(mode==='account'&&!conflict){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{void flush()},650)}
 const p=progress();
 document.querySelectorAll('[data-percent]').forEach(e=>e.textContent=p.percent+'%');
 document.querySelectorAll('[data-completed]').forEach(e=>e.textContent=p.completed);
 document.querySelectorAll('[data-stage-progress]').forEach(e=>{const s=p.stages[currentStage-1];e.textContent=s.percent+'%'});
 document.querySelectorAll('[data-stage-status]').forEach(e=>{const s=p.stages[currentStage-1];e.textContent=({partial:'Em andamento',completed:'Concluído',empty:'A iniciar'})[s.status]});
 document.querySelectorAll('.meter').forEach(el=>{el.setAttribute('aria-valuenow',p.percent);if(el.firstElementChild)el.firstElementChild.style.width=p.percent+'%'});
 paintStatus();
}
async function api(path,method='GET',body){
 const r=await fetch('/api/'+path,{method,credentials:'same-origin',cache:'no-store',headers:{...(path!=='session'&&user?{'X-Toolkit-Account':user.id}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const json=await r.json().catch(()=>null);if(!json||typeof json!=='object')throw Object.assign(new Error('O serviço retornou uma resposta incompleta. Tente novamente.'),{status:r.ok?503:r.status});if(!r.ok)throw Object.assign(new Error(json.error||'Serviço indisponível. Tente novamente.'),{status:r.status});return json;
}
async function getSession(){if(local){sessionKnown=true;return}try{const result=await api('session');user=result.user;sessionKnown=true}catch{sessionKnown=false}}
async function flush(){
 clearTimeout(saveTimer);if(saving)return saving;
 if(mode!=='account'||!strategyId||dirty===persisted)return true;
 if(conflict)return false;
 const id=strategyId;
 saving=(async()=>{while(dirty!==persisted&&mode==='account'&&strategyId===id){
  const now=dirty;try{const result=await api('strategies/'+encodeURIComponent(id),'PUT',{title,data,revision,consentVersion});revision=result.revision;persisted=now;saveError=''}
  catch(error){conflict=error.status===409;saveError=conflict?'Outra sessão alterou esta estratégia. Seu rascunho continua nesta aba.':('O rascunho ainda está nesta aba. '+error.message);return false}
 }return true})();paintStatus();try{return await saving}finally{saving=null;paintStatus()}
}
function clearWork(){if(mode||accountAllowed()){clearMeeting();resetStudio()}++openIntent;pendingCreate=null;clearTimeout(saveTimer);data=createData();title='Minha estratégia de IA';mode=null;strategyId=null;revision=0;dirty=0;persisted=0;saveError='';conflict=false;memory.clear()}
function applyRecord(record){clearMeeting();if(record.data?.version!==1||!record.data?.stages)throw Error('Versão do documento incompatível.');data=record.data;title=record.title;mode='account';strategyId=record.id;revision=record.revision;dirty=0;persisted=0;conflict=false;saveError='';memory.set(strategyId)}
function askTitle(initial){
 const dlg=document.createElement('dialog');dlg.className='modal-general';dlg.setAttribute('aria-labelledby','name-title');
 dlg.innerHTML='<form method="dialog"><h2 id="name-title">Nome da estratégia</h2><label>Use o nome da organização ou da unidade.<input id="new-title" required maxlength="240" autocomplete="off"></label><div class="actions"><button class="btn primary" value="ok">Confirmar</button><button type="button" class="btn" data-cancel>Cancelar</button></div></form>';document.body.append(dlg);const input=dlg.querySelector('input');input.value=initial;dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();dlg.showModal();input.select();return new Promise(resolve=>dlg.onclose=()=>{const value=dlg.returnValue==='ok'?input.value.trim():null;dlg.remove();resolve(value||null)});
}
async function acceptAccount(){
 if(local){toast('A cópia local funciona no acesso livre.');return false}
 if(!sessionKnown)await getSession();
 if(!sessionKnown){toast('Não foi possível verificar a conta. Tente novamente.');return false}
 if(!user){
  if(mode==='guest'&&dirty&&!confirm('Entrar na conta recarrega a página e encerra este rascunho temporário. Já exportou sua estratégia e deseja continuar?'))return false;
  try{sessionStorage.setItem('estrategia:retorno',consentVersion)}catch{}
  window.open('/signin-with-chatgpt?return_to=%2F%3Fconta%3D1','_top');return false;
 }
 if(mode==='account' && !(await flush()))return false;
 memory.set(mode==='account'?strategyId:null);
 go('#conta');return true;
}
async function start({preferred='guest',target=stageHref(currentStage,'preencher'),accountOnly=false}={}){
 if(accessPending)return;
 if(mode&&!accountOnly){go(target);return}
 accessPending=true;
 try{
  const choice=await askAccess({signedIn:!!user,preferred});
  if(choice==='guest'){
   if(mode==='account'&&!await flush())return;
   if(mode==='account'&& !confirm('Abrir um novo rascunho temporário? Sua estratégia salva pode ser reaberta na conta.'))return;
   if(mode!=='guest'){clearWork();mode='guest'}
   go(target);return;
  }
  if(choice==='account') await acceptAccount();
 }finally{accessPending=false}
}
function accountAllowed(){const known=memory.get();return !local&&user&&(mode==='account'||(known?.version===consentVersion&&known?.user===user.id))}
async function accountClick(){if(local&&mode==='guest'){toast('Você está usando a cópia local. Exporte seu rascunho em Meu rascunho.');return}if(accountAllowed()){go('#conta');return}await start({preferred:'account',accountOnly:true})}
function canLeaveGuest(message){
 return mode!=='guest'||!dirty||confirm(message+' Para manter o rascunho, cancele e escolha “Salvar este rascunho na conta”.');
}
async function chooseRecord(id){
 if(creating){toast('Aguarde a criação da estratégia.');return}
 const intent=++openIntent, initialData=data, initialDirty=dirty;
 if(mode==='account'&&!await flush())return;
 if(intent!==openIntent||!canLeaveGuest('Abrir a estratégia salva encerra o rascunho temporário. Continuar?'))return;
 const record=await api('strategies/'+encodeURIComponent(id));
 if(intent!==openIntent||data!==initialData||dirty!==initialDirty)return;
 applyRecord(record);go('#inicio');toast('Estratégia aberta.');
}
function dateString(stamp){const d=new Date(stamp);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(d)}
async function newAccount(copy=false){
 if(!accountAllowed()){await accountClick();return}
 if(creating)return;
 creating=true;
 const intent=++openIntent, initialData=data, initialDirty=dirty;
 try{
  if(!copy&&mode==='account'&&!await flush())return;
  if(!copy&&!canLeaveGuest('Criar uma estratégia em branco encerra o rascunho temporário. Continuar?'))return;
  const prior=pendingCreate?.origin===initialData&&pendingCreate.copy===copy?pendingCreate:null;
  const name=await askTitle(prior?.payload.title||(copy?title+' (cópia)':'Estratégia de IA'));
  if(!name||intent!==openIntent||data!==initialData||dirty!==initialDirty)return;
  const attempt=prior?.payload.title===name?prior:{
    origin:initialData, dirty:initialDirty, copy,
    payload:{id:crypto.randomUUID(),data:copy?structuredClone(data):createData(),title:name,consentVersion}
  };
  pendingCreate=attempt;
  let saved;
  try{
   const result=await api('strategies','POST',attempt.payload);
   saved={...result,data:attempt.payload.data,title:name};
  }catch(error){
   if(error.status&&error.status!==409&&error.status<500){pendingCreate=null;throw error}
   try{saved=await api('strategies/'+encodeURIComponent(attempt.payload.id))}
   catch{throw Error('A criação ainda não foi confirmada. Confira a lista ou tente novamente com o mesmo nome.')}
  }
  pendingCreate=null;
  if(intent!==openIntent||data!==initialData||dirty!==initialDirty||(copy&&attempt.dirty!==dirty)){
   if(pageName()==='conta')render();
   toast('A estratégia está salva na conta. O rascunho em edição foi preservado.');return;
  }
  applyRecord(saved);go('#inicio');toast(copy?'Cópia salva na sua conta.':'Estratégia criada e salva na sua conta.');
 }finally{creating=false}
}
async function deleteRecord(id,rev){
 if(mode==='account'&&id===strategyId&&!await flush())return;
 if(!confirm('Excluir definitivamente esta estratégia da sua conta?'))return;
 await api('strategies/'+encodeURIComponent(id),'DELETE',{revision:id===strategyId?revision:Number(rev)});
 if(id===strategyId){clearWork();memory.set(null)}render();toast('Estratégia excluída.');
}
function idleEntry(kind){
 return '<section class="panel"><p class="eyebrow">MINHA ESTRATÉGIA</p><h1 class="page-title">'+(kind==='conta'?'Minhas estratégias':kind==='pendencias'?'Pendências':'Meu rascunho')+'</h1><p>'+({conta:'Entre para criar e reabrir estratégias salvas na sua conta.',pendencias:'Ao iniciar um rascunho, você verá aqui os campos e vínculos que precisam de atenção.',rascunho:'Inicie uma estratégia para visualizar o documento, exportar uma cópia e acessar a auditoria.'})[kind]+'</p><button class="btn primary" data-action="'+(kind==='conta'?'account':'start')+'">'+icon(kind==='conta'?'UserRound':'BookOpen')+(kind==='conta'?'Escolher acesso':'Começar estratégia')+'</button></section>';
}
function accountPage(){
 if(!accountAllowed())return idleEntry('conta');
 const seq=++accountLoad;
 queueMicrotask(async()=>{const list=document.querySelector('#account-list');if(!list)return;try{
  const {strategies}=await api('strategies');
  if(seq!==accountLoad||!list.isConnected)return;
  list.innerHTML=strategies.length?strategies.map(s=>'<article class="strategy-row"><div><strong>'+esc(s.title)+'</strong><small>Atualizada em '+esc(dateString(s.updatedAt))+'</small></div><div class="actions"><button class="btn" data-open="'+esc(s.id)+'">Abrir</button><button class="btn danger" aria-label="Excluir '+esc(s.title)+'" data-delete="'+esc(s.id)+'" data-revision="'+Number(s.revision)+'">'+icon('Trash2',17)+'</button></div></article>').join(''):'<div class="empty">Você ainda não criou uma estratégia nesta conta.</div>';
 }catch(e){if(list.isConnected)list.innerHTML='<p role="alert">'+esc(e.message)+'</p><button class="btn" data-action="list-refresh">Tentar novamente</button>'}});
 return '<div class="stage-hero"><div><p class="eyebrow">ESPAÇO DA CONTA</p><h1 class="page-title">Minhas estratégias</h1><p class="intro">Sua conta está conectada. Abra uma estratégia para continuar de onde parou.</p></div><div class="actions"><button class="btn primary" data-action="new">'+icon('Plus')+'Nova estratégia</button><button class="btn" data-action="logout">Sair</button></div></div>'+(mode==='guest'&&dirty?'<div class="info-box">Há um rascunho temporário aberto. <button class="btn" data-action="save-copy">Salvar este rascunho na conta</button></div>':'')+'<div id="account-list" aria-live="polite">Consultando suas estratégias…</div>';
}
function render(){
 let [route,idText,subtab,recordId,fieldKey,rowId]=hashParts();route=route||'inicio';
 if(route==='main'){main.focus();return}
 let html='';const p=progress();
 if(route==='etapa'){
  const id=Number(idText);if(!Number.isInteger(id)||id<1||id>9){go('#etapas');return}currentStage=id;
  const tab=['sobre','canvas','guia','prompt','preencher'].includes(subtab)?subtab:'sobre';
  html=stagePage({id,tab,resources,progress:p,started:!!mode,mode});
 }else if(route==='pendencias')html=mode?renderIssues({data,filter:severity}):idleEntry('pendencias');
 else if(route==='rascunho'){
  html=mode?'<div class="actions" style="margin-bottom:16px"><button class="btn" data-action="end-session">Encerrar preenchimento</button><button class="btn" data-action="rename">'+icon('Pencil',16)+'Renomear estratégia</button><span data-save-status class="save-status"></span></div>'+renderPreview({title,data,auditPrompt}):idleEntry('rascunho');
 }else if(route==='conta')html=accountPage();
 else if(route==='verificar')html=hero(!!mode);
 else if(route==='etapas')html=catalogue(filter,p,true);
 else {route='inicio';html=hero(!!mode)+progressPanel(p,!!mode,title)+catalogue(filter,p)}
 if(['etapa','rascunho','pendencias','conta','etapas'].includes(route))html='<nav class="paths compact" aria-label="Ferramentas da estratégia">'+[['help','Assistente'],['learn','Aprender'],['map','Mapa e qualidade'],['notes','Caderno'],['history','Versões'],['rooms','Oficinas']].map(([key,label])=>'<button data-lab="'+key+'">'+label+'</button>').join('')+'</nav>'+html;
 if(route==='verificar')queueMicrotask(()=>studio('badge',null,idText));
 main.innerHTML='<div id="save-alert" class="save-alert" role="alert" hidden></div>'+html;
 document.querySelectorAll('[data-nav]').forEach(a=>{let hit=a.dataset.nav===(route==='etapa'?'etapas':route);a.classList.toggle('active',hit);if(hit)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const editor=document.querySelector('#editor');
 if(editor&&mode)renderEditor({container:editor,data,stageId:currentStage,recordId,fieldKey,rowId,onChange:notifyChange,onNavigate:({stageId,recordId,fieldKey,rowId})=>go(stageHref(stageId,'preencher',recordId,fieldKey,rowId))});
 paintStatus();
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const action=el.dataset.action;try{
 if(el.dataset.lab){studio(el.dataset.lab,pageName()==='etapa'?currentStage:null);return}
 if(el.matches('.skip')){e.preventDefault();main.focus();return}
 if('filter'in el.dataset){filter=Number(el.dataset.filter);render();document.querySelector('[data-filter="'+filter+'"]')?.focus({preventScroll:true});return}
 if(el.dataset.severity){severity=el.dataset.severity;render();document.querySelector('[data-severity="'+severity+'"]')?.focus({preventScroll:true});return}
 if(el.dataset.open){await chooseRecord(el.dataset.open);return}
 if(el.dataset.delete){await deleteRecord(el.dataset.delete,el.dataset.revision);return}
 switch(action){
 case 'meeting':if(meetingEnabled)openMeeting(el);break;
 case 'theme':{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('estrategia:theme',next)}catch{}theme(next);break}
 case 'start':case 'edit':await start();break;
 case 'account':await accountClick();break;
 case 'privacy':showPrivacy();break;
 case 'end-session':{
   if(!confirm(mode==='guest'?'Encerrar o preenchimento e apagar o rascunho desta aba? Exporte os arquivos que quiser guardar antes de continuar.':'Encerrar o preenchimento nesta aba? As estratégias gravadas continuam disponíveis em Minha conta, onde você também pode excluí-las.'))break;
   if(mode==='account'&&!await flush())break;clearWork();go('#inicio');toast('Preenchimento encerrado. Um novo acesso pedirá sua ciência.');break;
 }
 case 'new':await newAccount();break;
 case 'save-copy':await newAccount(true);break;
 case 'retry-save':if(await flush())toast('Estratégia salva.');break;
 case 'reload-record':if(confirm('Reabrir a versão salva na conta? As alterações desta aba serão descartadas.')){const r=await api('strategies/'+encodeURIComponent(strategyId));applyRecord(r);render()}break;
 case 'rename':{const name=await askTitle(title);if(name){title=name;notifyChange();render()}break}
 case 'logout':if(canLeaveGuest('Sair da conta encerra o rascunho temporário. Continuar?')&&await flush()){++openIntent;clearWork();window.open('/signout-with-chatgpt?return_to=%2F','_top')}break;
 case 'list-refresh':render();break;
 case 'copy-stage':{const field=document.querySelector('#stage-prompt');toast(await copyText(field.value??field.textContent)?'Prompt copiado.':'Selecione o texto do prompt e copie manualmente.');break}
 case 'copy-audit':toast(await copyText(auditPrompt)?'Prompt de auditoria copiado.':'Selecione o texto do prompt e copie manualmente.');break;
 case 'docx':case 'pdf':el.disabled=true;try{await downloadReport(action,buildReport({title,data}),title);toast('Documento preparado para download.')}finally{el.disabled=false}break;
 }
 }catch(error){toast(error.message||'Não foi possível concluir. Tente novamente.')}
});
document.addEventListener('change',e=>{if(e.target.id==='prompt-variant')setPromptVariant(currentStage,Number(e.target.value),resources)});
// A restored page must verify the active account before displaying an earlier draft.
window.addEventListener('pagehide',event=>{if(event.persisted)document.documentElement.hidden=true});
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
window.addEventListener('beforeunload',e=>{if(mode==='guest'&&dirty||mode==='account'&&dirty!==persisted){e.preventDefault();e.returnValue=''}});
// Cover the previous participant's workspace while rechecking a backgrounded account tab.
let accountShield = null, checkingAccount = false;
async function verifyVisibleAccount(){
 if(!accountShield || checkingAccount || document.hidden)return;
 checkingAccount=true;
 try{
  const current=await api('session');
  if(current.user?.id!==user?.id){
   clearWork();location.replace(location.pathname);return;
  }
  accountShield.remove();accountShield=null;
 }catch{
  accountShield.textContent='Não foi possível verificar a conta. ';
  const retry=document.createElement('button');retry.className='btn';retry.textContent='Tentar novamente';
  retry.onclick=verifyVisibleAccount;accountShield.append(retry);retry.focus();
 }finally{checkingAccount=false}
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){void verifyVisibleAccount();return}
 if(!accountAllowed())return;
 if(!accountShield){
  accountShield=document.createElement('dialog');accountShield.className='account-shield';
  accountShield.setAttribute('aria-label','Verificação da conta');
  accountShield.textContent='Verificando a conta…';accountShield.oncancel=e=>e.preventDefault();
  document.body.append(accountShield);accountShield.showModal();
 }
 if(mode==='account'&&dirty!==persisted)void flush();
});
window.addEventListener('hashchange',()=>{if(!hashParts()[4])window.scrollTo(0,0);render()});
async function init(){
 theme(currentTheme());
 const results=await Promise.all([fetch('/material/stages.json').then(r=>{if(!r.ok)throw Error();return r.json()}),fetch('/material/auditoria.txt').then(r=>{if(!r.ok)throw Error();return r.text()}),getSession()]);
 resources=results[0];auditPrompt=results[1];
 const m=memory.get();if(!local&&user&&m?.version===consentVersion&&m?.user===user.id&&m.id){try{applyRecord(await api('strategies/'+encodeURIComponent(m.id)))}catch(e){if(e.status===404)memory.set(null);else toast('Não foi possível reabrir a estratégia salva. Acesse Minha conta para tentar novamente.')}}
 if(new URLSearchParams(location.search).get('conta')==='1'){
  let fromLogin=false;try{fromLogin=sessionStorage.getItem('estrategia:retorno')===consentVersion;sessionStorage.removeItem('estrategia:retorno')}catch{}
  if(user&&fromLogin)memory.set(strategyId);history.replaceState({},'',location.pathname+'#conta');
 }
 if(!document.querySelector('#header .top-inner'))document.querySelector('#header').innerHTML=header();
 if(!document.querySelector('#footer .footer-inner'))document.querySelector('#footer').innerHTML=footer();
 render();
}
init().catch(()=>{main.innerHTML='<section class="panel"><h1>Não foi possível carregar o toolkit</h1><p>Verifique a conexão e recarregue a página. Os materiais também estão disponíveis no formulário da Rede.</p><div class="actions"><a class="btn" href="/">Tentar novamente</a><a class="btn" href="https://form.typeform.com/to/ff8xbp1p">Acessar os materiais</a></div></section>'});
