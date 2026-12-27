/* Universal connector acquisition queue panel: every provider
 * every function needs, in the order we get them, fallback
 * behind each. Plain words, big text, search + action filter.
 * Viewing connects nothing; execution DISABLED. */
import { useMemo, useState } from 'react';
import {
  ACQUISITION_QUEUE, acquisitionCounts, nextAcquisitions,
  type AcquisitionAction,
} from '../../universal-connector-acquisition';

const ACTION_WORDS: Record<AcquisitionAction, string> = {
  DATED_PROBE: 'TEST NEXT — KEY STORED OR WIRED, NOT CONNECTED',
  WIRE_KEYLESS: 'WIRE FREE — NO KEY NEEDED',
  FREE_SIGNUP: 'GET FREE — EMAIL ONLY OR SKIP',
  RECHECK_DATED: 'WORKED BEFORE — RECHECK',
  BLOCKED: 'BLOCKED — GATE UNTIL UNBLOCKED',
  OWNER_RULING: 'NEEDS YOUR RULING',
  LOCAL_READY: 'ON THIS DEVICE ONLY',
  DEAD_OR_SKIP: 'DEAD OR SKIP — DO NOT GET',
};

const FILTERS: Array<'ALL' | AcquisitionAction> = [
  'ALL', 'DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP', 'RECHECK_DATED',
  'BLOCKED', 'OWNER_RULING', 'LOCAL_READY', 'DEAD_OR_SKIP',
];

export function UniversalConnectorAcquisitionPanel() {
  const c = acquisitionCounts();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | AcquisitionAction>('ALL');
  const rows = useMemo(() => ACQUISITION_QUEUE.filter((e) =>
    (filter === 'ALL' || e.action === filter)
    && (!query || `${e.provider} ${e.domainLabel} ${e.screens.join(' ')}`
      .toLowerCase().includes(query.toLowerCase()))),
  [query, filter]);
  const next = nextAcquisitions(20);
  return (
    <section aria-label="Universal connector acquisition queue" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Get every provider — acquisition queue, fallback behind each
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.total} queue entries across {c.domains} capability areas:{' '}
        {c.byAction.DATED_PROBE ?? 0} test next (key stored or wired, not
        connected), {c.byAction.WIRE_KEYLESS ?? 0} wire free keyless,{' '}
        {c.byAction.FREE_SIGNUP ?? 0} get free email-only-or-skip,{' '}
        {c.byAction.RECHECK_DATED ?? 0} worked before recheck,{' '}
        {c.byAction.BLOCKED ?? 0} blocked, {c.byAction.OWNER_RULING ?? 0}{' '}
        need your ruling, {c.byAction.LOCAL_READY ?? 0} on this device,{' '}
        {c.byAction.DEAD_OR_SKIP ?? 0} dead or skip. Functions with no
        answering provider come first. Card, phone or ID hard means skip to
        the next provider. One key home, dated test before connected.
        Execution DISABLED.
      </p>
      <h4 style={{ fontSize: 22, margin: '16px 0 8px' }}>Next 20 to get</h4>
      <ol style={{ fontSize: 18, lineHeight: 1.5, margin: '0 0 16px', paddingLeft: 28 }}>
        {next.map((e) => (
          <li key={e.id}>
            <strong>{e.provider}</strong> — {e.domainLabel} —{' '}
            {ACTION_WORDS[e.action]}
            {e.nextProvider ? ` · behind it: ${e.nextProvider}` : ''}
          </li>
        ))}
      </ol>
      <input
        aria-label="Search acquisition queue"
        placeholder="Search provider, area, screen…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20, borderRadius: 14,
          padding: '12px 16px', marginBottom: 12, boxSizing: 'border-box' }}
      />
      <div role="group" aria-label="Filter acquisition queue"
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            style={{ minHeight: 56, fontSize: 17, fontWeight: 700,
              borderRadius: 999, padding: '10px 16px', cursor: 'pointer',
              opacity: filter === f ? 1 : 0.65 }}>
            {f === 'ALL' ? 'ALL' : ACTION_WORDS[f]}
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 18, fontWeight: 700 }}>
        Showing {rows.length} of {c.total}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.slice(0, 60).map((e) => (
          <div key={e.id} style={{ borderRadius: 14, padding: 16,
            fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {e.provider} — {ACTION_WORDS[e.action]}
            </div>
            <div>{e.domainLabel} · screens: {e.screens.join(', ')}
              {e.chainPosition ? ` · chain #${e.chainPosition}` : ' · census row'}
              {e.nextProvider ? ` · behind it: ${e.nextProvider}` : ''}</div>
            {e.keyEnvNames.length
              ? <div>Key home name: {e.keyEnvNames.join(', ')} (value never shown)</div>
              : null}
            <div>{e.steps.join(' ')}</div>
          </div>
        ))}
      </div>
      {rows.length > 60
        ? <p style={{ fontSize: 17 }}>First 60 shown — search or filter for the rest.</p>
        : null}
    </section>
  );
}

export default UniversalConnectorAcquisitionPanel;
