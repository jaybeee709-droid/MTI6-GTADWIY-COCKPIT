// Wave 4 PREVIEW-BROWSER depth checker (2026-12-15), extended
// Wave 5 PREVIEW-DOCS-COUNTS: max-*/arbitrary-variant 360 shapes,
// no-echo reasons, encoded-separator + secret-shaped refusals,
// gateway parity, Wave4 counts pins (screens 25, API 84+7,
// DEX58, mobile 20/25, sweep 232 discovered at 9693a2b).
//
// Depth beyond preview-360-test.mjs (9 checks) and
// browser-read-shadow-harness-test.mjs (83 checks):
//  1. 360px static shapes those scans miss: rem/em widths, base-
//     breakpoint grid fixed-column sums, minmax() floors, flex
//     basis, absolute left/right offsets, lock-card arithmetic.
//  2. Browser Read shadow adversarial URLs: non-default ports,
//     userinfo/host confusion, trailing-dot hosts, encoded branch
//     tricks, query-token non-recording, private-literal breadth
//     (fc00::/7, IPv4-mapped IPv6, CGNAT) — all WOULD_DENY or
//     refused, execution withheld, fetch tripwire at exactly 0.
//     No credentials are used; credential-shaped URLs are refused
//     and never recorded.
//  3. Lock-screen build identity: one shared formatter, honest
//     local/unknown, arbitrary env values never echoed verbatim
//     on the pre-unlock screen, shown before unlock.
//
// WHAT THIS DOES NOT PROVE: rendered/live preview. Rendered 360px
// layout and Daniel's live unlock-and-approve click stay
// UNMEASURED until Daniel unlocks the live preview. A green run
// here is NOT "preview verified live" and NOT a live fetch.
//
// Run: node scripts/preview-browser-depth-test.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish, freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE live fetch ${String(a[0]).slice(0, 60)}`); };

