import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { operate } from '../workspace.js';
import {
  example,
  simulate,
  differences,
  diagnosis,
} from '../../public/portfolio.js';
import { validStrategyData } from '../../public/strategy-format.js';
import { issuesFor, progressFor } from '../../public/model.js';
function database() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(
    readFileSync(
      new URL('../../drizzle/0002_aprendizagem.sql', import.meta.url),
      'utf8',
    ),
  );
  return {
    prepare(q) {
      const stmt = sql.prepare(q);
      return {
        bind(...args) {
          return {
            first: () => stmt.get(...args),
            all: () => ({ results: stmt.all(...args) }),
            run: () => stmt.run(...args),
          };
        },
      };
    },
  };
}
test('oficina exige aprovação, protege propostas, rejeita conflitos e permite consolidar', async () => {
  const db = database(),
    owner = 'a'.repeat(64),
    guest = 'b'.repeat(64),
    reader = 'c'.repeat(64);
  const data = example(),
    { id } = await operate(db, owner, {
      action: 'create',
      title: 'Teste',
      data,
    });
  const call = (who, action, rev, body = {}) =>
    operate(db, who, { action, id, rev, ...body });
  assert.deepEqual((await call(guest, 'open')).room, { pending: true });
  await call(guest, 'join', 0, { name: 'Lia' });
  assert.equal((await call(guest, 'list')).rooms.length, 1);
  await assert.rejects(call(guest, 'phase', 2), { status: 403 });
  await call(owner, 'member', 2, { member: guest, role: 'editor' });
  await call(reader, 'join', 0, { name: 'Leo' });
  await call(owner, 'member', 4, { member: reader, role: 'reader' });
  const rows = structuredClone(data.stages[1]);
  rows[0].organization = 'Unidade de teste';
  const proposal = { stage: 1, rows, text: 'Ajustar escopo' };
  await assert.rejects(call(reader, 'offer', 5, proposal), { status: 403 });
  const result = await call(guest, 'offer', 5, proposal);
  assert.equal(result.room.ideas.length, 1);
  assert.equal((await call(owner, 'open')).room.ideas.length, 0);
  await assert.rejects(call(owner, 'phase', 5), { status: 409 });
  const open = await call(owner, 'phase', 6);
  const idea = open.room.ideas[0].id;
  await call(guest, 'vote', 7, { idea });
  await call(guest, 'vote', 8, { idea });
  assert.equal((await call(owner, 'open')).room.ideas[0].count, 1);
  await call(owner, 'phase', 9);
  await assert.rejects(call(guest, 'apply', 10, { idea }), { status: 403 });
  const saved = await call(owner, 'apply', 10, { idea });
  assert.equal(saved.room.data.stages[1][0].organization, 'Unidade de teste');
  await call(owner, 'member', 11, { member: guest, role: 'remove' });
  assert.equal((await call(guest, 'open')).room.data, undefined);
  await call(owner, 'delete', 12);
  await assert.rejects(call(reader, 'open'), { status: 404 });
});
test('caderno privado, conflito entre abas, exclusão e bloqueio de emissão', async () => {
  const db = database(),
    study = {
      version: 1,
      notes: [],
      rounds: [],
      history: [{ data: example() }],
    };
  await operate(db, 'a', { action: 'save', study, rev: 0 });
  assert.equal((await operate(db, 'b', { action: 'read' })).study, null);
  await assert.rejects(operate(db, 'a', { action: 'save', study, rev: 0 }), {
    status: 409,
  });
  await assert.rejects(operate(db, 'a', { action: 'issue' }), { status: 403 });
  await operate(db, 'a', { action: 'erase', rev: 1 });
  assert.equal((await operate(db, 'a', { action: 'read' })).study, null);
});
test('Vila das Pontes é válida, completa e detecta mudança de meta', () => {
  const data = example(),
    copy = structuredClone(data);
  assert.ok(validStrategyData(data));
  assert.deepEqual(issuesFor(data), []);
  assert.equal(progressFor(data).percent, 100);
  copy.stages[3][0].krs[0].baseline = '';
  assert.ok(differences(data, copy).length);
  assert.ok(diagnosis(copy)[2].issues.length);
});
test('comparação usa os mesmos oito eventos e preserva a trajetória', () => {
  const rounds = Array.from({ length: 8 }, () => ({ choice: 0 })),
    copy = structuredClone(rounds);
  copy[3].choice = 1;
  assert.deepEqual(simulate(rounds).slice(0, 3), simulate(copy).slice(0, 3));
  assert.notDeepEqual(simulate(rounds)[3], simulate(copy)[3]);
  assert.equal(rounds[3].choice, 0);
});

test('emissão em ambiente de ensaio exige evidências, mantém a segunda via e revoga o código', async () => {
  const {policy}=await import('../workspace.js');
  const {exercise}=await import('../../public/lessons.js');
  const db=database();
  const results={};
  for(let i=0;i<9;i++){
    const task=exercise(i,{seed:3,tries:1,practice:true});
    results[i]={evidence:{tries:1,seed:3,decision:task.answer,reason:task.reason}};
  }
  const study={version:1,notes:[],rounds:[],history:[],results,seconds:640};
  await operate(db,'a',{action:'save',study,rev:0});
  try{
    policy.enabled=true;
    await assert.rejects(operate(db,'b',{action:'issue',name:'Teste'}),{status:403});
    const issued=await operate(db,'a',{action:'issue',name:'Teste'});
    const copy=await operate(db,'a',{action:'copy'});
    assert.deepEqual(copy.certificate,issued.certificate);
    assert.equal((await operate(db,'b',{action:'copy'})).certificate,null);
    await operate(db,'a',{action:'revoke'});
    assert.equal((await operate(db,'a',{action:'copy'})).certificate,null);
  }finally{policy.enabled=false}
});
