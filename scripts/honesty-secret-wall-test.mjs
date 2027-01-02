// Secret-wall grep test (2026-12-14, Lane R test coverage,
// slice 3). Pins the absolute secret wall over source only
// (src/, packages/, mobile/; node_modules/dist/build/.expo/
// icons and binary assets skipped): no seed-phrase material,
// no private-key shapes (PEM header, 64-hex assigned to a
// key-ish name), no hard-coded API-key shapes (sk-, AKIA,
// ghp_/github_pat_, xox[baprs]-, AIza), no hard-coded
// credential assignment, no localStorage/sessionStorage write
// of a key/seed/password-named value, no wagmi/viem imports.
// Env-var NAMES (MTI6_*_API_KEY and friends) are references,
// not values, and stay allowed — the synthetic checks below
// prove the patterns bite on values and pass on names, on
// detector regexes (src/secret-pattern.ts), and on ordinary
// copy containing "risk-". Also asserts no .env file is
// committed (git ls-files; .env.example/.sample/.template
// would be allowlisted templates, none exist today).
// Violations are reported as file:line + pattern id only —
// matched text is never printed, so a real finding cannot
// leak through test output. A genuine fixture with a fake
// shape goes in ALLOWLIST with a reason; never weaken a
// pattern silently to make a finding disappear.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const ROOTS = ['src', 'packages', 'mobile'];
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.expo', 'coverage', 'icons']);
const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|json)$/;

// Explicit fixture allowlist: { file, pattern, reason }.
// Empty at pin time (2026-12-14, base f37a53f): every current
// seed/private-key/wagmi/viem mention is warning copy or a
// detector regex, and the value-shape patterns below are
// tightened so none of those match.
const ALLOWLIST = [
  // LaneD2 2027-01-01: WEAPONS/BEARDS 12-entry enum arrays in
  // bot-embodiment.ts match the 12-word-array shape; they are
  // tribe look enums (sword/spear/... long/full/...), not seed
  // material. File+pattern exact; rest of tree still scanned.
  { file: 'src/bot-embodiment.ts', pattern: 'seed-word-array',
    reason: 'WEAPONS/BEARDS tribe-look enum arrays, not seed material' },
];

function walk(dir, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name), out);
    } else if (SOURCE_EXT.test(entry.name) && !entry.name.endsWith('.min.js')) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

const files = ROOTS.flatMap((root) => walk(path.join(WORKTREE, root), []))
  .map((abs) => ({ abs, rel: path.relative(WORKTREE, abs) }));

const lineOf = (content, index) => content.slice(0, index).split('\n').length;

// A quoted value that is only an env-var NAME (all-caps
// identifier) or an honest placeholder is a reference, not
// secret material.
const isNameOrPlaceholder = (value) =>
  /^[A-Z][A-Z0-9_]{3,}$/.test(value) ||
  /^(NOT_|PLACEHOLDER|EXAMPLE|XXX|YOUR[-_]|REDACTED|NONE$|NULL$)/i.test(value) ||
  value.includes('${');

