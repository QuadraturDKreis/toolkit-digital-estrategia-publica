import test from 'node:test';
import assert from 'node:assert/strict';
import {STAGES,createData,createRecord,createRow,displayValue,optionsFor,isApplicable,issuesFor,progressFor} from '../public/model.js';

const schema = (id,key) => STAGES.find(s => s.id===id).fields.find(f=>f.key===key);
function append(record,stage,key,values) {
  const row = Object.assign(createRow(schema(stage,key)),values);
  record[key].push(row);
  return row;
}
function base() {
  const data=createData();
  const futures=data.stages[2][0], okr=data.stages[3][0], project=data.stages[4][0];
  const goal=append(futures,2,'futures',{name:'Atendimento tempestivo'});
  const metric=append(futures,2,'indicators',{name:'Minutos de espera',futureIds:[goal.id]});
  Object.assign(okr,{objective:'Reduzir a espera pelo serviço',futureIds:[goal.id]});
  const kr=append(okr,3,'krs',{indicatorId:metric.id,verb:'Reduzir',baseline:'20 min',target:'10 min'});
  Object.assign(project,{name:'Triagem assistida',okrIds:[okr.id],krIds:[kr.id]});
  return {data,futures,okr,project,metric,kr,goal};
}
test('nova estratégia apresenta nove etapas vazias e cria novas identidades para cópias',()=>{
  const d=createData();
  assert.equal(progressFor(d).percent,0);
  assert.equal(progressFor(d).completed,0);
  assert.equal(issuesFor(d).length,9);
  for (const s of STAGES) assert.notEqual(d.stages[s.id][0].id,createRecord(s.id).id);
});
test('indicador, KR e projeto refletem renomeações e vínculos por ID',()=>{
  const {data,okr,project,metric,kr}=base();
  const f=schema(3,'krs').fields.find(f=>f.key==='indicatorId');
  assert.equal(displayValue(data,3,okr,f,kr),'Minutos de espera');
  metric.name='Tempo de fila';
  assert.equal(displayValue(data,3,okr,f,kr),'Tempo de fila');
  assert.equal(displayValue(data,4,project,schema(4,'projectOutcomes')),'Tempo de fila');
  assert.match(displayValue(data,4,project,schema(4,'krIds')),/Tempo de fila de 20 min para 10 min/);
  assert.match(displayValue(data,3,okr,schema(3,'indicatorList')),/Tempo de fila/);
});
test('itens excluídos ou desvinculados geram pendências específicas sem quebrar o rascunho',()=>{
  const {data,okr,project,kr}=base();
  project.okrIds=[];
  assert.deepEqual(optionsFor(data,4,project,schema(4,'krIds')),[]);
  assert.ok(issuesFor(data).some(i=>i.fieldKey==='krIds'&&i.severity==='alta'));
  data.stages[2][0].indicators=[];
  assert.match(displayValue(data,3,okr,schema(3,'krs').fields[1],kr),/Vínculo/);
  assert.ok(issuesFor(data).some(i=>i.recordId===okr.id&&i.rowId===kr.id&&i.fieldKey==='krs.indicatorId'&&i.severity==='alta'));
});
test('meta sem linha de base medida é grave e zero medido é válido',()=>{
  const {data,kr}=base();
  const forBase=()=>issuesFor(data).filter(i=>i.rowId===kr.id&&i.fieldKey==='krs.baseline');
  for (const missing of ['', '?', 'a apurar']) {
    kr.baseline=missing;
    assert.equal(forBase()[0].severity,'alta');
  }
  kr.baseline='0'; kr.target='10'; kr.verb='Aumentar';
  assert.equal(forBase().length,0);
  kr.verb='Reduzir';
  assert.ok(issuesFor(data).some(i=>i.rowId===kr.id&&i.title.includes('direção')));
});
test('um projeto pode impactar vários OKRs e o seletor de KRs respeita esses vínculos',()=>{
  const {data,project,metric}=base();
  const next=createRecord(3);
  next.objective='Ampliar a qualidade da resposta';
  const second=append(next,3,'krs',{indicatorId:metric.id,verb:'Manter',baseline:'10',target:'10'});
  data.stages[3].push(next);
  assert.equal(optionsFor(data,4,project,schema(4,'okrIds')).length,2);
  assert.ok(!optionsFor(data,4,project,schema(4,'krIds')).some(x=>x.id===second.id));
  project.okrIds.push(next.id);
  assert.ok(optionsFor(data,4,project,schema(4,'krIds')).some(x=>x.id===second.id));
  project.krIds.push(second.id);
  assert.match(displayValue(data,4,project,schema(4,'krIds')),/Ampliar a qualidade/);
});
test('eventos do projeto e do antifuturo têm identidade separada e admitem tratamento',()=>{
  const {data,project,futures}=base();
  const risk=append(project,4,'risks',{name:'Fila de análise cresce'}), possible=append(futures,2,'events',{name:'Fila de análise cresce'});
  const form=data.stages[9][0];
  const choices=optionsFor(data,9,form,schema(9,'eventId'));
  assert.deepEqual(new Set(choices.map(x=>x.id)),new Set([risk.id,possible.id]));
  assert.ok(issuesFor(data).some(i=>i.rowId===risk.id&&i.severity==='alta'));
  form.eventId=risk.id;
  assert.ok(!issuesFor(data).some(i=>i.rowId===risk.id&&i.title.includes('sem ficha')));
  assert.ok(issuesFor(data).some(i=>i.rowId===possible.id&&i.title.includes('sem ficha')));
  risk.name='Equipe deixa de monitorar';
  assert.match(displayValue(data,9,form,schema(9,'linkedEvent')),/Equipe deixa de monitorar/);
  assert.ok(issuesFor(data).some(i=>i.stageId===9&&i.fieldKey==='prevention'&&i.severity==='alta'));
});
test('classificação da matriz provém de um par explícito e não presume limiares institucionais',()=>{
  const d=createData(), matrix=d.stages[8][0], form=d.stages[9][0];
  const p=append(matrix,8,'probability',{name:'Provável',definition:'Uma vez por semana'});
  const s=append(matrix,8,'severity',{name:'Elevada',definition:'Serviço interrompido'});
  Object.assign(form,{probabilityId:p.id,severityId:s.id});
  assert.ok(isApplicable(d,9,form,schema(9,'riskLevel')));
  const rule=append(matrix,8,'ratings',{probabilityId:p.id,severityId:s.id,name:'Prioritário'});
  assert.equal(displayValue(d,9,form,schema(9,'matrixLevel')),'Prioritário');
  assert.ok(!isApplicable(d,9,form,schema(9,'riskLevel')));
  rule.name='Crítico';
  assert.equal(displayValue(d,9,form,schema(9,'matrixLevel')),'Crítico');
  matrix.ratings.push({...rule,id:'segunda-regra'});
  assert.equal(displayValue(d,9,form,schema(9,'matrixLevel')),'');
  assert.ok(issuesFor(d).some(i=>i.fieldKey==='ratings.name'&&i.severity==='alta'));
});
test('grau de pendência, campos condicionais e progresso refletem o trabalho real',()=>{
  const d=createData(), scope=d.stages[1][0], operating=d.stages[5][0];
  for (const f of STAGES[0].fields) if (f.type!=='derived') scope[f.key]='Dados de oficina';
  scope.visionAlignment='';
  assert.equal(issuesFor(d).find(i=>i.fieldKey==='visionAlignment').severity,'baixa');
  scope.visionAlignment='Relaciona-se ao propósito por meio da transparência';
  assert.equal(progressFor(d).stages[0].status,'completed');
  assert.equal(progressFor(d).completed,1);
  operating.model='Descentralizado';
  assert.ok(!isApplicable(d,5,operating,schema(5,'teamName')));
  operating.model='Híbrido';
  assert.ok(isApplicable(d,5,operating,schema(5,'teamName')));
});
test('o preenchimento integral pode chegar a 100% e as nove etapas podem ser editadas antes das anteriores',()=>{
  const d=createData();
  const fill=(f,obj,stage,record)=>{
    if(f.optional || f.type==='derived' || !isApplicable(d,stage,record,f,obj===record?undefined:obj)) return;
    if(f.type==='group') {
      const row=createRow(f);
      obj[f.key].push(row);
      for(const child of f.fields) fill(child,row,stage,record);
    } else if(f.type==='ref'||f.type==='refs') {
      const id=optionsFor(d,stage,record,f,obj)[0]?.id;
      assert.ok(id,'Opção esperada em '+f.key);
      obj[f.key]=f.type==='refs'?[id]:id;
    } else if(f.type==='select') obj[f.key]=f.options[0];
    else obj[f.key]=f.key==='baseline'?'2':f.key==='target'?'4':'Decisão da equipe';
  };
  for(const s of STAGES) {
    const r=d.stages[s.id][0];
    if(s.id===9) r.eventId=d.stages[2][0].events[0].id;
    for(const f of s.fields) fill(f,r,s.id,r);
  }
  const next=createRecord(9);
  next.eventId=d.stages[4][0].risks[0].id;
  d.stages[9].push(next);
  for(const f of STAGES[8].fields) fill(f,next,9,next);
  assert.deepEqual(issuesFor(d),[]);
  assert.deepEqual([progressFor(d).percent,progressFor(d).completed],[100,9]);
});
