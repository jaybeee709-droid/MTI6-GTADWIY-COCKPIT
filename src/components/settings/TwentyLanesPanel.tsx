import { LANES1_4_PROBES } from '../../lanes1-4-probe-plan';
import { LANES1_4_CONSUMERS } from '../../lanes1-4-keyless-consumers';
import { LANES5_8_SOURCES } from '../../lanes5-8-index';
import { awesomeSelfHostedCounts } from '../../awesome-selfhosted-triage';
import { WALLET_WATCH_ONLY_ROWS } from '../../wallet-watch-only-plan';
import { DATED_PROBES_2026_12_27, DATED_PROBE_COUNTS } from '../../dated-probes-2026-12-27';
import { FIFTY_LANES_1_10 } from '../../fifty-lanes1-10';
import { DATED_PROBES_KEYLESS_2026_12_27, DATED_PROBES_KEYLESS_COUNTS } from '../../dated-probes-keyless-2026-12-27';
import { DATED_PROBES_PREVIEW_2026_12_27, DATED_PROBES_PREVIEW_COUNTS } from '../../dated-probes-preview-2026-12-27';
import { DATED_PROBES_NEXT_C_2026_12_27, DATED_PROBES_NEXT_C_COUNTS } from '../../dated-probes-next-c-2026-12-27';
import { API_GET_B_LEGS, API_GET_B_SKIPPED } from '../../api-get-b-keyless';
import { DATED_PROBES_GET_B_2026_12_27, DATED_PROBES_GET_B_COUNTS } from '../../dated-probes-get-b-2026-12-27';
import { API_GET2_B_LEGS, API_GET2_B_SKIPPED } from '../../api-get2-b-keyless';
import { API_GET3_B_LEGS, API_GET3_B_SKIPPED } from '../../api-get3-b-keyless';
import { API_GET3_C_LEGS } from '../../api-get3-c-keyless';
import { RESEARCH2928_MARKETS_LEGS, RESEARCH2928_MARKETS_CATALOG_ONLY } from '../../research2928-markets';
import { RESEARCH2928_CAMERAS_LEGS, RESEARCH2928_CAMERAS_ALREADY_PRESENT } from '../../research2928-cameras';
import { RESEARCH2928_SECURITY_LEGS, RESEARCH2928_WARNINGS } from '../../research2928-security';
import { RESEARCH2928_CATALOG, research2928CountsByCategory } from '../../research2928-catalog';
import { RESEARCH30_LEGS, RESEARCH30_CATALOG as RESEARCH30_LEGS_CATALOG } from '../../research30-legs';
import { RESEARCH30_TAP_QUEUE, RESEARCH30_DRIVEBC_ALREADY_IN } from '../../research30-cameras';
import { RESEARCH30_CATALOG as RESEARCH30_CATALOG30 } from '../../research30-catalog';
import { RESEARCH30_WARNINGS } from '../../research30-warnings';
import { RESEARCH20270101_LEGS, RESEARCH20270101_CATALOG, RESEARCH20270101_WARNINGS, RESEARCH20270101_TAP_QUEUE } from '../../research-20270101';
import { PROBE_LEDGER20270101, PROBE_LEDGER20270101_COUNTS } from '../../probe-ledger-20270101';

const LANES = [
  '1 Voice/avatar catalog probes — KEY_STORED, catalog only, no inference',
  '2 News/civic/weather/aircraft/transit/traffic probes — dated test owed',
  '3 Wikipedia/Wikidata/World Bank — CONNECTION_TESTED 2026-12-27, not LIVE',
  '4 Overpass tested 2026-12-27; USGS Water/NOAA buoy unmeasured/no-data',
  '5 FRED CSV/SEC EDGAR/USAspending — CONNECTION_TESTED 2026-12-27, not LIVE',
  '6 Crossref/arXiv/OpenAlex — CONNECTION_TESTED 2026-12-27, 429 hard stop',
  '7 NYC Open Data — keyless SoQL, licence per dataset',
  '8 Digitraffic Marine — CONNECTION_TESTED 2026-12-27, Finland/Baltic, attribution',
  '9 World cameras keyless stills — consumer ready, stills never live video',
  '10 Overture Maps — buildings/places/roads, bulk refused',
  '11 Planetary Computer STAC — dated imagery, never live',
  '12 Mobility Database — per-feed licence triage, complements',
  '13 Transitland Atlas — registry triage, REST key by name only',
  '14 NASA CMR/Geofabrik — discovery, download login separate',
  '15 public-apis triage — UNKNOWN_TRIAGE, zero verified-free claimed',
  '16 APIs.guru triage — providers deduped, UNKNOWN_TRIAGE',
  '17 awesome-selfhosted — candidates not installed, host needed',
  '18 Wallets watch-only — public address needed, execution disabled',
  '19 Routing false-OK fixed + GPS one-shot feeds store',
  '20 PIN/logo order, Cesium caps, Living World, keyless reclassify',
] as const;

