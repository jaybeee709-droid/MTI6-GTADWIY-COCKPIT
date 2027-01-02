import { Suspense, lazy, useEffect, useState } from 'react';
const VerticalWorldPanel = lazy(() => import('./VerticalWorldPanel').then((m) => ({ default: m.VerticalWorldPanel })));
const ExteriorSearchPanel = lazy(() => import('./ExteriorSearchPanel'));
const RendererPaintPanel = lazy(() => import('./RendererPaintPanel'));
const TownBuildPanel = lazy(() => import('./TownBuildPanel'));
import { KEYLESS_FEEDS, fetchAllKeylessFeeds, type FeedReading } from './live-feeds-keyless';
import { RPC_CHAINS, FEATURE_API_MAP, catalogCounts, fetchAllRpcChains, type RpcReading } from './rpc-api-catalog';
import { LiveConnectionsPanel } from './LiveConnectionsPanel';
import { ApiAcquisitionPanel } from './ApiAcquisitionPanel';

/* 📡 Live Feeds — keyless public sources, fetched on open/refresh.
 * No accounts, no keys. LIVE only with a measured fetch timestamp;
 * failure is ERROR/NO_DATA in plain words. Inline styles: CSS ceiling. */
export function LiveFeedsPanel({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<FeedReading[] | null>(null);
  const [rpc, setRpc] = useState<RpcReading[] | null>(null);
  const [busy, setBusy] = useState(false);
  const load = async () => { setBusy(true); const [f, r] = await Promise.all([fetchAllKeylessFeeds(), fetchAllRpcChains()]); setRows(f); setRpc(r); setBusy(false); };
  useEffect(() => { void load(); }, []);
  const live = rows?.filter(r => r.state === 'LIVE').length ?? 0;
  return (
    <section role="dialog" aria-label="Live Feeds, keyless public sources"
      style={{ borderBottom: '2px solid #00B7FF', background: '#071018', padding: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>📡 Live Feeds</h2>
        <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#00B7FF' }}>
          {rows ? `${live}/${rows.length} LIVE` : 'FETCHING…'} · keyless public · no account · no key
        </span>
        <button type="button" onClick={() => void load()} disabled={busy}
          style={{ minHeight: 56, padding: '0 20px', borderRadius: 12, border: '1px solid #00B7FF', background: 'rgba(0,183,255,.12)', color: '#fff', fontWeight: 800 }}>
          {busy ? 'Fetching…' : '↻ Refresh all'}
        </button>
        <button type="button" onClick={onClose} aria-label="Close Live Feeds"
          style={{ minHeight: 56, padding: '0 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,.35)', background: 'transparent', color: '#fff', fontWeight: 800 }}>
          Close
        </button>
      </div>
      <p style={{ color: '#B8B8B8', maxWidth: 900 }}>
        Every source here is public and keyless — nothing to sign up for, nothing to paste.
        A feed is LIVE only when it just answered; if it does not answer it says so.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {(rows ?? KEYLESS_FEEDS.map(f => ({ id: f.id, label: f.label, category: f.category, state: 'NO_DATA' as const, value: 'Fetching…', attribution: f.attribution, fetchedAt: null }))).map(r => (
          <article key={r.id} style={{ border: '1px solid rgba(255,255,255,.16)', borderRadius: 14, padding: 14, background: 'rgba(255,255,255,.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{r.label}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 900,
                color: r.state === 'LIVE' ? '#00B7FF' : r.state === 'ERROR' ? '#FFB020' : '#B8B8B8' }}>{r.state}</span>
            </div>
            <div style={{ fontSize: 11, color: '#8B5CFF', fontWeight: 800 }}>{r.category}</div>
            <p style={{ margin: '8px 0', fontSize: 17 }}>{r.value}</p>
            <div style={{ fontSize: 11, color: '#9aa4b2' }}>
              {r.attribution}{r.fetchedAt ? ` · fetched ${new Date(r.fetchedAt).toLocaleTimeString()}` : ''}
            </div>
          </article>
        ))}
      </div>

      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>⛓️ Chain RPCs — keyless, read-only</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900, marginTop: 0 }}>
        {catalogCounts().rpcChains} chains · {catalogCounts().rpcEndpoints} public endpoints with fallback ·
        block/slot heads only, no signing, no wallet, no key. Catalog maps {FEATURE_API_MAP.length} features
        to their public sources — new features add their APIs here.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
        {(rpc ?? RPC_CHAINS.map(c => ({ id: c.id, label: c.label, state: 'NO_DATA' as const, value: 'Fetching…', endpoint: null, fetchedAt: null }))).map(r => (
          <article key={r.id} style={{ border: '1px solid rgba(139,92,255,.4)', borderRadius: 14, padding: 14, background: 'rgba(139,92,255,.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{r.label}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 900,
                color: r.state === 'LIVE' ? '#00B7FF' : r.state === 'ERROR' ? '#FFB020' : '#B8B8B8' }}>{r.state}</span>
            </div>
            <p style={{ margin: '8px 0', fontSize: 17 }}>{r.value}</p>
            <div style={{ fontSize: 11, color: '#9aa4b2', wordBreak: 'break-all' }}>
              {r.endpoint ?? 'keyless public RPC'}{r.fetchedAt ? ` · fetched ${new Date(r.fetchedAt).toLocaleTimeString()}` : ''}
            </div>
          </article>
        ))}
      </div>
      <Suspense fallback={null}><VerticalWorldPanel /></Suspense>
      <Suspense fallback={null}><RendererPaintPanel initialMode="LiveEarth" /></Suspense>
      <Suspense fallback={null}><ExteriorSearchPanel /></Suspense>
      <Suspense fallback={null}><TownBuildPanel /></Suspense>
      <ApiAcquisitionPanel />
      <LiveConnectionsPanel />
    </section>
  );
}
