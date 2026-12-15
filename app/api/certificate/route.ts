import { env } from 'cloudflare:workers';
import { json } from '../http';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !/^[a-f0-9-]{36}$/.test(id))
    return json({ error: 'Código inválido.' }, 400);
  if (!env.DB) return json({ error: 'Serviço indisponível.' }, 503);
  const row = await env.DB.prepare(
    "SELECT content FROM workspaces WHERE kind='certificate' AND json_extract(content,'$.id')=?",
  )
    .bind(id)
    .first<{ content: string }>();
  return row
    ? json(JSON.parse(row.content))
    : json({ error: 'Registro ausente ou revogado.' }, 404);
}
