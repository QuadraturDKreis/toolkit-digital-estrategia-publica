import { deleteStrategy, readStrategy, updateStrategy } from "../../../../db/strategies";
import { json, readMutation, revisionOf, strategyInput, withOwner } from "../../http";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  return withOwner(async (db, owner) => {
    const { id } = await context.params;
    return json(await readStrategy(db, owner, id));
  });
}

export async function PUT(request: Request, context: RouteContext) {
  return withOwner(async (db, owner) => {
    const { id } = await context.params;
    const body = await readMutation(request);
    return json(await updateStrategy(db, owner, id, revisionOf(body), strategyInput(body)));
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  return withOwner(async (db, owner) => {
    const { id } = await context.params;
    const body = await readMutation(request);
    await deleteStrategy(db, owner, id, revisionOf(body));
    return json({ deleted: true });
  });
}
