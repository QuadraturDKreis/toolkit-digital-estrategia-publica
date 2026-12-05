import {STAGES, issuesFor, progressFor, recordLabel} from './model.js';
import {buildReport} from './export.js';
import {esc, icon, issueHref, stageHref, statusLabel} from './shared.js';

const severities = ['alta','média','baixa'];
const filterLabels = {todas:'Todas',alta:'Altas','média':'Médias',baixa:'Baixas'};
const numberOf = (n, singular, plural) => n + ' ' + (n===1 ? singular : plural);
const bread = current => '<nav class="bread" aria-label="Caminho de navegação"><a href="#inicio">Visão geral</a>'+icon('ChevronRight',14)+'<span aria-current="page">'+current+'</span></nav>';
function actionButton(action,label,mark,primary=false) {
  return '<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'">'+icon(mark,18)+label+'</button>';
}
function stageEditor(stage, record) {
  return esc(stageHref(stage.id,'preencher',record?.id));
}

function issueRow(issue,data,showRecord=false) {
  const stage=STAGES.find(item=>item.id===issue.stageId);
  const record=data.stages[stage.id]?.find(item=>item.id===issue.recordId);
  const context=showRecord && stage.multiple && record ? ' · '+esc(recordLabel(data,stage.id,record)) : '';
  const severity=severities.includes(issue.severity) ? issue.severity : 'média';
  return '<article class="issue"><div><span class="severity '+severity+'">Gravidade '+severity+'</span><span class="tagline">'+context+'</span></div>'+
    '<h3>'+esc(issue.title)+'</h3><p>'+esc(issue.action)+'</p>'+
    '<a href="'+esc(issueHref(issue))+'">Ir ao campo'+icon('ChevronRight',15)+'</a></article>';
}
export function renderIssues({data,filter='todas'}) {
  if (!['todas',...severities].includes(filter)) filter='todas';
  const issues=issuesFor(data);
  const visible=filter==='todas' ? issues : issues.filter(i=>i.severity===filter);
  const buttons=['todas',...severities].map(level=>{
    const count=level==='todas'?issues.length:issues.filter(i=>i.severity===level).length;
    return '<button type="button" aria-pressed="'+String(filter===level)+'" data-severity="'+level+'">'+filterLabels[level]+' ('+count+')</button>';
  }).join('');
  const sections=STAGES.map(stage=>{
    const relevant=visible.filter(i=>i.stageId===stage.id);
    return relevant.length ? '<section class="panel"><h2>Canvas '+stage.id+' · '+esc(stage.shortTitle)+'</h2>'+
      relevant.map(i=>issueRow(i,data,true)).join('')+'</section>' : '';
  }).join('');
  const empty=issues.length ? 'Nenhuma pendência com esta gravidade.' : 'Todas as verificações de preenchimento foram atendidas.';
  return bread('Pendências')+
    '<header class="report-tools"><div><h1 class="page-title">Pendências da estratégia</h1><p class="intro">Revise os vínculos e as informações que faltam. Você pode continuar preenchendo os canvases em qualquer ordem.</p></div><a class="btn" href="#rascunho">'+icon('FileText',17)+'Ver rascunho</a></header>'+
    '<div class="filters" role="group" aria-label="Filtrar pendências por gravidade">'+buttons+'</div>'+
    (visible.length ? '<p class="tagline" role="status">'+numberOf(visible.length,'pendência exibida','pendências exibidas')+'</p>'+sections :
      '<section class="panel" role="status">'+icon('CircleCheck',22)+' '+esc(empty)+'</section>');
}
function reportLine(block) {
  const tag={h1:'h3',h2:'h3',h3:'h4',subtitle:'p',p:'p'}[block.type] || 'p';
  return '<'+tag+(block.type==='subtitle'?' class="dim"':'')+'>'+esc(block.text)+'</'+tag+'>';
}
function sectionReports(report) {
  const indexed=new Map();
  const credits=[];
  let current=null;
  for (const block of report) {
    if (block.type==='h1') {
      const match=/^Canvas (\d+) · /.exec(block.text);
      current=match ? [] : credits;
      if (match) indexed.set(Number(match[1]),current);
      continue;
    }
    if (current) current.push(block);
  }
  return {indexed,credits};
}
function previewStage({stage,data,progress,pending,blocks}) {
  const records=data.stages[stage.id] || [];
  const stageProgress=progress.stages.find(s=>s.id===stage.id);
  const open=stageProgress.status==='partial' && progress.stages.find(s=>s.status==='partial')?.id===stage.id;
  // O relatório acrescenta as pendências ao fim de cada canvas; a versão no navegador as liga ao editor.
  const issueHeading=blocks.findIndex(b=>b.type==='h2'&&b.text==='Pendências do Canvas '+stage.id);
  const content=(issueHeading<0?blocks:blocks.slice(0,issueHeading)).filter((b,i)=>i!==0 || b.type!=='subtitle');
  const links=records.length>1 ? records.map((r,i)=>'<a class="btn" href="'+stageEditor(stage,r)+'">'+icon('SquarePen',16)+
    'Editar '+esc(stage.recordLabel.toLocaleLowerCase('pt-BR'))+' '+(i+1)+'</a>').join('') :
    '<a class="btn" href="'+stageEditor(stage,records[0])+'">'+icon('SquarePen',16)+'Editar canvas</a>';
  const count=pending.length ? ' · '+numberOf(pending.length,'pendência','pendências') : '';
  return '<details class="panel"'+(open?' open':'')+'><summary style="cursor:pointer"><strong>Canvas '+stage.id+' · '+esc(stage.shortTitle)+
    '</strong><span class="dim"> · '+esc(statusLabel[stageProgress.status])+' · '+stageProgress.percent+'%'+count+'</span></summary>'+
    '<div class="actions" style="margin-top:1rem">'+links+'</div><div class="report-sheet">'+content.map(reportLine).join('')+'</div>'+
    (pending.length ? '<h3>Pendências desta etapa</h3>'+pending.map(i=>issueRow(i,data,true)).join('') : '')+'</details>';
}
export function renderPreview({title,data,auditPrompt=''}) {
  const progress=progressFor(data);
  const issues=issuesFor(data);
  const {indexed,credits}=sectionReports(buildReport({title,data}));
  const stages=STAGES.map(stage=>previewStage({stage,data,progress,blocks:indexed.get(stage.id)||[],pending:issues.filter(i=>i.stageId===stage.id)})).join('');
  return bread('Meu rascunho')+
    '<header class="report-tools"><div><h1 class="page-title">Meu rascunho</h1><p class="intro">'+esc(title || 'Estratégia de Inteligência Artificial')+'</p></div>'+
    '<div class="actions">'+actionButton('pdf','Baixar PDF','Download',true)+actionButton('docx','Baixar DOCX editável','FilePenLine')+'</div></header>'+
    '<p>'+progress.percent+'% do processo preenchido · '+progress.completed+' de '+progress.total+' etapas concluídas · <a href="#pendencias">'+numberOf(issues.length,'pendência','pendências')+'</a></p>'+
    '<section class="panel audit-instructions"><h2>Auditoria e conformidade</h2><ol>'+
      '<li>Baixe o rascunho em PDF ou DOCX. Confira se a sua organização autoriza o envio do conteúdo ao serviço de IA escolhido.</li>'+
      '<li>Copie o prompt de auditoria e cole-o em uma conversa na IA de sua preferência.</li>'+
      '<li>Anexe o rascunho e envie a mensagem. Compare os achados com os campos indicados e registre as correções nos canvases.</li></ol>'+
      '<div class="actions">'+actionButton('copy-audit','Copiar prompt de auditoria','ClipboardCopy')+'</div>'+
      '<details style="margin-top:1rem"><summary style="cursor:pointer">Ler o prompt de auditoria</summary><pre class="prompt">'+esc(auditPrompt)+'</pre></details></section>'+
    '<h2 style="margin-top:2rem">Estratégia por etapa</h2><p class="dim">Abra um canvas para ler o rascunho, conferir as pendências ou editar a etapa.</p>'+
    stages+'<details class="panel"><summary style="cursor:pointer">Referência metodológica</summary>'+credits.map(reportLine).join('')+'</details>';
}
