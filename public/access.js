import {repositoryLink} from './shared.js';

const toolkitForm = 'https://form.typeform.com/to/ff8xbp1p';
const noticeDate = '14 de dezembro de 2026';
const offlineLinks = `
  <ul class="ep-offline-links">
    <li><a href="/material/canvases.pdf" download>Baixar os canvas em PDF</a></li>
    <li><a href="${toolkitForm}" target="_blank" rel="noopener noreferrer">Obter o kit completo pelo formulário</a></li>
    <li><a href="/download/codigo.zip" download>Baixar o código da ferramenta (ZIP)</a></li>
    <li>${repositoryLink}</li>
  </ul>`;

const notice = `
  <section class="ep-notice-section"><h3>Aprendizagem, histórico e oficinas</h3>
  <p>O caderno, as decisões, o tempo ativo e as cópias do plano ficam na memória da aba até você escolher salvar o caderno na conta. O banco D1 do Site guarda esses registros até a exclusão pelo usuário. Excluir uma estratégia não remove cópias no caderno ou em salas. Use os controles próprios de exclusão.</p>
  <p>Uma oficina registra título, participantes por identificador derivado, apelidos, propostas, votos e decisões. O facilitador controla o acesso e pode excluir a sala. A aprovação libera a estratégia coletiva aos integrantes. Propostas individuais ficam ocultas dos demais até a revelação. As contribuições enviadas podem permanecer após sair da equipe. A consulta de certificado, quando habilitada, torna públicos nome, tempo, código e data após autorização específica.</p></section>
  <section class="ep-notice-section">
    <h3>Acesso sem login</h3>
    <p>O texto dos canvas fica somente na memória desta aba. Recarregar a página, fechar a aba ou sair do preenchimento encerra o rascunho temporário. Exporte uma cópia antes de sair. O aplicativo não envia os campos desse modo ao banco do Site.</p>
  </section>
  <section class="ep-notice-section">
    <h3>Acesso com conta</h3>
    <p>O ChatGPT autentica sua conta e fornece ao Site um identificador de usuário. O toolkit usa apenas o identificador fornecido pela autenticação. O navegador recebe um código derivado, específico deste site, para detectar trocas de conta. A aba guarda esse código, a versão do aviso e o identificador da estratégia aberta até o encerramento da sessão da aba. No acesso do ChatGPT, você pode usar “Continuar com Google” conforme o método disponível para a sua conta.</p>
    <p>O identificador associa suas estratégias ao seu acesso. O banco D1 desta aplicação registra o identificador de usuário, o identificador e o título da estratégia, o conteúdo dos canvas e seus vínculos, a revisão, a data da última alteração e a versão e o momento do aceite. O toolkit não lê seu nome nem seu e-mail. Para controlar o volume de gravações, o banco mantém o identificador da conta, o minuto e uma contagem de até 120 tentativas válidas de criação ou salvamento por minuto. A próxima gravação em um minuto posterior limpa os contadores vencidos, inclusive de outras contas. Cada conta pode manter até 50 estratégias. As estratégias anteriores continuam acessíveis mesmo se a conta já exceder esse limite. Os registros ficam na infraestrutura do ChatGPT Sites operada pela OpenAI e seus prestadores. O país de armazenamento desta instância não foi confirmado. Pode haver tratamento fora do Brasil.</p>
    <p>As estratégias ficam disponíveis para você voltar e editar. O proprietário e editores autorizados do Site podem inspecionar o banco para administrá-lo. Você pode exportar e excluir suas estratégias individualmente. A exclusão retira do banco ativo a estratégia e o registro de ciência associado. Arquivos exportados continuam nos dispositivos em que foram salvos. A Rede não verificou o prazo de eliminação de eventuais cópias de segurança do provedor. Para questões sobre retenção, direitos de titulares ou retirada da sua autorização, escreva para <a href="mailto:rede@conexaoinovacaopublica.org">rede@conexaoinovacaopublica.org</a>.</p>
  </section>
  <section class="ep-notice-section">
    <h3>Operação da hospedagem e uso por IA</h3>
    <p>A OpenAI e seus prestadores processam os dados hospedados para manter e operar o Site. A plataforma pode tratar registros técnicos de acesso e segurança em ambos os modos. O toolkit não usa IA generativa para analisar os campos, criar vínculos ou verificar pendências.</p>
    <p>O simples preenchimento não envia o rascunho a uma conversa com o ChatGPT. Quando informações são levadas a uma conversa, inclusive para auditoria ou manutenção, aplicam-se as regras dessa conversa. Em contas pessoais, o conteúdo pode ser usado para treinamento se “Melhorar o modelo para todos” estiver ativado. Em Business, Enterprise e Edu, isso não ocorre por padrão.</p>
    <p>Copiar o prompt mantém o texto na área de transferência. Se você colar o prompt ou anexar o arquivo em uma IA, esse serviço receberá o material conforme suas próprias condições. Confira o arquivo e as regras da sua organização antes de enviá-lo.</p>
  </section>
  <section class="ep-notice-section">
    <h3>Informações adequadas para esta ferramenta</h3>
    <p>Prefira informações públicas, agregadas ou fictícias. Identifique equipes e responsáveis por unidade ou função. Evite nomes de terceiros e identificadores individuais. Não insira dados pessoais sensíveis, informações de saúde protegidas, dados de cartão, credenciais, informações sigilosas ou documentos de acesso restrito.</p>
    <p>A ciência individual deste aviso não substitui a base legal de tratamento nem a autorização exigida pela sua instituição. Os arquivos que você baixar ficam sob sua guarda.</p>
  </section>
  <section class="ep-notice-section">
    <h3>Fontes e contato</h3>
    <p>A Rede Conexão Inovação Pública é responsável pelo toolkit. Para dúvidas, acesso, correção e exclusão de dados, escreva para <a href="mailto:rede@conexaoinovacaopublica.org">rede@conexaoinovacaopublica.org</a>.</p>
    <ul class="ep-source-links">
      <li><a href="https://openai.com/policies/chatgpt-sites-terms/" target="_blank" rel="noopener noreferrer">Termos do ChatGPT Sites</a></li>
      <li><a href="https://help.openai.com/pt-br/articles/20001339" target="_blank" rel="noopener noreferrer">Informações sobre Sites e treinamento</a></li>
      <li><a href="https://help.openai.com/pt-br/articles/20001340" target="_blank" rel="noopener noreferrer">Proteção de dados no ChatGPT Sites</a></li>
      <li><a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" target="_blank" rel="noopener noreferrer">Lei Geral de Proteção de Dados Pessoais</a></li>
    </ul>
    <p class="ep-notice-date">Aviso de ${noticeDate}.</p>
  </section>`;

