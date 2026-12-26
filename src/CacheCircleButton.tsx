/* Circle cache button (owner Dec 26 02:54 EST): circular button
 * at top next to the globe logo, between the degrees (weather)
 * and the search bar. Tap = refresh stuff + check fresh build.
 * Long-press / menu = cache status, last refreshed, stale
 * indicator, Clear old copy & reload (saved PIN/settings/data
 * untouched — only service worker + caches). Huge target,
 * Eye Comfort aware (glow dims under html[data-eye-comfort]). */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const LAST_KEY = 'mti6_last_refresh_v1';

export function CacheCircleButton() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Tap to refresh + check for a fresh build. Hold for cache menu.');
  const [last, setLast] = useState<string | null>(() => {
    try { return localStorage.getItem(LAST_KEY); } catch { return null; }
  });
  const [cacheInfo, setCacheInfo] = useState('cache: checking…');
  const pressTimer = useRef<number | null>(null);
  const longPressed = useRef(false);

  const readCache = useCallback(async () => {
    try {
      const sw = 'serviceWorker' in navigator
        ? (navigator.serviceWorker.controller ? 'service worker controlling' : 'service worker registered, not controlling yet')
        : 'no service worker support';
      const keys = window.caches ? await caches.keys() : [];
      setCacheInfo(`cache: ${sw} · ${keys.length} cache store${keys.length === 1 ? '' : 's'}${keys.length ? ` (${keys.slice(0, 3).join(', ')})` : ''}`);
    } catch { setCacheInfo('cache: UNKNOWN — could not read cache state'); }
  }, []);
  useEffect(() => { void readCache(); }, [readCache, open]);

  const stale = !last || Date.now() - Date.parse(last) > 30 * 60 * 1000;

  const refresh = useCallback(async () => {
    setBusy(true);
    setStatus('Refreshing… checking for a fresh build and telling every feed to re-fetch.');
    let fresh = 'build check: UNKNOWN';
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
        fresh = regs.some((r) => r.waiting)
          ? 'fresh build waiting — tap Clear old copy & reload, or reload, to take it'
          : 'build check: no newer build waiting (you are on the latest copy served)';
      }
      const res = await fetch(`./index.html?fresh=${Date.now()}`, { cache: 'no-store' }).catch(() => null);
      if (res?.ok) fresh += ' · server answered fresh';
    } catch { /* honest UNKNOWN above */ }
    window.dispatchEvent(new CustomEvent('mti6:refresh-data', { detail: { at: Date.now() } }));
    const now = new Date().toISOString();
    try { localStorage.setItem(LAST_KEY, now); } catch { /* honest */ }
    setLast(now);
    setStatus(`Refreshed ${new Date(now).toLocaleTimeString()} · ${fresh} · feeds told to re-fetch (mti6:refresh-data).`);
    setBusy(false);
    void readCache();
  }, [readCache]);

  const clearOldCopy = useCallback(async () => {
    setBusy(true);
    setStatus('Clearing old copy… your saved PIN, settings and data stay untouched.');
    try {
      const jobs: Promise<unknown>[] = [];
      if ('serviceWorker' in navigator) {
        jobs.push(navigator.serviceWorker.getRegistrations()
          .then((rs) => Promise.all(rs.map((r) => r.unregister()))));
      }
      if (window.caches) jobs.push(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))));
      await Promise.all(jobs);
    } catch { /* reload anyway */ }
    window.location.reload();
  }, []);

  const startPress = () => {
    longPressed.current = false;
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      setOpen(true);
      void readCache();
    }, 550);
  };
  const endPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
  };

  const big: React.CSSProperties = {
    minHeight: 56, width: '100%', padding: '12px 16px', borderRadius: 12,
    border: '1px solid #00CFFF88', background: 'rgba(16,24,44,.94)',
    color: '#FFF2D9', fontSize: 16, cursor: 'pointer', textAlign: 'left',
  };

  return (
    <span style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        aria-label={`Refresh and cache. ${stale ? 'Data may be stale. ' : ''}Tap to refresh and check fresh build. Hold for cache menu.`}
        aria-expanded={open}
        title="Refresh · cache"
        data-testid="cache-circle-button"
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={endPress}
        onContextMenu={(e) => { e.preventDefault(); setOpen(true); }}
        onClick={() => {
          if (longPressed.current) { longPressed.current = false; return; }
          setOpen(true);
          void refresh();
        }}
        style={{
          width: 56, height: 56, minWidth: 56, minHeight: 56, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `2px solid ${stale ? '#FFB020' : '#00CFFF'}`,
          background: 'radial-gradient(circle at 35% 30%, rgba(0,207,255,.35), rgba(4,18,38,.95) 70%)',
          color: '#FFFFFF', cursor: 'pointer', position: 'relative',
          boxShadow: '0 0 10px rgba(0,207,255,.45)',
        }}
      >
        <RefreshCw className="h-6 w-6" style={busy ? { animation: 'mti6-cache-spin 0.9s linear infinite' } : undefined} />
        {stale && (
          <span aria-hidden="true" style={{
            position: 'absolute', top: 2, right: 2, width: 14, height: 14,
            borderRadius: '50%', background: '#FFB020', border: '2px solid #04070F',
          }} />
        )}
        <style>{`@keyframes mti6-cache-spin{to{transform:rotate(360deg)}}
          html[data-eye-comfort] [data-testid="cache-circle-button"]{box-shadow:none!important}
          @media (prefers-reduced-motion: reduce){[data-testid="cache-circle-button"] svg{animation:none!important}}`}</style>
      </button>
      {open && (
        <span
          role="dialog" aria-label="Refresh and cache menu"
          style={{
            position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)',
            zIndex: 80, width: 'min(92vw, 380px)', display: 'block',
            background: '#070D1A', border: '1px solid #00CFFF', borderRadius: 16,
            padding: 14, color: '#FFF2D9', boxShadow: '0 12px 40px rgba(0,0,0,.6)',
          }}
        >
          <strong style={{ fontSize: 18 }}>🔄 Refresh · Cache</strong>
          <p role="status" style={{ fontSize: 15, lineHeight: 1.45 }}>{status}</p>
          <p style={{ fontSize: 15 }}>
            Last refreshed: {last ? new Date(last).toLocaleString() : 'never on this device'}
            {stale ? ' · ⚠️ STALE (over 30 min or never)' : ' · fresh'}
            <br />{cacheInfo}
          </p>
          <span style={{ display: 'grid', gap: 8 }}>
            <button type="button" style={big} disabled={busy} onClick={() => void refresh()}>
              🔄 Refresh now + check fresh build
            </button>
            <button type="button" style={big} disabled={busy} onClick={() => void clearOldCopy()}>
              🧹 Clear old copy &amp; reload (saved PIN/settings/data untouched)
            </button>
            <button type="button" style={big} onClick={() => window.location.reload()}>
              ↻ Reload page
            </button>
            <button type="button" style={big} onClick={() => setOpen(false)}>✕ Close</button>
          </span>
        </span>
      )}
    </span>
  );
}
