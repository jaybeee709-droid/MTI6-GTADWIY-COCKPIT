/* Hookup methods lane B: Webhooks/MCP/SQL/SFTP honest rows.
 * Pins coverage against the real existing modules (no duplicates),
 * security plans, fallback ending in NO_DATA, no network/secrets. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const M = await import(path.join(ROOT, 'src/hookup-methods-b.ts'));
let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const byId = (id) => M.HOOKUP_METHODS_B.find((m) => m.id === id);
const src = readFileSync(path.join(ROOT, 'src/hookup-methods-b.ts'), 'utf8');

check('four rows exactly: webhooks/mcp/sql/sftp',
  M.HOOKUP_METHODS_B.length === 4
  && ['webhooks', 'mcp', 'sql', 'sftp'].every((id) => byId(id)));
check('counts sum, live 0', (() => {
  const c = M.hookupMethodsBCounts();
  return c.total === 4 && c.live === 0
    && c.seamPartialNotConnected + c.recognizedOnly + c.notConnected === 4;
})());
check('violations empty', M.hookupMethodsBViolations().length === 0,
  M.hookupMethodsBViolations().join(','));
check('execution DISABLED, canExecute false everywhere',
  M.HOOKUP_METHODS_B_EXECUTION === 'DISABLED'
  && M.hookupMethodsBCanExecute() === false
  && M.HOOKUP_METHODS_B.every((m) => m.canExecute === false));
check('no row claims LIVE/connected state',
  M.HOOKUP_METHODS_B.every((m) => m.state !== 'LIVE' && m.state !== 'CONNECTED'));

/* --- existing coverage pinned (build only missing, no duplicates) --- */
const hookups = await import(path.join(ROOT, 'src/provider-hookup-types.ts'));
check('webhooks already PARTIAL in provider-hookup-types (not rebuilt)',
  hookups.HOOKUP_TYPES.find((h) => h.id === 'WEBHOOK_IN')?.state === 'PARTIAL'
  && hookups.HOOKUP_TYPES.find((h) => h.id === 'WEBHOOK_OUT')?.state === 'PARTIAL'
  && existsSync(path.join(ROOT, 'src/hooks-lane-c-webhook-guard.ts')));
check('sftp already MISSING_GATED FTP_SFTP (not rebuilt)',
  hookups.HOOKUP_TYPES.find((h) => h.id === 'FTP_SFTP')?.state === 'MISSING_GATED');
check('mcp/sql absent from provider-hookup-types (genuinely missing)',
  !hookups.HOOKUP_TYPES.some((h) => /MCP|SQL/.test(h.id)));

/* --- per-method security plans --- */
check('webhook signature verify plan + replay + server secret',
  /HMAC/.test(byId('webhooks').security.join(' '))
  && /replay/i.test(byId('webhooks').security.join(' '))
  && /server-side/.test(byId('webhooks').security.join(' ')));
check('mcp tool grants owner-gated, read-only first',
  /owner-gated/.test(byId('mcp').security.join(' '))
  && /read-only/.test(byId('mcp').security.join(' ')));
check('sql read-only SELECT-only + parameterized',
  /SELECT-only/.test(byId('sql').security.join(' '))
  && /parameterized/.test(byId('sql').security.join(' ')));
check('sftp key server-side + host-key pinning + plain FTP refused',
  /server-side/.test(byId('sftp').security.join(' '))
  && /host-key pinning/.test(byId('sftp').security.join(' '))
  && /plain FTP refused/.test(byId('sftp').security.join(' ')));
check('every fallback ends in honest NO_DATA',
  M.HOOKUP_METHODS_B.every((m) => /NO_DATA/.test(m.fallback[m.fallback.length - 1])));
check('every row has auth + gate + wasMissing',
  M.HOOKUP_METHODS_B.every((m) => m.auth.length && m.gate && m.wasMissing));

/* --- no network / secrets / execution surface in source --- */
check('source has no fetch/XHR/WebSocket/env-secret reads',
  !/fetch\(|XMLHttpRequest|new WebSocket|process\.env|import\.meta\.env/.test(src));
check('source contains no secret-looking values',
  !/(sk-|ghp_|AKIA|-----BEGIN)/.test(src));

console.log(`\nhookup-methods-b: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
