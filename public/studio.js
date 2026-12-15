import { esc as e, cards, stageHref, issueHref, copyText } from './shared.js';
import {
  STAGES,
  progressFor,
  recordLabel,
  displayValue,
  issuesFor,
  createData,
} from './model.js';
import { renderEditor } from './editor.js';
import { lessons, exercise, glossary } from './lessons.js';
import {
  example,
  diagnosis,
  differences,
  events,
  simulate,
} from './portfolio.js';
import { qrcode } from './vendor/qrcode.mjs';

const empty = () => ({
  version: 1,
  notes: [],
  favorites: [],
  results: {},
  rounds: [],
  history: [],
  seconds: 0,
  last: 0,
  attempts: [],
  runs: [],
});
let book = empty(),
  revision = 0,
  draft,
  session,
  room,
  proposal,
  current = 0,
  view,
  box,
  timer,
  polling,
  cert,
  policy,
  active = 0,
  changed = false,
  personalLoaded = false;
const labels = {
  learn: 'Aprender',
  help: 'Assistente',
  sample: 'Vila das Pontes',
  map: 'Mapa e qualidade',
  notes: 'Caderno',
  history: 'Versões',
  game: 'Simular',
  rooms: 'Oficinas',
  badge: 'Meu progresso',
};
const btn = (cmd, label, primary = false) =>
  '<button type="button" class="btn' +
  (primary ? ' primary' : '') +
  '" data-studio="' +
  e(cmd) +
  '">' +
  e(label) +
  '</button>';
const actions = (...items) =>
  '<div class="actions">' + items.join('') + '</div>';
const block = (name, body) =>
  '<section class="lab-card"><h3>' + e(name) + '</h3>' + body + '</section>';
const para = (t) => '<p>' + e(t) + '</p>';
const select = (id, label, opts, value = '') =>
  '<label>' +
  e(label) +
  '<select id="lab-' +
  id +
  '"><option value="">Selecione…</option>' +
  opts
    .map(
      ([k, t]) =>
        '<option value="' +
        e(k) +
        '" ' +
        (String(value) === String(k) ? 'selected' : '') +
        '>' +
        e(t) +
        '</option>',
    )
    .join('') +
  '</select></label>';
const choices = (key, label, opts, value) =>
  select(
    key,
    label,
    opts.map((o, i) => [i, o]),
    value,
  );
const fields = (id, label, max = 1200) =>
  '<label>' +
  e(label) +
  '<textarea id="lab-' +
  id +
  '" rows="3" maxlength="' +
  max +
  '"></textarea></label>';
const val = (id) => box.querySelector('#lab-' + id)?.value?.trim() || '';
function need(...names) {
  if (names.some((k) => !val(k)))
    throw Error(
      'Complete as escolhas e os campos indicados antes de continuar.',
    );
}
function say(t) {
  const node = box?.querySelector('[role=status]');
  if (node) node.textContent = t;
}
const stamp = () => new Date().toLocaleString('pt-BR');
const seconds = () => Math.max(0, Math.floor(book.seconds));
const duration = () =>
  Math.floor(seconds() / 60) + ' min ' + (seconds() % 60) + ' s';
const verified = () =>
  lessons.filter((_, i) => book.results[i]?.verified).length;
