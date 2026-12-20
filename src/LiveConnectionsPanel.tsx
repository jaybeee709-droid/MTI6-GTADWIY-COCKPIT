import { useEffect, useRef, useState } from 'react';
import {
  PUBLIC_SOCKETS, SCREEN_FUNCTIONS, API_SHOPPING_LIST, DEX_NETWORKS,
  dexSearch, dexTrending, dexYields, predictionMarkets, liveConnectionCounts, INFRA_INVENTORY, infraCounts,
  type ConnState, type DexReading,
} from './live-connections';
import { CONNECTION_ENCYCLOPEDIA, ENCYCLOPEDIA_DOMAINS, searchEncyclopedia } from './connection-encyclopedia';
import { WIRELESS_CATEGORIES, WIRELESS_LABELS, selectWireless } from './wireless-encyclopedia';
import { UNIVERSAL_FAMILIES, UNIVERSAL_FILTERS, selectUniversal, universalCounts, WIRELESS_KEYLESS_WIRED, WIRELESS_SIGNUP_QUEUE, KEYLESS_CATALOGS, ACCESS_LABELS, STATUS_LABELS } from './universal-connection-encyclopedia';

/* 🔌 Live Connections — sockets (tap to connect), DEX search/trending/
 * yields, prediction markets, per-screen function map, API shopping
 * list. Free/no-card only; observation only; inline styles (CSS cap). */
const btn = (on = false): React.CSSProperties => ({
  minHeight: 56, padding: '0 18px', borderRadius: 12, fontWeight: 800, color: '#fff',
  border: `1px solid ${on ? '#32D74B' : '#00B7FF'}`,
  background: on ? 'rgba(50,215,75,.14)' : 'rgba(0,183,255,.12)',
});
const card: React.CSSProperties = {
  border: '1px solid rgba(255,255,255,.16)', borderRadius: 14, padding: 14,
  background: 'rgba(255,255,255,.04)',
};
const stateColor = (s: string) => s === 'LIVE' ? '#00B7FF' : s === 'ERROR' ? '#FFB020' : '#B8B8B8';

