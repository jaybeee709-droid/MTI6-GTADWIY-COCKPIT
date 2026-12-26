import { useEffect, useState } from 'react';
import { WIRELESS_FEEDS, RPC_LEGS, SATELLITE_CATEGORIES, SATELLITE_PROVIDERS,
  MOVEMENT_LAYERS, SIGNUP_QUEUE, tapFeed, rpcHead, wirelessLiveCounts } from './wireless-live';
import { loadOneMap, saveOneMap, ONE_MAP_EVENT } from './one-map';
import { MQTT_FEEDS, tapMqtt, CONNECTORS, classifyWatchAddress,
  loadWatchList, saveWatchList, hookupsCounts } from './hookups-full';
import { readGithubIntel } from './github-intelligence';
import { ciVerdict } from './hookups-full';
/* 📡 Wireless / RPC / HTTPS / Satellites / Live Movement / Signup
 * queue (owner Dec 25). Tap-only, huge targets, inline styles. */
const btn = (on = false): React.CSSProperties => ({ minHeight: 56, padding: '0 16px',
  borderRadius: 12, fontWeight: 800, color: '#fff', fontSize: 15,
  border: `1px solid ${on ? '#32D74B' : '#00B7FF'}`,
  background: on ? 'rgba(50,215,75,.16)' : 'rgba(0,183,255,.12)' });
const card: React.CSSProperties = { border: '1px solid rgba(255,255,255,.16)',
  borderRadius: 14, padding: 14, background: 'rgba(255,255,255,.04)' };
