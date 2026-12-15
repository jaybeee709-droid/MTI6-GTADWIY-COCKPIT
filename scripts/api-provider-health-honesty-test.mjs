/* Provider health honesty checker (Wave 2 C3, 2026-12-15).
 * Before the first LOAD, ApiTierPanel health is UNMEASURED —
 * no LIVE/CACHED/STALE/NO_DATA count, never "0 LIVE". After a
 * LOAD, measured counts only (no score) over the 88-
 * observation denominator: 85 observation legs (84 keyless providers;
 * Blockchair answers BTC + ETH legs) + 3 keyed-seam legs
 * (seam status, OpenAQ, NASA FIRMS). 88 is observations, not
 * providers — never the 84 keyless or 7 keyed count.
 * Fetch-on-demand: nothing fetches on mount. No network. */
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('API provider health honesty');
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');

const tierState = panel.match(/interface TierState \{([\s\S]*?)\n\}/)?.[1] ?? '';
const fields = [...tierState.matchAll(/^\s+(\w+):/gm)].map((m) => m[1]);
const seamFields = fields.filter((f) => ['seamStatus', 'openaqSeam', 'firmsSeam'].includes(f));

check('health denominator is 88 observations (TierState field census)',
  fields.length === 88, `fields=${fields.length}`);
check('88 = 85 observation legs + 3 keyed-seam legs',
  seamFields.length === 3 && fields.length - seamFields.length === 85);
check('85 legs vs 84 providers explained: Blockchair BTC + ETH legs',
  fields.includes('btc') && fields.includes('eth'));
check('panel names the 88 denominator constant with its breakdown',
  panel.includes('API_PANEL_OBSERVATION_DENOMINATOR = 88')
  && panel.includes('85 observation legs + 3 keyed-seam legs'));
check('pre-load state is null (nothing measured, nothing fetched on mount)',
  panel.includes('useState<TierState | null>(null)')
  && !/useEffect/.test(panel) && panel.includes('LOAD LIVE'));
check('pre-load health reads UNMEASURED, never a zero count',
  panel.includes('GOVERNOR HEALTH: UNMEASURED')
  && panel.includes('no LOAD yet this session')
  && panel.includes('never 0')
  && !/0 LIVE/.test(panel));
check('measured health only after load: counts by status, no score',
  panel.includes('GOVERNOR HEALTH (MEASURED COUNTS, NO SCORE)')
  && panel.includes("(['LIVE', 'CACHED', 'STALE', 'NO_DATA'] as const)")
  && panel.includes('OBSERVATIONS THIS LOAD')
  && !/health\s*score\s*[:=]\s*\d/i.test(panel));
check('health line is a measured/UNMEASURED branch, not hidden pre-load',
  /\{s \? \(/.test(panel) && panel.includes('UNMEASURED — no LOAD yet'));
check('88 never cited as provider count (84 keyless + 7 keyed stay separate)',
  !/88\s+(GOVERNED|keyless providers|providers)/i.test(panel)
  && panel.includes('GOVERNED KEYLESS PROVIDERS')
  && panel.includes('Not counted in the'));

const mobile = readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8');
check('mobile health UNKNOWN, never claimed live (metadata only)',
  mobile.includes('health here is UNKNOWN, never claimed live')
  && mobile.includes('state="UNKNOWN"')
  && mobile.includes('health UNKNOWN'));
check('mobile panel complete + no fetch/probe (was truncated at 036c1a6)',
  mobile.trimEnd().endsWith('});')
  && !/fetch\(|useEffect/.test(mobile)
  && mobile.includes('Nothing fetches here'));

report();
