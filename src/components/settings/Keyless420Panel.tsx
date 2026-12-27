/* Keyless 420 audit panel: plain answer to "do we have all
 * this?" — no: 25 wired keyless, the rest candidate,
 * self-hosted-not-installed, or needs key/account. Viewing
 * connects nothing; execution DISABLED. */
import { useMemo, useState } from 'react';
import {
  KEYLESS_420, keyless420Counts,
  type KeylessClass,
} from '../../keyless-420-registry';

const WORDS: Record<KeylessClass, string> = {
  KEYLESS_VERIFIED: 'KEYLESS VERIFIED — WIRED, NO KEY',
  KEYLESS_CANDIDATE: 'KEYLESS CANDIDATE — NOT WIRED YET',
  SELF_HOSTED_FREE: 'SELF-HOSTED FREE — NOT INSTALLED',
  NEEDS_KEY_OR_ACCOUNT: 'NEEDS KEY OR ACCOUNT — NOT KEYLESS',
};
const PLATFORM_WORDS: Record<string, string> = {
  WIRED_KEYLESS_CONSUMER: 'wired keyless consumer in code',
  LIBRARY_OR_BROWSER_SEAM: 'library/browser seam in use',
  NAMED_IN_REGISTRY_ONLY: 'named in a registry only — not connected',
  NOT_PRESENT: 'not present yet',
};
const FILTERS: Array<'ALL' | KeylessClass> = [
  'ALL', 'KEYLESS_VERIFIED', 'KEYLESS_CANDIDATE',
  'SELF_HOSTED_FREE', 'NEEDS_KEY_OR_ACCOUNT',
];

export function Keyless420Panel() {
  const c = keyless420Counts();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | KeylessClass>('ALL');
  const rows = useMemo(() => KEYLESS_420.filter((e) =>
    (filter === 'ALL' || e.keyless === filter)
    && (!query || `${e.name} ${e.category}`.toLowerCase()
      .includes(query.toLowerCase()))),
  [query, filter]);
  return (
    <section aria-label="Keyless 420 catalog audit" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Free without API keys — the 420 catalog, checked
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.total} catalog entries ({c.uniqueNames} unique names,{' '}
        {c.duplicateEntries} duplicates) across {c.categories} areas:{' '}
        {c.byClass.KEYLESS_VERIFIED} keyless verified wired,{' '}
        {c.byClass.KEYLESS_CANDIDATE} keyless candidate not wired yet,{' '}
        {c.byClass.SELF_HOSTED_FREE} self-hosted free not installed,{' '}
        {c.byClass.NEEDS_KEY_OR_ACCOUNT} need a key or account so not
        keyless. In the platform today: {c.byPlatform.WIRED_KEYLESS_CONSUMER}{' '}
        wired keyless, {c.byPlatform.LIBRARY_OR_BROWSER_SEAM} library or
        browser seam, {c.byPlatform.NAMED_IN_REGISTRY_ONLY} named in a
        registry only, {c.byPlatform.NOT_PRESENT} not present. Named is
        not connected. Execution DISABLED.
      </p>
      <input
        aria-label="Search keyless 420 catalog"
        placeholder="Search name or area…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20, borderRadius: 14,
          padding: '12px 16px', marginBottom: 12, boxSizing: 'border-box' }}
      />
      <div role="group" aria-label="Filter keyless 420 catalog"
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            style={{ minHeight: 56, fontSize: 17, fontWeight: 700,
              borderRadius: 999, padding: '10px 16px', cursor: 'pointer',
              opacity: filter === f ? 1 : 0.65 }}>
            {f === 'ALL' ? 'ALL 420' : WORDS[f]}
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 18, fontWeight: 700 }}>
        Showing {rows.length} of {c.total}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.slice(0, 60).map((e) => (
          <div key={e.n} style={{ borderRadius: 14, padding: 16,
            fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              #{e.n} {e.name} — {WORDS[e.keyless]}
            </div>
            <div>{e.category} · {PLATFORM_WORDS[e.platform]}</div>
            <div>{e.nextStep}</div>
          </div>
        ))}
      </div>
      {rows.length > 60
        ? <p style={{ fontSize: 17 }}>First 60 shown — search or filter for the rest.</p>
        : null}
    </section>
  );
}

export default Keyless420Panel;
