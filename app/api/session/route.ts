import { getChatGPTUser } from "../../chatgpt-auth";
import { json } from "../http";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  return json({ user: user ? { id: user.userId, name: user.displayName } : null });
}
