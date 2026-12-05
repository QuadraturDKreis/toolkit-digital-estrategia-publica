// Run with Node 24: node --test db/tests/strategies.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  createStrategy, deleteStrategy, listStrategies, readStrategy, updateStrategy
} from "../strategies.ts";

const migration = readFileSync(new URL("../../drizzle/0000_estrategias.sql", import.meta.url), "utf8");
const input = { title: "Estratégia de exemplo", data: { texto: "ação" }, consentVersion: "2026-12-05" };

test("titularidade, repetição da criação, conflito de gravação e exclusão", async () => {
  const sql = new DatabaseSync(":memory:");
  sql.exec(migration);
  const db = {
    prepare(query) {
      const statement = sql.prepare(query);
      return { bind(...args) { return {
        first: () => statement.get(...args) ?? null,
        all: () => ({ results: statement.all(...args) })
      }; } };
    }
  };
  try {
    const id = crypto.randomUUID();
    const original = await createStrategy(db, "conta-a", id, input);
    assert.equal(original.revision, 1);
    assert.deepEqual({ ...original }, await createStrategy(db, "conta-a", id, input));
    await assert.rejects(createStrategy(db, "conta-b", id, input), { status: 409 });
    await createStrategy(db, "conta-b", crypto.randomUUID(), input);
    await createStrategy(db, "conta-a", crypto.randomUUID(), input);
    assert.equal((await listStrategies(db, "conta-a")).length, 2);
    assert.equal((await listStrategies(db, "conta-b")).length, 1);
    assert.deepEqual((await readStrategy(db, "conta-a", id)).data, input.data);
    await assert.rejects(readStrategy(db, "conta-b", id), { status: 404 });
    await assert.rejects(updateStrategy(db, "conta-b", id, 1, input), { status: 404 });
    await assert.rejects(deleteStrategy(db, "conta-b", id, 1), { status: 404 });
    const modified = { ...input, title: "Revisada", data: { texto: "revisão" } };
    const concurrent = await Promise.allSettled([
      updateStrategy(db, "conta-a", id, 1, modified),
      updateStrategy(db, "conta-a", id, 1, modified)
    ]);
    assert.equal(concurrent.filter(result => result.status === "fulfilled").length, 1);
    assert.equal(concurrent.find(result => result.status === "rejected").reason.status, 409);
    const final = await readStrategy(db, "conta-a", id);
    assert.equal(final.revision, 2);
    assert.deepEqual(final.data, modified.data);
    await assert.rejects(deleteStrategy(db, "conta-a", id, 1), { status: 409 });
    await deleteStrategy(db, "conta-a", id, 2);
    await assert.rejects(readStrategy(db, "conta-a", id), { status: 404 });
    assert.equal((await listStrategies(db, "conta-b")).length, 1);
  } finally { sql.close(); }
});
