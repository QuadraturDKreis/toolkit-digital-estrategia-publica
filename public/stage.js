import {meetingEnabled,cards, groups, esc, icon, pad, stageHref, statusLabel} from './shared.js';

const tabs = [
  ['sobre', 'Sobre a etapa', 'Info'],
  ['canvas', 'Canvas em PDF', 'LayoutGrid'],
  ['guia', 'Guia de facilitação', 'BookOpen'],
  ['prompt', 'Prompt', 'ClipboardCopy'],
  ['preencher', 'Preencher canvas', 'SquarePen']
];

const credits = 'Rodrigo Narcizo · Rede Conexão Inovação Pública';
const license = '<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>';
const blankCanvas = id => '/material/canvas-' + id + '.pdf';

function resourceFor(resources, id) {
  return resources.find(item => item.id === Number(id));
}

function fileLink(url, text, download = false, primary = false) {
  const behavior = download ? ' download' : ' target="_blank" rel="noopener noreferrer"';
  return '<a class="btn' + (primary ? ' primary' : '') + '" href="' + esc(url) + '"' + behavior + '>' +
    icon(download ? 'Download' : 'ExternalLink', 17) + text + '</a>';
}

function fillLink(id) {
  return '<a class="btn primary" href="' + stageHref(id, 'preencher') + '">' + icon('SquarePen', 17) + 'Preencher canvas</a>';
}

function canvasImage(id, title) {
  return '<a href="' + blankCanvas(id) + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir em PDF o canvas ' +
    esc(title) + '"><img class="resource-image" src="/material/canvas-' + id + '.webp" alt="Canvas ' +
    pad(id) + ' em branco — ' + esc(title) + '"></a>';
}

function aboutStage(r) {
  return '<div class="stage-content"><div><section class="panel"><h2>' + esc(r.question) + '</h2><p>' +
    esc(r.why) + '</p><h3>O que a equipe produz</h3><p>' + esc(r.output) + '</p></section>' +
    '<section class="panel"><h2>Como trabalhar nesta etapa</h2><ol class="guide-steps">' +
    r.instructions.map(step => '<li>' + esc(step) + '</li>').join('') + '</ol>' +
    '<a href="' + stageHref(r.id, 'guia') + '">Consultar o guia de facilitação</a></section></div>' +
    '<aside><section class="panel"><h2>Ferramenta da etapa</h2>' + canvasImage(r.id, r.title) +
    '<div class="actions">' + fillLink(r.id) + fileLink(blankCanvas(r.id), 'Baixar PDF', true) +
    '</div></section><section class="panel"><h2>Exemplo</h2><p>' + esc(r.example) +
    '</p></section></aside></div>';
}

function pdfStage(r) {
  return '<div class="stage-content"><section class="panel"><h2>Canvas ' + pad(r.id) + ' em branco</h2>' +
    canvasImage(r.id, r.title) + '<div class="actions">' + fileLink(blankCanvas(r.id), 'Baixar canvas em PDF', true, true) +
    fileLink(blankCanvas(r.id), 'Abrir PDF em nova aba') + '</div></section>' +
    '<aside class="panel"><h2>Usar a ferramenta</h2><p>Imprima o canvas para a oficina ou preencha sua versão digital.</p>' +
    fillLink(r.id) + '<p class="tagline">Canvas original de ' + credits + '. ' + license + '.</p></aside></div>';
}

function guideStage(r) {
  const separate = Boolean(r.guideOriginalPdf);
  const scope = separate ? '<p>Este roteiro foi adaptado para conduzir o Canvas ' + r.id +
    ' de forma independente. Inclui trechos do guia original dedicados à ferramenta.</p>' :
    (r.id >= 8 ? '<p>O guia original reúne a matriz e o gerenciamento de riscos em uma oficina. O roteiro abaixo orienta o preenchimento deste canvas.</p>' : '');
  const original = separate ? '<p>' + fileLink(r.guideOriginalPdf, 'Consultar oficina original do modelo operativo') + '</p>' : '';
  return '<div class="stage-content"><section class="panel"><h2>Conduzir a oficina</h2>' + scope +
    '<ol class="guide-steps">' + r.instructions.map(step => '<li>' + esc(step) + '</li>').join('') +
    '</ol><h3>Resultado esperado</h3><p>' + esc(r.output) + '</p></section>' +
    '<aside class="panel"><h2>Guia de facilitação</h2><p class="tagline">Guia v1.6 · ' + credits +
    ' · páginas ' + esc(r.guidePages) + ' da publicação original. ' + license + '.</p><div class="actions">' +
    fileLink(r.guidePdf, 'Abrir guia em PDF', false, true) + fileLink(r.guidePdf, 'Baixar guia', true) + '</div>' +
    original + '</aside></div>';
}

function promptStage(r) {
  const prompts = r.prompts;
  const variant = prompts.length > 1 ? '<label for="prompt-variant">Escolha a versão do prompt</label>' +
    '<select class="select" id="prompt-variant">' +
    prompts.map((p, index) => '<option value="' + index + '">' + esc(p.title) + '</option>').join('') +
    '</select>' : '<p class="tagline">' + esc(prompts[0].title) + '</p>';
  const versionNote = r.guideOriginalPdf ? '<p>A primeira opção é uma adaptação digital para o Canvas ' +
    r.id + '. A segunda preserva o prompt 5.0 original para o modelo operativo completo.</p>' : '';
  return '<div class="stage-content"><section class="panel"><h2>Prompt da ferramenta</h2>' + variant +
    '<div class="actions"><button type="button" class="btn primary" data-action="copy-stage">' + icon('Copy', 17) +
    'Copiar prompt</button></div><pre class="prompt" id="stage-prompt" tabindex="0" aria-label="Texto do prompt">' +
    esc(prompts[0].text) + '</pre></section><aside class="panel"><h2>Usar em outra IA</h2>' +
    '<ol class="guide-steps"><li>Copie o prompt e abra uma ferramenta de IA autorizada pela sua organização.</li>' +
    '<li>Cole o texto, substitua os campos entre colchetes e confira quais informações podem ser compartilhadas com esse serviço.</li>' +
    '<li>Discuta as sugestões com a equipe e registre as decisões no canvas.</li></ol>' + versionNote +
    '<p class="tagline">Biblioteca de prompts v1.5 · ' + credits + '. ' + license + '.</p></aside></div>';
}

