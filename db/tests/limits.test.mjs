import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MAX_STRATEGIES, createStrategy, deleteStrategy, CONSENT_VERSION } from '../strategies.ts';
import { reserveWrite } from '../write-budget.ts';
import { createData } from '../../public/model.js';

test('limites por titular, nova janela, exclusão e repetição após atingir a cota', async () => {
  const sql = new DatabaseSync(':memory:');
  try {
    for (const file of ['0000_estrategias','0001_controle_gravacoes'])
      sql.exec(readFileSync(new URL('../../drizzle/'+file+'.sql',import.meta.url),'utf8'));
    const db = {
      prepare(query) {
        const statement = sql.prepare(query);
        return { bind(...args) { return {
          first: () => statement.get(...args) ?? null,
          all: () => ({results:statement.all(...args)})
        }; } };
      },
      batch(queries) { return queries.map(query => query.all()); }
    };
    const input = {title:'Exemplo',data:createData(),consentVersion:CONSENT_VERSION};
    const id = crypto.randomUUID();
    await createStrategy(db,'a',id,input);
    for (let i=1; i<MAX_STRATEGIES; i++) await createStrategy(db,'a',crypto.randomUUID(),input);
    assert.equal((await createStrategy(db,'a',id,input)).revision,1);
    await assert.rejects(createStrategy(db,'a',crypto.randomUUID(),input),/50 estratégias/);
    await createStrategy(db,'b',crypto.randomUUID(),input);
    for (let i=0; i<120; i++) await reserveWrite(db,'a',0);
    await assert.rejects(reserveWrite(db,'a',0),{status:429});
    await reserveWrite(db,'b',0);
    await deleteStrategy(db,'a',id,1);
    await reserveWrite(db,'a',60_000);
    assert.equal(sql.prepare('select count(*) as n from write_windows').get().n,1);
    await createStrategy(db,'a',crypto.randomUUID(),input);
  } finally { sql.close(); }
});
