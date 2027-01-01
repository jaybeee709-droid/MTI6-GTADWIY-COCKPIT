/* Bot 30/30 sweep-triage doc test — node-only, reads doc as text.
 * Guards the grouped fix plan: every measured failing suite is
 * named exactly once in a group table, group counts sum to the
 * measured total, and the doc never claims a fix it did not make. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const doc = readFileSync(join(here, '..', 'docs', 'SWEEP-TRIAGE-30BOT-2026-12-30.md'), 'utf8');
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? (pass++, console.log(`ok - ${n}`)) : (fail++, console.log(`FAIL - ${n} ${d}`)); };

check('dated + bot named', doc.includes('2026-12-30') && doc.includes('Bot 30/30'));
check('measured result stated', doc.includes('721 passed / 77 failed') && doc.includes('798 discovered'));
check('base head + dirty tree named', doc.includes('4bac5fd') && /dirty with concurrent lanes/.test(doc));
check('72 reconciled, not overclaimed', doc.includes('72 pre-existing grouped') && doc.includes('687/759')
  && /nobody can honestly claim/.test(doc) && /all 22\s+identified-owed/.test(doc));
check('shard evidence sums', doc.includes('185/15, 177/23, 175/24, 184/15'));

// Group table counts sum to 77.
const groupRows = [...doc.matchAll(/^\| ([A-H]) \| [^|]+\| (\d+) \|$/gm)]
  .map((m) => [m[1], Number(m[2])]);
check('8 groups A-H present', groupRows.length === 8
  && groupRows.map((g) => g[0]).join('') === 'ABCDEFGH', JSON.stringify(groupRows));
check('group counts sum to 77', groupRows.reduce((a, g) => a + g[1], 0) === 77);
check('sum spelled out', doc.includes('11+19+9+11+16+7+3+1 = 77'));

// Every suite row: exactly 77, unique, file exists, per-group
// row counts match the group table.
const sections = doc.split(/^## Group ([A-H]) /m).slice(1);
const seen = [];
for (let i = 0; i < sections.length; i += 2) {
  const letter = sections[i];
  const rows = [...sections[i + 1].matchAll(/^\| ([\w-]+-test\.mjs) \|/gm)].map((m) => m[1]);
  const pinned = groupRows.find((g) => g[0] === letter)?.[1];
  check(`group ${letter} rows == pinned ${pinned}`, rows.length === pinned, `got ${rows.length}`);
  seen.push(...rows);
}
check('77 suite rows total', seen.length === 77, `got ${seen.length}`);
check('no suite in two groups', new Set(seen).size === seen.length);
check('every named suite exists on disk',
  seen.every((s) => existsSync(join(here, s))),
  seen.filter((s) => !existsSync(join(here, s))).join(','));

// Honesty / sequencing law.
check('recount last at freeze', /recount LAST/.test(doc) && /Freeze before counting/.test(doc));
check('honesty never weaken', /never weaken/.test(doc) && doc.includes('honesty-secret-wall'));
check('silent = UNMEASURED not passed', /UNMEASURED per runner law, not\s+passed/.test(doc));
check('route-smoke unmeasured, re-run alone', /route-smoke[\s\S]*?not proven failing/.test(doc));
check('cross-group roots named', doc.includes('Vite precache') && doc.includes('Screens = 28'));
check('no fix claimed by this doc', doc.includes('No group above is fixed by this document'));
check('execution disabled', doc.includes('Execution stays DISABLED'));
check('done definition needs freeze sweep', /final freeze sweep/.test(doc) && doc.includes('0 failed'));

console.log(`\nsweep-triage-30bot: ${pass}/${pass + fail} checks passed`);
if (fail) process.exit(1);
