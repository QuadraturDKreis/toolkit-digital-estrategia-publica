export const CONSENT_VERSION = "2026-12-06";

export interface StrategySummary {
  id: string;
  title: string;
  revision: number;
  updatedAt: string;
}

interface StoredStrategy extends StrategySummary {
  data: string;
}

export interface StrategyInput {
  title: string;
  data: Record<string, unknown>;
  consentVersion: typeof CONSENT_VERSION;
}

export class StrategyError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const MAX_STRATEGIES = 50;

const projection = "id, title, revision, updated_at AS updatedAt";

export async function listStrategies(db: D1Database, owner: string) {
  const result = await db.prepare(
    `SELECT ${projection} FROM strategies WHERE owner_id = ? ORDER BY updated_at DESC, id`
  ).bind(owner).all<StrategySummary>();
  return result.results;
}

async function readStored(db: D1Database, owner: string, id: string) {
  return db.prepare(
    `SELECT ${projection}, data FROM strategies WHERE id = ? AND owner_id = ?`
  ).bind(id, owner).first<StoredStrategy>();
}

export async function readStrategy(db: D1Database, owner: string, id: string) {
  const row = await readStored(db, owner, id);
  if (!row) throw new StrategyError(404, "Estratégia não encontrada.");
  return { ...row, data: JSON.parse(row.data) };
}

export async function createStrategy(
  db: D1Database, owner: string, id: string, input: StrategyInput
): Promise<StrategySummary> {
  const timestamp = new Date().toISOString();
  const serialized = JSON.stringify(input.data);
  const created = await db.prepare(
    `INSERT INTO strategies (id, owner_id, title, data, revision, updated_at, consent_version, consent_at)
     SELECT ?, ?, ?, ?, 1, ?, ?, ? WHERE
       (SELECT COUNT(*) FROM strategies WHERE owner_id = ?) < ?
     ON CONFLICT(id) DO NOTHING RETURNING ${projection}`
  ).bind(id, owner, input.title, serialized, timestamp, input.consentVersion, timestamp, owner, MAX_STRATEGIES).first<StrategySummary>();
  if (created) return created;

  const previous = await readStored(db, owner, id);
  if (previous && previous.revision === 1 && previous.title === input.title && previous.data === serialized) {
    return { id, title: previous.title, revision: previous.revision, updatedAt: previous.updatedAt };
  }
  if (!previous) {
    const count = await db.prepare("SELECT COUNT(*) AS total FROM strategies WHERE owner_id = ?").bind(owner).first<{ total: number }>();
    if (count && count.total >= MAX_STRATEGIES) throw new StrategyError(409, "Sua conta atingiu o limite de 50 estratégias. Exporte e exclua uma delas antes de criar outra.");
  }
  throw new StrategyError(409, "Não foi possível criar outra estratégia com o mesmo identificador.");
}

export async function updateStrategy(
  db: D1Database, owner: string, id: string, revision: number, input: StrategyInput
) {
  const timestamp = new Date().toISOString();
  const updated = await db.prepare(
    `UPDATE strategies SET title = ?, data = ?, revision = revision + 1, updated_at = ?,
     consent_at = CASE WHEN consent_version = ? THEN consent_at ELSE ? END, consent_version = ?
     WHERE id = ? AND owner_id = ? AND revision = ? RETURNING ${projection}`
  ).bind(input.title, JSON.stringify(input.data), timestamp, input.consentVersion, timestamp,
    input.consentVersion, id, owner, revision).first<StrategySummary>();
  if (!updated) await reportMissingOrChanged(db, owner, id);
  return updated!;
}

export async function deleteStrategy(db: D1Database, owner: string, id: string, revision: number) {
  const deleted = await db.prepare(
    "DELETE FROM strategies WHERE id = ? AND owner_id = ? AND revision = ? RETURNING id"
  ).bind(id, owner, revision).first<{id: string}>();
  if (!deleted) await reportMissingOrChanged(db, owner, id);
}

async function reportMissingOrChanged(db: D1Database, owner: string, id: string): Promise<never> {
  const exists = await db.prepare(
    "SELECT 1 FROM strategies WHERE id = ? AND owner_id = ?"
  ).bind(id, owner).first();
  if (!exists) throw new StrategyError(404, "Estratégia não encontrada.");
  throw new StrategyError(409, "A estratégia mudou em outra sessão. Reabra a versão salva antes de continuar.");
}
