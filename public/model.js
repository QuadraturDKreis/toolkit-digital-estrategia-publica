// Estrutura digital dos nove canvases Estratég.IA Pública, de Rodrigo Narcizo.
// As seleções guardam IDs estáveis. Resolver os vínculos na leitura conserva a origem.
const field = (type, key, label, help, extra = {}) => ({ type, key, label, help, ...extra });
const text = (...args) => field('text', ...args);
const area = (...args) => field('textarea', ...args);
const derived = (key, label, help, resolve) => field('derived', key, label, help, { resolve });
const select = (key, label, help, options) => field('select', key, label, help, { options });
const ref = (key, label, help, source, extra = {}) => field('ref', key, label, help, { source, ...extra });
const refs = (key, label, help, source, extra = {}) => field('refs', key, label, help, { source, ...extra });
const group = (key, label, help, fields, extra = {}) => field('group', key, label, help, { fields, ...extra });
const section = (name, fields) => fields.map(f => ({...f, section: name}));
const stage = (id, title, shortTitle, recordLabel, fields, multiple = false) => ({ id, title, shortTitle, recordLabel, fields, multiple });
const low = { severity: 'baixa' };
const high = { severity: 'alta' };
const optional = { optional: true };
const list = value => Array.isArray(value) ? value : [];
const str = value => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
const records = (data, id) => list(data?.stages?.[id]);
const first = (d, id) => records(d, id)[0] || {};
const present = value => Array.isArray(value) ? value.length > 0 : str(value) !== '';
const missingValue = value => !present(value) || /^(?:\?+|a (?:apurar|medir|definir)|não (?:medid[oa]|apurad[oa]|disponível)|n\/?d|desconhecid[oa])$/i.test(str(value));

const teamModel = (_d, r) => ['Centralizado','Híbrido'].includes(r.model);
const member = text('role', 'Cargo ou unidade', 'Identifique o cargo ou a área, sem incluir dados pessoais.');
const riskProcesses = ['Mapeamento', 'Monitoramento', 'Avaliação', 'Revisão'];
const lifecycle = [
  ['admission','0. Admissão','receber e selecionar demandas','admitir a ideia para design'],
  ['design','1. Design','redefinir o problema e desenhar a solução','autorizar o piloto'],
  ['pilot','2. Piloto','testar a hipótese com usuários e aprender','autorizar a implementação'],
  ['implementation','3. Implementação','preparar e colocar a solução em uso real','autorizar a operação monitorada'],
  ['monitoring','4. Monitoramento','acompanhar o desempenho e os impactos em operação','manter, modificar ou encaminhar a solução para encerramento'],
  ['closure','5. Encerramento','descontinuar o serviço e registrar as lições aprendidas','autorizar a descontinuidade e o encerramento'],
];
const lifecycleFields = lifecycle.flatMap(([key,label,aim,gate]) => section(label, [
  area(key+'Actions','Ações e procedimentos','Quais ações serão realizadas para '+aim+'?'),
  area(key+'Raci','Envolvidos e papéis (RACI)','Identifique quem executa (R), quem responde e aprova (A), quem é consultado (C) e quem é informado (I).'),
  area(key+'Gate','Critérios de decisão','Quais critérios a organização verificará para '+gate+'?',high),
  area(key+'Evidence','Evidências e dados','Que registros demonstram que os critérios foram cumpridos?'),
]));
const scaleFields = () => [
  text('name','Nível','Dê um nome ao nível adotado, como “Alta”.'),
  area('definition','Definição','Descreva um critério observável para distinguir esse nível dos demais.'),
];
const actionFields = () => [
  area('action','Ação','Descreva a medida. Se a decisão for não agir, registre essa decisão e sua justificativa.'),
  text('responsible','Responsável pela execução (R)','Indique uma função ou unidade.',high),
  text('accountable','Autoridade responsável (A)','Quem aprova e responde pela execução?'),
  text('consulted','Consultados (C)','Quais áreas contribuem antes da decisão?',optional),
  text('informed','Informados (I)','Quem precisa ser comunicado?',optional),
];

