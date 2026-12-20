/* STAR Search extensions (2026-12-19) — static source assertions.
 * Reads src/browser-extensions.ts, src/StarSearchOverlay.tsx and
 * src/app-search-field.tsx as text. The first two are built by
 * parallel workers; if they are missing this test FAILS (never
 * crashes, never silently passes) until they land.
 * Honesty invariants under test:
 *  - the 10 owner-named extensions exist, every one NOT_CONNECTED;
 *  - CAN_EXECUTE is false and never true anywhere in these files;
 *  - every extension link is the service's official https URL;
 *  - no password/credential fields, no fetch/scraping in the
 *    registry — a tap opens the official site, nothing logs in;
 *  - news categories include crypto and earning;
 *  - the overlay is a labelled dialog with a 3-dot (MoreVertical)
 *    menu, pinned news, voice, and "How can I assist";
 *  - the search field wires the overlay behind a STAR icon button.
 * Static only — no live/rendered claim. Rendered behaviour (focus,
 * 360px layout, screen readers) stays UNMEASURED here.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
  ok ? pass++ : fail++;
};
const read = (rel) => {
  const p = path.join(ROOT, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
};
/* Strip comments so honesty copy ("no passwords, ever") does not
 * trip the credential-field checks below. */
const stripComments = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:])\/\/.*$/gm, '$1');

const ext = read('src/browser-extensions.ts');
const overlay = read('src/StarSearchOverlay.tsx');
const field = read('src/app-search-field.tsx');

check('src/browser-extensions.ts exists', ext !== null, 'parallel worker file not landed yet');
check('src/StarSearchOverlay.tsx exists', overlay !== null, 'parallel worker file not landed yet');
check('src/app-search-field.tsx exists', field !== null);

const EXT = ext ?? '';
const OVL = overlay ?? '';
const FLD = field ?? '';
const extCode = stripComments(EXT);
const ovlCode = stripComments(OVL);

/* --- Extension registry: the 10 owner-named services --- */
/* [id, official hosts, accepted id variants] — the service must be
 * present; a suffixed id (e.g. 'outlook-mail') still counts. */
const EXPECTED = [
  ['github', ['github.com']],
  ['gmail', ['mail.google.com']],
  ['outlook', ['outlook.live.com', 'outlook.office.com', 'outlook.com'], ['outlook-mail']],
  ['google-drive', ['drive.google.com']],
  ['onedrive', ['onedrive.live.com', 'onedrive.com']],
  ['tor', ['torproject.org']],
  ['netlify', ['app.netlify.com', 'netlify.com']],
  ['cash-app', ['cash.app']],
  ['paypal', ['paypal.com']],
  ['chime', ['chime.com']],
];
for (const [id, hosts, variants = []] of EXPECTED) {
  check(`extension '${id}' registered`,
    [id, ...variants].some((v) => new RegExp(`['"\`]${v}['"\`]`).test(EXT)),
    `id not found in browser-extensions.ts`);
  check(`extension '${id}' links to official https (${hosts.join(' | ')})`,
    hosts.some((h) => new RegExp(`https://([\\w-]+\\.)*${h.replace(/\./g, '\\.')}\\b`).test(EXT)),
    'official https URL not found');
}
check('no non-https URLs in the extension registry',
  !/http:\/\//.test(extCode), 'plain http:// URL found');

/* --- Honesty: NOT_CONNECTED everywhere, CAN_EXECUTE false --- */
const notConnectedCount = (EXT.match(/NOT_CONNECTED/g) || []).length;
check('every extension is NOT_CONNECTED',
  notConnectedCount >= EXPECTED.length ||
    (notConnectedCount >= 1 && /\.map\(/.test(extCode) && /status\s*[:=]/.test(extCode)),
  `only ${notConnectedCount} NOT_CONNECTED occurrence(s) for ${EXPECTED.length} extensions`);
check('no extension claims bare CONNECTED/LIVE status',
  !/(?<!NOT_)['"\`](CONNECTED|LIVE)['"\`]/.test(extCode) &&
    !/status\s*:\s*['"\`](CONNECTED|LIVE)['"\`]/.test(extCode));
check('CAN_EXECUTE is false in registry or overlay',
  /\b(CAN_EXECUTE|canExecute)\b\s*[:=]\s*false/.test(extCode + ovlCode),
  'no CAN_EXECUTE = false / canExecute: false pin found');
check('CAN_EXECUTE / canExecute is never true',
  !/\b(CAN_EXECUTE|canExecute)\b\s*[:=]\s*true/.test(extCode + ovlCode));

/* --- No credentials, no login, no scraping --- */
const credentialField = /\b(password|passwd|apiKey|api_key|secret|privateKey|seedPhrase|accessToken)\s*[:=]/;
check('no password/credential fields in registry or overlay',
  !credentialField.test(extCode) && !credentialField.test(ovlCode) &&
    !/type\s*=\s*[{]?['"\`]password['"\`]/.test(ovlCode));
check('registry makes no network calls (no fetch/XHR scraping)',
  !/\bfetch\s*\(/.test(extCode) && !/XMLHttpRequest/.test(extCode));

/* --- News categories: crypto + earning required --- */
const newsSrc = EXT + OVL;
check("news categories include 'crypto'", /['"\`]crypto['"\`]/i.test(newsSrc));
check("news categories include 'earning'", /earning/i.test(newsSrc));
check('news is labelled as news in the overlay', /news/i.test(OVL));

/* --- Overlay shape: dialog, 3-dot menu, pins, voice, greeting --- */
check('overlay renders role="dialog"',
  /role\s*=\s*[{]?['"\`]dialog['"\`]/.test(OVL));
check('overlay dialog has an accessible name (aria-label/labelledby)',
  /aria-(label|labelledby)\s*=/.test(OVL));
check('overlay has a 3-dot menu (MoreVertical/MoreHorizontal)',
  /MoreVertical|MoreHorizontal/.test(OVL) || /aria-label\s*=\s*[{]?['"\`][^'"\`]*more/i.test(OVL));
check('overlay supports pinned items (pin UI present)', /pin/i.test(OVL));
check('pin state persists locally (localStorage, no account)',
  /localStorage/.test(EXT + OVL), 'no localStorage pin persistence found');
check('overlay offers voice (Mic / voice / Talk to STAR)',
  /\bMic\b|voice|Talk to STAR/i.test(OVL));
check('overlay greets with "How can I assist"', /How can I assist/.test(OVL));
check('overlay closes on Escape', /Escape/.test(OVL));

/* --- Search field wiring: overlay + STAR icon button --- */
check('search field imports/renders StarSearchOverlay',
  /StarSearchOverlay/.test(FLD), 'StarSearchOverlay not wired in app-search-field.tsx');
check('search field has a STAR icon button',
  /aria-label\s*=\s*[{]?['"\`][^'"\`]*STAR/.test(FLD) &&
    (/Sparkles|Star/.test(FLD) || /STAR/.test(FLD)));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