function localLocationNotice() {
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return 'Seu navegador lê os arquivos do servidor local deste dispositivo.';
  return 'Você abriu a edição estática em um servidor remoto. Esse servidor recebe os acessos aos arquivos e pode registrar dados técnicos de conexão.';
}
const localNotice = `
  <section class="ep-notice-section"><h3>Preenchimento no seu dispositivo</h3><p>${localLocationNotice()} O texto que você digita permanece na memória da aba. Recarregar ou fechar a página descarta o rascunho. Salve o PDF ou o DOCX em uma pasta do seu dispositivo antes de sair.</p></section>
  <section class="ep-notice-section"><h3>Uso dos arquivos e dos prompts</h3><p>Esta edição funciona sem conta nem banco de dados. Os campos não são enviados à OpenAI ou a uma IA. Você decide se quer entregar um arquivo exportado ou colar um prompt em outro serviço. Nesse caso, passam a valer as regras do serviço escolhido. Confira as políticas da sua organização e evite inserir dados sensíveis, pessoais de terceiros ou protegidos por sigilo.</p></section>
  <section class="ep-notice-section"><h3>Contato</h3><p>Para falar com a Rede Conexão Inovação Pública, escreva para <a href="mailto:rede@conexaoinovacaopublica.org">rede@conexaoinovacaopublica.org</a>.</p><p class="ep-notice-date">Aviso de ${noticeDate}.</p></section>`;

function isLocalCopy() {
  return document.body.dataset.localInstall === '1';
}

let pendingAccess;
let privacyDialog;
let serial = 0;

function openDialog(title, body) {
  const id = `ep-access-title-${++serial}`;
  const dialog = document.createElement('dialog');
  dialog.className = 'access-dialog';
  dialog.setAttribute('aria-labelledby', id);
  // All markup is authored in this module. Strategy and account data never enter this HTML.
  dialog.innerHTML = `<div class="ep-dialog-inner"><div class="ep-dialog-header"><h2 id="${id}" tabindex="-1">${title}</h2><button type="button" class="ep-close" aria-label="Fechar janela"><span aria-hidden="true">×</span></button></div>${body}</div>`;
  const invoker = document.activeElement;
  dialog.querySelector('.ep-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (invoker?.isConnected && typeof invoker.focus === 'function') invoker.focus();
  }, {once: true});
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('h2').focus({preventScroll:true});
  return dialog;
}

/** Display the full policy on demand, with no change to editing access. */
export function showPrivacy() {
  if (privacyDialog?.open) return;
  privacyDialog = openDialog('Privacidade e uso dos dados', `<div class="ep-policy">${isLocalCopy() ? localNotice : notice}</div><div class="ep-dialog-footer"><button type="button" class="ep-primary" data-dismiss>Fechar aviso</button></div>`);
  const current = privacyDialog;
  current.querySelector('[data-dismiss]').addEventListener('click', () => current.close());
  current.addEventListener('close', () => { if (privacyDialog === current) privacyDialog = undefined; }, {once:true});
}

