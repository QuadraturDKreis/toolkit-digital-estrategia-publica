const common = "base-uri 'none'; object-src 'none'; form-action 'self'; script-src-attr 'none'; connect-src 'self'";

export function protectResponse(request: Request, response: Response) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.append('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (!headers.get('content-type')?.includes('text/html')) {
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
  // The home HTML contains the static shell and framework hydration, never canvas data.
  const nonce = crypto.randomUUID().replaceAll('-', '');
  const home = new URL(request.url).pathname === '/';
  const scripts = home ? `'self' 'nonce-${nonce}'` : "'self'";
  headers.append('Content-Security-Policy', `${common}; script-src ${scripts}`);
  headers.set('Cache-Control', 'private, no-store');
  const secured = new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  return home ? new HTMLRewriter().on('script:not([src])', {
    element(element) { element.setAttribute('nonce', nonce); },
  }).transform(secured) : secured;
}