const grid: React.CSSProperties = { display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12 };
const h3: React.CSSProperties = { fontSize: 20, fontWeight: 900, margin: '22px 0 4px' };
type R = { state: string; value: string; at: string | null };
export function MovementLayerBar() {
  const [layers, setLayers] = useState<string[]>(() => loadOneMap().layers);
  useEffect(() => {
    const fn = () => setLayers(loadOneMap().layers);
    window.addEventListener(ONE_MAP_EVENT, fn);
    return () => window.removeEventListener(ONE_MAP_EVENT, fn);
  }, []);
  const toggle = (id: string) => {
    const next = layers.includes(id) ? layers.filter(x => x !== id) : [...layers, id];
    setLayers(next); saveOneMap({ layers: next });
  };
  return (
    <div aria-label="Live movement layers" style={{ display: 'flex', gap: 8,
      overflowX: 'auto', padding: '8px 2px', WebkitOverflowScrolling: 'touch' }}>
      {MOVEMENT_LAYERS.map(l => (
        <button key={l.id} type="button" aria-pressed={layers.includes(l.id)}
          style={{ ...btn(layers.includes(l.id)), flex: '0 0 auto' }}
          onClick={() => toggle(l.id)}>
          {l.label} · {l.truth}
        </button>
      ))}
    </div>
  );
}
function HookupsSections({ res, run, row }: { res: Record<string, R>;
  run: (id: string, fn: () => Promise<R>) => Promise<void>;
  row: (id: string, label: string, note: string, fn: () => Promise<R>) => React.ReactNode }) {
  const [addr, setAddr] = useState('');
  const [watch, setWatch] = useState(loadWatchList);
  const [wmsg, setWmsg] = useState('');
  const hc = hookupsCounts();
  const addWatch = () => {
    const v = classifyWatchAddress(addr);
    if (!v.ok) { setWmsg(v.reason); return; }
    const next = [...watch.filter(w => w.address !== v.address), { kind: v.kind, address: v.address }];
    setWatch(next); saveWatchList(next); setAddr('');
    setWmsg(`${v.kind} watch-only added. Balance UNKNOWN until a verified read — never $0, no signing ever.`);
  };
  return (<>
    <h3 style={h3}>🐙 GitHub hookup — repo · branches · PR · CI</h3>
    <div style={grid}>{row('github', '🐙 GitHub development + workforce-ci',
      'Keyless read-only via gateway · PR #1 DO NOT MERGE · main untouched', async () => {
        const snap = await readGithubIntel('');
        const v = ciVerdict(snap.headSha ?? null, snap.ciRuns ?? undefined);
        return { state: v.verdict === 'UNKNOWN' ? 'NO_DATA' : 'LIVE',
          value: `head ${snap.headSha?.slice(0, 8) ?? 'UNKNOWN'} · CI ${v.verdict}` +
            `${v.run ? ` run #${v.run.runNumber}` : ''} · ${snap.branches?.length ?? '—'} branches · ` +
            `${snap.pulls?.length ?? '—'} open PR · rate remaining ${snap.rateLimit?.remaining ?? 'UNKNOWN'}` +
            `${snap.stale ? ' · STALE cache' : ''}`,
          at: snap.fetchedAt ?? null };
      })}</div>
    <h3 style={h3}>📡 MQTT adapters — tap to subscribe</h3>
    <div style={grid}>{MQTT_FEEDS.map(f =>
      row(`mqtt-${f.id}`, f.label, `${f.note} · topic ${f.topic}`, () => tapMqtt(f)))}</div>
    <h3 style={h3}>👛 Wallet watch-only — public address, never keys</h3>
    <p style={{ fontSize: 15 }}>Paste a public address (EVM/BTC/Solana). Seed phrases and
      private keys are refused. Watch-only: no signing, no sending, CAN_EXECUTE=false.</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <input value={addr} onChange={e => setAddr(e.target.value)} aria-label="Public wallet address"
        placeholder="0x… / bc1… / Solana address"
        style={{ minHeight: 56, flex: '1 1 240px', borderRadius: 12, padding: '0 14px', fontSize: 16 }} />
      <button type="button" style={btn()} onClick={addWatch}>👁️ WATCH ADDRESS</button>
    </div>
    {wmsg && <p style={{ fontSize: 15 }}>{wmsg}</p>}
    {watch.map(w => <p key={w.address} style={{ fontSize: 15, fontFamily: 'monospace' }}>
      {w.kind} {w.address.slice(0, 10)}…{w.address.slice(-6)} · WATCH_ONLY · balance UNKNOWN</p>)}
    <h3 style={h3}>🔌 Connectors catalog — {hc.connectors} honest statuses</h3>
    <p style={{ fontSize: 15 }}>{hc.connectorsKeylessLive} keyless live · {hc.connectorsNotConnected} NOT_CONNECTED.
      Key saved ≠ connected. Email-only-or-nothing on every new sign-up.</p>
    <div style={grid}>{CONNECTORS.map(c => (
      <article key={c.id} style={card}>
        <strong>{c.name}</strong> <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#00B7FF' }}>{c.cat} · {c.status}</span>
        <p style={{ margin: '8px 0', fontSize: 15 }}>{c.note}</p>
        <p style={{ margin: '4px 0', fontFamily: 'monospace', fontSize: 11, color: '#FFB020' }}>{c.gate}</p>
        <a href={c.url} target="_blank" rel="noreferrer"
          style={{ ...btn(), display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Official site ↗</a>
      </article>))}</div>
  </>);
}
export function WirelessLivePanel() {
  const [res, setRes] = useState<Record<string, R>>({});
  const c = wirelessLiveCounts();
  const run = async (id: string, fn: () => Promise<R>) => {
    setRes(s => ({ ...s, [id]: { state: 'CONNECTING', value: 'Fetching…', at: null } }));
    const v = await fn(); setRes(s => ({ ...s, [id]: v }));
  };
  const row = (id: string, label: string, note: string, fn: () => Promise<R>) => {
    const r = res[id];
    return (
      <article key={id} style={card}>
        <strong style={{ fontSize: 16 }}>{label}</strong>
        <p style={{ margin: '8px 0', fontSize: 16, lineHeight: 1.45 }}>
          {r ? `${r.state} — ${r.value}` : note}
        </p>
        <button type="button" style={btn(r?.state === 'LIVE')}
          onClick={() => void run(id, fn)}>▶ TEST LIVE</button>
      </article>
    );
  };
  return (
    <div>
      <h3 style={h3}>📡 Wireless · HTTPS · Satellites — tap to test live</h3>
      <p style={{ fontSize: 15, margin: '4px 0' }}>
        {c.feeds} wireless/HTTPS feeds · {c.rpcChains} RPC chains / {c.rpcLegs} legs ·
        {' '}{c.satelliteCategories} satellite categories · {c.movementLayers} movement
        layers · {c.signupQueue} signup-together items. Probed Dec 25, 2026.
      </p>
      <MovementLayerBar />
      <div style={grid}>
        {WIRELESS_FEEDS.map(f => row(f.id, f.label, `${f.cat} · ${f.note}`, () => tapFeed(f)))}
      </div>
      <h3 style={h3}>⛓️ RPC heads — read-only, fallback legs</h3>
      <div style={grid}>
        {Object.keys(RPC_LEGS).map(chain =>
          row(`rpc-${chain}`, chain, `${RPC_LEGS[chain].length} legs · read-only`, () => rpcHead(chain)))}
      </div>
      <h3 style={h3}>🛰️ Satellites A–Z</h3>
      <p style={{ fontSize: 15, lineHeight: 1.6 }}>{SATELLITE_CATEGORIES.join(' · ')}</p>
      <div style={grid}>
        {SATELLITE_PROVIDERS.map(([name, what, status]) => (
          <article key={name} style={card}>
            <strong>{name}</strong>
            <p style={{ margin: '8px 0', fontSize: 15 }}>{what}</p>
            <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#00B7FF' }}>{status}</span>
          </article>
        ))}
      </div>
      <HookupsSections res={res} run={run} row={row} />
      <h3 style={h3}>🤝 Sign up together — one by one</h3>
      <p style={{ fontSize: 15 }}>Muse preps the non-personal fields; your tap does
        personal fields, terms and Register. Keys go in MTI6 Settings boxes only.</p>
      <div style={grid}>
        {SIGNUP_QUEUE.map((q, i) => (
          <article key={q.name} style={card}>
            <strong>{i + 1}. {q.name}</strong>
            <p style={{ margin: '8px 0', fontSize: 15 }}>{q.unlocks}</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#FFB020' }}>{q.status} · {q.gate}</span>
              <a href={q.url} target="_blank" rel="noreferrer"
                style={{ ...btn(), display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                Official sign-up ↗</a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
