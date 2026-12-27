/* 2,100-provider registry panel: seed count computed live,
 * shortfall named, import lanes listed. Listing connects
 * nothing; UNKNOWN_TRIAGE is never claimed free. */
import { useMemo, useState } from 'react';
import {
  PROVIDER_IMPORT_LANES, PROVIDER_REGISTRY_SEED,
  providerRegistryCounts,
} from '../../provider-registry-2100';

export function ProviderRegistry2100Panel() {
  const c = providerRegistryCounts();
  const [query, setQuery] = useState('');
  const rows = useMemo(() => PROVIDER_REGISTRY_SEED.filter((p) =>
    !query || `${p.name} ${p.lane} ${p.freeAccess}`.toLowerCase()
      .includes(query.toLowerCase())).slice(0, 60), [query]);
  return (
    <section aria-label="2100 provider registry" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        2,100 providers — one registry, no duplicates
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        Target {c.target} unique real providers. In the registry today:{' '}
        {c.seedUnique} unique providers seeded from every in-platform
        registry, {c.shortfall} still to import and triage — not
        claimed yet. Fallback alternatives:{' '}
        {c.byRelation.FALLBACK ?? 0}; complementary providers:{' '}
        {c.byRelation.COMPLEMENT ?? 0}. Free status is verified per
        provider; UNKNOWN_TRIAGE means not checked yet, never free
        by listing.
      </p>
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Import lanes filling the rest:{' '}
        {PROVIDER_IMPORT_LANES.map((l) => `${l.catalog} (${l.unit})`).join(' · ')}.
        Each import passes licence, quota, cost, auth and coverage
        triage and dedupes by provider before it counts.
      </p>
      <input aria-label="Search providers" value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search provider, lane, free class…"
        style={{ width: '100%', minHeight: 56, fontSize: 18, borderRadius: 14,
          padding: '0 16px', marginBottom: 12 }} />
      {rows.map((p) => (
        <div key={p.id} style={{ padding: '10px 0', borderTop: '1px solid #444' }}>
          <strong style={{ fontSize: 18 }}>{p.name}</strong>
          <div style={{ fontSize: 15 }}>{p.function}</div>
          <div style={{ fontSize: 14, opacity: .85 }}>
            {p.lane} · {p.connectionMethod} · {p.freeAccess} ·{' '}
            {p.relation === 'FALLBACK'
              ? `fallback in ${p.fallbackGroup}${p.nextProvider ? `, next: ${p.nextProvider}` : ''}`
              : `complement (${p.fallbackGroup})`}
          </div>
        </div>
      ))}
      {rows.length === 0 && <p style={{ fontSize: 18 }}>No provider matches.</p>}
    </section>
  );
}
