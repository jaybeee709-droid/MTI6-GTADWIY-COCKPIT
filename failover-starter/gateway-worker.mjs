// MTI6 Failover Gateway — Cloudflare Worker STARTER, not deployed.
// Read-only status routing: primary -> secondary -> tertiary(eligible).
// Auth: owner sets GATEWAY_TOKEN secret in provider; never commit secrets.
// Backends via env vars PRIMARY_URL / SECONDARY_URL / TERTIARY_URL (owner sets).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/status' && url.pathname !== '/health')
      return Response.json({ error: 'not_found', canExecute: false }, { status: 404 });
    if (!env.GATEWAY_TOKEN || request.headers.get('authorization') !== `Bearer ${env.GATEWAY_TOKEN}`)
      return Response.json({ error: 'unauthorized', canExecute: false }, { status: 401 });
    const tiers = [['primary', env.PRIMARY_URL], ['secondary', env.SECONDARY_URL], ['tertiary', env.TERTIARY_URL]];
    const attempts = [];
    for (const [tier, base] of tiers) {
      if (!base) { attempts.push(`${tier}:not_configured`); continue; }
      try {
        const r = await fetch(`${base}/health`, { signal: AbortSignal.timeout(4000) });
        attempts.push(`${tier}:${r.status}`);
        if (r.ok) return Response.json({ outcome: 'ROUTED', tier, attempts, canExecute: false });
      } catch { attempts.push(`${tier}:unreachable`); }
    }
    return Response.json({ outcome: 'BACKEND_UNAVAILABLE', attempts, canExecute: false }, { status: 503 });
  },
};