export const STAGES = [
  stage(1,'Propósito e visão de IA','Propósito e visão','Propósito e visão',[
    ...section('Propósito ou missão',[
      area('impactIdeas','Impactos','Que efeitos positivos a IA pode gerar na vida das pessoas? Liste as ideias do grupo.'),
      area('contributionIdeas','Contribuições','O que a organização pode fazer para produzir esses impactos?'),
      text('contribution','Contribuição escolhida','Escreva a contribuição principal que a organização pode assumir.'),
      text('impact','Impacto escolhido','Descreva a mudança esperada para as pessoas.'),
      derived('mission','Declaração de propósito ou missão','Composição automática da contribuição e do impacto escolhidos.',(d,r) => mission(r)),
      area('missionAlignment','Alinhamento do propósito ou missão','Como a declaração se conecta à missão e ao plano estratégico da organização?',low),
    ]),
    ...section('Visão de IA',[
      area('recognitionIdeas','Reconhecimentos','Como a organização quer ser reconhecida, dentro e fora dela? Liste as possibilidades.'),
      text('organization','Organização pública ou departamento','Qual organização ou unidade assumirá a visão?'),
      text('recognition','Reconhecimento escolhido','Como a organização quer ser reconhecida pelo seu uso da IA?'),
      text('visionDate','Prazo da visão','Informe um marco temporal, como dezembro de 2030.'),
      derived('vision','Declaração de visão','Composição automática da organização, reconhecimento e prazo.',(d,r) => vision(r)),
      area('proof','Resultados para comprovação','Quais resultados mensuráveis ou verificáveis demonstrarão que a visão foi alcançada?'),
      area('visionAlignment','Alinhamento da visão','Explique a ligação entre a visão de IA e o propósito definido acima.',low),
    ]),
  ]),
  stage(2,'Construção de futuros possíveis e desejáveis','Futuros','Construção de futuros',[
    derived('visionFrom1','Visão estratégica de IA','Transportada do Canvas 1.',d => vision(first(d,1))),
    text('year','Ano do futuro imaginado','Em que ano o grupo se coloca para explorar os futuros?'),
    ...section('Presente · análise PESTAL',[
      ...['Político','Econômico','Social','Tecnológico','Ambiental','Legal ou regulatório'].map((label,i) =>
        area('pestal'+i,label,'Quais fatores do contexto atual influenciam o uso da IA nesta dimensão?')),
    ]),
    ...section('Do antifuturo ao futuro desejável',[
      group('anti','Pior futuro (antifuturo)','Registre uma característica observável por item.',[text('name','Característica do antifuturo','Como seria o pior futuro para a organização e para as pessoas?')]),
      group('events','Jornada para o antifuturo','Mapeie os eventos que podem conduzir ao pior cenário. Eles aparecerão na lista do Canvas 9.',[
        text('name','Evento possível','Qual decisão, omissão ou acontecimento pode conduzir ao antifuturo?'),
        refs('antiIds','Características do antifuturo associadas','Selecione os efeitos futuros desse evento.','anti'),
      ]),
      group('futures','Futuros desejáveis','Converta cada característica do antifuturo em uma alternativa desejável.',[
        text('name','Característica desejável','Como seria o futuro desejado?'),
        refs('antiIds','Características invertidas','Quais características do antifuturo deram origem a esta alternativa?','anti'),
      ]),
      group('indicators','Indicadores de resultado','Cadastre uma medida de resultado por linha. O nome fica disponível no Canvas 3.',[
        text('name','Nome do indicador de resultado','Qual medida permite verificar a mudança para as pessoas ou para o serviço?'),
        refs('futureIds','Futuros que o indicador comprova','Vincule a medida a uma ou mais características desejáveis.','futures'),
      ]),
    ]),
  ]),
  stage(3,'OKRs estratégicos para IA','OKRs estratégicos','OKR',[
    ...section('Objetivo estratégico',[
      derived('visionFrom1','Visão estratégica de IA','Transportada do Canvas 1.',d => vision(first(d,1))),
      refs('futureIds','Características desejáveis','Escolha as características do Canvas 2 que formam um tema comum.','futures'),
      area('change','Mudança desejada','Descreva em uma frase a transformação representada pelo grupo de características.'),
      area('alignment','Alinhamento com a visão','Como essa mudança contribui para o reconhecimento que a organização busca?'),
      text('objective','Objetivo estratégico','Formule em uma frase clara e inspiradora, iniciada por verbo no infinitivo.',high),
      text('deadline','Prazo do objetivo','Até quando será alcançado? Este prazo também vale para os seus KRs.'),
    ]),
    ...section('Indicadores e resultados-chave',[
      derived('indicatorList','Indicadores de resultado dos futuros','Do Canvas 2. Ao selecionar características, aparecem as medidas a elas vinculadas.',(d,r) => eligibleIndicators(d,r).map(x=>x.label).join('\n')),
      group('metrics','Ficha dos indicadores de resultado','Selecione os indicadores diretamente relacionados e registre como serão apurados.',[
        ref('indicatorId','Indicador','Escolha um indicador do Canvas 2.','indicators'),
        area('formula','Fórmula de cálculo','Registre como calcular o indicador, incluindo a unidade de medida.'),
        text('source','Fonte dos dados','Indique a origem e o período dos dados que alimentam o cálculo.'),
      ]),
      group('krs','Resultados-chave (KRs)','Registre um indicador por KR. O guia sugere dois ou três KRs por objetivo.',[
        select('verb','Verbo de ação','Indique a direção da mudança.',['Aumentar','Reduzir','Alcançar','Manter']),
        ref('indicatorId','Indicador de resultado do KR','Escolha o indicador de resultado do Canvas 2 que mede o KR.','indicators',high),
        text('baseline','Linha de base','Informe o valor medido e a unidade. Use 0 apenas quando medido. Se não houver medição, registre “?” e retome depois.',high),
        text('target','Meta','Qual é o valor pactuado para o indicador ao fim do prazo? Use a mesma unidade da linha de base.',high),
      ],high),
    ]),
  ],true),
  stage(4,'Projeto estratégico','Projetos estratégicos','Projeto',[
    ...section('Definição e relevância',[
      text('name','Nome do projeto','Dê um nome que identifique a iniciativa.'),
      refs('okrIds','Relevância estratégica · OKRs vinculados','Selecione um ou mais objetivos do Canvas 3 impactados pelo produto principal.','objectives',high),
      refs('krIds','Resultados-chave impactados','Depois de vincular os OKRs, escolha quais KRs o projeto pretende mover.','projectKrs',high),
      derived('projectOutcomes','Indicadores de resultado vinculados','Recuperados dos KRs escolhidos.',(d,r) => projectOutcomes(d,r)),
      area('description','Descrição resumida','Por que o projeto será feito, o que entregará e por que é estratégico?'),
      text('date','Data de conclusão do produto principal','Informe a data ou o período previsto.'),
      area('product','Produto principal','Qual produto ou serviço será entregue e como funcionará?'),
      area('features','Características do produto','Descreva componentes e requisitos principais.'),
    ]),
    ...section('Planejamento das entregas',[
      group('deliverables','Entregas intermediárias','Detalhe uma entrega parcial de valor por item.',[
        text('name','Entrega parcial','O que estará pronto ao concluir este pacote de trabalho?'),
        area('activities','Atividades para fazer a entrega','Quais ações são necessárias para produzi-la?'),
        text('deadline','Prazo estimado','Quando a entrega estará pronta?'),
        text('investment','Investimento previsto','Indique as aquisições e estimativas financeiras, se conhecidas.',optional),
      ]),
    ]),
    ...section('Partes interessadas',[
      text('sponsor','Patrocínio e gestão','Indique as áreas ou funções responsáveis.'),
      text('team','Equipe do projeto','Quais áreas ou funções executarão o projeto?'),
      text('audience','Público-alvo','Quem utilizará a entrega ou receberá seus benefícios?'),
      text('stakeholders','Outras partes interessadas','Quem mais precisa ser ouvido ou informado?',optional),
    ]),
    ...section('Condições e riscos',[
      area('assumptions','Premissas','O que o grupo assume como verdadeiro para o sucesso do projeto?'),
      area('constraints','Restrições','Quais limitações de prazo, orçamento, equipe ou regras já são conhecidas?'),
      group('risks','Eventos de risco do projeto','Registre um evento por item. Cada evento poderá ser selecionado no Canvas 9.',[
        text('name','Evento de risco','Qual ocorrência incerta poderia impactar o projeto?'),
      ]),
    ]),
  ],true),
  stage(5,'Modelo operativo de IA · modelo de execução','Modelo de execução','Modelo de execução',[
    derived('visionFrom1','Visão estratégica de IA','Transportada do Canvas 1 para orientar a escolha.',d=>vision(first(d,1))),
    select('model','Modelo de execução','Onde estarão o desenvolvimento e a operação das soluções?',['Centralizado','Descentralizado','Híbrido']),
    area('rationale','Justificativa da escolha','Considere a maturidade, o volume de demandas e a capacidade de controle e coordenação.'),
    text('teamName','Nome da equipe específica','Para modelos centralizado e híbrido, indique a equipe que concentrará parte ou todo o desenvolvimento.',{when:teamModel}),
    area('members','Integrantes da equipe específica','Quais cargos ou unidades compõem a equipe?',{when:teamModel}),
    area('learning','Aprendizagem e competências','Quais competências técnicas e comportamentais são necessárias? Como desenvolvê-las?'),
    area('technology','Tecnologia, ferramentas e logística','O que é necessário em hardware, software, infraestrutura e suporte?'),
  ]),
  stage(6,'Modelo operativo de IA · ciclo de vida','Ciclo de vida','Ciclo de vida',[
    derived('executionModel','Modelo de execução escolhido','Transportado do Canvas 5.',d => str(first(d,5).model)),
    derived('objectivesFrom3','OKRs para orientar a admissão','Recuperados do Canvas 3.',d => objectiveOptions(d).map(x=>x.label).join('\n')),
    ...lifecycleFields,
  ]),
  stage(7,'Governança da estratégia de IA','Governança','Governança',[
    derived('executionModel','Modelo de execução escolhido','Transportado do Canvas 5.',d => str(first(d,5).model)),
    text('instance','Instância de governança','Qual órgão colegiado ou instância acompanha e propõe atualizações da estratégia?'),
    group('composition','Composição e papéis','Identifique os cargos e papéis, inclusive os que não têm voto.',[
      member,text('mandate','Papel na instância','Indique presidência, secretaria, representação com voto ou função consultiva.'),
    ]),
    area('decisions','Funcionamento e processo decisório','Descreva frequência, pautas, quórum, votação, registro e publicidade das deliberações.'),
    area('units','Mapa de relacionamentos · unidades organizacionais','Quais unidades interagem com a instância? Há vínculo ou subordinação?'),
    area('boards','Mapa de relacionamentos · outras estruturas de governança','Como a instância se relaciona com outros comitês e conselhos?'),
    area('deliberate','Competências deliberativas','Sobre o que a instância tem autoridade para decidir?'),
    area('propose','Competências propositivas','O que precisa ser proposto a uma instância superior?'),
    area('monitor','Monitoramento','Quem apura indicadores e KRs, com que instrumentos e frequência?'),
    area('evaluate','Avaliação','Quem realiza as avaliações parciais e finais, como e quando?'),
    area('review','Revisão','Quando e com quem a organização revisará a estratégia para o próximo ciclo?'),
  ]),
  stage(8,'Matriz de riscos','Matriz de riscos','Matriz de riscos',[
    group('probability','Níveis de probabilidade','Informe os níveis usados e um critério observável para cada um. Deixe de fora os níveis que a organização não utiliza.',scaleFields()),
    group('severity','Níveis de severidade','Defina os níveis de impacto e os efeitos que caracterizam cada um.',scaleFields()),
    group('ratings','Combinações da matriz (opcional)','Se a organização tem uma regra de combinação, registre o resultado de cada par. O Canvas 9 aplicará a regra automaticamente.',[
      ref('probabilityId','Probabilidade','Selecione um nível definido acima.','probability'),
      ref('severityId','Severidade','Selecione um nível definido acima.','severity'),
      text('name','Nível de risco resultante','Por exemplo, alto, moderado ou baixo, segundo a matriz institucional.'),
    ],optional),
    area('prohibited','Riscos proibidos de IA','Quais usos oferecem ameaças inaceitáveis e devem ser vetados?'),
    ...section('Gestão dos riscos',riskProcesses.map((label,i) =>
      area('process'+i,label,'Indique quem é responsável, como será realizado o processo e com qual periodicidade.'))),
  ]),
  stage(9,'Gerenciamento de riscos','Gerenciamento de riscos','Ficha de risco',[
    ...section('Identificação do evento',[
      ref('eventId','Evento mapeado nos canvases','Escolha um evento do Canvas 2 ou 4 para trazer seu nome e acompanhar o tratamento. Um evento novo também pode ser descrito diretamente.','riskEvents',optional),
      text('name','Nome do evento de risco','Se o evento surgiu nesta ficha, descreva um fato observável que produziria impacto.',{when:(_d,r)=>!present(r.eventId)}),
      derived('linkedEvent','Nome do evento transportado','Recuperado da origem selecionada.',(d,r)=>lookup(riskEvents(d),r.eventId),),
      select('category','Classificação do risco','Refere-se à implementação da estratégia ou à utilização da tecnologia?',['Estratégia de IA','Uso da IA']),
      area('headline','Notícia urgente!','Escreva uma manchete e um breve resumo sobre o que aconteceria se o evento se concretizasse.',low),
    ]),
    ...section('Classificação segundo a matriz',[
      ref('probabilityId','Probabilidade','Escolha um nível definido no Canvas 8.','probability',high),
      area('probabilityReason','Justificativa da probabilidade','Que ocorrências ou evidências justificam a escolha?'),
      ref('severityId','Severidade','Escolha um nível de impacto definido no Canvas 8.','severity',high),
      area('severityReason','Justificativa da severidade','Quais impactos e evidências justificam a escolha?'),
      derived('matrixLevel','Nível de risco segundo a matriz','Calculado quando o Canvas 8 contém uma regra para o par escolhido.',(d,r)=>matrixRating(d,r)),
      text('riskLevel','Nível de risco avaliado','Quando não há regra para este par, registre o nível determinado pelo grupo.',{when:(d,r)=>!matrixRating(d,r)}),
    ]),
    ...section('Causas, efeitos e resposta',[
      area('causes','Causas do evento','Quais fatores poderiam concretizar o evento? Investigue as causas de origem.'),
      area('effects','Efeitos do evento','Quais danos o evento poderia produzir? Considere pessoas, serviços, reputação e recursos.'),
      group('prevention','Ações de prevenção e matriz RACI','O que fazer antes do evento para reduzir sua probabilidade? Registre o papel de cada envolvido.',actionFields(),high),
      group('mitigation','Ações de mitigação e matriz RACI','O que fazer para limitar os efeitos se o evento ocorrer? Registre o papel de cada envolvido.',actionFields(),high),
    ]),
  ],true),
];

