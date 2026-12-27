/* Discovery network + STAC 22 panel: catalogs discover
 * providers, listing is not connected. Big plain text,
 * search + filter. Viewing connects nothing; execution
 * DISABLED. */
import { useMemo, useState } from 'react';
import {
  DISCOVERY_CATALOGS, STAC_22, discoveryStacCounts,
  type AccessClass,
} from '../../discovery-stac-registry';

const ACCESS_WORDS: Record<AccessClass, string> = {
  KEYLESS: 'KEYLESS — NO KEY NEEDED',
  FREE_SIGNUP: 'FREE SIGN-UP — ACCOUNT/KEY NEEDED',
  FREE_DOWNLOAD: 'FREE DOWNLOAD — NO ACCOUNT',
  SELF_HOSTED: 'SELF-HOSTED FREE — INSTALL NEEDED',
  RESTRICTED: 'RESTRICTED — TERMS GATE',
  PAID: 'PAID — NEEDS DANIEL YES',
  UNVERIFIED: 'UNVERIFIED — CHECK FIRST',
};
const FILTERS: Array<'ALL' | AccessClass> = [
  'ALL', 'KEYLESS', 'FREE_DOWNLOAD', 'FREE_SIGNUP',
  'RESTRICTED', 'UNVERIFIED', 'PAID',
];

export function DiscoveryStacPanel() {
  const c = discoveryStacCounts();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | AccessClass>('ALL');
  const q = query.toLowerCase();
  const catalogs = useMemo(() => DISCOVERY_CATALOGS.filter((e) =>
    (filter === 'ALL' || e.access === filter)
    && (!q || `${e.name} ${e.lane} ${e.discovers}`.toLowerCase().includes(q))),
  [q, filter]);
  const stac = useMemo(() => STAC_22.filter((e) =>
    (filter === 'ALL' || e.access === filter)
    && (!q || `${e.name} ${e.lane} ${e.function}`.toLowerCase().includes(q))),
  [q, filter]);
  return (
    <section aria-label="Universal data discovery and STAC registry"
      style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Discovery network + STAC — find every provider
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.catalogs} discovery catalogs + {c.stac} STAC entries
        ({c.stacCollections} upstream catalog collections +{' '}
        {c.stacRoots} STAC roots). A catalog listing is not
        connected and not live: {c.notConnected} not connected,{' '}
        {c.wiredUntested} wired keyless untested,{' '}
        {c.recordedLive} recorded live dated. Access:{' '}
        {c.byAccess.KEYLESS} keyless, {c.byAccess.FREE_DOWNLOAD}{' '}
        free download, {c.byAccess.FREE_SIGNUP} free sign-up,{' '}
        {c.byAccess.RESTRICTED} restricted,{' '}
        {c.byAccess.UNVERIFIED} unverified. Guardian checks
        licence and access before anything wires. Execution
        DISABLED.
      </p>
      <input
        aria-label="Search discovery catalogs and STAC registry"
        placeholder="Search catalog, lane, or what it finds…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20,
          borderRadius: 14, padding: '12px 16px', marginBottom: 12,
          boxSizing: 'border-box' }}
      />
      <div role="group" aria-label="Filter by access class"
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            style={{ minHeight: 56, fontSize: 17, fontWeight: 700,
              borderRadius: 999, padding: '10px 16px', cursor: 'pointer',
              opacity: filter === f ? 1 : 0.65 }}>
            {f === 'ALL' ? 'ALL' : ACCESS_WORDS[f]}
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 18, fontWeight: 700 }}>
        Showing {catalogs.length} catalogs + {stac.length} STAC entries
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {catalogs.map((e) => (
          <div key={e.id} style={{ borderRadius: 14, padding: 16,
            fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {e.name} — {ACCESS_WORDS[e.access]}
            </div>
            <div>{e.discovers}</div>
            <div>
              {e.lane} · {e.relation} · freshness {e.freshness} ·
              status {e.status.replace(/_/g, ' ')}
            </div>
            <div>Connect: {e.method}</div>
            <div>Licence: {e.licence}</div>
            <div>{e.guardian}</div>
            <div>
              Next behind it: {e.nextCatalog ?? 'none named'} ·{' '}
              <a href={e.sourceUrl} target="_blank" rel="noreferrer">
                source
              </a>
            </div>
          </div>
        ))}
        {stac.map((e) => (
          <div key={e.n} style={{ borderRadius: 14, padding: 16,
            fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              STAC #{e.n} {e.name} — {ACCESS_WORDS[e.access]}
            </div>
            <div>{e.function}</div>
            <div>
              {e.kind === 'UPSTREAM_COLLECTION_INDEX'
                ? 'Upstream catalog collection index'
                : 'STAC API / catalog root'} · {e.formats} · {e.lane} ·
              freshness {e.freshness} · status{' '}
              {e.status.replace(/_/g, ' ')}
            </div>
            <div>Licence: {e.licence}</div>
            <div>{e.guardian}</div>
            <div>
              <a href={e.sourceUrl} target="_blank" rel="noreferrer">
                source
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DiscoveryStacPanel;
