import { reserveWrite } from "../../../db/write-budget";
import { createStrategy, listStrategies } from "../../../db/strategies";
import { json, newStrategyId, readMutation, strategyInput, withOwner } from "../http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withOwner(request, async (db, owner) => json({ strategies: await listStrategies(db, owner) }));
}

export async function POST(request: Request) {
  return withOwner(request, async (db, owner) => {
    const body = await readMutation(request);
    const input = strategyInput(body);
    const id = newStrategyId(body);
    await reserveWrite(db, owner);
    const strategy = await createStrategy(db, owner, id, input);
    return json(strategy, 201);
  });
}
