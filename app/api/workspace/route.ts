import { json, readMutation, withOwner } from '../http';
import { accountMarker } from '../account-marker.mjs';
import { reserveWrite } from '../../../db/write-budget';
import { operate } from '../../../db/workspace.js';
import { CONSENT_VERSION } from '../../../db/strategies';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  return withOwner(request, async (db, owner) => {
    const body = await readMutation(request);
    if (body.consentVersion !== CONSENT_VERSION)
      return json({ error: 'Atualize o aviso de privacidade.' }, 428);
    if (!['list', 'read', 'open', 'copy'].includes(String(body.action)))
      await reserveWrite(db, owner);
    try {
      return json(
        await operate(db, await accountMarker(owner, 'workspace-v1'), body),
      );
    } catch (error) {
      if (
        error instanceof Error &&
        'status' in error &&
        typeof error.status === 'number'
      )
        return json({ error: error.message }, error.status);
      throw error;
    }
  });
}
