/* Lane D DEX/CEX operational areas test — node-only, no deps.
 * Text-parses src/dex-cex-operational-areas.ts and cross-checks every
 * family/major id against the canonical encyclopedia-core source
 * (28 families / 60 majors) and every workspace id against the
 * 58-workspace registry mirror. Asserts: 35 areas, hierarchy
 * preserved, gaps are DISCOVERED, all faded/inert/NOT_CONNECTED,
 * canExecute false, no execution/fetch code. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const src = readFileSync(join(root, 'src', 'dex-cex-operational-areas.ts'), 'utf8');
const core = readFileSync(join(root, 'packages/knowledge-data/src/encyclopedia-core.ts'), 'utf8');
const wsSrc = readFileSync(join(root, 'packages/knowledge-data/src/crypto-workspaces-data.ts'), 'utf8');
const doc = readFileSync(join(root, 'docs', 'DEX-CEX-AREAS-2026-12-30.md'), 'utf8');

let pass = 0;
let fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`ok - ${name}`); }
  else { fail += 1; console.log(`FAIL - ${name} ${detail}`); }
}

// Canonical taxonomy, read from source (never hand-typed counts).
const familyIds = new Set([...core.matchAll(/"id": "(family-[^"]+)"/g)].map((m) => m[1]));
const majorFamily = new Map(
  [...core.matchAll(/"id": "(major-[^"]+)",\s*\n\s*"title": "[^"]+",\s*\n\s*"definition": "(?:[^"\\]|\\.)*",\s*\n\s*"family": "(family-[^"]+)"/g)]
    .map((m) => [m[1], m[2]]),
);
check('canonical families = 28', familyIds.size === 28, String(familyIds.size));
check('canonical majors = 60', majorFamily.size === 60, String(majorFamily.size));
const workspaceIds = new Set([...wsSrc.matchAll(/id: '([^']+)', title:/g)].map((m) => m[1]));
check('workspaces parsed (58)', workspaceIds.size === 58, String(workspaceIds.size));

check('hierarchy string preserved',
  src.includes("'Family -> Major Activity -> Type -> Strategy/Variant -> Action -> Sub-action'"));
check('CAN_EXECUTE false', src.includes('DEX_CEX_AREAS_CAN_EXECUTE = false'));
check('WIRED false', src.includes('DEX_CEX_AREAS_WIRED = false'));
check('base NOT_CONNECTED faded+inert+canExecute false',
  /const base = \{ state: 'NOT_CONNECTED', faded: true, inert: true, canExecute: false \}/.test(src));
check('imports canonical core (not index)',
  src.includes("from './encyclopedia-core'") && !src.includes('encyclopedia-index'));
check('no fetch/execution code',
  !/\bfetch\(|XMLHttpRequest|sendTransaction|signTransaction|privateKey|mnemonic/.test(src));

// Parse area entries: { ...base, id: '...', ... },
const blocks = src.split('{ ...base, id: ').slice(1).map((chunk) => {
  const id = chunk.match(/^'([^']+)'/)[1];
  const end = chunk.indexOf('\n];');
  return { id, body: end === -1 ? chunk : chunk.slice(0, end) };
});
check('35 areas parsed', blocks.length === 35, String(blocks.length));

const EXPECTED = ['networks', 'tokens', 'exchanges', 'trading', 'swapping', 'arbitrage',
  'lp', 'yield', 'staking', 'restaking', 'lending', 'borrowing', 'derivatives',
  'structured', 'yield-trading', 'vaults', 'routing', 'mining', 'validators', 'infra',
  'rwa', 'nft', 'insurance', 'governance', 'depin', 'deai', 'prediction', 'oracles',
  'gamefi', 'socialfi', 'btcfi', 'identity', 'security', 'risk', 'portfolio'];
check('area ids exact + in order',
  JSON.stringify(blocks.map((b) => b.id)) === JSON.stringify(EXPECTED),
  blocks.map((b) => b.id).join(','));

const listField = (body, name) => {
  const m = body.match(new RegExp(`${name}: \\[([^\\]]*)\\]`));
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null;
};
const strField = (body, name) => (body.match(new RegExp(`${name}: '([^']*)'`)) || [])[1];

const byCoverage = {};
for (const b of blocks) {
  b.coverage = strField(b.body, 'coverage');
  b.families = listField(b.body, 'familyIds');
  b.majors = listField(b.body, 'majorIds');
  b.workspaces = listField(b.body, 'workspaceIds');
  b.observe = strField(b.body, 'observe');
  byCoverage[b.coverage] = (byCoverage[b.coverage] || 0) + 1;

  check(`${b.id} coverage known`,
    ['ALREADY_IN', 'FAMILY_ONLY_GAP', 'WORKSPACE_ONLY_GAP'].includes(b.coverage), b.coverage);
  check(`${b.id} evidence+gap+turnsOn present`,
    /evidence:/.test(b.body) && /gap:/.test(b.body) && /turnsOn:/.test(b.body));
  check(`${b.id} observe known`,
    ['OBSERVE_RECORDED', 'NOT_CONNECTED', 'UNKNOWN'].includes(b.observe), b.observe);
  check(`${b.id} has workspace evidence`, Array.isArray(b.workspaces) && b.workspaces.length > 0);
  for (const w of b.workspaces || []) {
    check(`${b.id} workspace ${w} exists`, workspaceIds.has(w));
  }
  for (const f of b.families || []) {
    check(`${b.id} family ${f} canonical`, familyIds.has(f));
  }
  for (const m of b.majors || []) {
    check(`${b.id} major ${m} canonical`, majorFamily.has(m));
    check(`${b.id} major ${m} family listed`, (b.families || []).includes(majorFamily.get(m)),
      `${majorFamily.get(m)} not in ${(b.families || []).join(',')}`);
  }
  if (b.coverage === 'ALREADY_IN') {
    check(`${b.id} ALREADY_IN has majors`, (b.majors || []).length > 0);
  } else {
    check(`${b.id} GAP claims no majors`, (b.majors || []).length === 0);
    check(`${b.id} gap is DISCOVERED`, b.body.includes("gap: 'DISCOVERED gap:"));
  }
}
check('ALREADY_IN = 25', byCoverage.ALREADY_IN === 25, String(byCoverage.ALREADY_IN));
check('FAMILY_ONLY_GAP = 4', byCoverage.FAMILY_ONLY_GAP === 4, String(byCoverage.FAMILY_ONLY_GAP));
check('WORKSPACE_ONLY_GAP = 6', byCoverage.WORKSPACE_ONLY_GAP === 6, String(byCoverage.WORKSPACE_ONLY_GAP));
check('parts sum to 35',
  Object.values(byCoverage).reduce((a, n) => a + n, 0) === 35);

// Named gap areas must stay gaps until an owner promotion ruling.
for (const id of ['infra', 'gamefi', 'socialfi', 'identity']) {
  check(`${id} family-only gap`, blocks.find((b) => b.id === id)?.coverage === 'FAMILY_ONLY_GAP');
}
for (const id of ['networks', 'exchanges', 'deai', 'security', 'risk', 'portfolio']) {
  check(`${id} workspace-only gap`, blocks.find((b) => b.id === id)?.coverage === 'WORKSPACE_ONLY_GAP');
}
// Shared-major caveats travel with their records.
check('prediction/oracles share major',
  blocks.find((b) => b.id === 'prediction').majors[0] === 'major-prediction-oracle-markets'
  && blocks.find((b) => b.id === 'oracles').majors[0] === 'major-prediction-oracle-markets');
check('portfolio NO_DATA never $0', blocks.find((b) => b.id === 'portfolio').body.includes('never $0'));
check('exchanges no-venue law', blocks.find((b) => b.id === 'exchanges').body.includes('no venue hooked = no asset'));
check('validator enforces 28/60', src.includes('!== 28') && src.includes('!== 60'));

// Doc mirrors the audit honestly.
check('doc states 35 areas', doc.includes('35 operational areas'));
check('doc states 25 + 4 + 6 = 35', doc.includes('25 + 4 + 6 = 35'));
check('doc states hierarchy', doc.includes('Family -> Major Activity -> Type -> Strategy/Variant -> Action -> Sub-action'));
check('doc states faded/inert + canExecute false',
  doc.includes('faded') && doc.includes('inert') && doc.includes('canExecute'));
for (const id of EXPECTED) {
  check(`doc lists ${id}`, doc.includes(`\`${id}\``));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