const descriptor = id => STAGES.find(stage => stage.id === Number(id));
const optionsFromRows = (rows, getLabel = row => str(row.name)) =>
  list(rows).map(row => ({ id:row.id, label:getLabel(row) })).filter(x => x.id && x.label);
const lookup = (options, id) => options.find(x => x.id === id)?.label || '';
function mission(r) {
  if (!str(r.contribution) && !str(r.impact)) return '';
  return (str(r.contribution) || '[contribuição pendente]') + ' de modo que ' + (str(r.impact) || '[impacto pendente]');
}
function vision(r) {
  if (![r.organization,r.recognition,r.visionDate].some(present)) return '';
  return (str(r.organization) || '[organização pendente]') + ' será reconhecido(a) como ' +
    (str(r.recognition) || '[reconhecimento pendente]') + ' em ' + (str(r.visionDate) || '[prazo pendente]') + '.';
}
function objectiveOptions(data) {
  return optionsFromRows(records(data,3), r=>str(r.objective));
}
function eligibleIndicators(data,r) {
  const ids = list(r.futureIds);
  const indicators = list(first(data,2).indicators);
  return optionsFromRows(ids.length ? indicators.filter(row=>list(row.futureIds).some(id=>ids.includes(id))) : indicators);
}
function krPhrase(data,kr) {
  const indicator = lookup(optionsFromRows(first(data,2).indicators),kr.indicatorId);
  return [str(kr.verb), indicator || 'Indicador pendente', 'de', str(kr.baseline) || '?', 'para', str(kr.target) || '?'].filter(Boolean).join(' ');
}
function projectOutcomes(data,r) {
  const selected = list(r.krIds);
  const options = optionsFromRows(first(data,2).indicators);
  const names = records(data,3).filter(obj => list(r.okrIds).includes(obj.id))
    .flatMap(obj => list(obj.krs).filter(kr => selected.includes(kr.id)).map(kr => lookup(options,kr.indicatorId))).filter(Boolean);
  return Array.from(new Set(names)).join('\n');
}
function riskEvents(data) {
  const events = optionsFromRows(first(data,2).events,row=>str(row.name) && 'Antifuturo · '+str(row.name));
  for (const project of records(data,4)) {
    events.push(...optionsFromRows(project.risks,row=>str(row.name) && (str(project.name) || 'Projeto sem nome')+' · '+str(row.name)));
  }
  return events;
}
function matrixRating(data,r) {
  if (!r.probabilityId || !r.severityId) return '';
  const matrix = first(data,8);
  if (!lookup(optionsFromRows(matrix.probability),r.probabilityId) || !lookup(optionsFromRows(matrix.severity),r.severityId)) return '';
  const matches = list(matrix.ratings).filter(rule=>rule.probabilityId===r.probabilityId && rule.severityId===r.severityId && str(rule.name));
  return matches.length===1 ? str(matches[0].name) : '';
}

