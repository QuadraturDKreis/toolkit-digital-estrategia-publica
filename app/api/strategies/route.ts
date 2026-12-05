import { createStrategy, listStrategies } from "../../../db/strategies";
import { json, newStrategyId, readMutation, strategyInput, withOwner } from "../http";

export const dynamic = "force-dynamic";

export async function GET() {
  return withOwner(async (db, owner) => json({ strategies: await listStrategies(db, owner) }));
}

export async function POST(request: Request) {
  return withOwner(async (db, owner) => {
    const body = await readMutation(request);
    const strategy = await createStrategy(db, owner, newStrategyId(body), strategyInput(body));
    return json(strategy, 201);
  });
}