// Each pattern: id, category, global regex, optional accept()
// predicate on the match (return false to dismiss as a name
// reference / placeholder). Length floors keep detector
// regexes such as ghp_[a-z0-9]+ and sk-[A-Za-z0-9] from
// matching: after the prefix they carry a character class,
// not value characters.
const PATTERNS = [
  // Seed-phrase material (mentions/warnings are not material).
  { id: 'seed-assign', category: 'seed material',
    re: /\b(seedPhrase|seed_phrase|mnemonic|recoveryPhrase|recovery_phrase)\s*[:=]\s*['"`][^'"`]{8,}['"`]/g },
  { id: 'seed-word-string', category: 'seed material',
    re: /['"`](?:[a-z]{3,8} ){11}[a-z]{3,8}['"`]|['"`](?:[a-z]{3,8} ){23}[a-z]{3,8}['"`]/g },
  { id: 'seed-word-array', category: 'seed material',
    re: /\[\s*(?:['"][a-z]{3,8}['"]\s*,\s*){11,}['"][a-z]{3,8}['"]\s*\]/g },
  { id: 'xprv', category: 'seed material',
    re: /\bxprv[1-9A-HJ-NP-Za-km-z]{50,}\b/g },
  // Private-key shapes.
  { id: 'pem-private-key', category: 'private key',
    re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/g },
  { id: 'hex64-key-assign', category: 'private key',
    re: /\b\w*(?:private|secret|seed|mnemonic|signing|password|passwd)\w*\s*[:=]\s*['"`](?:0x)?[0-9a-fA-F]{64}['"`]/gi },
  { id: 'hex64-keyname-assign', category: 'private key',
    re: /\b\w*(?:api[_-]?key|Key|KEY)\s*[:=]\s*['"`](?:0x)?[0-9a-fA-F]{64}['"`]/g },
  // Hard-coded API-key shapes. The sk- lookbehind keeps
  // ordinary words (risk-, desk-) out.
  { id: 'api-key-sk', category: 'api key shape',
    re: /(?<![A-Za-z0-9])sk-(?:proj-|ant-|live-)?[A-Za-z0-9_-]{16,}/g },
  { id: 'api-key-akia', category: 'api key shape',
    re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'api-key-github', category: 'api key shape',
    re: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g },
  { id: 'api-key-slack', category: 'api key shape',
    re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/g },
  { id: 'api-key-google', category: 'api key shape',
    re: /\bAIza[0-9A-Za-z_-]{20,}/g },
  // Hard-coded credential assignment. Env-var name values
  // (apiKey: 'MTI6_..._API_KEY') are references and pass via
  // isNameOrPlaceholder; keyName:/envVar:/name: fields never
  // match the identifier side at all.
  { id: 'credential-assign', category: 'credential assignment',
    re: /\b(?:api[_-]?key|apiSecret|clientSecret|secret|password|passwd)\s*[:=]\s*['"`]([^'"`\s]{8,})['"`]/gi,
    accept: (m) => !isNameOrPlaceholder(m[1]) },
  // wagmi/viem imports (comment mentions of the ban are not
  // imports and stay allowed).
  { id: 'wagmi-viem-import', category: 'wagmi/viem',
    re: /(?:from\s+|import\s*\(|require\s*\(|import\s+)['"](?:wagmi|viem)(?:\/[^'"]*)?['"]/g },
];

function scanPatterns(rel, content) {
  const hits = [];
  for (const pattern of PATTERNS) {
    pattern.re.lastIndex = 0;
    for (const match of content.matchAll(pattern.re)) {
      if (pattern.accept && !pattern.accept(match)) continue;
      if (ALLOWLIST.some((a) => a.file === rel && a.pattern === pattern.id)) continue;
      hits.push({ file: rel, line: lineOf(content, match.index),
        pattern: pattern.id, category: pattern.category });
    }
  }
  return hits;
}

// localStorage/sessionStorage writes of secret-named values.
// Store-key constants (FOO_STORE_KEY, BUILD_QUEUE_SEED_KEY,
// HARVEST_SEED_VERSION_KEY) name the slot, not a secret, and
// pass; a literal slot name or identifier naming seed /
// mnemonic / private / password / api-key material, or a
// secret-named value identifier, fails.
const STORAGE_CALL = /\b(localStorage|sessionStorage)\s*\.\s*setItem\s*\(/g;
const SECRET_SLOT = /(seed|mnemonic|private|password|passwd|secret|api[-_]?key)/i;
const SECRET_SLOT_IDENT =
  /(SEED_PHRASE|MNEMONIC|PRIVATE_KEY|PASSWORD|PASSWD|API_KEY|API_SECRET|SECRET_KEY|SIGNING_KEY)/;
const SECRET_VALUE_IDENT =
  /\b(seedPhrase|mnemonic|privateKey|signingKey|apiKey|apiSecret|clientSecret|secretKey|password|passwd)\b/;

function scanStorage(rel, content) {
  const hits = [];
  let calls = 0;
  STORAGE_CALL.lastIndex = 0;
  for (const match of content.matchAll(STORAGE_CALL)) {
    calls += 1;
    const rest = content.slice(match.index + match[0].length,
      match.index + match[0].length + 400);
    const literal = rest.match(/^\s*['"`]([^'"`]*)['"`]/);
    const ident = rest.match(/^\s*([A-Za-z_$][\w$]*)/);
    const comma = rest.indexOf(',');
    const valuePart = comma === -1 ? '' : rest.slice(comma + 1, comma + 301);
    const badSlot = (literal && SECRET_SLOT.test(literal[1])) ||
      (!literal && ident && SECRET_SLOT_IDENT.test(ident[1]));
    if (badSlot || SECRET_VALUE_IDENT.test(valuePart)) {
      if (ALLOWLIST.some((a) => a.file === rel && a.pattern === 'storage-secret-write')) continue;
      hits.push({ file: rel, line: lineOf(content, match.index),
        pattern: 'storage-secret-write', category: 'storage write' });
    }
  }
  return { hits, calls };
}

const { check, report } = makeChecks('Honesty secret wall');

let totalLines = 0;
let storageCalls = 0;
let envNameRefs = 0;
const allHits = [];
const pkgDeps = [];
for (const { abs, rel } of files) {
  const content = readFileSync(abs, 'utf8');
  totalLines += content.split('\n').length;
  envNameRefs += (content.match(/\b[A-Z][A-Z0-9_]*_(?:API_KEY|API_SECRET|CLIENT_SECRET)\b/g) ?? []).length;
  allHits.push(...scanPatterns(rel, content));
  const storage = scanStorage(rel, content);
  storageCalls += storage.calls;
  allHits.push(...storage.hits);
  if (path.basename(rel) === 'package.json') {
    const pkg = JSON.parse(content);
    for (const section of ['dependencies', 'devDependencies']) {
      for (const dep of Object.keys(pkg[section] ?? {})) {
        if (dep === 'wagmi' || dep === 'viem' || dep.startsWith('@wagmi/')) {
          pkgDeps.push(`${rel} (${section}: ${dep})`);
        }
      }
    }
  }
}

const byCategory = (category) => allHits.filter((h) => h.category === category);
const describe = (hits) =>
  hits.map((h) => `${h.file}:${h.line} [${h.pattern}]`).join(', ');

console.log(`  scanned ${files.length} source files, ${totalLines} lines ` +
  `(${ROOTS.join('/, ')}/), ${storageCalls} storage setItem calls, ` +
  `${envNameRefs} env-var name references allowed`);
check('scan is not vacuous (files, storage calls, env-name refs all present)',
  files.length >= 400 && storageCalls >= 50 && envNameRefs >= 10,
  `files=${files.length} storageCalls=${storageCalls} envNameRefs=${envNameRefs}`);
for (const category of ['seed material', 'private key', 'api key shape',
  'credential assignment', 'storage write', 'wagmi/viem']) {
  const hits = byCategory(category);
  check(`no ${category} violations (${hits.length} found)`,
    hits.length === 0, describe(hits));
}
check('no wagmi/viem dependency in scanned package.json files',
  pkgDeps.length === 0, pkgDeps.join(', '));

// .env files must not be committed. Task pins repo root;
// whole-repo is stricter and currently clean, so pin that.
// Template names are the only allowlisted form.
let committedEnv = null;
let gitError = '';
try {
  const tracked = execFileSync('git', ['ls-files'], { cwd: WORKTREE, encoding: 'utf8' })
    .split('\n').filter(Boolean);
  committedEnv = tracked.filter((f) =>
    /(^|\/)\.env(\..*)?$/.test(f) && !/\.env\.(example|sample|template)$/.test(f));
} catch (err) {
  gitError = String(err.message ?? err);
}
check('no .env file committed (git ls-files, whole repo incl. root)',
  committedEnv !== null && committedEnv.length === 0,
  gitError || (committedEnv ?? []).join(', '));

// Synthetic proof the patterns bite and the allowances hold.
// Samples are assembled by concatenation/repeat so no literal
// secret shape is committed in this file.
const positives = [
  ['seed-assign', `const seedPhrase = '${'abandon '.repeat(11)}about';`],
  ['seed-word-string', `const x = '${'abandon '.repeat(11)}about';`],
  ['xprv', `const k = 'xprv${'a'.repeat(60)}';`],
  ['pem-private-key', `const k = '-----BEGIN ${'PRIVATE KEY'}-----';`],
  ['hex64-key-assign', `const privateKey = '0x${'ab'.repeat(32)}';`],
  ['api-key-sk', `const k = 'sk-${'A1'.repeat(12)}';`],
  ['api-key-akia', `const k = 'AKIA${'A1'.repeat(8)}';`],
  ['api-key-github', `const k = 'ghp_${'a1'.repeat(18)}';`],
  ['api-key-slack', `const k = 'xoxb-${'1234567890ab'}';`],
  ['api-key-google', `const k = 'AIza${'a1-_'.repeat(8)}';`],
  ['credential-assign', `const cfg = { apiKey: '${'z9'.repeat(10)}' };`],
  ['wagmi-viem-import', `import { useAccount } from '${'wag'}mi';`],
];
const missed = positives.filter(([id, sample]) =>
  !scanPatterns('<synthetic>', sample).some((h) => h.pattern === id));
check(`synthetic secret shapes all caught (${positives.length - missed.length}/${positives.length})`,
  missed.length === 0, missed.map(([id]) => id).join(', '));
check('synthetic storage secret write caught',
  scanStorage('<synthetic>', 'localStorage.setItem(SLOT, password);').hits.length === 1 &&
  scanStorage('<synthetic>', "sessionStorage.setItem('seed_phrase', value);").hits.length === 1);

const negatives = [
  "const seam = { envVar: 'MTI6_EXAMPLE_API_KEY', keyName: 'MTI6_EXAMPLE_API_KEY' };",
  "const cfg = { apiKey: 'MTI6_EXAMPLE_API_KEY' };",
  'const detector = /(ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+|sk-live-[a-z0-9]+)/i;',
  "const copy = 'risk-management and desk-check notes; no seed phrase or private key is ever requested';",
  '// No wagmi/viem/wallet kits. Signing happens in the owner wallet.',
  `const selector = '8453:0x${'cd'.repeat(32)}';`,
  `export const DATA_SHA256 = '${'ef'.repeat(32)}';`,
];
const falsePositives = negatives.flatMap((sample) => scanPatterns('<synthetic>', sample));
check('env names, detector regexes, warning copy, hashes, selectors pass',
  falsePositives.length === 0, describe(falsePositives));
check('ordinary storage writes pass (store-key constants, JSON state)',
  scanStorage('<synthetic>',
    'localStorage.setItem(BUILD_QUEUE_SEED_KEY, JSON.stringify(state));').hits.length === 0 &&
  scanStorage('<synthetic>',
    'sessionStorage.setItem(UNLOCK_SESSION_KEY, \'1\');').hits.length === 0);

report();
