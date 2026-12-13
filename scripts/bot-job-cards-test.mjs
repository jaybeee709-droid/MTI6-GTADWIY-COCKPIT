// Bot job cards (2026-12-13): cards must describe the REAL
// server runtime (STAR supervises all 12 + workers, harvester
// rotation, API discovery, DEX practice) — the stale v247
// "never runs when the page is closed / no remote runtime"
// claim is retired. Execution DISABLED, API names only.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { PRINCIPAL_JOBS, PRINCIPAL_JOB_ORDER, getJobForPrincipal } =
  await loadBundled('src/principal-jobs.ts', 'principal-jobs');
const { check, report } = makeChecks('Bot job cards');

check('12 cards in canonical order', PRINCIPAL_JOBS.length === 12
  && PRINCIPAL_JOBS[0].principal === 'JUDAH'
  && PRINCIPAL_JOBS[11].principal === 'BENJAMIN'
  && PRINCIPAL_JOB_ORDER.length === 12);
check('no fixed role invented (all UNASSIGNED by default)',
  PRINCIPAL_JOBS.every((j) => j.role === null && /UNASSIGNED/.test(j.roleNote)));
check('stale page-closed claim retired from every card',
  PRINCIPAL_JOBS.every((j) => !JSON.stringify(j).includes('no remote/always-on runtime')
    && !JSON.stringify(j).includes('workers stay 0 active')));
check('every card carries STAR-supervised server tick work',
  PRINCIPAL_JOBS.every((j) => j.whatItDoes.some((d) => /Server tick \(STAR supervises\)/.test(d))
    && j.whatItDoes.some((d) => /harvester lane/.test(d))
    && j.whatItDoes.some((d) => /DEX Practice/.test(d))));
check('every card lists server API families by name only, no keys/urls',
  PRINCIPAL_JOBS.every((j) => ['Jupiter (quote-only)', 'DexScreener', 'GeckoTerminal']
      .every((a) => j.apis.includes(a))
    && j.apis.every((a) => !/https?:|api[_-]?key|secret/i.test(a))));
check('every card: execution disabled, lawful collection, schedule honesty',
  PRINCIPAL_JOBS.every((j) => j.neverDoes.some((d) => /execution DISABLED/.test(d))
    && j.neverDoes.some((d) => /lawful collection/i.test(d))
    && j.limits.some((d) => /published production/.test(d))));
check('scout job preserved per principal (not replaced by server work)',
  getJobForPrincipal('JUDAH').job.includes('CoinGecko')
  && getJobForPrincipal('tribe-benjamin').job.includes('Honeypot')
  && getJobForPrincipal('NOT_A_TRIBE') === null);
check('no earnings/score/winrate claim on any card',
  PRINCIPAL_JOBS.every((j) => !/winrate|earned \$|profit of \$/i.test(JSON.stringify(j))));

finish(report());