/** Resolve to the selected mode only after affirmative consent, otherwise null. */
export async function askAccess({signedIn = false, preferred = 'guest'} = {}) {
  if (pendingAccess) return pendingAccess;
  const local = isLocalCopy();
  const body = `
    <form class="ep-access-form">
      <fieldset class="ep-access-options"><legend>Onde você quer guardar sua estratégia?</legend>
        <label class="ep-mode"><input type="radio" name="ep-mode" value="guest"><span><strong>Usar sem login</strong><small>Rascunho nesta aba. Recarregar ou fechar a página apaga o preenchimento.</small></span></label>
        <label class="ep-mode"><input type="radio" name="ep-mode" value="account"><span><strong>Salvar com uma conta</strong><small>Guarde várias estratégias no ChatGPT Sites. Você pode usar o Google ao entrar no ChatGPT.</small></span></label>
      </fieldset>
      <div class="ep-data-summary" aria-live="polite"></div>
      <p>Use informações públicas, agregadas ou fictícias. Não insira dados sensíveis, sigilosos ou protegidos, como dados de saúde, cartões ou informações pessoais de terceiros.</p>
      <details class="ep-policy"><summary>Ler o aviso completo de privacidade</summary>${local ? localNotice : notice}</details>
      <label class="ep-ack"><input type="checkbox" name="ep-accept" required><span></span></label>
      <div class="ep-dialog-footer"><button type="button" class="ep-neutral" data-decline>Não aceito</button><button type="submit" class="ep-primary" disabled></button></div>
    </form>
    <section class="ep-declined" hidden><h3 tabindex="-1">Usar os materiais fora do site</h3><p>O preenchimento digital requer sua concordância. Você pode continuar com os arquivos no seu dispositivo ou com uma instalação própria do código.</p>${offlineLinks}<div class="ep-dialog-footer"><button type="button" class="ep-neutral" data-back>Voltar às opções</button><button type="button" class="ep-primary" data-dismiss>Fechar</button></div></section>`;
  const dialog = openDialog('Antes de preencher', body);
  const form = dialog.querySelector('form');
  const options = form.querySelectorAll('[name="ep-mode"]');
  const accept = form.querySelector('[name="ep-accept"]');
  const submit = form.querySelector('[type="submit"]');
  const refusal = dialog.querySelector('.ep-declined');
  if (local) {
    form.querySelector('[value="account"]').closest('label').hidden = true;
    form.querySelector('legend').textContent = 'Preenchimento na sua instalação local';
  }
  let selected = !local && preferred === 'account' ? 'account' : 'guest';
  let result = null;
  const updateMode = mode => {
    selected = mode;
    options.forEach(radio => { radio.checked = radio.value === mode; });
    accept.checked = false;
    submit.disabled = true;
    const account = mode === 'account';
    form.querySelector('.ep-data-summary').textContent = account
      ? 'A OpenAI e seus prestadores hospedam no banco deste Site as estratégias vinculadas à sua conta. A região física não foi confirmada. A equipe que administra o Site tem acesso técnico ao banco. Você pode exportar ou excluir cada estratégia.'
      : 'Os campos ficam somente na memória desta aba. Exporte seu rascunho antes de fechar ou recarregar. A hospedagem pode manter registros técnicos de acesso e segurança.';
    form.querySelector('.ep-ack span').textContent = account
      ? 'Li o aviso, estou ciente da hospedagem e dos usos descritos e concordo em salvar apenas informações que minha instituição autoriza neste ambiente.'
      : 'Li o aviso, estou ciente do uso temporário, dos registros técnicos e dos usos descritos e concordo em preencher apenas informações autorizadas.';
    submit.textContent = account ? (signedIn ? 'Continuar com minha conta' : 'Entrar com ChatGPT') : 'Começar sem login';
  };
  updateMode(selected);
  if (local) {
    form.querySelector('.ep-data-summary').textContent = 'Os campos permanecem na memória desta aba. Antes de fechar ou recarregar, exporte uma cópia para o seu dispositivo.';
    form.querySelector('.ep-ack span').textContent = 'Li o aviso e concordo em preencher apenas informações autorizadas nesta cópia local.';
  }
  options.forEach(radio => radio.addEventListener('change', () => updateMode(radio.value)));
  accept.addEventListener('change', () => { submit.disabled = !accept.checked; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!accept.checked || form.hidden) return;
    result = selected;
    dialog.close();
  });
  form.querySelector('[data-decline]').addEventListener('click', () => {
    accept.checked = false;
    submit.disabled = true;
    form.hidden = true;
    refusal.hidden = false;
    refusal.querySelector('h3').focus();
  });
  refusal.querySelector('[data-back]').addEventListener('click', () => {
    refusal.hidden = true;
    form.hidden = false;
    form.querySelector('[name="ep-mode"]:checked').focus();
  });
  refusal.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
  pendingAccess = new Promise(resolve => {
    dialog.addEventListener('close', () => {
      pendingAccess = undefined;
      resolve(result);
    }, {once:true});
  });
  return pendingAccess;
}
