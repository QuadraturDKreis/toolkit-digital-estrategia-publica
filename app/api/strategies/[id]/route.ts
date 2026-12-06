import { reserveWrite } from "../../../../db/write-budget";
import { deleteStrategy, readStrategy, updateStrategy } from "../../../../db/strategies";
import { json, readMutation, revisionOf, strategyInput, withOwner } from "../../http";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  return withOwner(request, async (db, owner) => {
    const { id } = await context.params;
    return json(await readStrategy(db, owner, id));
  });
}

export async function PUT(request: Request, context: RouteContext) {
  return withOwner(request, async (db, owner) => {
    const { id } = await context.params;
    const body = await readMutation(request);
    const input = strategyInput(body);
    const revision = revisionOf(body);
    await reserveWrite(db, owner);
    return json(await updateStrategy(db, owner, id, revision, input));
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  return withOwner(request, async (db, owner) => {
    const { id } = await context.params;
    const body = await readMutation(request);
    await deleteStrategy(db, owner, id, revisionOf(body));
    return json({ deleted: true });
  });
}