export function TwentyLanesPanel() {
  return (
    <section aria-label="20 lanes bot workers" style={{ border: '1px solid #355', borderRadius: 12, padding: 12, margin: '12px 0' }}>
      <h3>20 lanes — bot workers</h3>
      <p>
        Probes {LANES1_4_PROBES.length} + consumers {LANES1_4_CONSUMERS.length} + keyless sources {LANES5_8_SOURCES.length}.
        Self-hosted candidates {awesomeSelfHostedCounts().candidates} ({awesomeSelfHostedCounts().dedupedNew} new, {awesomeSelfHostedCounts().duplicatesExcluded} duplicates).
        Wallet rows {WALLET_WATCH_ONLY_ROWS.length}, watch-only. Listed is not connected; dated probe proves connection.
      </p>
      <p>
        Dated probes 2026-12-27: {DATED_PROBE_COUNTS.connectionTested} connection-tested of {DATED_PROBE_COUNTS.total}
        {' '}(1 answered empty, 1 key rejected, 1 not configured, 1 upstream error, 2 no action yet).
        Connection-tested is not LIVE.
      </p>
      <ul>
        {DATED_PROBES_2026_12_27.filter((r) => r.state !== 'CONNECTION_TESTED')
          .map((r) => <li key={r.id}>{r.provider}: {r.state} — {r.next}</li>)}
      </ul>
      <p>
        Dated keyless probes 2026-12-27: {DATED_PROBES_KEYLESS_COUNTS.connectionTested} connection-tested of {DATED_PROBES_KEYLESS_COUNTS.total}
        {' '}({DATED_PROBES_KEYLESS_COUNTS.direct} direct consumers + {DATED_PROBES_KEYLESS_COUNTS.gateway} gateway legs; USGS Water fetch failed, NDBC 404, FRED CSV timeout — unmeasured/no-data, not zero).
        Connection-tested is not LIVE and not STAR routing.
      </p>
      <ul>
        {DATED_PROBES_KEYLESS_2026_12_27.filter((r) => r.state !== 'CONNECTION_TESTED')
          .map((r) => <li key={r.id}>{r.provider}: {r.state} — {r.next}</li>)}
      </ul>
      <p>
        Dated Deploy Preview probes 2026-12-27 ~08:35 EST:{' '}
        {DATED_PROBES_PREVIEW_COUNTS.connectionTested} connection-tested of{' '}
        {DATED_PROBES_PREVIEW_COUNTS.total} ({DATED_PROBES_PREVIEW_COUNTS.database} database +{' '}
        {DATED_PROBES_PREVIEW_COUNTS.cameras} cameras: {DATED_PROBES_PREVIEW_COUNTS.stills} stills +{' '}
        {DATED_PROBES_PREVIEW_COUNTS.locationOnly} Seattle location-only).
        Stills are never live video. Connection-tested is not LIVE and not STAR routing.
      </p>
      <ul>
        {DATED_PROBES_PREVIEW_2026_12_27.map((r) => <li key={r.id}>{r.provider} ({r.action}): {r.state} — {r.next}</li>)}
      </ul>
      <p>
        Dated next-lane-C keyless probes 2026-12-27 ~09:25 EST:{' '}
        {DATED_PROBES_NEXT_C_COUNTS.connectionTested} connection-tested of{' '}
        {DATED_PROBES_NEXT_C_COUNTS.total} (EONET/GBIF/iNaturalist/Open
        Library/Internet Archive/Europe PMC/PubMed);{' '}
        {DATED_PROBES_NEXT_C_COUNTS.rateLimited} rate-limited 429 hard stop
        (Semantic Scholar, not retried, not connection-tested).
        Connection-tested is not LIVE and not STAR routing.
      </p>
      <ul>
        {DATED_PROBES_NEXT_C_2026_12_27.map((r) => <li key={r.id}>{r.provider} ({r.action}): {r.state} — {r.next}</li>)}
      </ul>
      <p>
        Get lane B keyless gateway legs 2026-12-27: {API_GET_B_LEGS.length} wired
        {' '}({API_GET_B_LEGS.map((l) => l.action).join(', ')}). Dated Deploy
        Preview probe 2026-12-27 ~10:01 EST:{' '}
        {DATED_PROBES_GET_B_COUNTS.connectionTested} connection-tested of{' '}
        {DATED_PROBES_GET_B_COUNTS.total} (Openverse/openFDA/Sunrise-Sunset/
        USGS volcanoes/NOAA SWPC/Grants.gov);{' '}
        {DATED_PROBES_GET_B_COUNTS.upstreamError} upstream-error 502
        (Wikimedia Commons + Library of Congress, not retried, not
        connection-tested). Connection-tested is not LIVE and not STAR routing.
        Skipped: {API_GET_B_SKIPPED.map((s) => s.provider).join(', ')} (duplicates / key-required / per-dataset licence).
      </p>
      <ul>
        {DATED_PROBES_GET_B_2026_12_27.map((r) => <li key={r.id}>{r.provider} ({r.action}): {r.state} — {r.next}</li>)}
      </ul>
      <p>
        Get2 lane B keyless gateway legs 2026-12-27: {API_GET2_B_LEGS.length} wired
        {' '}({API_GET2_B_LEGS.map((l) => l.action).join(', ')}) — CONNECTION_TESTED
        2026-12-27 ~17:22 EST on Deploy Preview (all 8 ok RESULTS, dated only),
        not LIVE, not STAR routing.
        Skipped: {API_GET2_B_SKIPPED.map((s) => s.provider).join(', ')} (key-required / duplicates).
      </p>
      <p>
        Get3 lane B keyless gateway legs 2026-12-27: {API_GET3_B_LEGS.length} wired
        {' '}({API_GET3_B_LEGS.map((l) => l.action).join(', ')}) — CONFIGURED_UNTESTED,
        dated Deploy Preview probe owed per leg, not connected/live, not STAR routing.
        Skipped: {API_GET3_B_SKIPPED.map((s) => s.provider).join(', ')} (duplicates / key-required / licence / privacy).
      </p>
      <p>
        Get3-C keyless gateway legs 2026-12-29: {API_GET3_C_LEGS.length} wired
        {' '}({API_GET3_C_LEGS.map((l) => l.action).join(', ')}) — CONFIGURED_UNTESTED
        (jsonplaceholder.post TEST ONLY, never promoted), dated Deploy Preview
        probe owed per real leg, not connected/live, not STAR routing.
        Lane A promotion probe attempt 2026-12-29: preview gateway HTTP 401,
        0 promoted; commons direct upstream ok, LOC direct timeout.
      </p>
      <h4>Research Dec 28-29 build (owner Dec 29)</h4>
      <p>
        Markets keyless {RESEARCH2928_MARKETS_LEGS.length} wired CONFIGURED_UNTESTED
        {' '}({RESEARCH2928_MARKETS_LEGS.map((l) => `${l.action} ${l.freshness}`).join(', ')});
        Trifecta DELAYED daily-close never LIVE with credit link, BIS REFERENCE_DELAYED cite BIS.
        Catalog-only: {RESEARCH2928_MARKETS_CATALOG_ONLY.map((l) => l.provider).join(', ')} (SCHEDULE, internal only, no republishing, faded/inert).
      </p>
      <p>
        Cameras {RESEARCH2928_CAMERAS_LEGS.length} new NEAR-LIVE stills legs
        {' '}({RESEARCH2928_CAMERAS_LEGS.map((l) => l.action).join(', ')}), CONFIGURED_UNTESTED;
        already present, not duplicated: {RESEARCH2928_CAMERAS_ALREADY_PRESENT.map((l) => l.provider).join(', ')}.
        Stills are never live video; Iceland licence-confirm before redistribution.
      </p>
      <p>
        Security keyless {RESEARCH2928_SECURITY_LEGS.length} alert-only legs
        {' '}({RESEARCH2928_SECURITY_LEGS.map((l) => l.action).join(', ')}), never sole block authority;
        {' '}{RESEARCH2928_WARNINGS.length} dated warnings Dec 27-29 below. Dated probe owed per leg; not connected/live.
      </p>
      <ul>
        {RESEARCH2928_WARNINGS.map((w) => <li key={w.id}>{w.severity} {w.title} ({w.dated}, {w.status}) — {w.action}</li>)}
      </ul>
      <p>
        Catalog {RESEARCH2928_CATALOG.length} faded/inert, wired 0
        {' '}({Object.entries(research2928CountsByCategory()).map(([k, v]) => `${k} ${v}`).join(', ')});
        owner-tap, verify-first and ruling-pending items stay NOT_CONNECTED until owner tap/ruling. Tap explains: truth + next step per row.
      </p>
      <ul style={{ opacity: 0.75 }}>
        {RESEARCH2928_CATALOG.map((e) => <li key={e.id}>{e.name}: {e.category} / {e.state} — {e.truth} Next: {e.nextStep}</li>)}
      </ul>
      <h4>Research Dec 30 build (owner Dec 30, repo-first duplicate check)</h4>
      <p>
        Keyless {RESEARCH30_LEGS.length} wired CONFIGURED_UNTESTED
        {' '}({RESEARCH30_LEGS.map((l) => l.action).join(', ')}); AllRatesToday REFERENCE_DAILY
        attribution link required, PocketWorld simulated/stale surfaced never blanket LIVE,
        env-streams licensed 5/24 only, DryScout historical, AlterLab link-out, phish-feed
        corroborating warn-only. Dated probe owed per leg; not connected/live.
        Catalog-faded legs {RESEARCH30_LEGS_CATALOG.length} (Noozra key+card, OAIO licence
        UNKNOWN, zachlagden mixed-licence, Windy leg, 19 unlicensed env sources), inert.
      </p>
      <p>
        DriveBC already in, not duplicated: {RESEARCH30_DRIVEBC_ALREADY_IN.action} CONNECTION_TESTED
        2026-12-27, NEAR-LIVE stills. Owner-tap queue {RESEARCH30_TAP_QUEUE.length} faded/inert
        ({RESEARCH30_TAP_QUEUE.map((e) => e.provider).join(', ')}); no signup started, secure
        destination named before any owner screen.
      </p>
      <p>
        Catalog {RESEARCH30_CATALOG30.length} faded/inert, wired 0; SPUR/SPDI now trading
        elsewhere (total 0.49%/0.62%, screening UNKNOWN) updated in Dec28-29 catalog, no MTI6 feed.
      </p>
      <ul style={{ opacity: 0.75 }}>
        {RESEARCH30_CATALOG30.map((e) => <li key={e.id}>{e.name}: {e.category} — {e.truth}</li>)}
      </ul>
      <p>Warnings/AVOID {RESEARCH30_WARNINGS.length} dated Dec 29-30, not us — only if you hold it:</p>
      <ul>
        {RESEARCH30_WARNINGS.map((w) => <li key={w.id}>{w.category} {w.lead} {w.truth}</li>)}
      </ul>
      <p>Jan 1 research: {RESEARCH20270101_LEGS.length} keyless legs, dated probe 2027-01-01: {PROBE_LEDGER20270101_COUNTS.connectionTested} CONNECTION_TESTED + {PROBE_LEDGER20270101_COUNTS.fail} FAIL (CoinMarketCap 429 hard stop, no retry) = {PROBE_LEDGER20270101_COUNTS.total}, none LIVE, catalog {RESEARCH20270101_CATALOG.length} faded/inert, tap queue {RESEARCH20270101_TAP_QUEUE.length} ({RESEARCH20270101_TAP_QUEUE.map((e) => e.provider).join(', ')}), no signup started:</p>
      <ul style={{ opacity: 0.75 }}>
        {PROBE_LEDGER20270101.map((p) => <li key={p.id}>{p.id}: {p.state} HTTP {p.httpStatus} — {p.shapeNote}</li>)}
        {RESEARCH20270101_LEGS.map((l) => <li key={l.id}>{l.name}: {l.state} — {l.freshness}</li>)}
        {RESEARCH20270101_CATALOG.map((e) => <li key={e.id}>{e.name}: {e.kind} — {e.truth}</li>)}
      </ul>
      <p>Warnings/AVOID {RESEARCH20270101_WARNINGS.length} dated Jan 1, not us — only if you hold it:</p>
      <ul>
        {RESEARCH20270101_WARNINGS.map((w) => <li key={w.id}>{w.category} {w.lead} {w.truth}</li>)}
      </ul>
      <p>Fifty lanes 1-10 follow-ups (Anam recheck, Mapbox presence, OpenSky retry, TomTom leg wired no key, Simli empty, keyless probe plans, FRED CSV consumer) — none LIVE, execution disabled:</p>
      <ul>
        {FIFTY_LANES_1_10.map((r) => <li key={r.id}>{r.lane}. {r.provider}: {r.state} — {r.next}</li>)}
      </ul>
      <ol>{LANES.map((lane) => <li key={lane}>{lane}</li>)}</ol>
    </section>
  );
}
export default TwentyLanesPanel;
