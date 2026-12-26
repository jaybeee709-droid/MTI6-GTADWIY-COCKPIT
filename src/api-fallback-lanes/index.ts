/* MTI6 API fallback lanes (owner Dec 26, 2026).
 *
 * 20 lanes in parallel, one API per lane, the next provider
 * placed behind it: primary -> fallback provider(s) ->
 * labelled cache where honest -> NO_DATA. Near-limit (80%)
 * switches to the next leg BEFORE the limit is hit; a 429
 * hard-stops that provider (never retry it this run) and may
 * move once to a distinct provider, else NO_DATA.
 *
 * This registry connects nothing and fetches nothing. Each
 * lane module is the decision record for its chain; gateway
 * handlers consume pickNextLeg per family in the next slice.
 * KEY_STORED is not connected, RECORDED_LIVE is dated not
 * live, candidate legs are NOT_CONNECTED until wired and
 * measured, execution DISABLED, DeepSeek excluded.
 */
import * as lane01 from './lane-01-coingecko.ts';
import * as lane02 from './lane-02-coinmarketcap.ts';
import * as lane03 from './lane-03-finnhub.ts';
import * as lane04 from './lane-04-alphavantage.ts';
import * as lane05 from './lane-05-openweather.ts';
import * as lane06 from './lane-06-guardian.ts';
import * as lane07 from './lane-07-gnews.ts';
import * as lane08 from './lane-08-nyt.ts';
import * as lane09 from './lane-09-geoapify.ts';
import * as lane10 from './lane-10-mapbox.ts';
import * as lane11 from './lane-11-cesium.ts';
import * as lane12 from './lane-12-dexpaprika.ts';
import * as lane13 from './lane-13-lifi.ts';
import * as lane14 from './lane-14-relay.ts';
import * as lane15 from './lane-15-groq.ts';
import * as lane16 from './lane-16-edenai.ts';
import * as lane17 from './lane-17-ollama.ts';
import * as lane18 from './lane-18-nrel.ts';
import * as lane19 from './lane-19-openchargemap.ts';
import * as lane20 from './lane-20-fred.ts';

interface LaneModule {
  API_FALLBACK_LANE: { lane: number; id: string; legs: unknown[] };
  laneProblems: () => string[];
}

const MODULES = [
  lane01, lane02, lane03, lane04, lane05, lane06, lane07, lane08,
  lane09, lane10, lane11, lane12, lane13, lane14, lane15, lane16,
  lane17, lane18, lane19, lane20,
] as unknown as LaneModule[];

export const API_FALLBACK_LANES = MODULES.map((m) => m.API_FALLBACK_LANE);

export function apiFallbackLaneCounts() {
  return {
    lanes: API_FALLBACK_LANES.length,
    legs: API_FALLBACK_LANES.reduce((n, l) => n + l.legs.length, 0),
    ids: API_FALLBACK_LANES.map((l) => l.id),
  };
}

export function apiFallbackLaneProblems(): string[] {
  const problems: string[] = [];
  if (API_FALLBACK_LANES.length !== 20)
    problems.push(`expected 20 lanes, got ${API_FALLBACK_LANES.length}`);
  const seen = new Set<string>();
  API_FALLBACK_LANES.forEach((lane, i) => {
    if (lane.lane !== i + 1)
      problems.push(`lane order: index ${i} has lane ${lane.lane}`);
    if (seen.has(lane.id)) problems.push(`duplicate lane id ${lane.id}`);
    seen.add(lane.id);
    for (const p of MODULES[i].laneProblems())
      problems.push(`${lane.id}: ${p}`);
  });
  return problems;
}

/* Next queue: finished lanes roll to these APIs next, same
 * pattern (next provider behind, 80% switch, 429 hard stop). */
export const API_FALLBACK_NEXT_QUEUE = [
  'eia', 'ridb', 'congress', 'courtlistener', 'usda', 'census',
  'nps', 'nasa-firms', 'openaq', 'solana-rpc', 'onchain-rpc',
  'transit', 'flights-adsb', 'cameras', 'disasters-gdacs',
  'streams-twitch', 'fx-frankfurter', 'dns-doh', 'github',
  'assemblyai',
] as const;
