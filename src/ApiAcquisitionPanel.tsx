import { useState } from 'react';
import { API_FUNCTIONS, SIGNUP_ORDER, SIGNUP_GATE,
  acquisitionCounts, runFallbackChain } from './api-acquisition-registry';
import { API_PROVIDERS, loadApiKey } from './api-keys';
import { RESOURCE_CATEGORIES, resourceCounts } from './resource-registry-az';
import { localNewsCounts, NEWS_GAPS } from './local-news';
/* 🗝️ API lists + fallbacks (owner Dec 25 21:40): per function
 * primary → fallback 1 → 2 → 3, status + quota, signup order
 * Guardian first, TEST CHAIN runs the wired fallback logic.
 * Tap-only, huge targets, inline styles (CSS ceiling). */
const btn: React.CSSProperties = { minHeight: 56, padding: '0 16px',
  borderRadius: 12, fontWeight: 800, color: '#fff', fontSize: 15,
  border: '1px solid #00B7FF', background: 'rgba(0,183,255,.12)',
  cursor: 'pointer', touchAction: 'manipulation' };
const card: React.CSSProperties = { border: '1px solid rgba(255,255,255,.16)',
  borderRadius: 14, padding: 14, background: 'rgba(255,255,255,.04)' };
const grid: React.CSSProperties = { display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 };
const color = (s: string) => s === 'LIVE_KEYLESS' ? '#32D74B'
  : s === 'OWNER_TAP_EMAIL_ONLY' ? '#FFB020' : '#ff453a';
export function ApiAcquisitionPanel() {
  const [res, setRes] = useState<Record<string, string>>({});
  const c = acquisitionCounts(); const rc = resourceCounts(); const nc = localNewsCounts();
  const test = async (id: string) => {
    setRes(s => ({ ...s, [id]: 'Testing chain…' }));
    const r = await runFallbackChain(id);
    setRes(s => ({ ...s, [id]: `${r.state} — ${r.line}` +
      (r.attempts.length
        ? ` · stepped: ${r.attempts.map(a => `${a.leg}:${a.result}`).join(' → ')}`
        : '') }));
  };
  return (
    <div>
      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '22px 0 4px' }}>
        🗝️ APIs to get + fallbacks — every function covered
      </h3>
      <p style={{ fontSize: 15, margin: '4px 0' }}>
        {c.functions} functions · {c.liveKeyless} live keyless legs ·{' '}
        {c.ownerTap} owner-tap email-only · {c.dead} dead · {c.skip} skip.
        Primary → fallback 1 → 2 → 3, quota governor steps down at 85%
        of month cap or on 429 — never charges, never auto-upgrades.
        {' '}{SIGNUP_GATE}. Keys paste in Settings → Keys &amp; PIN,
        TEST LIVE each one.
      </p>
      <p style={{ fontSize: 15, margin: '4px 0' }}>
        🤝 Sign-up order, one by one:{' '}
        {SIGNUP_ORDER.map((id, i) => {
          const p = API_PROVIDERS.find(x => x.id === id);
          return `${i + 1}. ${p?.name ?? id}${loadApiKey(id) ? ' ✅KEY SAVED' : ''}`;
        }).join(' → ')}
      </p>
      <div style={grid}>
        {API_FUNCTIONS.map(fn => (
          <article key={fn.id} style={card}>
            <strong style={{ fontSize: 17 }}>{fn.label}</strong>
            <ol style={{ margin: '8px 0', paddingLeft: 20, fontSize: 15,
              lineHeight: 1.5 }}>
              {fn.legs.map(l => (
                <li key={l.id}>
                  {l.signup
                    ? <a href={l.signup} target="_blank" rel="noreferrer"
                        style={{ color: '#00B7FF' }}>{l.name} ↗</a>
                    : l.name}{' '}
                  <span style={{ fontFamily: 'monospace', fontSize: 11,
                    color: color(l.status) }}>{l.status}</span>
                  <br />quota {l.quota} · {l.note}
                  {l.keyId && (loadApiKey(l.keyId)
                    ? ' · ✅ KEY SAVED — TEST LIVE in Settings'
                    : ' · paste key in Settings → Keys & PIN')}
                </li>))}
            </ol>
            <button type="button" style={btn}
              onClick={() => void test(fn.id)}>▶ TEST CHAIN</button>
            {res[fn.id] && <p role="status" style={{ fontSize: 15 }}>
              {res[fn.id]}</p>}
          </article>))}
      </div>
      <h3 style={{ fontSize: 20, fontWeight: 900, margin: '22px 0 4px' }}>
        🌍 Helpful resources A–Z — every category, every place
      </h3>
      <p style={{ fontSize: 15, margin: '4px 0' }}>
        {rc.categories} categories · {rc.liveKeyless} keyless legs ·{' '}
        {rc.ownerTap} email-only queued · {rc.linkOut} official link-outs.
        Local news chains cover {nc.usStates} US states/DC + {nc.countries}{' '}
        countries + any city/town via GDELT → local RSS → Patch → national.
        Gaps named: {rc.gaps.join(' · ')}. {NEWS_GAPS.join(' · ')}.
      </p>
      <div style={grid}>
        {RESOURCE_CATEGORIES.map(cat => (
          <article key={cat.id} style={card}>
            <strong style={{ fontSize: 17 }}>{cat.label}</strong>
            <ul style={{ margin: '8px 0', paddingLeft: 20, fontSize: 15, lineHeight: 1.5 }}>
              {cat.legs.map(l => (
                <li key={l.name}>
                  <a href={l.url} target="_blank" rel="noreferrer"
                    style={{ color: '#00B7FF' }}>{l.name} ↗</a>{' '}
                  <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{l.status}</span>
                  <br />{l.note}
                </li>))}
            </ul>
          </article>))}
      </div>
    </div>
  );
}