function editorStage(r, started, mode) {
  const saveText = mode === 'account' ? 'Acesso por conta' : 'Rascunho temporário nesta aba';
  const content = started ? '<div class="report-tools"><p class="save-status" id="stage-save-status" role="status">' + saveText +
    '</p><div class="actions"><a class="btn" href="#pendencias">' + icon('ListChecks', 16) +
    'Pendências</a><a class="btn" href="#rascunho">' + icon('Eye', 16) +
    'Ver rascunho</a></div></div><div id="editor"></div>' :
    '<section class="panel"><h2>Preencher o canvas ' + pad(r.id) + '</h2><p>Escolha onde seu rascunho ficará armazenado e leia o aviso sobre uso dos dados antes de começar.</p>' +
    '<div class="actions"><button class="btn primary" type="button" data-action="edit">' + icon('SquarePen', 17) +
    'Começar preenchimento</button>' + fileLink(blankCanvas(r.id), 'Baixar canvas em PDF', true) + '</div></section>';
  return content;
}

function progressStatus(progress, id) {
  const stage = progress?.stages?.[id - 1];
  const status = stage?.status || 'empty';
  const symbol = {empty:'CircleDashed', partial:'CircleDot', completed:'CircleCheck'}[status] || 'CircleDashed';
  return '<div><span id="current-stage-status" class="status ' + esc(status) + '" data-stage-status="' + id + '">' +
    icon(symbol, 15) + esc(statusLabel[status] || statusLabel.empty) +
    '</span><div class="progress-caption"><span>Progresso geral&nbsp;</span><b data-percent>' +
    Math.min(100, Math.max(0, Number(progress?.percent) || 0)) + '%</b></div></div>';
}

function browseStages(id) {
  const previous = id > 1 ? '<a class="btn" href="' + stageHref(id - 1) + '">← ' + esc(cards[id - 2][0]) + '</a>' :
    '<a class="btn" href="#etapas">Ver todas as etapas</a>';
  const next = id < cards.length ? '<a class="btn" href="' + stageHref(id + 1) + '">' +
    esc(cards[id][0]) + icon('ChevronRight', 16) + '</a>' : '<a class="btn" href="#rascunho">Ver rascunho da estratégia ' +
    icon('ChevronRight', 16) + '</a>';
  return '<nav class="stage-links" aria-label="Etapa anterior e próxima etapa">' + previous + next + '</nav>';
}

export function stagePage({id, tab = 'sobre', resources, progress, started, mode}) {
  id = Number(id);
  const r = resourceFor(resources, id);
  if (!r) return '<section class="panel"><h1>Etapa não encontrada</h1><a href="#etapas">Voltar às etapas</a></section>';
  if (!tabs.some(([key]) => key === tab)) tab = 'sobre';
  const content = {sobre:aboutStage, canvas:pdfStage, guia:guideStage, prompt:promptStage, preencher:editorStage}[tab];
  return '<nav aria-label="Caminho de navegação" class="bread"><a href="#inicio">Início</a>' + icon('ChevronRight', 13) +
    '<a href="#etapas">Etapas</a>' + icon('ChevronRight', 13) + '<span>Canvas ' + pad(id) +
    '</span></nav><header class="stage-hero"><div><p class="eyebrow"><i></i> CANVAS ' + pad(id) + ' · ' +
    esc(groups[Math.floor((id - 1) / 3)].toLocaleUpperCase('pt-BR')) + '</p><h1 class="page-title">' + esc(r.title) +
    '</h1><p class="intro">' + esc(cards[id - 1][1]) + '</p></div>' + progressStatus(progress, id) +
    '</header><nav class="stage-jumps" aria-label="Navegar entre os nove canvases">' +
    cards.map(([title], index) => '<a href="' + stageHref(index + 1) + '" title="' + esc(title) +
      '" aria-label="Canvas ' + (index + 1) + '. ' + esc(title) + '"' +
      (index + 1 === id ? ' class="active" aria-current="step"' : '') + '>' + pad(index + 1) + '</a>').join('') +
    '</nav><nav class="tabs" aria-label="Recursos da etapa">' +
    tabs.map(([key, title, symbol]) => '<a href="' + stageHref(id, key) + '"' +
      (key === tab ? ' aria-current="page"' : '') + '>' + icon(symbol, 16) + esc(title) + '</a>').join('') +
    '</nav>' + (meetingEnabled && [4,5,6,7].includes(id) ? '<section class="meeting-entry"><div><strong>Quem decide se o piloto pode avançar?</strong><p>Compare dois serviços em uma reunião simulada de governança.</p></div><button type="button" class="btn" data-action="meeting">Entender esta decisão</button></section>' : '') + content(r, started, mode) + browseStages(id);
}

export function setPromptVariant(id, index, resources) {
  const variants = resourceFor(resources, id)?.prompts;
  const target = document.getElementById('stage-prompt');
  if (!target || !variants?.[index]) return;
  target.textContent = variants[index].text;
}
