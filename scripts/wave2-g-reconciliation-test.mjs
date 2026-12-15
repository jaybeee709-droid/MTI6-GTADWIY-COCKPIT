// Wave2 lane G checker (2026-12-15): G2 Tribes/Divisions registry
// reconciliation evidence + H1 F2/F4 shadow pins. Plain Node, no
// node_modules. Hard checks FAIL; ruling conflicts are PARKED
// (flagged, never resolved here — no canonical change in this lane).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0; const parked = [];
const check = (n, c, d = '') => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'} ${n}${c || !d ? '' : ` — ${d}`}`); };
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };

/* G2: two division registries must reconcile exactly except the
   named Liquidity legacy entry. */
const tribesSrc = read('src/workforce/tribes.ts');
const tribesBody = tribesSrc.slice(tribesSrc.indexOf('export const TRIBES'), tribesSrc.indexOf('export const TRIBE_IDS'));
const headers = [...tribesBody.matchAll(/^    id: '([a-z-]+)',$/gm)];
const tribeDivs = {};
headers.forEach((h, i) => {
  const slice = tribesBody.slice(h.index, headers[i + 1]?.index ?? tribesBody.length);
  const divBody = slice.slice(slice.indexOf('divisions:'));
  tribeDivs[h[1]] = [...divBody.matchAll(/\{\s*id: '([a-z-]+)'/g)].map((m) => m[1]);
});
const ledgerSrc = read('src/work-ledger.ts');
const ledgerBlock = ledgerSrc.match(/LEDGER_DIVISIONS[^=]*= \{([\s\S]*?)\n\};/)[1];
const ledgerDivs = {};
for (const m of ledgerBlock.matchAll(/'tribe-([a-z-]+)': \[([^\]]+)\]/g))
  ledgerDivs[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1].toLowerCase().replace(/ & /g, '-').replace(/ /g, '-'));
const tribeIds = Object.keys(tribeDivs);
check('TRIBES registry: 12 tribes, each >=1 division', tribeIds.length === 12 && tribeIds.every((t) => tribeDivs[t].length >= 1), tribeIds.join(','));
const allDivs = Object.values(tribeDivs).flat();
check(`TRIBES divisions: ${allDivs.length} total, ids unique`, allDivs.length === 20 && new Set(allDivs).size === 20, allDivs.join(','));
check('LEDGER_DIVISIONS: same 12 tribes', JSON.stringify(Object.keys(ledgerDivs).sort()) === JSON.stringify([...tribeIds].sort()));
const drift = tribeIds.filter((t) => JSON.stringify(tribeDivs[t].filter((d) => d !== 'liquidity')) !== JSON.stringify(ledgerDivs[t]));
check('ledger divisions == tribes divisions minus Liquidity legacy entry (only drift)', drift.length === 0, drift.join(','));
check('Liquidity carried in TRIBES with reconciliationPending, legacy name in ledger',
  tribesSrc.includes("id: 'liquidity'") && (tribesSrc.match(/reconciliationPending/g) || []).length >= 2 &&
  ledgerSrc.includes("LIQUIDITY_DIVISION_LEGACY_NAME = 'Liquidity'"));
park('G2-LIQUIDITY-DEX', 'TRIBES=20 divisions (DEX+Liquidity both, pending) vs LEDGER=19 + legacy name; Constitution §22.2 item 12 ruling needed, nothing merged/dropped here.');
check('Manasseh/Sentinel consistent across both registries',
  tribeDivs.manasseh?.includes('sentinel') && ledgerDivs.manasseh?.includes('sentinel'));
check('DAN has no seat in either registry (alias only, as-is)',
  !tribeIds.includes('dan') && !('dan' in ledgerDivs) && tribesSrc.includes("legacyAliasIds: ['dan', 'tribe-dan']"));
park('G2-MANASSEH-FLAG', 'code seats MANASSEH/DAN alias (e557854 doc claims owner ruling 2026-12-14) vs Constitution v1.2 §22.1 item 19 keep-Dan; Daniel confirmation not on parent record. FLAG ONLY — no canonical change in this lane.');
const principal = read('packages/knowledge-data/src/principal-registry.ts');
const canon = [...principal.match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1].matchAll(/'([A-Z]+)'/g)].map((m) => m[1].toLowerCase());
const constit = [...principal.match(/CONSTITUTION_TRIBE_ORDER = \[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
check('two tribe orders = same 12 identities, TRIBES follows constitution order',
  JSON.stringify([...canon].sort()) === JSON.stringify([...constit].sort()) &&
  JSON.stringify(tribeIds) === JSON.stringify(constit));

/* H1: F2-OPEN-1 adapter closure slice + shadow pins. */
const kl = read('src/knowledge-layer.ts');
const adapters = ['encyclopediaChildren','encyclopediaSearchTitle','encyclopediaCounts','lendingStablecoins','lendingProtocols','lendingBorrowMorpho','lendingBorrowKamino','searchRecall','searchWeb','searchProjectKnowledge'];
check('F2-OPEN-1 slice: all 10 per-domain adapters un-exported (module-private)',
  adapters.every((a) => !new RegExp(`^export (async )?function ${a}\\b`, 'm').test(kl) &&
    new RegExp(`^(async )?function ${a}\\b`, 'm').test(kl)));
check('governed entry points still exported (knowledgeRead/Sync)',
  /^export async function knowledgeRead\(/m.test(kl) && /^export function knowledgeReadSync\(/m.test(kl));
check('Angel reads remain exported but table-gated (separate ruled surface)',
  /^export function angelReadTelemetry\(/m.test(kl) && kl.includes('angelTableCheck'));
park('H1-F2-OPEN-1-REMAINDER', 'direct source imports remain (encyclopedia-data in 12 src files, bot-recall/project-knowledge/world-engine-bridge) — owner-cockpit surfaces, not workforce adapters; closing needs Daniel ruling on which surfaces are workforce vs owner. Not declared closed.');
check('F2 enforcement OFF / shadow only (permission-engine header)',
  read('src/permission-engine.ts').includes('SHADOW / OBSERVE ONLY'));
check('F4 ledger shadow evaluation present, proceed-while-OFF rule named',
  ledgerSrc.includes('evaluateLedgerWrite') && ledgerSrc.includes('while enforcement is OFF'));
check('F1 CONTROL_PLANE_AUTH_ENFORCED = false (untouched)',
  read('workers/control-plane.ts').includes('CONTROL_PLANE_AUTH_ENFORCED = false'));

console.log(`\nwave2-g: ${pass}/${pass + fail} passed, ${parked.length} parked (${parked.join(', ')})`);
process.exit(fail ? 1 : 0);
