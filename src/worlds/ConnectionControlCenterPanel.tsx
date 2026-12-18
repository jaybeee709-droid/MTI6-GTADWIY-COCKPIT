/* Connection Control Center panel (2026-12-18, Phases 3-5).
 * Electric-blue controls, red ONLY for genuine ERROR alarms,
 * big labels, >=56px targets, searchable + scrollable provider
 * list, read-to-me, status as TEXT (never color-only).
 * Presentation of measured seed labels only: NO network call,
 * NO frontend credentials, no fresh-probe claim. LIVE
 * auto-downgrades to STALE. Execution DISABLED. */
import React, { useMemo, useState } from 'react';
import {
  ADAPTER_SLOTS, AREA_LABELS, CONNECTION_AREAS, CONNECTION_SEED,
  MANAGER_SECTIONS, boardCounts, credentialVaultStatus,
  effectiveStatus, readToMeSummary, searchRows,
  type ConnectionArea, type ConnectionRow, type ConnectionStatus,
} from '../connection-control-center';

const BLUE = '#00B7FF';
const STATUS_STYLE: Record<ConnectionStatus, string> = {
  LIVE: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/60',
  DELAYED: 'bg-[#00B7FF]/10 text-[#7FDBFF] border-[#00B7FF]/40',
  STALE: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/50',
  DISCONNECTED: 'bg-[#151515] text-[#B8B8B8] border-white/25',
  NOT_CONNECTED: 'bg-[#151515] text-[#B8B8B8] border-white/25',
  NO_DATA: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/50',
  ERROR: 'bg-[#FF453A]/20 text-[#FF6B61] border-[#FF453A]/70',
};
const speak = (text: string) => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }
};

const RowCard: React.FC<{
  row: ConnectionRow; nowIso: string; on: boolean; onToggle: () => void;
}> = ({ row, nowIso, on, onToggle }) => {
  const status = effectiveStatus(row, nowIso);
  return (
    <div className={`rounded-2xl border bg-[#101010] p-4 ${
      status === 'ERROR' ? 'border-[#FF453A]/70' : 'border-white/10'}`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xl font-bold text-white">{row.name}</span>
        <span className={`rounded-full border px-3 py-1 text-base font-bold ${STATUS_STYLE[status]}`}>
          {status.replace('_', ' ')}
        </span>
        <span className="text-base text-[#B8B8B8]">{row.category.replace('_', ' ')}</span>
        <button type="button" role="switch" aria-checked={on} onClick={onToggle}
          aria-label={`${row.name} shown on board`}
          className="ml-auto min-h-[56px] min-w-[56px] rounded-2xl border px-4 text-lg font-bold"
          style={{ borderColor: BLUE, color: on ? '#000' : BLUE,
            background: on ? BLUE : 'transparent' }}>
          {on ? 'ON' : 'OFF'}
        </button>
      </div>
      <p className="mt-2 text-lg leading-snug text-[#E8E8E8]">{row.reason}</p>
      <p className="mt-2 text-base text-[#B8B8B8]">
        {row.lastVerifiedAt
          ? `Last verified ${row.lastVerifiedAt.slice(0, 10)} · source: ${row.source ?? 'UNKNOWN'}`
          : 'Never verified live yet.'}
        {' · '}Freshness: {row.freshness}
        {' · '}Latency: {row.latencyMs === null ? 'UNMEASURED' : `${row.latencyMs} ms`}
        {' · '}Limits/cost: {row.limits}
        {' · '}Recovery: {row.recovery.replace(/_/g, ' ')}
        {row.recoveryConfig.fallbackLegs.length > 0
          && ` · Failover: ${row.recoveryConfig.fallbackLegs.join(' → ')}`}
      </p>
      {row.needsTap && (
        <p className="mt-2 rounded-xl border border-[#FFB020]/40 bg-[#FFB020]/10 p-3 text-lg font-semibold text-[#FFD60A]">
          Needs your tap: {row.needsTap}
        </p>
      )}
    </div>
  );
};


type Health = { guard?: { mode?: string }; meters?: { meters?: { providers?: { provider: string; usedToday: number; internalCapPerDay: number; truth: string }[] }; budgetStore?: { truth?: string }; healthHistory?: { at: string; action: string; decision: string }[] } };
const HealthMeters: React.FC = () => {
  const [h, setH] = useState<Health | null>(null);
  const [err, setErr] = useState('');
  const load = async () => {
    try {
      const r = await fetch('/api/mti6', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'gateway.status' }) });
      const j = await r.json();
      if (!j.ok) throw new Error('no');
      setH(j.data); setErr('');
    } catch { setErr('No answer — health UNMEASURED.'); }
  };
  const used = (h?.meters?.meters?.providers ?? []).filter((p) => p.usedToday > 0);
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
      <h4 className="text-2xl font-bold" style={{ color: BLUE }}>Health + usage meters</h4>
      <p className="mt-2 text-lg text-[#E8E8E8]">
        Guard: {h?.guard?.mode ?? 'UNMEASURED'} (observe only, denies nothing).
        Budget store: {h?.meters?.budgetStore?.truth ?? 'UNMEASURED'}.
        Per-instance counts, never a hard cap.
      </p>
      <button type="button" onClick={load} className="mt-3 min-h-[56px] rounded-2xl px-6 text-xl font-bold text-black" style={{ background: BLUE }}>
        Check health
      </button>
      {err && <p className="mt-2 text-lg text-[#FFD60A]">{err}</p>}
      {h && (used.length
        ? <ul className="mt-2 space-y-1 text-lg text-[#E8E8E8]">{used.map((p) => <li key={p.provider}>{p.provider}: {p.usedToday}/{p.internalCapPerDay} today · {p.truth}</li>)}</ul>
        : <p className="mt-2 text-lg text-[#B8B8B8]">NO_DATA — no calls counted here yet.</p>)}
      {h?.meters?.healthHistory?.length ? (
        <ul className="mt-2 space-y-1 text-base text-[#B8B8B8]">
          {h.meters.healthHistory.slice(0, 5).map((e, i) => <li key={i}>{e.at.slice(11, 19)} {e.action} {e.decision}</li>)}
        </ul>) : null}
    </div>
  );
};

