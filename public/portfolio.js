import {
  createData,
  createRecord,
  issuesFor,
  progressFor,
  STAGES,
  displayValue,
} from './model.js';
const row = (values) => ({ id: crypto.randomUUID(), ...values });
export function example() {
  const d = createData(),
    [mission, future, okr, project, team, life, board, matrix] = Object.values(
      d.stages,
    ).map((a) => a[0]);
  Object.assign(mission, {
    impactIdeas: 'Menos deslocamentos e retornos',
    contributionIdeas: 'Orientar no primeiro contato',
    contribution: 'Apoiar a conferência de pedidos de licença',
    impact: 'reduzir retornos ao balcão',
    missionAlignment: 'Atendimento inclusivo e resolutivo',
    recognitionIdeas: 'Serviço acessível e simples',
    organization: 'Prefeitura de Vila das Pontes',
    recognition: 'referência em orientação acessível e resolutiva',
    visionDate: '2029',
    proof: 'Taxa de erros e pesquisa de acessibilidade',
    visionAlignment: 'Plano municipal de serviços digitais',
  });
  const anti = row({ name: 'Pedidos retidos na fila errada' }),
    event = row({
      name: 'Mudança no cadastro invalida a classificação',
      antiIds: [anti.id],
    }),
    good = row({
      name: 'Pedidos encaminhados corretamente no primeiro contato',
      antiIds: [anti.id],
    }),
    measure = row({
      name: 'Pedidos encaminhados à fila errada (%)',
      futureIds: [good.id],
    });
  Object.assign(future, {
    year: '2029',
    pestal0: 'Continuidade do patrocínio',
    pestal1: 'Teto de custeio municipal',
    pestal2: 'Atendimento presencial acessível',
    pestal3: 'Interoperabilidade do cadastro',
    pestal4: 'Consumo de energia do processamento',
    pestal5: 'Regras de acesso aos registros',
    anti: [anti],
    events: [event],
    futures: [good],
    indicators: [measure],
  });
  const kr = row({
    verb: 'Reduzir',
    indicatorId: measure.id,
    baseline: '12%',
    target: '4%',
  });
  Object.assign(okr, {
    futureIds: [good.id],
    change: 'Reduzir retrabalho na triagem',
    alignment: 'Evitar retornos presenciais',
    objective: 'Encaminhar pedidos corretamente na primeira tentativa',
    deadline: 'Dezembro de 2028',
    metrics: [
      row({
        indicatorId: measure.id,
        formula: '100 × encaminhamentos incorretos / encaminhamentos auditados',
        source: 'Auditoria mensal de licenças, referência de 2026',
      }),
    ],
    krs: [kr],
  });
  const risk = row({ name: 'Sugestão automática chega à fila sem revisão' });
  Object.assign(project, {
    name: 'Licença na fila certa',
    okrIds: [okr.id],
    krIds: [kr.id],
    description: 'Testar triagem assistida em ambiente isolado',
    date: 'Junho de 2027',
    product: 'Assistente de triagem',
    features: 'Sugestão explicada e revisão humana',
    deliverables: [
      row({
        name: 'Piloto auditado',
        activities: 'Preparar amostra, testar e comparar com revisão manual',
        deadline: 'Maio de 2027',
        investment: 'R$ 30.000',
      }),
    ],
    sponsor: 'Secretaria de Administração',
    team: 'Atendimento e tecnologia',
    audience: 'Solicitantes de licença',
    stakeholders: 'Ouvidoria e conselho municipal',
    assumptions: 'Amostra autorizada',
    constraints: 'Dois técnicos por quinzena',
    risks: [risk],
  });
  Object.assign(team, {
    model: 'Híbrido',
    rationale: 'Combinar infraestrutura central e conhecimento do balcão',
    teamName: 'Núcleo de dados',
    members: 'Analista de dados e supervisora',
    learning: 'Oficina mensal de revisão',
    technology: 'Ambiente segregado com registro de decisões',
  });
  for (const [phase, action, gate, proof] of [
    [
      'admission',
      'Confirmar necessidade',
      'Finalidade e amostra aprovadas',
      'Termo de autorização',
    ],
    [
      'design',
      'Desenhar fluxo com revisão',
      'Acessibilidade validada',
      'Teste com atendentes',
    ],
    [
      'pilot',
      'Simular triagem por duas semanas',
      'Parar ao detectar envio sem revisão',
      'Diário de divergências',
    ],
    [
      'implementation',
      'Liberar gradualmente',
      'Comitê aprova expansão após auditoria',
      'Ata e plano de reversão',
    ],
    [
      'monitoring',
      'Conferir erros semanalmente',
      'Pausar se erros superarem 12%',
      'Painel por canal',
    ],
    [
      'closure',
      'Retornar ao fluxo manual',
      'Desativação confirmada e dados destinados',
      'Relatório de encerramento',
    ],
  ]) {
    life[phase + 'Actions'] = action;
    life[phase + 'Gate'] = gate;
    life[phase + 'Evidence'] = proof;
    life[phase + 'Raci'] =
      'Núcleo executa, comitê aprova, balcão é consultado e ouvidoria informada';
  }
  Object.assign(board, {
    instance: 'Comitê de IA municipal',
    composition: [
      row({
        role: 'Presidência da Secretaria',
        mandate: 'Autorizar e suspender pilotos',
      }),
    ],
    decisions: 'Registrar escopo, continuidade e pausa em ata',
    units: 'Núcleo reporta à Secretaria',
    boards: 'Consulta ao conselho municipal',
    deliberate: 'Reunião mensal com quórum de maioria',
    propose: 'Áreas enviam ficha de admissão',
    monitor: 'Núcleo verifica amostra semanal',
    evaluate: 'Comitê compara taxas trimestrais',
    review: 'Revisão anual ou após incidente',
  });
  const p = row({
      name: 'Possível',
      definition: 'Entre uma e três ocorrências por trimestre',
    }),
    s = row({ name: 'Grave', definition: 'Pessoa perde prazo de atendimento' });
  Object.assign(matrix, {
    probability: [p],
    severity: [s],
    ratings: [row({ name: 'Alto', probabilityId: p.id, severityId: s.id })],
    prohibited: 'Negar licença automaticamente',
    process0: 'Núcleo identifica eventos semanalmente',
    process1: 'Comitê classifica mensalmente',
    process2: 'Atendimento aplica controles a cada pedido',
    process3: 'Auditoria revisa controles trimestralmente',
  });
  const action = (action) =>
    row({
      action,
      responsible: 'Supervisão',
      accountable: 'Secretaria',
      consulted: 'Núcleo de dados',
      informed: 'Ouvidoria',
    });
  d.stages[9] = [event, risk].map((e, i) => ({
    ...createRecord(9),
    eventId: e.id,
    category: 'Uso da IA',
    headline: e.name,
    probabilityId: p.id,
    severityId: s.id,
    probabilityReason: 'Dois incidentes no trimestre simulado',
    severityReason: 'Risco de perder prazo de licença',
    causes: i ? 'Integração sem trava' : 'Alteração de formulário',
    effects: 'Atraso do pedido',
    prevention: [
      action(
        i
          ? 'Exigir assinatura da supervisão'
          : 'Validar o esquema a cada atualização',
      ),
    ],
    mitigation: [
      action(
        i
          ? 'Recuperar prazo e corrigir fila'
          : 'Reverter a versão e revisar lote',
      ),
    ],
  }));
  return d;
}
export function differences(before, after) {
  const changes = [];
  for (const stage of STAGES) {
    const id = stage.id,
      prior = before.stages[id],
      current = after.stages[id];
    for (const key of new Set([...prior, ...current].map((r) => r.id))) {
      const a = prior.find((r) => r.id === key),
        b = current.find((r) => r.id === key);
      for (const f of stage.fields) {
        const old = a ? displayValue(before, id, a, f) : '',
          value = b ? displayValue(after, id, b, f) : '';
        if (old !== value)
          changes.push({ id, key, field: f.key, label: f.label, old, value });
      }
    }
  }
  return changes;
}
export const dimensions = [
  ['Completude', []],
  ['Coerência estratégica', [1, 2, 3, 4]],
  ['Mensurabilidade', [2, 3]],
  ['Viabilidade', [4, 5]],
  ['Governança', [6, 7]],
  ['Gestão de riscos', [8, 9]],
  ['Rastreabilidade', [2, 3, 4, 9]],
];
export function diagnosis(data) {
  const issues = issuesFor(data);
  return dimensions.map(([name, ids]) => ({
    name,
    ids,
    issues: issues.filter(
      (i) =>
        !ids.length ||
        (ids.includes(i.stageId) &&
          (name !== 'Rastreabilidade' ||
            /ids?|krs|risks|events/i.test(i.fieldKey))),
    ),
  }));
}
export const events = [
  [
    'Corte de 30% do orçamento',
    'Rever escopo e preservar revisão humana',
    'Cortar a conferência para manter o volume',
    [-30, 4, -4],
    [-30, 12, 18],
  ],
  [
    'Mudança de dirigente',
    'Revalidar mandato e registrar metas',
    'Continuar com o acordo verbal',
    [-3, 4, -6],
    [0, 10, 10],
  ],
  [
    'Equipe técnica indisponível',
    'Reduzir o lote e formar substitutos',
    'Ampliar com equipe incompleta',
    [-6, 5, -4],
    [0, 11, 12],
  ],
  [
    'Erros concentrados em um bairro',
    'Pausar e investigar a diferença por grupo',
    'Otimizar somente a média geral',
    [-8, 2, -14],
    [-2, 12, 18],
  ],
  [
    'Incidente com dados',
    'Conter, registrar e acionar o fluxo de resposta',
    'Manter o lote até terminar o mês',
    [-8, 1, -15],
    [0, 7, 25],
  ],
  [
    'A meta ficou distante',
    'Testar nova hipótese em escala menor',
    'Expandir o processo atual',
    [-6, 7, -5],
    [-9, 13, 10],
  ],
  [
    'Questionamento do controle',
    'Reconstruir evidências e revisar papéis',
    'Apresentar apenas volume processado',
    [-4, 4, -8],
    [0, 8, 9],
  ],
  [
    'Nova tecnologia disponível',
    'Comparar em ambiente isolado',
    'Migrar diretamente para produção',
    [-9, 9, -6],
    [-15, 16, 17],
  ],
];
export function simulate(rounds) {
  let budget = 100,
    reach = 0,
    risk = 30;
  return rounds.map(({ choice }, i) => {
    const [cost, gain, exposure] = events[i][3 + choice];
    if (budget + cost < 0) return { budget, reach, risk, blocked: true };
    budget += cost;
    reach = Math.min(100, reach + gain);
    risk = Math.max(0, Math.min(100, risk + exposure));
    return { budget, reach, risk };
  });
}
