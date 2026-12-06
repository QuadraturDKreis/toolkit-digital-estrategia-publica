// This per-site pseudonym detects account changes. Only the gateway authenticates the user.
export async function accountMarker(owner, origin) {
  const bytes = new TextEncoder().encode(JSON.stringify(['toolkit-session-v1', origin, owner]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
