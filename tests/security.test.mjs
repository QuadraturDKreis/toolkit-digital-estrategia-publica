import assert from 'node:assert/strict';
import test from 'node:test';
import { accountMarker } from '../app/api/account-marker.mjs';
import { createData, createRow, STAGES } from '../public/model.js';
import { validStrategyData } from '../public/strategy-format.js';

test('a referência de sessão é estável apenas para a mesma conta e origem', async () => {
  const first = await accountMarker('conta-a','https://toolkit.example');
  assert.match(first,/^[a-f0-9]{64}$/);
  assert.equal(first, await accountMarker('conta-a','https://toolkit.example'));
  assert.notEqual(first, await accountMarker('conta-b','https://toolkit.example'));
  assert.notEqual(first, await accountMarker('conta-a','https://outro.example'));
});

test('formato preserva planos incompletos e vínculos pendentes sem aceitar campos alheios', () => {
  const data = createData();
  assert.ok(validStrategyData(data));
  const record = data.stages[3][0];
  const kr = createRow(STAGES[2].fields.find(f => f.key === 'krs'));
  kr.indicatorId = crypto.randomUUID();
  record.krs.push(kr);
  assert.ok(validStrategyData(data));
  record.futureIds = [crypto.randomUUID()];
  assert.ok(validStrategyData(data));
  record.notesOutsideCanvas = 'x';
  assert.equal(validStrategyData(data),false);
  delete record.notesOutsideCanvas;
  kr.baseline = {};
  assert.equal(validStrategyData(data), false);
  kr.baseline = '0';
  kr.id = record.id;
  assert.equal(validStrategyData(data), false);
  kr.id = crypto.randomUUID();
  data.stages[1][0].vision = 'campo calculado';
  assert.equal(validStrategyData(data), false);
});