function download(name, t) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([t], { type: 'text/plain;charset=utf-8' }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function api(action, params = {}) {
  return session.call({ action, ...params });
}
function change() {
  changed = true;
  active = Date.now();
}
function snapshot(label) {
  book.history.unshift({
    date: stamp(),
    title: session.title,
    label,
    source: session.id,
    data: structuredClone(session.data),
  });
  change();
}
function diffList(a, b) {
  const items = differences(a, b);
  return items.length
    ? '<ol>' +
        items
          .map(
            (r) =>
              '<li><b>' +
              r.id +
              ' · ' +
              e(r.label) +
              '</b><br>' +
              e(r.old || 'Vazio') +
              ' → ' +
              e(r.value || 'Vazio') +
              '</li>',
          )
          .join('') +
        '</ol>'
    : para('Nenhuma mudança de conteúdo.');
}
function replacePlan(data, origin) {
  if (!session.started)
    throw Error(
      'Inicie o preenchimento e confirme o aviso de dados antes de importar.',
    );
  if (
    !confirm(
      'Aplicar a cópia de ' +
        origin +
        ' à estratégia aberta? A versão anterior ficará no caderno desta aba.',
    )
  )
    return;
  snapshot('Antes de aplicar ' + origin);
  session.replace(structuredClone(data));
  box.close();
}
const stagePicker = () =>
  choices(
    'stage',
    'Canvas',
    cards.map((c) => c[0]),
    current,
  );
function jump(i, field = '', record = '', row = '') {
  return (
    '<a class="btn" href="' +
    stageHref(i + 1, 'preencher', record, field, row) +
    '">' +
    e(field ? 'Ir ao campo' : 'Abrir canvas ' + (i + 1)) +
    '</a>'
  );
}
function help() {
  const [title, q, text, weak, strong, after] = lessons[current];
  const schema = STAGES[current],
    issues = issuesFor(session.data).filter((x) => x.stageId === current + 1);
  return (
    stagePicker() +
    block(
      q,
      para(text) +
        para('Exemplo frágil · ' + weak) +
        para('Exemplo comentado · ' + strong) +
        para(after) +
        actions(
          btn('learn', 'Praticar esta decisão'),
          btn('sample', 'Ver exemplo preenchido'),
        ),
    ) +
    block(
      'Pesquisar campos e conceitos',
      '<input id="lab-search" type="search" aria-label="Buscar no glossário e nos campos" placeholder="Ex.: linha de base">' +
        Object.entries(glossary)
          .map(
            ([name, txt]) =>
              '<details data-term><summary>' +
              e(name) +
              '</summary>' +
              para(txt) +
              '</details>',
          )
          .join('') +
        schema.fields
          .flatMap((f) => [f, ...(f.fields || [])])
          .map(
            (f) =>
              '<details data-term><summary>' +
              e(f.label) +
              '</summary>' +
              para(f.help) +
              para(after) +
              '</details>',
          )
          .join(''),
    ) +
    block(
      'Pendências desta etapa',
      session.started
        ? issueLinks(issues)
        : para('Abra uma estratégia para ver as pendências do projeto.'),
    ) +
    block(
      'Tutorial',
      '<ol><li>Escolha uma etapa ou abra o exemplo.</li><li>Consulte o material e compare as alternativas.</li><li>Em Preencher canvas, escolha o acesso e confirme o aviso.</li><li>Vincule os registros de origem. Abra Mapa e qualidade para revisar.</li><li>Exporte em Meu rascunho e use o prompt de auditoria, se autorizado.</li></ol>',
    )
  );
}
function learn() {
  const l = lessons[current],
    r = (book.results[current] ??= {
      seed: crypto.getRandomValues(new Uint8Array(1))[0] % 4,
    }),
    extra = r.practice;
  const { variant, decision, cause } = exercise(current, r);
  return (
    stagePicker() +
    block(
      l[1],
      '<audio controls preload="none" aria-label="Ouvir a aula" src="/material/aulas/' +
        (current + 1) +
        '.mp3"></audio>' +
        para(l[2]) +
        para(l[5]) +
        actions(
          btn(
            'favorite',
            book.favorites.includes(current)
              ? 'Remover favorito'
              : 'Favoritar aula',
          ),
          btn('help', 'Tirar dúvidas'),
          btn('notes', 'Anotar'),
        ),
    ) +
    block(
      extra ? 'Aplicação independente · ' + variant[0] : 'Exercício guiado',
      para(extra ? 'Aplique o critério ao novo serviço.' : l[1]) +
        choices(
          'decision',
          extra ? 'Qual proposta você escolheria?' : l[6],
          decision,
          r.choice,
        ) +
        choices('reason', 'Por qual motivo?', cause, r.reason) +
        '<details><summary>Pista</summary>' +
        para(l[2]) +
        '<details><summary>Comparar alternativas</summary>' +
        para(l[3] + ' × ' + l[4]) +
        para(l[9]) +
        '</details></details>' +
        actions(
          btn('check', 'Conferir resposta', true),
          btn('solution', 'Ver resolução'),
        ) +
        (r.feedback
          ? '<div class="lab-feedback">' + e(r.feedback) + '</div>'
          : '') +
        (r.ready
          ? actions(btn('transfer', 'Aplicar em outro caso', true))
          : '') +
        (r.verified
          ? actions(
              btn('next', 'Próxima aula', true),
              btn('badge', 'Ver emblemas'),
              jump(current, l[10]),
            )
          : ''),
    )
  );
}
function checkLesson(solution) {
  const l = lessons[current],
    r = (book.results[current] ??= {});
  if (!solution) need('decision', 'reason');
  const { answer, reason, variant } = exercise(current, r);
  const good = !solution && +val('decision') === answer,
    why = !solution && +val('reason') === reason;
  r.feedback = solution
    ? 'Resolução · ' + (r.practice ? variant[2] : l[4]) + '. ' + l[7]
    : !good
      ? l[9]
      : !why
        ? 'A escolha é adequada. Reveja o motivo à luz do exemplo e mantenha a decisão.'
        : l[7] + ' ' + l[5];
  if (!solution)
    book.attempts.push({
      choice: box.querySelector('#lab-decision').selectedOptions[0].textContent,
      reason: box.querySelector('#lab-reason').selectedOptions[0].textContent,
      stage: current,
      date: stamp(),
      good,
      why,
      practice: !!r.practice,
      feedback: r.feedback,
    });
  r.choice = solution ? '' : val('decision');
  r.reason = solution ? '' : val('reason');
  if (!good || !why) r.errors = (r.errors || 0) + 1;
  if (r.errors >= 2 && !(good && why))
    r.feedback +=
      ' Compare estes exemplos antes de tentar outra vez: ' +
      l[3] +
      ' / ' +
      l[4] +
      '.';
  if (r.practice && good && why && !r.revealed) {
    r.verified = true;
    r.evidence = {
      seed: r.seed,
      tries: r.tries,
      decision: +val('decision'),
      reason: +val('reason'),
    };
  }
  if (solution && r.practice) r.revealed = true;
  r.ready = solution || (good && why && !r.verified) || r.revealed;
  change();
  paint(true);
}
function listPlan(data, idx) {
  return data.stages[idx + 1]
    .map((r) =>
      block(
        recordLabel(data, idx + 1, r),
        STAGES[idx].fields
          .map((f) => {
            const v = displayValue(data, idx + 1, r, f);
            return v ? '<p><b>' + e(f.label) + '</b><br>' + e(v) + '</p>' : '';
          })
          .join(''),
      ),
    )
    .join('');
}
function sample() {
  const data = draft || session.example;
  return (
    stagePicker() +
    para(
      draft
        ? 'Cópia de prática nesta aba. Altere os campos e examine as consequências em Mapa e qualidade.'
        : 'Prefeitura de Vila das Pontes · exemplo fictício completo, disponível para consulta.',
    ) +
    actions(
      draft
        ? btn('discard', 'Descartar prática')
        : btn('practice', 'Experimentar em uma cópia', true),
      btn('map', 'Examinar vínculos'),
    ) +
    (draft ? '<div id="lab-editor"></div>' : listPlan(data, current))
  );
}
function issueLinks(issues) {
  return issues.length
    ? '<ul>' +
        issues
          .map(
            (i) =>
              '<li><a href="' +
              issueHref(i) +
              '">' +
              e(i.severity + ' · ' + i.title) +
              '</a> ' +
              e(i.action || i.fix || '') +
              '</li>',
          )
          .join('') +
        '</ul>'
    : para('Nenhuma pendência detectada pelas regras desta dimensão.');
}
function map() {
  const data = draft || session.data,
    p = progressFor(data),
    items = diagnosis(data);
  if (!draft && !session.started)
    return block(
      'Mapa de rastreabilidade',
      para(
        'Abra sua estratégia para acompanhar as relações entre os registros. Para experimentar agora, use a cópia fictícia de Vila das Pontes.',
      ) + btn('exampleMap', 'Ver mapa de Vila das Pontes', true),
    );
  const path = [
    [1, 2, 3, 4],
    [4, 5, 6, 7],
    [2, 9],
    [4, 9],
    [8, 9],
  ];
  function link(id, field = '', r = '', row = '', label = cards[id - 1][0]) {
    return draft
      ? btn('practiceStage:' + id, label)
      : '<a class="btn" href="' +
          stageHref(id, 'preencher', r, field, row) +
          '">' +
          e(label) +
          '</a>';
  }
  let graph = path
    .map((ids) =>
      actions(
        ...ids
          .map((id) =>
            link(
              id,
              '',
              '',
              '',
              cards[id - 1][0] + ' · ' + p.stages[id - 1].percent + '%',
            ),
          )
          .flatMap((s, i) => (i ? [' → ', s] : [s])),
      ),
    )
    .join('');
  const relations = [];
  for (const stage of STAGES)
    for (const r of data.stages[stage.id]) {
      for (const f of stage.fields) {
        const rows = f.type === 'group' ? r[f.key] || [] : [null];
        for (const row of rows)
          for (const sub of row ? f.fields : [f]) {
            if (!sub.source) continue;
            const target = displayValue(data, stage.id, r, sub, row);
            relations.push(
              '<li>' +
                link(
                  stage.id,
                  (row ? f.key + '.' : '') + sub.key,
                  r.id,
                  row?.id,
                  recordLabel(data, stage.id, r) + ' · ' + sub.label,
                ) +
                ' → ' +
                e(target || 'Sem vínculo') +
                '</li>',
            );
          }
      }
    }
  const saved = book.history.find((h) => h.source === session.id);
  return (
    (draft
      ? actions(
          btn('sample', 'Voltar à prática'),
          btn('discard', 'Encerrar prática e ver meu projeto'),
        )
      : '') +
    para(
      (draft ? 'Cópia de prática' : 'Estratégia aberta') +
        ' · ' +
        p.percent +
        '% preenchidos. Os critérios avaliam campos e vínculos. A interpretação das justificativas cabe à equipe.',
    ) +
    block(
      'Percursos de revisão',
      graph +
        '<details open><summary>Vínculos dos registros</summary><ul>' +
        relations.join('') +
        '</ul></details>',
    ) +
    (saved && !draft
      ? block(
          'O que mudou desde o último registro',
          diffList(saved.data, data) +
            para('Confira os registros dependentes nos percursos acima.'),
        )
      : '') +
    items
      .map(
        (x) =>
          '<details class="lab-card"><summary>' +
          e(x.name) +
          ' · ' +
          x.issues.length +
          ' pendências</summary>' +
          para(
            x.ids.length
              ? 'Canvases ' + x.ids.join(', ')
              : 'Todos os campos aplicáveis',
          ) +
          (draft
            ? x.issues
                .map((i) => btn('practiceStage:' + i.stageId, i.title))
                .join('')
            : issueLinks(x.issues)) +
          '</details>',
      )
      .join('')
  );
}
function notes() {
  return (
    stagePicker() +
    fields('note', 'Anotação, fonte ou decisão') +
    actions(
      btn('addNote', 'Registrar nota', true),
      btn('export', 'Memorial sem notas'),
      btn('full', 'Memorial com notas'),
    ) +
    block(
      'Favoritos',
      book.favorites.map((i) => btn('lesson:' + i, lessons[i][0])).join('') ||
        para('Use Favoritar aula para guardar uma referência.'),
    ) +
    book.notes
      .map((n, i) =>
        block(
          lessons[n.i][0] + ' · ' + n.date,
          para(n.text) +
            actions(
              btn('lesson:' + n.i, 'Rever origem'),
              btn('remove:' + i, 'Excluir nota'),
            ),
        ),
      )
      .join('') +
    block(
      'Últimas decisões',
      book.attempts
        .slice(-8)
        .reverse()
        .map((a) => para(lessons[a.stage][0] + ' · ' + a.feedback))
        .join(''),
    )
  );
}
function history() {
  if (!session.started)
    return para('Comece uma estratégia para registrar e recuperar versões.');
  return (
    para(
      'Guarde um retrato dos nove canvases. A comparação mostra o conteúdo anterior e o atual. Para conservar em outro dispositivo, salve o caderno na conta.',
    ) +
    btn('snapshot', 'Registrar versão', true) +
    book.history
      .map((h, i) =>
        block(
          h.title + ' · ' + h.date,
          para(h.label) +
            '<details><summary>Comparar com o projeto aberto</summary>' +
            diffList(h.data, session.data) +
            '</details>' +
            actions(
              btn('restore:' + i, 'Recuperar esta versão'),
              btn('forget:' + i, 'Excluir versão'),
            ),
        ),
      )
      .join('')
  );
}
function runText(rounds) {
  const states = simulate(rounds);
  return rounds
    .map((r, i) =>
      [
        events[i][0],
        events[i][1 + r.choice],
        r.confidence,
        r.signal,
        r.reason,
        summary(states[i]),
      ].join(' · '),
    )
    .join('\n');
}
function summary(s) {
  return (
    'Orçamento ' +
    s.budget +
    ' · Alcance ' +
    s.reach +
    ' · Risco ' +
    s.risk +
    (s.blocked ? ' · sem recursos para esta ação' : '')
  );
}
function game() {
  const n = book.rounds.length,
    states = simulate(book.rounds),
    s = states.at(-1) || { budget: 100, reach: 0, risk: 30 };
  const event = events[n],
    swap = n % 2 === 0;
  const plan = session.data.stages[4][0]?.name || 'Licença na fila certa';
  return (
    block(
      'Ciclo ' + Math.min(n + 1, 8) + ' de 8 · ' + (book.mission || plan),
      para(
        'Simulação fictícia. Busque alcance de pelo menos 50 pontos, com risco de até 30. Cada decisão consome recursos e altera a exposição a danos. Valores ilustrativos em escala de 0 a 100.',
      ) +
        para(summary(s)) +
        (!n
          ? choices(
              'project',
              'Projeto de referência',
              session.data.stages[4]
                .map((r, i) => r.name || 'Projeto ' + (i + 1))
                .concat(['Licença na fila certa']),
              session.data.stages[4][0]?.name
                ? 0
                : session.data.stages[4].length,
            )
          : para(book.goal || '')) +
        (book.rounds.length
          ? para(
              'Última decisão · ' +
                events[n - 1][book.rounds[n - 1].choice + 1] +
                ' · orçamento ' +
                (s.budget - (states[n - 2]?.budget ?? 100)) +
                ' · alcance +' +
                (s.reach - (states[n - 2]?.reach ?? 0)) +
                ' · risco ' +
                (s.risk - (states[n - 2]?.risk ?? 30)),
            )
          : '') +
        (n
          ? para(
              'Previsão anterior · ' +
                book.rounds[n - 1].signal +
                ' Compare com os pontos atuais antes da próxima decisão.',
            )
          : '') +
        (event
          ? choices(
              'action',
              event[0],
              swap ? [event[2], event[1]] : event.slice(1, 3),
            ) +
            choices('confidence', 'Confiança', ['Baixa', 'Média', 'Alta']) +
            fields('signal', 'Qual sinal espera observar?') +
            fields('why', 'Justificativa e revisão do ciclo anterior') +
            btn('advance', 'Executar decisão', true)
          : para(
              s.reach >= 50 && s.risk <= 30
                ? 'Metas simuladas alcançadas.'
                : 'Revise a relação entre alcance e exposição ao risco.',
            ) + btn('restart', 'Guardar rodada e reiniciar')),
    ) +
    (n
      ? block(
          'Retrospectiva',
          '<pre class="prompt">' +
            e(runText(book.rounds)) +
            '</pre>' +
            choices(
              'replay',
              'Inverter uma decisão com os mesmos acontecimentos',
              events.slice(0, n).map((x) => x[0]),
            ) +
            actions(
              btn('compare', 'Comparar trajetórias'),
              btn('report', 'Baixar relatório'),
            ) +
            '<div id="lab-comparison"></div>',
        )
      : '') +
    book.runs
      .map((r) =>
        block(
          r.mission,
          '<pre class="prompt">' + e(runText(r.rounds)) + '</pre>',
        ),
      )
      .join('')
  );
}
let rooms = [],
  selected = 0,
  proposalText = '';
function badge() {
  return (
    block(
      'Progresso individual',
      para(
        verified() +
          ' de 9 aplicações independentes · ' +
          duration() +
          ' de atividade nesta trilha. Cada emblema exige decisão e justificativa em outro contexto.',
      ) +
        lessons
          .map(([name], i) =>
            actions(
              btn(
                'lesson:' + i,
                (book.results[i]?.verified
                  ? '✓ Emblema · '
                  : book.results[i]?.ready
                    ? 'Praticar · '
                    : 'Estudar · ') + name,
              ),
            ),
          )
          .join(''),
    ) +
    block(
      'Certificação',
      para(
        policy?.enabled
          ? 'Emissão após registro das nove aplicações. O nome e o tempo ficarão visíveis pelo código de consulta.'
          : 'Política IA-3.0 em validação pedagógica. O tempo observado e os emblemas servem para acompanhamento individual. A emissão oficial depende da aprovação da Rede.',
      ) +
        (cert
          ? certificate(cert, true)
          : policy?.enabled && verified() === 9
            ? fields('name', 'Nome público para o certificado', 100) +
              btn('issue', 'Autorizar publicação e emitir')
            : '') +
        (session.account ? btn('copy', 'Consultar segunda via') : ''),
    ) +
    block(
      'Verificar um registro',
      '<input id="lab-code" placeholder="Código de verificação" aria-label="Código de verificação">' +
        btn('verify', 'Consultar') +
        '<div id="lab-verify"></div>',
    )
  );
}
function certificate(c, own) {
  const url = location.origin + '/#verificar/' + encodeURIComponent(c.id);
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  return (
    '<article class="lab-certificate"><h3>Estratég.IA Pública · trilha de aplicação</h3>' +
    para(
      c.name +
        ' concluiu as nove aplicações da trilha. ' +
        new Date(c.date).toLocaleDateString('pt-BR') +
        ' · ' +
        c.version +
        ' · ' +
        Math.floor(c.seconds / 60) +
        ' minutos ativos.',
    ) +
    qr.createSvgTag(3, 4) +
    para(c.id) +
    '</article>' +
    (own
      ? actions(
          btn('print', 'Imprimir ou salvar em PDF'),
          '<a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&amp;name=Estrat%C3%A9g.IA%20P%C3%BAblica&amp;certUrl=' +
            encodeURIComponent(url) +
            '&amp;certId=' +
            encodeURIComponent(c.id) +
            '">Adicionar ao LinkedIn</a>',
          btn('revoke', 'Revogar'),
        )
      : '')
  );
}
async function verify(code) {
  const response = await fetch(
    '/api/certificate?id=' + encodeURIComponent(code),
    { cache: 'no-store' },
  );
  const item = await response.json();
  box.querySelector('#lab-verify').innerHTML = response.ok
    ? certificate(item, false)
    : para(item.error);
}
function workshop() {
  if (session.local)
    return block(
      'Oficinas com equipe',
      para(
        'As oficinas compartilhadas utilizam o banco de dados da versão hospedada. Abra o site para entrar com sua conta.',
      ) +
        '<a class="btn" href="https://toolkit-estrategia-publica.conexinovapub.chatgpt.site/" target="_blank" rel="noopener">Abrir site</a>',
    );
  if (!session.account)
    return block(
      'Oficinas com equipe',
      para(
        'Use sua conta para criar uma sala, solicitar participação e contribuir. O facilitador autoriza cada entrada.',
      ) + btn('login', 'Acessar minha conta'),
    );
  if (!room)
    return (
      block(
        'Criar uma estratégia compartilhada',
        para(
          'A sala recebe uma cópia independente dos nove canvases. Confira o conteúdo antes de compartilhar. Os participantes aprovados poderão ler a cópia. Use informações públicas ou fictícias.',
        ) +
          fields('title', 'Nome da oficina', 120) +
          btn('create', 'Criar sala', true),
      ) +
      block(
        'Solicitar entrada',
        '<input id="lab-invite" placeholder="Código da sala" aria-label="Código da sala">' +
          fields('alias', 'Apelido visível à equipe', 40) +
          btn('join', 'Aceitar convite e solicitar acesso'),
      ) +
      block(
        'Minhas oficinas',
        btn('list', 'Atualizar lista') +
          rooms.map((r) => btn('open:' + r.id, r.title)).join(''),
      )
    );
  const r = room.room;
  if (r.pending)
    return (
      para(
        'Aguardando aprovação. O conteúdo fica disponível após a autorização do facilitador.',
      ) + actions(btn('refresh', 'Verificar acesso'), btn('lobby', 'Voltar'))
    );
  const owner = r.role === 'owner',
    edit = r.role !== 'reader',
    individual = r.phase === 'individual',
    vote = r.phase === 'vote';
  const candidates = r.ideas
    .map((i) => {
      const next = structuredClone(r.data);
      next.stages[i.stage] = i.rows;
      return block(
        i.author + ' · Canvas ' + i.stage,
        para(i.text) +
          para(
            new Date(i.at).toLocaleString('pt-BR') +
              (individual ? '' : ' · ' + i.count + ' votos'),
          ) +
          '<details><summary>Comparar proposta com a versão coletiva</summary>' +
          diffList(r.data, next) +
          '</details>' +
          (vote && edit
            ? btn('vote:' + i.id, r.vote === i.id ? 'Seu voto' : 'Votar')
            : owner && r.phase === 'closed'
              ? btn('apply:' + i.id, 'Consolidar este canvas')
              : ''),
      );
    })
    .join('');
  return (
    block(
      r.title,
      para(
        'Rodada ' +
          r.cycle +
          ' · ' +
          (individual
            ? 'Contribuições individuais ocultas'
            : vote
              ? 'Propostas reveladas e votação'
              : 'Consolidação') +
          ' · Revisão ' +
          room.revision,
      ) +
        actions(
          btn('refresh', 'Atualizar'),
          btn('lobby', 'Minhas salas'),
          owner
            ? btn(
                'phase',
                individual
                  ? 'Revelar e abrir votação'
                  : vote
                    ? 'Encerrar votação'
                    : 'Iniciar nova rodada',
                true,
              )
            : btn('leave', 'Sair da equipe'),
        ) +
        (owner
          ? para('Código de convite · ' + room.id) +
            btn('invite', 'Copiar código') +
            btn('delete', 'Excluir sala')
          : '') +
        '<details><summary>Participantes e permissões</summary>' +
        r.members
          .map(
            (m) =>
              para(
                m.name +
                  ' · ' +
                  {
                    owner: 'Facilitador',
                    reader: 'Leitura',
                    editor: 'Edição',
                    pending: 'Aguardando',
                  }[m.role],
              ) +
              (owner && m.id !== r.me
                ? actions(
                    btn('member:' + m.id + ':reader', 'Leitura'),
                    btn('member:' + m.id + ':editor', 'Edição'),
                    btn('member:' + m.id + ':remove', 'Remover'),
                  )
                : ''),
          )
          .join('') +
        '</details>',
    ) +
    block(
      'Estratégia coletiva',
      choices(
        'roomstage',
        'Canvas para consultar ou editar',
        cards.map((c) => c[0]),
        selected,
      ) +
        (proposal
          ? '<div id="lab-editor"></div>' +
            fields('offer', 'Explique a proposta', 2000) +
            actions(
              btn('offer', 'Enviar à rodada', true),
              btn('cancelOffer', 'Descartar edição'),
            )
          : listPlan(r.data, selected) +
            (individual && edit
              ? btn('propose', 'Editar cópia para propor mudanças', true)
              : '')) +
        (session.started
          ? '<details><summary>Comparar com minha estratégia</summary>' +
            diffList(session.data, r.data) +
            btn('import', 'Aplicar versão coletiva ao meu projeto') +
            '</details>'
          : ''),
    ) +
    block(
      individual ? 'Minhas propostas' : 'Propostas da rodada',
      candidates || para('Nenhuma contribuição disponível.'),
    ) +
    block(
      'Histórico de consolidação',
      r.applied
        .map((a) =>
          para(a.author + ' · ' + a.stage + ' · ' + a.text + ' · ' + a.at),
        )
        .join(''),
    )
  );
}
async function roomAction(cmd, id, role) {
  const params = { id: room?.id, rev: room?.revision };
  if (cmd === 'lobby' || cmd === 'list') {
    if (proposal && !confirm('Descartar a proposta ainda não enviada?')) return;
    room = null;
    rooms = (await api('list')).rooms;
    proposal = null;
    paint();
    return;
  }
  if (cmd === 'create') {
    need('title');
    if (
      !confirm(
        'Compartilhar uma cópia dos nove canvases com os membros aprovados?',
      )
    )
      return;
    params.title = val('title');
    params.data = session.data;
  }
  if (cmd === 'join') {
    need('alias', 'invite');
    params.name = val('alias');
    params.id = val('invite');
  }
  if (cmd === 'open') params.id = id;
  if (cmd === 'refresh') cmd = 'open';
  if (cmd === 'member') {
    params.member = id;
    params.role = role;
  }
  if (cmd === 'offer') {
    need('offer');
    params.rows = proposal.stages[selected + 1];
    params.stage = selected + 1;
    params.text = val('offer');
  }
  if (cmd === 'vote' || cmd === 'apply') params.idea = id;
  if (
    cmd === 'apply' &&
    !confirm(
      'Substituir o canvas inteiro pela proposta escolhida? Confira a comparação. As alternativas ficam disponíveis até a próxima rodada.',
    )
  )
    return;
  if (cmd === 'phase' && proposal)
    throw Error('Envie ou descarte a edição antes de avançar.');
  if (
    cmd === 'phase' &&
    !confirm(
      'Avançar a rodada? Uma nova rodada encerra o acesso às propostas anteriores e conserva as decisões consolidadas.',
    )
  )
    return;
  if (
    ['delete', 'leave'].includes(cmd) &&
    !confirm(
      'Confirmar ' +
        (cmd === 'delete'
          ? 'exclusão definitiva da sala e de suas propostas?'
          : 'saída da equipe? As contribuições enviadas ficam na sala.'),
    )
  )
    return;
  const result = await api(cmd, params);
  room = result.room ? result : null;
  if (
    cmd !== 'open' ||
    room?.room.phase !== 'individual' ||
    !['owner', 'editor'].includes(room?.room.role)
  ) {
    proposal = null;
    proposalText = '';
  }
  paint();
}
function editor(data, stage, recordId, fieldKey, rowId) {
  const container = box.querySelector('#lab-editor');
  renderEditor({
    container,
    data,
    stageId: stage,
    recordId,
    fieldKey,
    rowId,
    onChange: () => {},
    onNavigate: (p) => {
      if (view === 'rooms' && p.stageId !== stage) {
        say('Envie a proposta atual antes de alterar outro canvas.');
        return;
      }
      if (view === 'sample') current = p.stageId - 1;
      editor(data, p.stageId, p.recordId, p.fieldKey, p.rowId);
      if (view === 'sample') box.querySelector('#lab-stage').value = current;
    },
  });
}
function paint(keep = false) {
  const top = box.scrollTop;
  const body = {
    learn,
    help,
    sample,
    map,
    notes,
    history,
    game,
    rooms: workshop,
    badge,
  }[view]();
  box.innerHTML =
    '<header class="studio-top"><strong>Estratég.IA Pública</strong>' +
    btn('close', 'Voltar ao toolkit') +
    '</header><nav aria-label="Recursos de aprendizagem">' +
    Object.entries(labels)
      .map(([k, t]) => btn(k, t, k === view))
      .join('') +
    '</nav><div role="status" aria-live="polite"></div><h2 id="studio-title">' +
    labels[view] +
    '</h2>' +
    '<p class="tagline">' +
    (session.account
      ? 'Caderno pessoal · salve e reabra manualmente na conta. As salas são compartilhadas.'
      : 'Atividade temporária nesta aba. Recarregar encerra a prática.') +
    ' Use dados fictícios ou públicos.</p>' +
    (session.account
      ? actions(
          btn('save', 'Salvar caderno na conta'),
          btn('read', 'Reabrir caderno'),
          btn('erase', 'Excluir caderno salvo'),
        )
      : '') +
    body +
    '<div class="actions">' +
    btn('close', 'Voltar ao toolkit') +
    '</div>';
  if (view === 'sample' && draft) editor(draft, current + 1);
  if (view === 'rooms' && proposal && box.querySelector('#lab-editor')) {
    editor(proposal, selected + 1);
    box.querySelector('#lab-offer').value = proposalText;
  }
  box.scrollTop = keep ? top : 0;
}
function actionReport(full) {
  const log = book.attempts.map(
    (a) =>
      a.date +
      ' · ' +
      lessons[a.stage][0] +
      ' · ' +
      (a.practice ? 'Aplicação' : 'Exercício') +
      ' · ' +
      a.choice +
      ' · ' +
      a.reason +
      ' · ' +
      a.feedback,
  );
  const notes = full
    ? book.notes.map((a) => a.date + ' · ' + lessons[a.i][0] + ' · ' + a.text)
    : [];
  return [
    'Memorial de aprendizagem · Estratég.IA Pública',
    verified() + ' emblemas · ' + duration(),
    ...log,
    ...notes,
    'Simulação',
    runText(book.rounds),
    'Próximas aplicações',
    ...lessons.filter((_, i) => !book.results[i]?.verified).map((l) => l[0]),
  ].join('\n');
}
async function handle(command) {
  const [cmd, id, role] = command.split(':'),
    i = Number(id);
  if (Object.hasOwn(labels, cmd)) {
    view = cmd;
    paint();
    return;
  }
  if (cmd === 'close') {
    box.close();
    return;
  }
  if (cmd === 'login') {
    box.close();
    session.login();
    return;
  }
  if (cmd === 'check' || cmd === 'solution') {
    checkLesson(cmd === 'solution');
    return;
  }
  if (cmd === 'lesson' || cmd === 'next') {
    current = cmd === 'next' ? (current + 1) % 9 : i;
    book.last = current;
    view = 'learn';
    change();
  } else if (cmd === 'transfer') {
    const r = book.results[current];
    Object.assign(r, {
      seed: crypto.getRandomValues(new Uint8Array(1))[0] % 4,
      practice: true,
      ready: false,
      choice: '',
      reason: '',
      feedback: '',
      tries: (r.tries || 0) + 1,
      revealed: false,
    });
    change();
  } else if (cmd === 'favorite') {
    book.favorites = book.favorites.includes(current)
      ? book.favorites.filter((x) => x !== current)
      : [...book.favorites, current];
    change();
  } else if (cmd === 'addNote') {
    need('note');
    book.notes.unshift({ date: stamp(), i: current, text: val('note') });
    change();
  } else if (cmd === 'remove' || cmd === 'forget') {
    if (!confirm('Excluir o registro selecionado deste caderno?')) return;
    (cmd === 'remove' ? book.notes : book.history).splice(i, 1);
    change();
  } else if (cmd === 'export' || cmd === 'full') {
    download('Memorial.txt', actionReport(cmd === 'full'));
    return;
  } else if (cmd === 'practice' || cmd === 'exampleMap') {
    draft = structuredClone(session.example);
  } else if (cmd === 'discard') {
    if (confirm('Encerrar a cópia de prática?')) draft = null;
  } else if (cmd === 'practiceStage') {
    current = i - 1;
    view = 'sample';
  } else if (cmd === 'snapshot') {
    snapshot('Registro manual');
  } else if (cmd === 'restore') {
    replacePlan(book.history[i].data, book.history[i].date);
    return;
  } else if (cmd === 'advance') {
    need('action', 'confidence', 'signal', 'why');
    if (!book.rounds.length) {
      const project = session.data.stages[4][+val('project')];
      book.mission = project?.name || 'Licença na fila certa';
      book.goal = project?.name
        ? session.data.stages[3]
            .filter((o) => project.okrIds?.includes(o.id))
            .map((o) => o.objective)
            .join(' · ') || 'Confira o vínculo com o objetivo do projeto.'
        : 'Reduzir erros de encaminhamento na triagem.';
    }
    book.comparison = '';
    book.rounds.push({
      choice:
        book.rounds.length % 2 === 0
          ? 1 - Number(val('action'))
          : Number(val('action')),
      confidence: ['Baixa', 'Média', 'Alta'][val('confidence')],
      signal: val('signal'),
      reason: val('why'),
    });
    change();
  } else if (cmd === 'compare') {
    need('replay');
    const n = +val('replay'),
      copy = structuredClone(book.rounds);
    copy[n].choice = 1 - copy[n].choice;
    book.comparison =
      'Alternativa simulada a partir de ' + events[n][0] + '\n' + runText(copy);
    box.querySelector('#lab-comparison').innerHTML = block(
      'Primeira mudança · ' + events[n][0],
      para('Original · ' + summary(simulate(book.rounds).at(-1))) +
        para('Alternativa · ' + summary(simulate(copy).at(-1))) +
        para(
          'As previsões e justificativas abaixo pertencem à trajetória inicial.',
        ) +
        '<pre class="prompt">' +
        e(runText(copy)) +
        '</pre>',
    );
    return;
  } else if (cmd === 'restart') {
    book.runs.push({ mission: book.mission, rounds: book.rounds });
    book.rounds = [];
    book.mission = '';
    change();
  } else if (cmd === 'report') {
    download(
      'Simulacao.txt',
      [
        book.mission,
        book.goal,
        'Referência inicial · orçamento 100, alcance 0, risco 30',
        runText(book.rounds),
        book.comparison || '',
      ].join('\n'),
    );
    return;
  } else if (cmd === 'save') {
    if (!personalLoaded) {
      const stored = await api('read');
      if (stored.study)
        throw Error(
          'Já existe um caderno na conta. Exporte o memorial local e reabra o caderno antes de editar.',
        );
      personalLoaded = true;
    }
    const res = await api('save', { study: book, rev: revision });
    revision = res.revision;
    changed = false;
    say('Caderno salvo · revisão ' + revision);
    return;
  } else if (cmd === 'read') {
    if (
      changed &&
      !confirm('Substituir o caderno da aba pela versão da conta?')
    )
      return;
    const stored = await api('read');
    book = stored.study || empty();
    revision = stored.revision;
    policy = stored.policy;
    current = book.last;
    personalLoaded = true;
    changed = false;
    view = 'learn';
  } else if (cmd === 'erase') {
    if (
      !confirm(
        'Excluir da conta o caderno, o histórico e os registros de aprendizagem?',
      )
    )
      return;
    await api('erase', { rev: revision });
    book = empty();
    revision = 0;
    personalLoaded = true;
    changed = false;
    view = 'notes';
  } else if (cmd === 'verify') {
    need('code');
    await verify(val('code'));
    return;
  } else if (cmd === 'issue' || cmd === 'copy' || cmd === 'revoke') {
    if (
      cmd === 'issue' &&
      !confirm(
        'Autorizo a publicação do meu nome, duração, código e data na consulta pública de certificado.',
      )
    )
      return;
    if (cmd === 'revoke' && !confirm('Revogar este registro público?')) return;
    const result = await api(cmd, { name: val('name') });
    cert = result.certificate;
    policy = result.policy;
    if (!cert && cmd === 'copy') {
      paint();
      say('Nenhum certificado emitido nesta conta.');
      return;
    }
  } else if (cmd === 'print') {
    window.print();
    return;
  } else if (cmd === 'invite') {
    say(
      (await copyText(room.id))
        ? 'Código copiado.'
        : 'Selecione o código da sala.',
    );
    return;
  } else if (cmd === 'import') {
    replacePlan(room.room.data, 'oficina ' + room.room.title);
    return;
  } else if (cmd === 'propose') {
    proposal = structuredClone(room.room.data);
    proposalText = '';
  } else if (cmd === 'cancelOffer') {
    proposal = null;
    proposalText = '';
  } else {
    await roomAction(cmd, id, role);
    return;
  }
  paint();
}
export function resetStudio() {
  box?.close();
  book = empty();
  current = 0;
  revision = 0;
  room = proposal = draft = cert = policy = null;
  rooms = [];
  personalLoaded = changed = false;
  proposalText = '';
}
export function openStudio(context, start, stage, code) {
  if (box?.open) return;
  session = context;
  view = start;
  current = stage ? stage - 1 : book.last;
  box = document.createElement('dialog');
  box.className = 'studio';
  box.setAttribute('aria-labelledby', 'studio-title');
  const localBox = box;
  document.body.append(box);
  paint();
  box.showModal();
  active = Date.now();
  box.addEventListener('input', (event) => {
    active = Date.now();
    if (event.target.id === 'lab-search') {
      const query = val('search').toLowerCase();
      box
        .querySelectorAll('[data-term]')
        .forEach(
          (el) => (el.hidden = !el.textContent.toLowerCase().includes(query)),
        );
    }
    if (event.target.id === 'lab-offer') proposalText = val('offer');
  });
  box.addEventListener('change', (event) => {
    if (['lab-decision', 'lab-reason'].includes(event.target.id)) {
      const r = book.results[current];
      r.choice = val('decision');
      r.reason = val('reason');
      change();
    }
    if (event.target.id === 'lab-stage') {
      current = Number(val('stage'));
      book.last = current;
      change();
      paint();
    }
    if (event.target.id === 'lab-roomstage') {
      if (proposal) {
        event.target.value = selected;
        say('Envie ou descarte a edição atual.');
        return;
      }
      selected = Number(val('roomstage'));
      paint();
    }
  });
  box.addEventListener('click', async (event) => {
    active = Date.now();
    if (event.target.closest('a[href^="#"]')) {
      box.close();
      return;
    }
    const b = event.target.closest('[data-studio]');
    if (!b || box.dataset.busy) return;
    localBox.dataset.busy = '1';
    b.disabled = true;
    try {
      await handle(b.dataset.studio);
    } catch (err) {
      say(err.message);
    } finally {
      b.disabled = false;
      delete localBox.dataset.busy;
    }
  });
  timer = setInterval(() => {
    if (!document.hidden && view === 'learn' && Date.now() - active < 60000)
      book.seconds++;
  }, 1000);
  polling = setInterval(async () => {
    if (!room || document.hidden || !localBox.open) return;
    try {
      const id = room.id,
        update = await api('open', { id });
      if (!localBox.open || id !== room?.id) return;
      if (update.room.pending && !room.room.pending) {
        room = update;
        proposal = null;
        paint();
      } else if (update.revision !== room.revision)
        say(
          'Há novas contribuições ou permissões. Use Atualizar para conferir.',
        );
    } catch (err) {
      if ([403, 404, 412].includes(err.status)) {
        room = null;
        proposal = null;
        rooms = [];
        if (view === 'rooms') paint();
      }
      say('Confira o acesso à sala.');
    }
  }, 15000);
  const tick = timer,
    poll = polling;
  box.addEventListener(
    'close',
    () => {
      clearInterval(tick);
      clearInterval(poll);
      localBox.remove();
    },
    { once: true },
  );
  if (code) verify(code).catch(() => say('Consulta indisponível.'));
}
