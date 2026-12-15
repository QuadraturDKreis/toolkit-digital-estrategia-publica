// Conteúdo editorial. Todos os serviços, números e compromissos são fictícios.
export const voices = [
  ['atendimento','Atendimento','Na secretaria de Vila das Pontes, o balcão de licenças recebe cem pedidos por semana. Doze em cada cem vão para a fila errada. Em benefícios, chegam quatrocentos pedidos por semana. Uma pessoa encaminhada para a fila errada pode perder o prazo de atendimento. Ainda não medimos quantas vezes isso acontece.'],
  ['tecnologia','Tecnologia','Temos equipe para um piloto de duas semanas. Em licenças, podemos testar sugestões em uma amostra histórica autorizada, sem alterar as filas reais. Em benefícios, só temos totais semanais. A autorização de licenças vale apenas para aquele serviço.'],
  ['governanca','Governança','Em licenças, a coordenação do balcão responde pelo processo e uma supervisora conferirá cada sugestão antes de qualquer uso. O comitê revisará o diário do piloto toda sexta. Se uma sugestão chegar à fila real sem revisão, o teste deve parar. Em benefícios, ainda precisamos designar quem revisará os erros e quem atenderá as pessoas prejudicadas.']
];
export const services = ['Licenças', 'Benefícios'];
// Em cada par, a primeira opção é sustentada pelo dossiê. A tela alterna a posição.
export const links = [
  {key:'goal',label:'Objetivo',canvas:3,choices:[
    ['Reduzir encaminhamentos à fila errada','Aumentar a quantidade de sugestões geradas'],
    ['Reduzir atrasos de atendimento por erro de triagem','Processar o maior volume possível']
  ],why:['Gerar mais sugestões mede atividade. O problema observado é o encaminhamento incorreto.','Mais volume processado pode coexistir com atrasos para quem precisa de um benefício.']},
  {key:'owner',label:'Responsável pela execução',canvas:5,choices:[
    ['Coordenação do balcão, com apoio técnico','Comitê que avalia a continuidade'],
    ['Designar responsável pelo processo e revisor','Usar a supervisora de licenças automaticamente']
  ],why:['O comitê avalia a continuidade. A coordenação do balcão conduz o trabalho cotidiano.','A supervisora assumiu um compromisso apenas com licenças. Benefícios precisa pactuar seus próprios papéis.']},
  {key:'data',label:'Dados disponíveis',canvas:4,choices:[
    ['Amostra histórica autorizada para teste isolado','Todos os registros de produção'],
    ['Totais semanais, com amostra de teste ainda pendente','Usar a autorização concedida para licenças']
  ],why:['A amostra tem finalidade e escopo definidos. Os registros de produção extrapolam o acordo.','Totais ajudam a dimensionar a fila. A autorização de outro serviço não cobre os registros de benefícios.']},
  {key:'risk',label:'Evento de risco',canvas:9,choices:[
    ['Sugestão sem revisão desviar um pedido real','O sistema produzir poucas sugestões'],
    ['Erro de fila levar à perda de prazo','Servidor do piloto ficar ocioso']
  ],why:['O risco prioritário do dossiê é uma sugestão interferir no atendimento real.','O dano relatado afeta quem perde o prazo. A ocupação dos equipamentos não evidencia esse dano.']},
  {key:'control',label:'Controle humano',canvas:9,choices:[
    ['Conferir cada sugestão e registrar divergências','Revisar apenas após uma reclamação'],
    ['Pactuar revisão e correção antes do teste','Aceitar o resultado até surgir uma reclamação']
  ],why:['Esperar uma reclamação deixa o erro chegar à pessoa atendida.','O serviço ainda não designou quem revisa nem quem corrige os erros.']},
  {key:'indicator',label:'Indicador de resultado',canvas:2,choices:[
    ['Percentual na fila errada, com referência de 12%','Total de pedidos processados, hoje 100 por semana'],
    ['Medir atrasos por erro de fila e estabelecer linha de base','Usar 400 pedidos por semana como linha de base de erros']
  ],why:['Cem pedidos por semana é o volume. A referência para erros é de doze em cada cem.','Quatrocentos é o total de pedidos. É preciso medir os atrasos atribuíveis à triagem.']},
  {key:'stop',label:'Condição de interrupção',canvas:6,choices:[
    ['Parar se uma sugestão chegar à fila real sem revisão','Parar apenas ao completar duas semanas'],
    ['Suspender se houver encaminhamento sem revisão pactuada','Prosseguir enquanto houver capacidade técnica']
  ],why:['Um prazo de término não protege quem sofre um erro durante o piloto.','Capacidade técnica não diz quando interromper um procedimento que pode prejudicar o atendimento.']}
];
export const decisions=['Iniciar piloto isolado em licenças','Priorizar benefícios para piloto imediato','Adiar os dois pilotos'];
export const grounds=['Amostra autorizada e revisão definida em licenças','Maior volume semanal em benefícios','Condições de proteção e revisão precisam ser formalizadas antes de mobilizar a equipe'];
export const nextSteps=[
 ['Registrar protocolo, revisão de sexta-feira e gatilho de parada','Enviar sugestões diretamente às filas reais'],
 ['Designar revisor e responsável pela reparação, autorizar amostra e medir atrasos','Reservar servidores de maior capacidade']
];
export const transfer = {
 prompt:'Um hospital fictício já tem amostra autorizada, revisor e linha de base. Após mudar o formulário de entrada, os erros de classificação dobraram. A regra pactuada manda pausar nesse limite. A direção pede que a equipe amplie o piloto amanhã.',
 options:['Ampliar e comparar volumes no fim do mês','Pausar, registrar a mudança e levar nova medição à instância de revisão','Trocar quem executa e ampliar no mesmo dia'],
 feedback:['O volume não esclarece por que os erros dobraram. Releia o limite definido antes do teste.','A mudança do formulário alterou o contexto. A equipe executa a pausa e documenta o ocorrido. A instância de revisão decide sobre a retomada com evidências.','Trocar a equipe não testa o efeito do novo formulário e deixa o limite de parada sem resposta.']
};
export function assess(plan) {
 const findings=services.map((service,i)=>links.map(link=>{
   const v=plan.scenarios[i][link.key];
   return {label:link.label,ok:v===0,message:v===0?link.choices[i][0]:v===1?link.why[i]:'Escolha um vínculo para examinar esta condição.'};
 }));
 const gaps=findings.map(rows=>rows.filter(r=>!r.ok).length);
 const conditions=plan.steps.every(v=>v===0);
 const reasons=[
   'O piloto de licenças tem escopo, histórico e revisão humana definidos. O comitê pode autorizar somente o teste isolado e rever os registros na sexta-feira.',
   'O volume de benefícios justifica investigar o problema. Para iniciar o piloto, ainda faltam amostra autorizada, medição inicial e responsáveis por revisão e reparação.',
   'Adiar ambos é defensável. Em licenças, a coordenação pode confirmar o protocolo e a revisão. Em benefícios, a prioridade é fechar as lacunas de dados e de responsabilidade.'
 ];
 const reasonOK=(plan.decision===0 && plan.ground===0)||(plan.decision===2 && plan.ground===2);
 const governanceOK=plan.authority===1;
 const valid=(plan.decision===0 || plan.decision===2)&&reasonOK&&governanceOK&&conditions&&gaps.every(n=>n===0);
 return {findings,gaps,valid,reason:reasons[plan.decision]||'Escolha a deliberação da reunião.', reasonOK,governanceOK,conditions};
}
