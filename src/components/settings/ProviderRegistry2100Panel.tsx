/* 2,100-provider registry panel: seed count computed live,
 * shortfall named, import lanes listed. Listing connects
 * nothing; UNKNOWN_TRIAGE is never claimed free. */
import { useMemo, useState } from 'react';
import {
  PROVIDER_IMPORT_LANES, PROVIDER_REGISTRY_SEED,
  VERIFIED_ADDITIONS_2026_12_27, VERIFIED_GET2_C_2026_12_27,
  VERIFIED_GET3_C_2026_12_27,
  VERIFIED_SELFHOSTED_GET_C_2026_12_27,
  providerRegistryCounts,
} from '../../provider-registry-2100';
import {
  KEYS_QUEUE_NEXT_D, KEYS_QUEUE_PRESENCE_CENSUS,
} from '../../keys-queue-next-d-1227';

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
        {c.seedUnique} unique providers (base {c.baseSeedUnique} seeded
        from every in-platform registry + {c.discovered} DISCOVERED
        folded in, faded/inert and not claimed free or connected),{' '}
        {c.shortfall} still to import. Fallback alternatives:{' '}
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
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Lane D next (2026-12-27): {VERIFIED_ADDITIONS_2026_12_27.length}{' '}
        deduped providers added with official-docs free-access
        evidence (23 KEYLESS_VERIFIED, 1 free-registration
        candidate); seed 763 to {c.seedUnique}, shortfall{' '}
        {c.shortfall}. UNKNOWN_TRIAGE rows stay unverified.
      </p>
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Get-C triage import (2026-12-27):{' '}
        {VERIFIED_SELFHOSTED_GET_C_2026_12_27.length} awesome-selfhosted
        providers licence-verified and added as SELF_HOSTED_FREE
        (seed 794 to {c.seedUnique}, shortfall {c.shortfall});
        none installed, host decision still owed, remaining
        self-hosted candidates stay UNKNOWN_TRIAGE.
      </p>
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Get2-C next batch (2026-12-27):{' '}
        {VERIFIED_GET2_C_2026_12_27.length} licence/free-access
        verified providers added (19 SELF_HOSTED_FREE not
        installed, 27 KEYLESS_VERIFIED, 6 free-registration
        candidates with no account created); seed 844 to{' '}
        {c.seedUnique}, shortfall {c.shortfall}. Caveat
        candidates stay UNKNOWN_TRIAGE.
      </p>
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Get3-C next batch (2026-12-27):{' '}
        {VERIFIED_GET3_C_2026_12_27.length} licence/free-access
        verified providers added (42 SELF_HOSTED_FREE not
        installed, 14 KEYLESS_VERIFIED); seed 904 to{' '}
        {c.seedUnique}, shortfall {c.shortfall}. Caveat and
        unverified candidates stay UNKNOWN_TRIAGE.
      </p>
      <p style={{ fontSize: 16, margin: '0 0 12px' }}>
        Keys queue, one card at a time, email-only-or-skip,
        env names only (gateway presence{' '}
        {KEYS_QUEUE_PRESENCE_CENSUS.present}/
        {KEYS_QUEUE_PRESENCE_CENSUS.providersTotal} present,{' '}
        {KEYS_QUEUE_PRESENCE_CENSUS.absent} absent, measured{' '}
        {KEYS_QUEUE_PRESENCE_CENSUS.measuredAt}; presence is
        not validity — Anam present yet AUTH_REJECTED):{' '}
        {KEYS_QUEUE_NEXT_D.map((e) =>
          `${e.order}. ${e.provider} ${e.state} `
          + `(${e.envNames.join('/') || 'no env leg'}; presence `
          + `${e.presence === null ? 'unmeasured' : e.presence}; `
          + `fallback: ${e.fallback})`
          + (e.showCard ? '' : ' — no card')).join(' · ')}.
        KEY_STORED is not connected; presence, then one dated probe.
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