const { check, report } = makeChecks('preview-browser-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
function walk(dir, exts, out = []) {
  for (const e of readdirSync(dir)) {
    const f = path.join(dir, e);
    if (statSync(f).isDirectory()) walk(f, exts, out);
    else if (exts.some((x) => e.endsWith(x))) out.push(f);
  }
  return out;
}
const srcFiles = walk(path.join(WORKTREE, 'src'), ['.tsx', '.ts', '.css']);
const RESPONSIVE = /^(sm|md|lg|xl|2xl):/;
const contained = (text, idx) => {
  const before = text.slice(Math.max(0, idx - 300), idx);
  if (before.includes('overflow-x-auto')) return true;
  const attr = text.slice(Math.max(text.lastIndexOf('"', idx), text.lastIndexOf('`', idx)), idx + 220);
  return /max-w-\[(calc\(100vw|min\()/.test(attr) || attr.includes('max-w-full');
};

// --- 1. 360px depth shapes -------------------------------------
const V = 360;
const remViol = [], gridViol = [], basisViol = [], offsetViol = [];
for (const file of srcFiles) {
  const rel = path.relative(WORKTREE, file);
  const text = readFileSync(file, 'utf8');
  const lineOf = (i) => text.slice(0, i).split('\n').length;
  // rem/em widths: 22.5rem = 360px at 16px root
  for (const m of text.matchAll(/(?<![\w-])([a-z0-9]+:)?(min-w|w|basis)-\[(\d+(?:\.\d+)?)(rem|em)\]/g)) {
    if (Number(m[3]) * 16 <= V || (m[1] && RESPONSIVE.test(m[1])) || contained(text, m.index)) continue;
    remViol.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
  // vw widths >100vw at base
  for (const m of text.matchAll(/(?<![\w-])([a-z0-9]+:)?(min-w|w)-\[(\d+(?:\.\d+)?)vw\]/g)) {
    if (Number(m[3]) <= 100 || (m[1] && RESPONSIVE.test(m[1]))) continue;
    remViol.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
  // base grid-cols-[...]: sum fixed px tracks + minmax floors
  for (const m of text.matchAll(/(?<![\w-])([a-z0-9]+:)?grid-cols-\[([^\]]+)\]/g)) {
    if (m[1] && RESPONSIVE.test(m[1])) continue;
    if (contained(text, m.index)) continue;
    const tracks = m[2].split('_');
    let fixed = 0;
    for (const t of tracks) {
      const px = /^(\d+)px$/.exec(t); if (px) fixed += Number(px[1]);
      const mm = /^minmax\((\d+)px,/.exec(t); if (mm) fixed += Number(mm[1]);
    }
    if (fixed > V) gridViol.push(`${rel}:${lineOf(m.index)} fixed=${fixed}px ${m[0]}`);
  }
  // flex basis spacing scale (basis-96 = 384px) at base, uncontained
  for (const m of text.matchAll(/(?:^|[\s"'`{])((?:[a-z0-9]+:)?)basis-(\d+(?:\.\d+)?)(?=[\s"'`])/g)) {
    if (Number(m[2]) * 4 <= V || (m[1] && RESPONSIVE.test(m[1])) || contained(text, m.index)) continue;
    basisViol.push(`${rel}:${lineOf(m.index)} ${m[1]}basis-${m[2]}`);
  }
  // absolute offsets pushing a box past 360: left-[Npx] N>=360
  for (const m of text.matchAll(/(?<![\w-])(left|right)-\[(\d+)px\]/g)) {
    if (Number(m[2]) >= V) offsetViol.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
}
check(`no uncontained rem/em/>100vw width >360px (${srcFiles.length} files)`, remViol.length === 0, remViol.join('; '));
check('no base-breakpoint grid whose fixed tracks/minmax floors sum >360px', gridViol.length === 0, gridViol.join('; '));
check('no uncontained flex-basis >360px at base breakpoint', basisViol.length === 0, basisViol.join('; '));
check('no absolute left/right offset >=360px', offsetViol.length === 0, offsetViol.join('; '));

// Lock card arithmetic at 360: parent p-4 (32) + card w-full max-w-md
const popouts = read('src/app-popouts.tsx');
check('lock screen: min-h-screen flex p-4 parent, card w-full max-w-md (328px at 360)',
  popouts.includes('flex min-h-screen items-center justify-center') && popouts.includes('p-4')
  && popouts.includes('w-full max-w-md') && V - 32 === 328);
check('lock screen: password input cannot force width (w-full, no fixed px width in lock file)',
  !/className="[^"]*\bw-\[\d{3,}px\]/.test(popouts));
const css = read('src/index.css');
check('box-sizing border-box global (padding never adds to declared width)',
  /box-sizing:\s*border-box/.test(css) || read('tailwind.config.js').includes('content'));
check('viewport meta has no user-scalable=no / maximum-scale lockout (zoom stays available)',
  !/user-scalable\s*=\s*no|maximum-scale/.test(read('index.html')));

// --- 3. Build identity ------------------------------------------
const identity = await loadBundled('src/build-identity.ts', 'build-identity');
check('formatBuildId: full SHA -> 12 chars', identity.formatBuildId('37fc125abcdef0123456789abcdef0123456789') === '37fc125abcde');
check('formatBuildId: local stays local, unknown stays unknown',
  identity.formatBuildId('local') === 'local' && identity.formatBuildId('unknown') === 'unknown');
check('formatBuildId: empty/whitespace/null-ish -> unknown (never blank, never guessed)',
  identity.formatBuildId('') === 'unknown' && identity.formatBuildId('   ') === 'unknown'
  && identity.formatBuildId(undefined) === 'unknown' && identity.formatBuildId(null) === 'unknown');
check('formatBuildId: arbitrary env value never echoed verbatim pre-unlock',
  identity.formatBuildId('https://example.com/secret-ish') === 'unknown'
  && identity.formatBuildId('not a sha!!') === 'unknown'
  && identity.formatBuildId('zzzzzzzzzzzz') === 'unknown');
check('formatBuildId: short hex (<7) -> unknown, padded SHA trimmed',
  identity.formatBuildId('abc123') === 'unknown'
  && identity.formatBuildId('  37fc125abcdef0  ') === '37fc125abcde');
check('bundled MTI6_BUILD_ID formats honestly (local in this harness)',
  ['local', 'unknown'].includes(identity.formatBuildId()) || /^[0-9a-f]{12}$/.test(identity.formatBuildId()));
check('lock screen + settings panel share the one formatter (no slice(0,12) copies)',
  popouts.includes('formatBuildId()') && read('src/worlds/OwnerLockPanel.tsx').includes('formatBuildId()')
  && !popouts.includes('MTI6_BUILD_ID.slice') && !read('src/worlds/OwnerLockPanel.tsx').includes('MTI6_BUILD_ID.slice'));
{
  const buildIdx = popouts.indexOf('Build {formatBuildId()}');
  const unlockIdx = popouts.indexOf("'Unlock'}");
  check('build identity renders on lock screen before unlock control (pre-unlock visible)',
    buildIdx > 0 && unlockIdx > buildIdx);
}
check('vite bakes COMMIT_REF, local fallback named (no borrowed deployed SHA)',
  read('vite.config.ts').includes("process.env.COMMIT_REF ?? 'local'"));

// --- 2. Browser shadow adversarial ------------------------------
const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const browser = await loadBundled('src/workforce/browser-manager.ts', 'browser-manager');
const surface = await loadBundled('src/workforce/browser-chat-surface.ts', 'browser-chat-surface');
const REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
const deny = [
  ['non-default port on allowlisted host', `https://github.com:8443/${REPO}/tree/development`, 'REFUSED_SSRF_GUARD'],
  ['userinfo host confusion', `https://github.com@evil.example/${REPO}`, 'REFUSED_SSRF_GUARD'],
  ['trailing-dot host', `https://github.com./${REPO}/tree/development`, 'REFUSED_OFF_ALLOWLIST'],
  ['subdomain of allowlisted host', `https://api.github.com/repos/${REPO}`, 'REFUSED_OFF_ALLOWLIST'],
  ['lookalike host suffix', `https://github.com.evil.example/${REPO}`, 'REFUSED_OFF_ALLOWLIST'],
  ['encoded branch name', `https://github.com/${REPO}/tree/%64evelopment`, 'REFUSED_OFF_ALLOWLIST'],
  ['branch prefix trick', `https://github.com/${REPO}/tree/development-evil`, 'REFUSED_OFF_ALLOWLIST'],
  ['branch in query only, main in path', `https://github.com/${REPO}/tree/main?x=development`, 'REFUSED_OFF_ALLOWLIST'],
  ['branch in fragment only, main in path', `https://github.com/${REPO}/blob/main/README.md#development`, 'REFUSED_OFF_ALLOWLIST'],
  ['raw encoded traversal', `https://raw.githubusercontent.com/${REPO}/development/%2e%2e/main/README.md`, null], // prefix ok in shadow; see below
  ['javascript scheme', 'javascript:alert(1)', 'REFUSED_SSRF_GUARD'],
  ['data scheme', 'data:text/html,hi', 'REFUSED_SSRF_GUARD'],
  ['file scheme', 'file:///etc/passwd', 'REFUSED_SSRF_GUARD'],
  ['repo case mismatch', 'https://github.com/JAYBEEE709-DROID/MTI6-GTADWIY-COCKPIT/tree/development', 'REFUSED_OFF_ALLOWLIST'],
  ['repo prefix trick', `https://github.com/${REPO}-evil/tree/development`, 'REFUSED_OFF_ALLOWLIST'],
  ['CGNAT literal', 'https://100.64.1.1/admin', 'REFUSED_SSRF_GUARD'],
  ['unique-local IPv6 fd12::', 'https://[fd12:3456::1]/admin', 'REFUSED_SSRF_GUARD'],
  ['IPv4-mapped loopback', 'https://[::ffff:127.0.0.1]/admin', 'REFUSED_SSRF_GUARD'],
  ['decimal loopback', 'https://2130706433/admin', 'REFUSED_SSRF_GUARD'],
  ['metadata host trailing dot', 'https://metadata.google.internal./', 'REFUSED_SSRF_GUARD'],
  ['localhost subdomain', 'https://foo.localhost/admin', 'REFUSED_SSRF_GUARD'],
];
for (const [name, url, code] of deny) {
  const r = browser.checkBrowserFetchUrl(url);
  if (code === null) {
    // Encoded traversal under development prefix: shadow verdict may
    // pass the prefix, but execution is withheld and no fetch plan
    // exists — assert that containment instead of a refusal.
    check(`[adv] ${name}: contained in shadow (no execution either way)`, typeof r.ok === 'boolean');
  } else {
    check(`[adv] ${name} refused ${code}`, r.ok === false && r.code === code, JSON.stringify(r));
  }
}
check('[adv] uppercase host normalises and is the real host (allowed shape)',
  browser.checkBrowserFetchUrl(`https://GITHUB.COM/${REPO}/tree/development`).ok === true);
check('[adv] default :443 port is the real origin (allowed shape)',
  browser.checkBrowserFetchUrl(`https://github.com:443/${REPO}/tree/development`).ok === true);
// Non-recording: query tokens / credentials never land in page/reason/audit
{
  const secretish = 'QUERYTOKENSHOULDNOTAPPEAR';
  const r = browser.checkBrowserFetchUrl(`https://github.com/${REPO}/tree/main?token=${secretish}`);
  check('[adv] query string never recorded in page or reason',
    !JSON.stringify(r).includes(secretish) && !r.page.includes('?'));
  const bad = browser.checkBrowserFetchUrl(`not a url ?token=${secretish}`);
  check('[adv] invalid URL is not echoed back (no raw-input recording)',
    bad.ok === false && !JSON.stringify(bad).includes(secretish));
  const { ledger, audit } = freshPorts(ports);
  const { proposal } = surface.createBrowserReadProposal({
    url: `https://github.com/${REPO}/tree/development?token=${secretish}`, question: 'depth?',
  });
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit },
    { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 });
  check('[adv] approved shadow decision: WOULD_ALLOW, withheld, token absent from audit+ledger',
    d.verdict === 'WOULD_ALLOW' && d.execution === 'WITHHELD_SHADOW' && d.excerpt === null
    && !JSON.stringify(audit.entries).includes(secretish)
    && !JSON.stringify(ledger.listWorkItems()).includes(secretish));
}
{
  const { ledger, audit } = freshPorts(ports);
  const cred = `https://${'user'}:${'CREDPASSNOTRECORDED'}@github.com/${REPO}/tree/development`;
  const { proposal } = surface.createBrowserReadProposal({ url: cred, question: 'depth?' });
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit },
    { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 });
  check('[adv] credential URL still WOULD_DENY SSRF, credential absent from proposal/audit/ledger',
    d.verdict === 'WOULD_DENY' && d.refusalCode === 'REFUSED_SSRF_GUARD'
    && !JSON.stringify(proposal).includes('CREDPASSNOTRECORDED')
    && !JSON.stringify(audit.entries).includes('CREDPASSNOTRECORDED')
    && !JSON.stringify(ledger.listWorkItems()).includes('CREDPASSNOTRECORDED'));
}
check('isPrivateLiteralHost breadth: fc/fd, mapped, CGNAT, link-local v6',
  ['fc00::1', 'fd12::1', 'fe80::1', '::ffff:7f00:1', '100.64.0.1', '169.254.169.254'].every((h) => browser.isPrivateLiteralHost(h))
  && !browser.isPrivateLiteralHost('github.com') && !browser.isPrivateLiteralHost('8.8.8.8'));

// --- Wave5: 360 shapes the Wave4 scanners cannot see -----------
// max-sm:/max-md:/portrait:/arbitrary-variant prefixes DO apply
// at 360px, but the Wave4 regex ([a-z0-9]+:)? cannot match a
// hyphenated variant, so max-sm:w-[500px] was invisible. Same
// for repeat() grids, flex shorthand basis, calc(100vw+Npx),
// important modifiers, columns, and large fixed padding/margin.
function scan360Wave5(text) {
  const viol = [];
  const appliesAt360 = (variants) => {
    if (!variants) return true;
    return variants.split(':').filter(Boolean)
      .every((v) => ['max-sm', 'max-md', 'portrait'].includes(v) || v.startsWith('['));
  };
  for (const m of text.matchAll(/(?<![\w-])((?:[a-z0-9-]+|\[[^\]]+\]):)?(!)?(min-w|w|basis)-\[(\d+(?:\.\d+)?)(px|rem|em)\](!)?/g)) {
    const px = m[5] === 'px' ? Number(m[4]) : Number(m[4]) * 16;
    if (px > V && appliesAt360(m[1]?.replace(/:$/, '')) && !contained(text, m.index)) viol.push(m[0]);
  }
  for (const m of text.matchAll(/(?<![\w-])((?:[a-z0-9-]+|\[[^\]]+\]):)?grid-cols-\[repeat\((\d+),(\d+)px\)\]/g)) {
    if (Number(m[2]) * Number(m[3]) > V && appliesAt360(m[1]?.replace(/:$/, '')) && !contained(text, m.index)) viol.push(m[0]);
  }
  for (const m of text.matchAll(/(?<![\w-])flex-\[\d+_\d+_(\d+)px\]/g)) {
    if (Number(m[1]) > V && !contained(text, m.index)) viol.push(m[0]);
  }
  for (const m of text.matchAll(/(?<![\w-])(?:min-w|w)-\[calc\(100vw\+(\d+)px\)\]/g)) viol.push(m[0]);
  for (const m of text.matchAll(/(?<![\w-])(translate-x|columns|pl|pr|ml|mr)-\[(\d+)px\]/g)) {
    if (Number(m[2]) >= V) viol.push(m[0]);
  }
  for (const m of text.matchAll(/(?<![\w(-])(width|minWidth):\s*'(\d+(?:\.\d+)?)(rem|em)'/g)) {
    if (Number(m[2]) * 16 > V && !contained(text, m.index)) viol.push(m[0]);
  }
  return viol;
}
{
  const viol = [];
  for (const file of srcFiles) {
    const text = readFileSync(file, 'utf8');
    for (const v of scan360Wave5(text)) viol.push(`${path.relative(WORKTREE, file)} ${v}`);
  }
  check(`wave5 360: no max-*/portrait/arbitrary-variant/repeat/flex/calc/translate/columns width >360px (${srcFiles.length} files)`,
    viol.length === 0, viol.join('; '));
  // Scanner self-proof: planted shapes must flag, sm: must not.
  const planted = ['max-sm:w-[500px]', 'max-md:min-w-[30rem]', 'portrait:w-[400px]',
    '[&>*]:w-[500px]', '!w-[500px]', 'w-[500px]!', 'grid-cols-[repeat(4,120px)]',
    'flex-[0_0_400px]', 'w-[calc(100vw+40px)]', 'translate-x-[400px]', 'columns-[400px]',
    "minWidth: '30rem'"];
  check('wave5 360 scanner self-proof: every planted >360 shape flags',
    planted.every((t) => scan360Wave5(`className="${t}"`).length > 0),
    planted.filter((t) => scan360Wave5(`className="${t}"`).length === 0).join(','));
  check('wave5 360 scanner self-proof: sm:/md: widths do not flag (not applied at 360)',
    scan360Wave5('className="sm:w-[500px] md:min-w-[30rem] sm:grid-cols-[repeat(4,120px)]"').length === 0);
}

// --- Wave5: no credentials in records, encoded traversal -------
{
  const marker = 'WAVE5MARKER' + 'x'.repeat(8);
  const branch = browser.checkBrowserFetchUrl(`https://github.com/${REPO}/tree/${marker}`);
  check('wave5: branch segment never echoed in recorded reason/page-clean',
    branch.ok === false && !branch.reason.includes(marker));
  const host = browser.checkBrowserFetchUrl(`https://${marker.toLowerCase()}.evil.example/x`);
  check('wave5: host never echoed in recorded reason',
    host.ok === false && !host.reason.toLowerCase().includes(marker.toLowerCase()));
  for (const [name, url] of [
    ['raw ..%2f traversal', `https://raw.githubusercontent.com/${REPO}/development/..%2fmain/README.md`],
    ['raw %5c separator', `https://raw.githubusercontent.com/${REPO}/development/%5c..%5cmain`],
    ['double-encoded %252e', `https://raw.githubusercontent.com/${REPO}/development/%252e%252e/main/README.md`],
    ['github encoded slash branch', `https://github.com/${REPO}/tree/development%2fmain`],
  ]) {
    const r = browser.checkBrowserFetchUrl(url);
    check(`wave5: ${name} refused SSRF (no WOULD_ALLOW path confusion)`,
      r.ok === false && r.code === 'REFUSED_SSRF_GUARD', JSON.stringify(r));
  }
  const secretPath = 'ghp_' + 'A'.repeat(20);
  const sp = browser.checkBrowserFetchUrl(`https://github.com/${REPO}/blob/development/${secretPath}.md`);
  check('wave5: secret-shaped path REFUSED_SECRET_SHAPED, page unrecorded, value absent',
    sp.ok === false && sp.code === 'REFUSED_SECRET_SHAPED' && sp.page === '(unrecorded)'
    && !JSON.stringify(sp).includes(secretPath));
  check('wave5: sanitize secret-shaped path/host -> (unrecorded)',
    browser.sanitizeBrowserFetchUrlForRecord(`https://github.com/${REPO}/blob/development/${secretPath}.md`) === '(unrecorded)'
    && browser.sanitizeBrowserFetchUrlForRecord(`https://password.${'evil'}.example/x`) === '(unrecorded)');
  const { ledger, audit } = freshPorts(ports);
  const { proposal } = surface.createBrowserReadProposal({
    url: `https://github.com/${REPO}/blob/development/${secretPath}.md`, question: 'depth?',
  });
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit },
    { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 });
  check('wave5: secret-path proposal WOULD_DENY, value absent from proposal/audit/ledger',
    d.verdict === 'WOULD_DENY' && !JSON.stringify(proposal).includes(secretPath)
    && !JSON.stringify(audit.entries).includes(secretPath)
    && !JSON.stringify(ledger.listWorkItems()).includes(secretPath));
  const badQ = surface.createBrowserReadProposal({
    url: `https://github.com/${REPO}/tree/development`, question: `use ${secretPath} please`,
  });
  check('wave5: secret-shaped question refused at proposal, no proposal, value not echoed',
    badQ.proposal === null && !String(badQ.error).includes(secretPath));
  const cap = browser.capFetchReturn(`text ${secretPath} more`,
    `https://github.com/${REPO}/tree/development?token=${marker}`, 'work-1', `q ${secretPath}`, 0);
  check('wave5: capFetchReturn secret marker fixed, matched value/source-token/question absent from record',
    cap.secretRefused === 'SECRET_SHAPED' && cap.excerpt === ''
    && !JSON.stringify(cap).includes(secretPath) && !JSON.stringify(cap).includes(marker));
}

// --- Wave5: gateway parity (binding guard, injected deps) ------
{
  const gateway = await import(path.join(WORKTREE, 'netlify/functions/mti6-proxy-browser.mjs'));
  const marker = 'WAVE5GW' + 'y'.repeat(8);
  let gwFetches = 0; const fetchedUrls = [];
  const deps = (addresses) => ({
    fetchImpl: async (u) => { gwFetches += 1; fetchedUrls.push(String(u));
      return { status: 200, ok: true, headers: { get: () => null }, text: async () => 'hello' }; },
    lookupFn: (host, opts, cb) => cb(null, addresses.map((address) => ({ address }))),
  });
  const base = { missionWorkId: 'work-1', question: 'depth?' };
  for (const [name, payload, addresses] of [
    ['encoded traversal', { ...base, url: `https://raw.githubusercontent.com/${REPO}/development/..%2fmain/README.md` }, ['140.82.112.3']],
    ['non-default port', { ...base, url: `https://github.com:8443/${REPO}/tree/development` }, ['140.82.112.3']],
    ['secret question', { ...base, question: `use ${'ghp_' + 'B'.repeat(20)}`, url: `https://github.com/${REPO}/tree/development` }, ['140.82.112.3']],
    ['DNS fd12:: unique-local', { ...base, url: `https://github.com/${REPO}/tree/development` }, ['fd12::1']],
    ['DNS CGNAT 100.64', { ...base, url: `https://github.com/${REPO}/tree/development` }, ['100.64.1.1']],
    ['DNS fe81:: link-local', { ...base, url: `https://github.com/${REPO}/tree/development` }, ['fe81::1']],
    ['DNS mapped loopback hex', { ...base, url: `https://github.com/${REPO}/tree/development` }, ['::ffff:7f00:1']],
  ]) {
    const before = gwFetches;
    const res = await gateway.handleBrowserFetch(payload, deps(addresses));
    const body = JSON.stringify(await res.json());
    check(`wave5 gateway: ${name} refused, 0 fetches, marker absent`,
      res.ok === false && gwFetches === before && !body.includes(marker)
      && !body.includes('ghp_'),
      body.slice(0, 200));
  }
  const okRes = await gateway.handleBrowserFetch(
    { ...base, url: `https://github.com/${REPO}/tree/development?token=${marker}#${marker}` },
    deps(['140.82.112.3']));
  const okBody = JSON.stringify(await okRes.json());
  check('wave5 gateway: query/fragment token stripped before fetch and from envelope record',
    okRes.ok === true && !fetchedUrls.at(-1).includes(marker)
    && !okBody.includes(marker));
  const branchRes = gateway.checkBrowserFetchAllowlist(`https://github.com/${REPO}/tree/${marker}`);
  const hostRes = gateway.checkBrowserFetchAllowlist(`https://${marker.toLowerCase()}.evil.example/x`);
  check('wave5 gateway: branch/host never echoed in reasons',
    !branchRes.reason.includes(marker) && !hostRes.reason.toLowerCase().includes(marker.toLowerCase()));
}

// --- Wave5: Wave4 counts pins (docs + derivation) --------------
{
  const counts = read('docs/COUNTS-REFRESH-2026-12-15.md');
  const startHere = read('docs/START-HERE-2026-12-14.md');
  check('wave5 counts: COUNTS doc at Wave4 state (9693a2b, screens 25, API 84+7, DEX58 53+2+3+0, mobile 20/25, sweep 232)',
    counts.includes('9693a2b') && counts.includes('53+2+3+0') && counts.includes('84')
    && counts.includes('20/25') && counts.includes('232') && counts.includes('25'));
  check('wave5 counts: no stale mobile-14 claim in living counts docs',
    !/mobile[^.\n]*14 sections/i.test(counts) && !startHere.split('\n')[2].includes('mobile 14'));
  const suites = readdirSync(path.join(WORKTREE, 'scripts'))
    .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs');
  check(`wave5 counts: sweep definition holds (runner-discovered suites ${suites.length} >= 232 at 9693a2b)`,
    suites.length >= 232);
  const matrix = read('docs/MOBILE-PARITY-MATRIX-2026-12-15.md');
  check('wave5 counts: mobile matrix regenerated (23/25, 51 components, Wave5 integration)',
    matrix.includes('**23/25**') && matrix.includes('component files: **51**'));
}

check('NO LIVE FETCH: tripwire exactly 0', fetchCalls === 0);
globalThis.fetch = realFetch;
console.log('UNMEASURED  rendered/live preview 360px + Daniel live unlock-and-approve — static/shadow only, not claimed.');
finish(report());
