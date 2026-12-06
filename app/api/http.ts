import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../chatgpt-auth";
import { CONSENT_VERSION, StrategyError, type StrategyInput } from "../../db/strategies";

import { accountMarker } from "./account-marker.mjs";
import { validStrategyData } from "../../public/strategy-format.js";

const maxBytes = 512 * 1024;

export function json(value: unknown, status = 200) {
  return Response.json(value, {
    status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
  });
}

export async function withOwner(request: Request, action: (db: D1Database, userId: string) => Promise<Response>) {
  try {
    const user = await getChatGPTUser();
    if (!user) return json({ error: "Entre em sua conta para acessar estratégias salvas." }, 401);
    const expected = request.headers.get("X-Toolkit-Account");
    if (!expected || expected !== await accountMarker(user.userId, new URL(request.url).origin)) {
      return json({ error: "A conta desta aba mudou. Exporte o rascunho e recarregue a página para entrar novamente." }, 412);
    }
    if (!env.DB) throw new Error("DB indisponível");
    return await action(env.DB, user.userId);
  } catch (error) {
    if (error instanceof StrategyError) return json({ error: error.message }, error.status);
    return json({ error: "O armazenamento está temporariamente indisponível." }, 503);
  }
}

export async function readMutation(request: Request): Promise<Record<string, unknown>> {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if ((origin && origin !== new URL(request.url).origin) ||
      (site && site !== "same-origin" && site !== "none") || (!origin && site !== "same-origin")) {
    throw new StrategyError(403, "O envio deve ser feito a partir do próprio toolkit.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new StrategyError(415, "Envie os dados em formato JSON.");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) throw tooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new StrategyError(400, "Dados ausentes.");
  let total = 0;
  let encoded = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw tooLarge();
      }
      encoded += decoder.decode(value, { stream: true });
    }
    encoded += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  let value: unknown;
  try { value = JSON.parse(encoded); }
  catch { throw new StrategyError(400, "O corpo da solicitação não contém JSON válido."); }
  if (!isRecord(value)) throw new StrategyError(400, "Informe os campos da estratégia.");
  return value;
}

function tooLarge() {
  return new StrategyError(413, "Esta estratégia excede o limite de 512 KiB por envio.");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function strategyInput(value: Record<string, unknown>): StrategyInput {
  if (value.consentVersion !== CONSENT_VERSION) {
    throw new StrategyError(428, "Confirme a versão vigente do aviso de privacidade para salvar.");
  }
  if (typeof value.title !== "string" || !value.title.trim() || value.title.trim().length > 240) {
    throw new StrategyError(400, "Use um título entre 1 e 240 caracteres.");
  }
  if (!isRecord(value.data) || !validStrategyData(value.data)) throw new StrategyError(400, "O conteúdo não corresponde ao formato dos nove canvases.");
  return { title: value.title.trim(), data: value.data, consentVersion: CONSENT_VERSION };
}

export function revisionOf(value: Record<string, unknown>): number {
  if (typeof value.revision !== "number" || !Number.isSafeInteger(value.revision) || value.revision < 1) {
    throw new StrategyError(400, "Informe a revisão da estratégia.");
  }
  return value.revision;
}

export function newStrategyId(value: Record<string, unknown>): string {
  if (value.id === undefined) return crypto.randomUUID();
  if (typeof value.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id)) {
    throw new StrategyError(400, "Identificador inválido.");
  }
  return value.id.toLowerCase();
}
