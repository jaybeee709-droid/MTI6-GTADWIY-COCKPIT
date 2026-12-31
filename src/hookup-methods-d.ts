/**
 * Hookup Methods D (Dec 30, owner images 22-23): Bluetooth, Wi-Fi,
 * OAuth 2.0, API keys, REST/HTTPS, WebSocket, SSE, MQTT.
 * Registry rows ONLY — implementations already exist elsewhere
 * (evidence paths per row); this file connects nothing, fetches
 * nothing, reads no env/secret value. Secrets server-side only
 * (Netlify env via gateway); names only, never values, never
 * client JS/localStorage. Bluetooth/Wi-Fi = owner-tap gates.
 * Fallback chains end in honest NO_DATA, never fabricated data.
 */
export type HookupState = 'WIRED_EVIDENCED' | 'SEAM_BUILT' | 'OWNER_TAP_GATED' | 'CATALOG';
export interface HookupMethodD {
  id: string; label: string; intendedUse: string; state: HookupState;
  evidence: string[]; gate: string; secretRule: string;
  fallback: string[]; canExecute: false;
}
const S = 'Server-side only: value in Netlify env, used by gateway proxy; client sees name/status only.';
const R = (r: HookupMethodD): HookupMethodD => r;
export const HOOKUP_METHODS_D: HookupMethodD[] = [
  R({ id: 'bluetooth', label: 'Bluetooth (BLE)', intendedUse: 'Local device communication',
    state: 'OWNER_TAP_GATED', evidence: ['src/wireless-connectors.ts'],
    gate: 'OWNER_TAP: Daniel picks device in Web Bluetooth chooser; no background scan, no auto-pair.',
    secretRule: 'No secret; pairing stays on device, never stored in app.',
    fallback: ['Wi-Fi/cellular hub API', 'NO_DATA'], canExecute: false }),
  R({ id: 'wifi', label: 'Wi-Fi', intendedUse: 'Network connectivity',
    state: 'OWNER_TAP_GATED', evidence: ['src/wireless-connectors.ts'],
    gate: 'OWNER_TAP: Daniel joins network in OS settings; app cannot scan/join Wi-Fi from web.',
    secretRule: 'Wi-Fi password never entered in app/chat/repo; OS holds it.',
    fallback: ['Cellular', 'cached last-verified', 'NO_DATA'], canExecute: false }),
  R({ id: 'oauth2', label: 'OAuth 2.0', intendedUse: 'Delegated authorization',
    state: 'CATALOG', evidence: ['src/universal-connector-registry.ts'],
    gate: 'OWNER_TAP: Daniel authorizes on provider page; auth class C, faded until dated read probe passes.',
    secretRule: S + ' Refresh tokens server-side only.',
    fallback: ['API-key leg if provider offers', 'keyless leg', 'NO_DATA'], canExecute: false }),
  R({ id: 'api-keys', label: 'API keys', intendedUse: 'Provider authentication',
    state: 'WIRED_EVIDENCED', evidence: ['src/universal-connector-registry.ts', 'src/wallet-api-key-seams.ts'],
    gate: 'Key stored is not connected: dated probe must pass before CONNECTION_TESTED.',
    secretRule: S,
    fallback: ['keyless leg', 'cached last-verified', 'NO_DATA'], canExecute: false }),
  R({ id: 'rest-https', label: 'REST / HTTPS', intendedUse: 'General API requests, secure web transport',
    state: 'WIRED_EVIDENCED', evidence: ['src/universal-connector-registry.ts', 'src/hookups-full.ts'],
    gate: 'Keyless browser-direct or gateway proxy for keyed legs; ratecap budgets apply.',
    secretRule: S,
    fallback: ['secondary provider', 'cached last-verified', 'NO_DATA'], canExecute: false }),
  R({ id: 'websocket', label: 'WebSocket', intendedUse: 'Continuous data streams',
    state: 'WIRED_EVIDENCED', evidence: ['src/hookups-full.ts', 'src/universal-connector-registry.ts'],
    gate: 'Tap-connect public sockets; LIVE only after real timestamped message.',
    secretRule: S + ' No credential in socket URL from client.',
    fallback: ['REST polling leg', 'cached last-verified', 'NO_DATA'], canExecute: false }),
  R({ id: 'sse', label: 'SSE', intendedUse: 'Event streaming (one-way server push)',
    state: 'SEAM_BUILT', evidence: ['src/hooks-lane-a-sse.ts'],
    gate: 'Owner-tap connect; no SSE endpoint configured/connected yet — not live.',
    secretRule: 'EventSource cannot set auth headers: no credential accepted; keyed SSE goes via gateway only.',
    fallback: ['WebSocket leg', 'REST polling leg', 'NO_DATA'], canExecute: false }),
  R({ id: 'mqtt', label: 'MQTT', intendedUse: 'IoT telemetry, subscribe-only feeds',
    state: 'WIRED_EVIDENCED', evidence: ['src/hookups-full.ts'],
    gate: 'MQTT-over-WSS subscribe-only (5 feeds); sandbox is transport test, never real data.',
    secretRule: S,
    fallback: ['provider REST leg', 'cached last-verified', 'NO_DATA'], canExecute: false }),
];
export function hookupMethodsDCounts(rows = HOOKUP_METHODS_D) {
  const by = (s: HookupState) => rows.filter(r => r.state === s).length;
  return { total: rows.length, wired: by('WIRED_EVIDENCED'), seam: by('SEAM_BUILT'),
    ownerTap: by('OWNER_TAP_GATED'), catalog: by('CATALOG') };
}
export function validateHookupMethodsD(rows = HOOKUP_METHODS_D): string[] {
  const e: string[] = []; const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) e.push(`dup:${r.id}`); ids.add(r.id);
    if (r.canExecute !== false) e.push(`execute:${r.id}`);
    if (!r.evidence.length) e.push(`evidence:${r.id}`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') e.push(`fallback:${r.id}`);
    if (/sk-|api[_-]?key\s*[:=]\s*\S+/i.test(JSON.stringify(r))) e.push(`secret:${r.id}`);
  }
  for (const id of ['bluetooth', 'wifi'])
    if (!rows.find(r => r.id === id)?.gate.startsWith('OWNER_TAP')) e.push(`tap:${id}`);
  return e;
}
