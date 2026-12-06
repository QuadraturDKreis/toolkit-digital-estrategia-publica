import { getChatGPTUser } from "../../chatgpt-auth";
import { json } from "../http";

import { accountMarker } from "../account-marker.mjs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  return json({ user: user ? { id: await accountMarker(user.userId, new URL(request.url).origin) } : null });
}
