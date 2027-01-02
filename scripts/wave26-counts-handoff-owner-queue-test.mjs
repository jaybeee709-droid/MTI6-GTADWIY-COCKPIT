// Wave26 — counts re-derive + handoff/owner-queue exactness.
// Derives headline counts from code (same sources as
// count-truth-derivation.mjs) and pins the Wave26 doc to the
// derived values. Sweep is asserted by DEFINITION (runner-
// discovered suites), never a frozen literal: sibling waves
// adding suites move N and the integrator re-derives.
// Execution DISABLED; reads files only, fetches nothing.
import { readFileSync, readdirSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + detail}`);
  ok ? pass++ : fail++;
};
const doc = read('docs/WAVE26-COUNTS-HANDOFF-OWNER-QUEUE-2026-12-16.md');

// API panel derivation: wired keyless tiers + keyed seam env names.
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
let tierTotal = 0, tiers = 0;
for (let n = 1; ; n++) {
  const m = meta.match(new RegExp(`TIER${n}_PROVIDERS[^=]*= \\[([\\s\\S]*?)\\n\\];`));
  if (!m) break;
  tiers++; tierTotal += (m[1].match(/id: '/g) || []).length;
}
const seams = [...new Set(meta.match(/MTI6_[A-Z_]+_KEY/g) || [])].sort();
check('derived API panel 84 keyless (14x6) + 7 keyed seams',
  tiers === 14 && tierTotal === 84 && seams.length === 7,
  `tiers=${tiers} total=${tierTotal} seams=${seams.join(',')}`);
check('doc carries derived API panel, seams separate never 91-total',
  doc.includes('84 keyless + 7 keyed seams') &&
  doc.includes('never a citable panel total'));
for (const env of seams)
  check(`owner queue names seam env ${env} exactly`, doc.includes(env));

// Registry: different universe, derived.
let regEntries = 0, regWired = 0;
for (let n = 1; n <= 3; n++) {
  const cat = read(`packages/knowledge-data/src/api-registry-catalog-${n}.ts`);
  regEntries += (cat.match(/id: '/g) || []).length;
  regWired += (cat.match(/wired: true/g) || []).length;
}
check('derived registry 91 entries / 82 wired, doc carries it',
  regEntries === 91 && regWired === 82 &&
  doc.includes('91 entries / 82 wired'), `${regEntries}/${regWired}`);

// Web screens + mobile parity derivation.
const app = read('src/app-types.tsx');
const worldsBlock = app.split('export const WORLDS')[1].split('export const MENU_WORLD_IDS')[0];
const worldIds = [...worldsBlock.matchAll(/\{ id: '([a-z-]+)', label:/g)].map(m => m[1]);
const ALIAS = { crypto: 'crypto-world', bots: 'bot-ops', wallet: 'urban-wallet', 'accounts-finance': 'accounts' };
const sectionsSrc = read('mobile/src/data/sections.ts');
const sections = [...sectionsSrc.matchAll(/id: '([a-z-]+)',\s*\n\s*title: '[^']+',[\s\S]*?target: \{ kind: '(tab|stack)',/g)]
  .map(m => ({ id: m[1], kind: m[2] }));
const tabs = sections.filter(s => s.kind === 'tab').length;
const dedicated = worldIds.filter(id => sections.some(s => s.id === (ALIAS[id] ?? id)));
check('derived screens 28, mobile 25 sections (4+21), parity 25/28 (laneD2 recount c32cb4ef)',
  worldIds.length === 28 && sections.length === 25 && tabs === 4 &&
  dedicated.length === 25,
  `screens=${worldIds.length} sections=${sections.length} tabs=${tabs} parity=${dedicated.length}/${worldIds.length}`);
check('doc carries screens/mobile derived set + device UNMEASURED',
  doc.includes('Web screens **28**') && doc.includes('**25 sections**') &&
  doc.includes('**25/28**') && doc.includes('UNMEASURED here'));

// DEX58: partition source + doc line form, never collapsed.
const immersive = read('src/dex58-immersive.ts');
check('DEX58 source pins partition 53+2+3+0=58, doc carries line form',
  immersive.includes('c.live !== 53') && immersive.includes('c.total !== 58') &&
  doc.includes('53+2+3+0 = 58') &&
  doc.includes('53/58 LIVE-LEG + 2 STRUCTURED + 3') &&
  doc.includes('STRUCTURED is not LIVE'));
check('doc names gated shells + owner ruling, flips flagged only',
  ['ai-compute', 'modular', 'cex-intelligence'].every(id => doc.includes(id)) &&
  doc.includes('flips are flagged only'));

// Sweep definition, not a frozen literal.
const suites = readdirSync(new URL('../scripts/', import.meta.url))
  .filter(f => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs');
check('sweep defined as runner-discovered suites, N>=289 at/after base',
  suites.length >= 289 && doc.includes('discovered by') && doc.includes('289') &&
  doc.includes('SKIPPED-UNMEASURED never') &&
  doc.includes('"sweep 190" stays RETIRED'),
  `suites=${suites.length}`);

// Handoff + gates + execution posture exact.
check('handoff: main frozen, PR1 HOLD, push tap, workflow states',
  doc.includes('main `f785c45` frozen') && doc.includes('PR #1 HOLD') &&
  doc.includes("Daniel's tap") &&
  doc.includes('MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN'));
check('truth discipline distinctions carried verbatim',
  doc.includes('UNKNOWN is not zero') && doc.includes('UNMEASURED ≠ 0') &&
  doc.includes('NO_DATA ≠ 0'));
check('KEY STORED chain carried, keys never in chat/git',
  doc.includes('KEY STORED → BACKEND') &&
  doc.includes('STAR ROUTING AUTHORIZED'));
const wallet = read('src/wallet-pipeline.ts');
check('execution DISABLED in code and doc, flags only',
  wallet.includes('export const CAN_EXECUTE = false') &&
  doc.includes('Execution: **DISABLED**') &&
  doc.includes('No push, main, PR #1, production, money, secrets'));
check('owner queue exact items present, silence is not approval',
  ['Manasseh/Dan ruling', 'MTI6_COINGECKO_API_KEY',
   'Public wallet address', 'APPROVE (SHADOW)',
   'Claude keys expiring 2026-12-18', 'Honeygain',
   'silence ≠ approval', 'never invented'].every(s => doc.includes(s)));
check('conflicting CMC record stated as UNKNOWN, not resolved by lane',
  doc.includes('treat as UNKNOWN'));

console.log(`wave26 counts/handoff/owner-queue: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
