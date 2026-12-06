import { StrategyError } from './strategies.ts';

export async function reserveWrite(db: D1Database, owner: string, now = Date.now()) {
  const minute = Math.floor(now / 60_000);
  // One transaction across all instances. No IP, request contents or event history.
  const [, reservation] = await db.batch([
    db.prepare("DELETE FROM write_windows WHERE minute < ?").bind(minute),
    db.prepare(`INSERT INTO write_windows (owner_id, minute, writes) VALUES (?, ?, 1)
      ON CONFLICT(owner_id) DO UPDATE SET writes = writes + 1
      WHERE write_windows.minute = excluded.minute AND writes < 120 RETURNING writes`).bind(owner, minute),
  ]);
  if (!reservation.results.length) throw new StrategyError(429, "Muitas gravações nesta conta. Aguarde até um minuto e tente salvar novamente. Seu rascunho continua nesta aba.");
}