export const ConnectionControlCenterPanel: React.FC = () => {
  const nowIso = useMemo(() => new Date().toISOString(), []);
  const [area, setArea] = useState<ConnectionArea | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [tapsOnly, setTapsOnly] = useState(false);
  const [off, setOff] = useState<Record<string, boolean>>({});
  const counts = boardCounts(CONNECTION_SEED, nowIso);
  const shown = searchRows(CONNECTION_SEED, query).filter((r) =>
    (area === 'ALL' || r.area === area) && (!tapsOnly || r.needsTap));

  return (
    <div className="space-y-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <h3 className="text-2xl font-bold" style={{ color: BLUE }}>Connection Control Center</h3>
        <p className="mt-2 text-lg leading-snug text-[#E8E8E8]">
          {counts.total} connections · {counts.LIVE} live · {counts.DELAYED} delayed ·{' '}
          {counts.NO_DATA} no data · {counts.NOT_CONNECTED} not connected ·{' '}
          {counts.DISCONNECTED} disconnected · {counts.STALE} stale · {counts.ERROR} error.
          Live means measured, with a date and a source. Nothing is made up.
          Keys live server-side only. Execution is disabled.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button"
            onClick={() => speak(readToMeSummary(CONNECTION_SEED, nowIso))}
            className="min-h-[56px] rounded-2xl px-6 text-xl font-bold text-black"
            style={{ background: BLUE }}>
            🔊 Read this to me
          </button>
          <button type="button" aria-pressed={tapsOnly}
            onClick={() => setTapsOnly(!tapsOnly)}
            className="min-h-[56px] rounded-2xl border px-6 text-xl font-bold"
            style={{ borderColor: BLUE, color: tapsOnly ? '#000' : BLUE,
              background: tapsOnly ? BLUE : 'transparent' }}>
            Needs my tap ({counts.needsTap})
          </button>
        </div>
        <label className="mt-4 block text-lg font-bold" htmlFor="ccc-search">
          Search providers
        </label>
        <input id="ccc-search" type="search" value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try: RPC, Groq, cameras, Arrow…"
          className="mt-2 min-h-[56px] w-full rounded-2xl border border-white/25 bg-[#151515] px-4 text-lg text-white" />
      </div>

      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter by area">
        {(['ALL', ...CONNECTION_AREAS] as const).map((a) => (
          <button key={a} type="button" aria-pressed={area === a}
            onClick={() => setArea(a)}
            className="min-h-[56px] rounded-2xl border px-5 text-lg font-bold"
            style={{ borderColor: BLUE,
              color: area === a ? '#000' : BLUE,
              background: area === a ? BLUE : 'transparent' }}>
            {a === 'ALL' ? 'All areas' : AREA_LABELS[a]}
          </button>
        ))}
      </div>

      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        {CONNECTION_AREAS.filter((a) => area === 'ALL' || area === a).map((a) => {
          const rows = shown.filter((r) => r.area === a);
          if (!rows.length) return null;
          return (
            <div key={a} className="space-y-3">
              <h4 className="text-2xl font-bold">{AREA_LABELS[a]}</h4>
              {rows.map((r) => (
                <RowCard key={r.id} row={r} nowIso={nowIso} on={!off[r.id]}
                  onToggle={() => setOff({ ...off, [r.id]: !off[r.id] })} />
              ))}
            </div>
          );
        })}
        {shown.length === 0 && (
          <p className="text-lg text-[#B8B8B8]">No provider matches. Clear the search.</p>
        )}
      </div>

      <HealthMeters />
      <details className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <summary className="min-h-[56px] cursor-pointer text-2xl font-bold" style={{ color: BLUE }}>
          Managers: registry, RPC, WebSocket, health, cost, vault, failover, security
        </summary>
        <p className="mt-2 text-lg text-[#E8E8E8]">
          {MANAGER_SECTIONS.join(' · ')}. Central backend gateway only —
          the browser never holds credentials. Every row above carries
          status, freshness, latency, rate limit, cost, routing and
          failover; toggles show/hide providers on this board.
        </p>
        <h4 className="mt-4 text-xl font-bold">Credential Vault (names/presence only, never values)</h4>
        <ul className="mt-2 space-y-1 text-lg text-[#E8E8E8]">
          {credentialVaultStatus(CONNECTION_SEED, nowIso).map((v) => (
            <li key={v.name}>{v.name}: {v.presence}</li>
          ))}
        </ul>
        <h4 className="mt-4 text-xl font-bold">Future adapter slots (a slot is not a connection)</h4>
        <ul className="mt-2 space-y-2 text-lg text-[#E8E8E8]">
          {ADAPTER_SLOTS.map((s) => (
            <li key={s.protocol}>
              <strong>{s.protocol}</strong> — {s.status.replace('_', ' ')} · {s.purpose}. {s.hookup}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-lg text-[#B8B8B8]">
          New provider = registry entry + backend adapter + env-name slot +
          truth record + health test + failover slot + auto panel here.
          Priority: multi-chain RPC, WebSockets, market APIs, validation,
          STAR/Tribes orchestration, failover, ArrowSpace search, streaming.
        </p>
      </details>
    </div>
  );
};
