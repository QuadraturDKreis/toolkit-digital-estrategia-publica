import {assess, decisions, grounds, links, nextSteps, services, transfer, voices} from './governance-case.js';
import {copyText, esc} from './shared.js';

const pages=['Ouvir as áreas','Comparar cenários','Deliberar','Revisar a minuta','Aplicar em outro caso'];
const authorities=['A equipe técnica decide sozinha se amplia o piloto','O comitê decide com o diário do piloto e a avaliação da supervisão'];
const blank=()=>({scenarios:[{},{}],steps:[null,null],decision:null,ground:null,authority:null,transfer:null});
let state=blank(), page=0, dialog=null, lastTransfer=null, opener=null;

function select(label, key, options, value, reverse=false) {
  const rows=options.map((text,index)=>[text,index]);
  if(reverse) rows.reverse();
  return '<label class="meeting-field">'+esc(label)+'<select class="select" data-meeting-key="'+key+'"><option value="">Escolha uma opção</option>'+
    rows.map(([text,index])=>'<option value="'+index+'"'+(value===index?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
}
function dossier(){
  return '<p>A secretaria de Vila das Pontes tem dois serviços candidatos a uma triagem assistida por IA e equipe para testar apenas um. Sua tarefa é recomendar um piloto delimitado ou justificar o adiamento de ambos.</p>'+
    voices.map(([key,title,script])=>'<section class="meeting-note"><h4>'+title+'</h4><audio controls preload="none" aria-label="Ouvir a área de '+title+'" src="/material/reuniao/'+key+'.mp3"></audio><p>'+esc(script)+'</p></section>').join('')+
    '<details><summary>Ver um exemplo de vínculo</summary><p>Se doze de cada cem pedidos foram à fila errada, o indicador pode ser o percentual de encaminhamentos incorretos. O total de pedidos ajuda a planejar capacidade, mas sozinho não mostra se a triagem melhorou.</p></details>';
}
function scenarios(){
  return '<p>Monte uma proposta para cada serviço, mesmo que pretenda adiá-lo. Use os relatos para distinguir uma condição já atendida de uma providência que ainda precisa ser tomada.</p>'+
    services.map((service,i)=>'<fieldset><legend>'+service+'</legend>'+links.map((link,n)=>select(link.label,'s'+i+'-'+link.key,link.choices[i],state.scenarios[i][link.key],(n+i)%2===0)).join('')+'</fieldset>').join('')+
    '<details><summary>Preciso de uma pista</summary><p>Quem responde pelo processo? Quem sofre o efeito de um erro? Compare a autorização de uso dos dados de cada serviço.</p><details><summary>Ver outra pista</summary><p>Em benefícios conhecemos o volume. Procure no relato de atendimento o que ainda falta medir. A autorização de licenças tem um escopo definido.</p></details></details>';
}
function deliberate(){
  return '<p>Registre o que o comitê deve decidir e a evidência que sustenta a decisão. Indique uma providência para cada serviço, inclusive o que ficar para depois.</p>'+
    select('Decisão recomendada','decision',decisions,state.decision)+select('Justificativa da reunião','ground',grounds,state.ground)+
    select('Quem autoriza a continuidade?','authority',authorities,state.authority)+services.map((name,i)=>select('Próxima providência em '+name.toLowerCase(),'step'+i,nextSteps[i],state.steps[i],i===0)).join('');
}
const shown=(options,i)=>options[i]??'Pendente';
export function minute(plan){
  const review=assess(plan);
  const parts=['Minuta de decisão · exercício fictício de Vila das Pontes', 'Decisão proposta: '+shown(decisions,plan.decision),
    'Justificativa escolhida: '+shown(grounds,plan.ground),'Instância de continuidade: '+shown(authorities,plan.authority),
    'Parecer do exercício: '+(review.valid?'decisão fundamentada para o cenário.':'revisão necessária.'),review.reason];
  for (const [i,service] of services.entries()){
    parts.push('',service);
    for (const [n,link] of links.entries()){
      const row=review.findings[i][n];
      parts.push('Canvas '+link.canvas+' · '+link.label+' — '+shown(link.choices[i],plan.scenarios[i][link.key])+(row.ok?'':' | Rever: '+row.message));
    }
    parts.push('Providência: '+shown(nextSteps[i],plan.steps[i]));
  }
  parts.push('Canvas 7 · Governança — '+shown(authorities,plan.authority),
    'Canvas 4 · Projeto — documentar o serviço priorizado, o alcance e a relação com o objetivo.',
    'Vínculos para discussão. A equipe deve usar seus próprios dados e verificar os critérios antes de registrar uma decisão institucional.');
  return parts.join('\n');
}
function review(){
  const r=assess(state);
  return '<p><strong>'+(r.valid?'A decisão está fundamentada para este cenário.':'A minuta tem pontos a rever.')+'</strong> '+esc(r.reason)+'</p>'+
    '<ul>'+[r.reasonOK?'A justificativa sustenta a decisão escolhida.':'Reveja a justificativa. Volume, condições de execução e motivos para adiar sustentam decisões diferentes.',
    r.governanceOK?'A equipe executa e o comitê decide sobre a continuidade.':'Defina a instância que pode pausar, ampliar ou encerrar o piloto com base nas evidências.',
    ...services.map((s,i)=>s+' — '+(state.steps[i]===0?'providência adequada.':'Providência a pactuar: '+nextSteps[i][0]+'.'))].map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'+
    services.map((service,i)=>'<section class="meeting-note"><h4>'+service+' · '+(links.length-r.gaps[i])+' de '+links.length+' vínculos sustentados</h4><ul>'+
      r.findings[i].map((row,n)=>'<li><b>'+row.label+' · '+(row.ok?'sustentado':'rever')+'</b> — '+esc(row.message)+' <small>(Canvas '+links[n].canvas+')</small></li>').join('')+'</ul></section>').join('')+
    '<details><summary>Ler a minuta e a prévia para os canvases</summary><pre class="prompt">'+esc(minute(state))+'</pre></details>'+
    '<div class="actions"><button class="btn" data-meeting="copy">Copiar minuta</button><button class="btn" data-meeting="download">Baixar minuta (.txt)</button></div><p role="status" data-copy-status></p>';
}
function application(){
  return '<p>'+esc(transfer.prompt)+'</p>'+select('Que decisão você levaria à reunião?','transfer',transfer.options,state.transfer)+
    '<button class="btn" data-meeting="verify">Conferir decisão</button><p role="status" data-transfer>'+esc(lastTransfer??'')+'</p>'+
    '<details><summary>Levar o aprendizado à minha estratégia</summary><p>No Canvas 5, registre quem executa. No Canvas 6, registre o gatilho, a evidência e a ação em cada fase. No Canvas 7, identifique quem decide sobre a retomada. Ao fechar a reunião, você volta ao ponto em que estava.</p></details>';
}
function show(){
  const content=[dossier,scenarios,deliberate,review,application][page]();
  dialog.innerHTML='<header><p class="eyebrow">REUNIÃO SIMULADA DE GOVERNANÇA</p><h2 id="meeting-title">Quem decide se o piloto pode avançar?</h2><button class="btn" data-meeting="close">Voltar ao toolkit</button></header>'+
    '<p class="tagline">Caso fictício opcional. As escolhas ficam nesta aba até você recarregar ou encerrar o preenchimento. A atividade funciona sem conta e sem alterar seus canvases.</p>'+
    '<nav class="meeting-nav" aria-label="Passos da reunião">'+pages.map((p,i)=>'<button class="btn" data-page="'+i+'"'+(page===i?' aria-current="step"':'')+'>'+esc(p)+'</button>').join('')+'</nav>'+
    '<h3 tabindex="-1" id="meeting-step">'+(page+1)+' de '+pages.length+' · '+pages[page]+'</h3>'+content+'<div class="actions meeting-controls">'+
    (page?'<button class="btn" data-page="'+(page-1)+'">Anterior</button>':'')+(page<pages.length-1?'<button class="btn primary" data-page="'+(page+1)+'">'+pages[page+1]+' →</button>':'<button class="btn primary" data-meeting="close">Concluir e voltar</button>')+'</div>';
  dialog.scrollTop=0;
}
function change(event){
  const key=event.target.dataset.meetingKey;
  if(!key)return;
  const value=event.target.value===''?null:Number(event.target.value);
  if(key.startsWith('step')) state.steps[Number(key.at(-1))]=value;
  else if(/^s[01]-/.test(key))state.scenarios[Number(key[1])][key.slice(3)]=value;
  else {state[key]=value;if(key==='transfer'){lastTransfer=null;dialog.querySelector('[data-transfer]').textContent=''}}
}
async function activate(event){
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.page!==undefined){
    page=Number(button.dataset.page);show();dialog.querySelector('#meeting-step').focus({preventScroll:true});return;
  }
  switch(button.dataset.meeting){
    case 'close': dialog.close(); break;
    case 'verify':
      lastTransfer=transfer.feedback[state.transfer]??'Escolha uma decisão antes de conferir.';
      dialog.querySelector('[data-transfer]').textContent=lastTransfer;break;
    case 'copy':{
      const status=dialog.querySelector('[data-copy-status]');
      try{if(await copyText(minute(state))){status.textContent='Minuta copiada.';break}}catch{}
      status.textContent='Abra a minuta para selecionar o texto ou use Baixar minuta.';break;
    }
    case 'download':{
      const url=URL.createObjectURL(new Blob([minute(state)],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='minuta-reuniao-ficticia.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;
    }
  }
}
export function openMeeting(trigger){
  if(dialog?.open)return;
  opener=trigger;dialog=document.createElement('dialog');dialog.className='meeting';dialog.setAttribute('aria-labelledby','meeting-title');
  document.body.append(dialog);show();dialog.addEventListener('change',change);dialog.addEventListener('click',activate);
  const current=dialog, returnTo=opener;
  current.addEventListener('close',()=>{current.remove();if(dialog===current)dialog=null;if(returnTo?.isConnected)returnTo.focus({preventScroll:true})},{once:true});
  current.showModal();
}
export function clearMeeting(){
  if(dialog?.open)dialog.close();
  state=blank();page=0;lastTransfer=null;opener=null;
}