export function optionsFor(data, stageId, record, field, row) {
  const futures = first(data,2);
  const matrix = first(data,8);
  switch (field.source) {
    case 'anti': case 'futures': case 'indicators':
      return optionsFromRows(futures[field.source]);
    case 'objectives': return objectiveOptions(data);
    case 'projectKrs':
      return records(data,3).filter(obj=>list(record.okrIds).includes(obj.id)).flatMap(obj=>optionsFromRows(obj.krs,kr=>(
        [kr.verb,kr.indicatorId,kr.baseline,kr.target].some(present) ? str(obj.objective)+' · '+krPhrase(data,kr) : ''
      )));
    case 'riskEvents': return riskEvents(data);
    case 'probability': case 'severity':
      return optionsFromRows(matrix[field.source],level=>str(level.name) && (str(level.name)+(str(level.definition)?' — '+str(level.definition):'')));
    default: return list(field.options).map(label=>({id:label,label}));
  }
}
export function isApplicable(data, stageId, record, field, row) {
  if (field.key === 'linkedEvent') return present(record.eventId);
  return !field.when || field.when(data,record,row);
}
export function displayValue(data, stageId, record, field, row) {
  const value = (row || record)[field.key];
  if (field.type==='derived') return str(field.resolve(data,record,row));
  if (field.type==='ref' || field.type==='refs') {
    const choices = optionsFor(data,stageId,record,field,row);
    const ids = field.type==='refs' ? list(value) : value ? [value] : [];
    return ids.map(id=>lookup(choices,id) || '[Vínculo precisa ser atualizado na origem]').join('\n');
  }
  if (field.type==='group') return list(value).map(entry=>field.fields.filter(f=>isApplicable(data,stageId,record,f,entry))
    .map(f=>displayValue(data,stageId,record,f,entry)).filter(Boolean).join(' · ')).filter(Boolean).join('\n');
  return str(value);
}
export function recordLabel(data, stageId, record) {
  const stage = descriptor(stageId);
  if (!stage || !record) return '';
  if (stage.id===3 && str(record.objective)) return str(record.objective);
  if (stage.id===4 && str(record.name)) return str(record.name);
  if (stage.id===9) {
    const name = record.eventId ? lookup(riskEvents(data),record.eventId) : str(record.name);
    if (name) return name;
  }
  const position = records(data,stage.id).findIndex(r=>r.id===record.id);
  return stage.multiple ? stage.recordLabel+' '+Math.max(1,position+1) : stage.recordLabel;
}
function newFields(fields) {
  const record = { id:crypto.randomUUID() };
  for (const f of fields) {
    if (f.type!=='derived') record[f.key] = (f.type==='group'||f.type==='refs') ? [] : '';
  }
  return record;
}
export function createRecord(stageId) {
  const stage = descriptor(stageId);
  if (!stage) throw new RangeError('Canvas desconhecido.');
  return newFields(stage.fields);
}
export function createRow(groupField) {
  if (groupField?.type!=='group') throw new TypeError('O campo deve ser um grupo de itens.');
  return newFields(groupField.fields);
}
export function createData() {
  return {version:1,stages:Object.fromEntries(STAGES.map(stage=>[stage.id,[createRecord(stage.id)]]))};
}
function filled(data, stageId, r, field, row) {
  const value=(row || r)[field.key];
  if (field.type==='ref' || field.type==='refs') {
    const ids = field.type==='refs' ? list(value) : value ? [value] : [];
    const opts = optionsFor(data,stageId,r,field,row);
    return ids.length>0 && ids.every(id=>opts.some(item=>item.id===id));
  }
  if (field.type==='select') return field.options.includes(value);
  if (field.key==='baseline' || field.key==='target') return !missingValue(value);
  return present(value);
}
function started(fields, obj) {
  return fields.some(f => f.type==='group'
    ? list(obj[f.key]).some(row=>started(f.fields,row))
    : f.type!=='derived' && present(obj[f.key]));
}
function simpleMeasure(raw) {
  // Compare only a single number plus a matching unit. Ranges and composite indicators require human review.
  const match = str(raw).match(/^(-?\d+(?:[.,]\d+)?)\s*(%|[\p{L}]+)?$/u);
  if (!match) return null;
  return {num:Number(match[1].replace(',','.')),unit:(match[2] || '').toLocaleLowerCase('pt-BR')};
}
const issueRank = {'alta':0,'média':1,'baixa':2};
function review(data) {
  const issues = [];
  const stages = [];
  const managed = new Set(records(data,9).map(r=>r.eventId).filter(Boolean));
  const indicatorOptions = optionsFromRows(first(data,2).indicators);
  for (const stage of STAGES) {
    const all = records(data,stage.id);
    const active = all.filter(r=>started(stage.fields,r));
    const firstField = stage.fields.find(f=>f.type!=='derived');
    const before = issues.length;
    const add = (r, fieldKey, severity, title, action, rowId) => issues.push({
      stageId:stage.id,recordId:r?.id || '',fieldKey,rowId:rowId || '',severity,title,action,
    });
    if (!active.length) {
      add(all[0],firstField.key,'média','Canvas ainda não preenchido','Abra o canvas e registre as decisões desta etapa.');
      stages.push({id:stage.id,status:'empty',percent:0});
      continue;
    }
    let units = 0, met = 0;
    for (const r of all) {
      if (!started(stage.fields,r)) {
        units++;
        add(r,firstField.key,'baixa','Cópia do canvas em branco','Preencha esta cópia ou exclua-a se foi criada por engano.');
        continue;
      }
      const assess = (f, row, group) => {
        if (f.type==='derived' || !isApplicable(data,stage.id,r,f,row)) return;
        const key = group ? group.key+'.'+f.key : f.key;
        const value = (row || r)[f.key];
        if (f.type==='group') {
          const lines = list(value);
          if (!lines.length) {
            if (!f.optional) {
              units++;
              const isKrs = stage.id===3 && f.key==='krs' && present(r.objective);
              add(r,key,f.severity || 'média',isKrs?'Objetivo sem resultado-chave':'Falta preencher '+f.label.toLocaleLowerCase('pt-BR'),
                isKrs?'Adicione um KR e vincule-o a um indicador de resultado do Canvas 2.':'Adicione um item em “'+f.label+'”.');
            }
          } else {
            for (const entry of lines) for (const child of f.fields) assess(child,entry,f);
          }
          return;
        }
        if (f.optional && !present(value)) return;
        units++;
        if (filled(data,stage.id,r,f,row)) {met++; return;}
        const badLink = ['ref','refs'].includes(f.type) && present(value);
        const isBase = key==='krs.baseline' && present(row?.target);
        const isIndicator = key==='krs.indicatorId';
        let title = 'Campo pendente · '+f.label;
        let action = 'Preencha “'+f.label+'”. '+(f.help || '');
        if (badLink) { title='Vínculo a revisar · '+f.label; action='A origem foi alterada ou excluída. Retire a seleção inválida e escolha um item disponível.'; }
        else if (isBase) { title='Meta de KR sem linha de base medida'; action='Apure e registre a linha de base do indicador. Zero é válido quando resulta de medição.'; }
        else if (isIndicator) { title='KR sem indicador de resultado'; action='Escolha um indicador cadastrado em Futuros. Se necessário, registre-o primeiro no Canvas 2.'; }
        else if (stage.id===4 && key==='okrIds') {title='Projeto sem OKR vinculado'; action='Escolha pelo menos um OKR na relevância estratégica do projeto.';}
        add(r,key,badLink?'alta':(f.severity || 'média'),title,action,row?.id);
      };
      for (const f of stage.fields) assess(f,null,null);
      if (stage.id===2 || stage.id===4) {
        const isProject = stage.id===4;
        const key = isProject?'risks':'events';
        for (const event of list(r[key])) if (str(event.name) && !managed.has(event.id)) {
          add(r,key+'.name',isProject?'alta':'média','Evento mapeado sem ficha de gerenciamento',
            'No Canvas 9, selecione “'+str(event.name)+'” na lista de eventos e registre a análise e a resposta ao risco.',event.id);
        }
      }
      if (stage.id===2) {
        for (const future of list(r.futures)) {
          if (str(future.name) && !list(r.indicators).some(ind=>str(ind.name) && list(ind.futureIds).includes(future.id))) {
            add(r,'futures.name','média','Futuro desejável sem indicador','Vincule ao menos um indicador de resultado a “'+str(future.name)+'” neste canvas.',future.id);
          }
        }
      }
      if (stage.id===3) {
        const allowed = new Set(eligibleIndicators(data,r).map(item=>item.id));
        const krs = list(r.krs);
        const metrics = list(r.metrics);
        for (const kr of krs) {
          if (lookup(indicatorOptions,kr.indicatorId) && !metrics.some(m => m.indicatorId===kr.indicatorId)) {
            add(r,'krs.indicatorId','média','Indicador do KR sem ficha de apuração','Inclua o indicador na ficha deste OKR e registre a fórmula e a fonte dos dados.',kr.id);
          }
          if (lookup(indicatorOptions,kr.indicatorId) && list(r.futureIds).length && !allowed.has(kr.indicatorId)) {
            add(r,'krs.indicatorId','média','Indicador sem vínculo com os futuros selecionados','Revise o indicador deste KR ou associe-o à característica desejável correspondente no Canvas 2.',kr.id);
          }
          const baseline=simpleMeasure(kr.baseline), target=simpleMeasure(kr.target);
          if (baseline && target && baseline.unit===target.unit &&
            ((kr.verb==='Aumentar' && target.num<=baseline.num) || (kr.verb==='Reduzir' && target.num>=baseline.num))) {
            add(r,'krs.target','alta','Meta incompatível com a direção do KR','Revise o verbo, a linha de base e a meta. Aumentar requer um valor final maior, e reduzir, menor.',kr.id);
          }
        }
      }
      if (stage.id===8) {
        const seen = new Set();
        for (const rule of list(r.ratings)) {
          if (!rule.probabilityId || !rule.severityId) continue;
          const pair = JSON.stringify([rule.probabilityId,rule.severityId]);
          if (seen.has(pair)) add(r,'ratings.name','alta','Combinação duplicada na matriz','Mantenha uma única regra para o mesmo par de probabilidade e severidade.',rule.id);
          seen.add(pair);
        }
      }
    }
    const pending = issues.length>before;
    const pct = pending ? Math.min(99,Math.round(100*met/Math.max(1,units))) : 100;
    stages.push({id:stage.id,status:pending?'partial':'completed',percent:pct});
  }
  return { issues:issues.sort((a,b)=>issueRank[a.severity]-issueRank[b.severity] || a.stageId-b.stageId), stages };
}
export function issuesFor(data) {
  return review(data).issues;
}
export function progressFor(data) {
  const {stages}=review(data);
  const completed=stages.filter(s=>s.status==='completed').length;
  const value=Math.round(stages.reduce((sum,s)=>sum+s.percent,0)/stages.length);
  return {percent:completed===stages.length?100:Math.min(value,99),completed,total:stages.length,stages};
}