export function LiveConnectionsPanel() {
  const [sock, setSock] = useState<Record<string, { state: ConnState; value: string; at: string | null }>>({});
  const refs = useRef<Record<string, WebSocket>>({});
  const [q, setQ] = useState('');
  const [dex, setDex] = useState<DexReading | null>(null);
  const [busy, setBusy] = useState(false);
  const counts = liveConnectionCounts();
  const [encQ,setEncQ]=useState(''); const enc=searchEncyclopedia(encQ).slice(0,24);
  const [wlCat,setWlCat]=useState('All'); const [wlLab,setWlLab]=useState('All'); const wl=selectWireless(wlCat,wlLab);
  const [ucF,setUcF]=useState('ALL'); const [ucFam,setUcFam]=useState('All'); const uc=selectUniversal(ucF,ucFam); const ucc=universalCounts();

  const disconnect = (id: string) => {
    try { refs.current[id]?.close(); } catch { /* already closed */ }
    delete refs.current[id];
    setSock(s => ({ ...s, [id]: { state: 'OFF', value: 'Disconnected by you', at: null } }));
  };
  const connect = (id: string) => {
    const def = PUBLIC_SOCKETS.find(s => s.id === id);
    if (!def) return;
    if (refs.current[id]) { disconnect(id); return; }
    setSock(s => ({ ...s, [id]: { state: 'CONNECTING', value: 'Connecting…', at: null } }));
    try {
      const ws = new WebSocket(def.url);
      refs.current[id] = ws;
      ws.onopen = () => { if (def.subscribe) ws.send(def.subscribe); };
      ws.onmessage = ev => {
        try {
          const v = def.parse(JSON.parse(String(ev.data)));
          if (v) setSock(s => ({ ...s, [id]: { state: 'LIVE', value: v, at: new Date().toISOString() } }));
        } catch { /* non-JSON keepalive ignored, never guessed */ }
      };
      ws.onerror = () => setSock(s => ({ ...s, [id]: { state: 'ERROR', value: 'Socket error — NO_DATA, tap to retry', at: null } }));
      ws.onclose = () => {
        delete refs.current[id];
        setSock(s => s[id]?.state === 'OFF' ? s
          : { ...s, [id]: { state: 'NO_DATA', value: 'Socket closed — last value not claimed live', at: s[id]?.at ?? null } });
      };
    } catch {
      setSock(s => ({ ...s, [id]: { state: 'ERROR', value: 'Could not open socket — NO_DATA', at: null } }));
    }
  };
  useEffect(() => () => { Object.values(refs.current).forEach(ws => { try { ws.close(); } catch { /* noop */ } }); }, []);

  const run = async (fn: () => Promise<DexReading>) => {
    setBusy(true); setDex(await fn()); setBusy(false);
  };

  return (
    <div>
      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>🔌 Live Sockets — streaming prices, tap to connect</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900, marginTop: 0 }}>
        {counts.sockets} public keyless sockets. Nothing connects until you tap; tap again to disconnect.
        LIVE only after a real message arrives — silence is NO_DATA, never a made-up price.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {PUBLIC_SOCKETS.map(def => {
          const r = sock[def.id] ?? { state: 'OFF' as ConnState, value: 'Not connected — tap Connect', at: null };
          return (
            <article key={def.id} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{def.label}</strong>
                <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 900, color: stateColor(r.state) }}>{r.state}</span>
              </div>
              <p style={{ margin: '8px 0', fontSize: 17 }}>{r.value}</p>
              <div style={{ fontSize: 11, color: '#9aa4b2', marginBottom: 10 }}>
                {def.attribution}{r.at ? ` · last message ${new Date(r.at).toLocaleTimeString()}` : ''}
              </div>
              <button type="button" style={btn(r.state === 'LIVE' || r.state === 'CONNECTING')} onClick={() => connect(def.id)}>
                {refs.current[def.id] || r.state === 'CONNECTING' ? 'Disconnect' : 'Connect socket'}
              </button>
            </article>
          );
        })}
      </div>

      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>🪙 DEX Live — search, trending, yields</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Token name or address…"
          aria-label="Search DEX token"
          style={{ minHeight: 56, flex: '1 1 240px', borderRadius: 12, border: '1px solid rgba(255,255,255,.35)',
            background: 'rgba(0,0,0,.35)', color: '#fff', padding: '0 16px', fontSize: 17 }} />
        <button type="button" style={btn()} disabled={busy} onClick={() => void run(() => dexSearch(q))}>Search DEX</button>
        {DEX_NETWORKS.map(net => (
          <button key={net} type="button" style={btn()} disabled={busy}
            onClick={() => void run(() => dexTrending(net))}>Trending {net}</button>
        ))}
        <button type="button" style={btn()} disabled={busy} onClick={() => void run(dexYields)}>Top yields</button>
        <button type="button" style={btn()} disabled={busy} onClick={() => void run(predictionMarkets)}>Prediction markets</button>
      </div>
      {dex && (
        <article style={{ ...card, marginTop: 12 }}>
          <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 900, color: stateColor(dex.state) }}>{dex.state}</span>
          <p style={{ margin: '8px 0', fontSize: 16, lineHeight: 1.5 }}>{busy ? 'Fetching…' : dex.value}</p>
          <div style={{ fontSize: 11, color: '#9aa4b2' }}>
            DexScreener / GeckoTerminal / DefiLlama / Polymarket public APIs — observation only, no trading
            {dex.fetchedAt ? ` · fetched ${new Date(dex.fetchedAt).toLocaleTimeString()}` : ''}
          </div>
        </article>
      )}

      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>🧭 Every screen — its function + live source</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900, marginTop: 0 }}>
        {counts.screens} screens · {counts.liveScreens} fully live keyless · {counts.ownerGated} owner-gated
        (your tap connects them) · the rest local/mixed with honest labels.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {SCREEN_FUNCTIONS.map(s => (
          <article key={s.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{s.label}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 10, fontWeight: 900,
                color: s.truth === 'LIVE_KEYLESS' ? '#00B7FF' : s.truth === 'OWNER_GATED' ? '#FFB020' : '#8B5CFF' }}>{s.truth}</span>
            </div>
            <p style={{ margin: '6px 0', fontSize: 15 }}>{s.fn}</p>
            <div style={{ fontSize: 12, color: '#9aa4b2' }}>{s.live}</div>
          </article>
        ))}
      </div>

      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>🏗️ Infrastructure inventory</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900, marginTop: 0 }}>
        {infraCounts().total} systems across {infraCounts().areas} areas — {infraCounts().live} live keyless ·{' '}
        {infraCounts().device} on your device/phone · {infraCounts().gated} waiting on your tap ·{' '}
        {infraCounts().simulated} simulated honestly.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {INFRA_INVENTORY.map(i => (
          <article key={i.name} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{i.name}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 10, fontWeight: 900,
                color: i.status === 'LIVE_KEYLESS' ? '#32D74B' : i.status === 'DEVICE' ? '#00B7FF' : i.status === 'OWNER_GATED' ? '#FFB020' : '#8B5CFF' }}>{i.status}</span>
            </div>
            <div style={{ fontSize: 11, color: '#8B5CFF', fontWeight: 800 }}>{i.area}</div>
            <p style={{ margin: '6px 0', fontSize: 15 }}>{i.detail}</p>
            <div style={{ fontSize: 12, color: '#9aa4b2' }}>Next: {i.next}</div>
          </article>
        ))}
      </div>

      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '20px 0 4px' }}>🛒 APIs to get — free route, no credit card</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900, marginTop: 0 }}>
        {counts.wired} already wired keyless (nothing to get) · {counts.freeSignup} free sign-ups with no card
        (you tap sign-up yourself, one by one, keys stay in your hands) · {counts.avoidCard} avoid (card/paid).
        Wallets come after this, together, your tap.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {API_SHOPPING_LIST.map(a => (
          <article key={a.name} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{a.name}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 10, fontWeight: 900,
                color: a.route === 'WIRED_KEYLESS' ? '#32D74B' : a.route === 'FREE_SIGNUP_NO_CARD' ? '#00B7FF' : '#FFB020' }}>{a.route}</span>
            </div>
            <p style={{ margin: '6px 0', fontSize: 15 }}>{a.gives}</p>
            <div style={{ fontSize: 12, color: '#9aa4b2' }}>owner tap</div>
          </article>
        ))}
      </div>
      <h3 style={{fontSize:20,fontWeight:900,margin:'20px 0 4px'}}>📚 Master Connection Encyclopedia — 140 categories</h3>
      <p style={{color:'#B8B8B8',marginTop:0}}>{ENCYCLOPEDIA_DOMAINS.length} domains × 10 categories. Providers, fallback chain, STAR command each. Free/no-card first, NO_DATA never $0, CAN_EXECUTE=false.</p>
      <input aria-label="Search connection encyclopedia" value={encQ} onChange={e=>setEncQ(e.target.value)} placeholder="Search domain, category, provider…" style={{minHeight:56,width:'100%',borderRadius:12,padding:'0 14px',fontSize:16,background:'#111',color:'#fff',border:'1px solid #00B7FF'}} />
      <p style={{fontFamily:'monospace',fontSize:12}}>Showing {enc.length} of {CONNECTION_ENCYCLOPEDIA.length}</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:12}}>
        {enc.map(c=>(<article key={c.id} style={card}><strong>{c.id} {c.domain} — {c.category}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:'#FFB020'}}>{c.status}</div>
          <p style={{margin:'6px 0',fontSize:15}}>Provider: {c.provider}<br/>Fallback: {c.fallback}<br/>Say: “{c.starCommand}”</p></article>))}
      </div>
      <h3 style={{fontSize:20,fontWeight:900,margin:'20px 0 4px'}}>📶 Wireless Encyclopedia — 180 entries</h3>
      <p style={{color:'#B8B8B8',marginTop:0}}>18 categories × 10 labels. Reference only, owner permission for device setup, no tracking people.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <select aria-label="Wireless category" value={wlCat} onChange={e=>setWlCat(e.target.value)} style={{minHeight:56,borderRadius:12,fontSize:16,background:'#111',color:'#fff'}}><option>All</option>{WIRELESS_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
        <select aria-label="Wireless label" value={wlLab} onChange={e=>setWlLab(e.target.value)} style={{minHeight:56,borderRadius:12,fontSize:16,background:'#111',color:'#fff'}}><option>All</option>{WIRELESS_LABELS.map(c=><option key={c}>{c}</option>)}</select>
      </div>
      <p style={{fontFamily:'monospace',fontSize:12}}>Showing {Math.min(wl.length,24)} of {wl.length} selected / 180 total</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:12}}>
        {wl.slice(0,24).map(e=>(<article key={e.id} style={card}><strong>{e.id} {e.category} — {e.label}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:'#FFB020'}}>{e.status}</div>
          <p style={{margin:'6px 0',fontSize:15}}>{e.summary}<br/>Say: “{e.starCommand}”</p></article>))}
      </div>
      <h3 style={{fontSize:20,fontWeight:900,margin:'20px 0 4px'}}>🌐 Universal — 24 families</h3>
      <p style={{color:'#B8B8B8',marginTop:0}}>{ucc.families} families · {ucc.entries} entries. Discovery proposes only. CONNECTED = wired/local.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {UNIVERSAL_FILTERS.map(f=>(<button key={f} type="button" style={btn(ucF===f)} onClick={()=>setUcF(f)}>{f}</button>))}
        <select aria-label="Universal family" value={ucFam} onChange={e=>setUcFam(e.target.value)} style={{minHeight:56,borderRadius:12,fontSize:16,background:'#111',color:'#fff'}}><option>All</option>{UNIVERSAL_FAMILIES.map(c=><option key={c}>{c}</option>)}</select>
      </div>
      <p style={{fontFamily:'monospace',fontSize:12}}>{uc.length} selected / {ucc.entries}</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:12}}>
        {uc.slice(0,24).map(e=>(<article key={e.id} style={card}><strong>{e.id} {e.family} — {e.subcategory}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:'#FFB020'}}>{e.type} · {ACCESS_LABELS[e.access]} · {STATUS_LABELS[e.status]}</div>
          <p style={{margin:'6px 0',fontSize:15}}>{e.providers}<br/>Fallback: {e.fallback}<br/>{e.assignment}</p></article>))}
      </div>
      <h3 style={{fontSize:20,fontWeight:900,margin:'20px 0 4px'}}>🔌 RPC/Sockets/Tech/Data/GitHub keyless</h3>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:12}}>
        {KEYLESS_CATALOGS.map(a=>(<article key={a.area} style={card}><strong>{a.area}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:a.route==='FREE_NO_KEY'?'#32D74B':'#00B7FF'}}>{a.route}</div>
          <p style={{margin:'6px 0',fontSize:15}}>{a.items}</p></article>))}
      </div>
      <h3 style={{fontSize:20,fontWeight:900,margin:'20px 0 4px'}}>📶 Wireless APIs keyless + sign-up</h3>
      <p style={{color:'#B8B8B8',marginTop:0}}>{ucc.keylessWired} keyless wired · {ucc.signupQueue} sign-ups queued, free/no-card, your tap.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:12}}>
        {WIRELESS_KEYLESS_WIRED.map(a=>(<article key={a.name} style={card}><strong>{a.name}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:'#32D74B'}}>{ACCESS_LABELS[a.route]??a.route} · WIRED</div>
          </article>))}
        {WIRELESS_SIGNUP_QUEUE.map(a=>(<article key={a.name} style={card}><strong>{a.name}</strong>
          <div style={{fontFamily:'monospace',fontSize:11,color:'#00B7FF'}}>SIGN-UP QUEUE</div>
          <p style={{margin:'6px 0',fontSize:15}}><span style={{color:'#9aa4b2',fontSize:12}}>owner tap</span></p></article>))}
      </div>
    </div>
  );
}
