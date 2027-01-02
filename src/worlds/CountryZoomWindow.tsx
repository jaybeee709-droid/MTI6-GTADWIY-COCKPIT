/* CountryZoomWindow (W4, owner Dec 25, 2026): zoom-up for a
 * country/currency point on the globe. Live keyless + CORS
 * (verified Dec 25): Frankfurter FX vs USD (latest + 90-day
 * series; ECB reference set only — outside it reads NO_DATA) and
 * World Bank annual indicators (one indicator per request).
 * Every number carries source + date/year; failures read NO_DATA,
 * never zero/invented. Good/bad + opportunity sections are
 * DERIVED ANALYSIS from those indicators with plain thresholds,
 * not facts. Prepare-only: CAN_EXECUTE=false, owner approves and
 * signs, no guarantee. Capital point is DISCOVERED city-level. */
import React, { useEffect, useState } from 'react';
import type { CountryCurrency } from '../country-currencies';
import { capitalAssetOf, capitalIntelligenceOf } from '../capital-hub';

interface Pt { label: string; value: number }
interface Data {
  gdp: Pt[]; growth: Pt | null; inflation: Pt | null; unemployment: Pt | null;
  fx: Pt | null; fxSeries: Pt[]; fxDate: string | null;
}
const EMPTY: Data = { gdp: [], growth: null, inflation: null, unemployment: null, fx: null, fxSeries: [], fxDate: null };

/* Session cache: one in-flight/settled promise per URL. */
const cache = new Map<string, Promise<unknown>>();
function getJson(url: string): Promise<unknown> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    cache.set(url, p);
  }
  return p;
}
const rec = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

/** World Bank series: [meta, rows], newest non-null years kept. */
async function wbSeries(iso3: string, indicator: string): Promise<Pt[]> {
  const raw = await getJson(
    `https://api.worldbank.org/v2/country/${iso3}/indicator/${indicator}?format=json&per_page=20&date=2015:2025`,
  );
  if (!Array.isArray(raw) || !Array.isArray(raw[1])) return [];
  const pts: Pt[] = [];
  for (const row of raw[1] as unknown[]) {
    const r = rec(row);
    if (r && typeof r.value === 'number' && typeof r.date === 'string') {
      pts.push({ label: r.date, value: r.value });
    }
  }
  return pts.sort((a, b) => a.label.localeCompare(b.label));
}
const latest = (pts: Pt[]): Pt | null => (pts.length ? pts[pts.length - 1] : null);

async function load(c: CountryCurrency): Promise<Data> {
  const [gdp, growth, inflation, unemployment] = await Promise.all([
    wbSeries(c.iso3, 'NY.GDP.MKTP.CD'),
    wbSeries(c.iso3, 'NY.GDP.MKTP.KD.ZG'),
    wbSeries(c.iso3, 'FP.CPI.TOTL.ZG'),
    wbSeries(c.iso3, 'SL.UEM.TOTL.ZS'),
  ]);
  let fx: Pt | null = null; let fxSeries: Pt[] = []; let fxDate: string | null = null;
  if (c.code === 'USD') {
    fx = { label: 'base', value: 1 };
  } else {
    const end = new Date(); const start = new Date(end.getTime() - 90 * 864e5);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const [lat, ser] = await Promise.all([
      getJson(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${c.code}`),
      getJson(`https://api.frankfurter.dev/v1/${iso(start)}..${iso(end)}?base=USD&symbols=${c.code}`),
    ]);
    const lr = rec(lat); const rates = lr ? rec(lr.rates) : null;
    if (rates && typeof rates[c.code] === 'number') {
      fx = { label: String(lr?.date ?? ''), value: rates[c.code] as number };
      fxDate = typeof lr?.date === 'string' ? lr.date : null;
    }
    const sr = rec(ser); const byDate = sr ? rec(sr.rates) : null;
    if (byDate) {
      fxSeries = Object.keys(byDate).sort().flatMap((d) => {
        const day = rec(byDate[d]);
        return day && typeof day[c.code] === 'number' ? [{ label: d, value: day[c.code] as number }] : [];
      });
    }
  }
  return { gdp, growth: latest(growth), inflation: latest(inflation), unemployment: latest(unemployment), fx, fxSeries, fxDate };
}

const fmtUsd = (v: number): string =>
  v >= 1e12 ? `$${(v / 1e12).toFixed(2)} trillion` : v >= 1e9 ? `$${(v / 1e9).toFixed(1)} billion` : `$${Math.round(v).toLocaleString()}`;
const fmtFx = (v: number): string => (v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(3) : v.toFixed(4));
const pct = (p: Pt | null): string => (p ? `${p.value.toFixed(1)}% (${p.label})` : 'NO_DATA');

function GdpBars({ pts }: { pts: Pt[] }) {
  const bars = pts.slice(-8);
  if (!bars.length) return <div>📊 GDP graph: NO_DATA</div>;
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <svg viewBox="0 0 320 130" style={{ width: '100%', maxWidth: 420, display: 'block' }} role="img" aria-label="GDP by year bar graph">
      {bars.map((b, i) => {
        const h = max > 0 ? (b.value / max) * 95 : 0; const x = 8 + i * 39;
        return (
          <g key={b.label}>
            <rect x={x} y={105 - h} width={28} height={h} fill="#22d3ee" rx={3} />
            <text x={x + 14} y={120} fill="#cbd5e1" fontSize={10} textAnchor="middle">{b.label}</text>
            <text x={x + 14} y={100 - h} fill="#e2e8f0" fontSize={8.5} textAnchor="middle">{(b.value / 1e12).toFixed(1)}T</text>
          </g>
        );
      })}
    </svg>
  );
}

function FxLine({ pts, code }: { pts: Pt[]; code: string }) {
  if (code === 'USD') return <div>📊 FX graph: USD is the base — 1 USD = 1 USD, flat by definition.</div>;
  if (pts.length < 2) return <div>📊 90-day FX graph: NO_DATA (Frankfurter/ECB reference set may not cover {code}).</div>;
  const vals = pts.map((p) => p.value);
  const min = Math.min(...vals); const max = Math.max(...vals); const span = max - min || 1;
  const line = pts.map((p, i) => `${(i / (pts.length - 1)) * 310 + 5},${95 - ((p.value - min) / span) * 80}`).join(' ');
  return (
    <div>
      <svg viewBox="0 0 320 110" style={{ width: '100%', maxWidth: 420, display: 'block' }} role="img" aria-label="90 day exchange rate graph">
        <polyline points={line} fill="none" stroke="#fbbf24" strokeWidth={2.5} />
      </svg>
      <div style={{ fontSize: 13, color: '#cbd5e1' }}>
        {pts[0].label}: {fmtFx(pts[0].value)} → {pts[pts.length - 1].label}: {fmtFx(pts[pts.length - 1].value)} {code} per 1 USD
        {' '}(90-day range {fmtFx(min)}–{fmtFx(max)}; source: Frankfurter, ECB daily reference)
      </div>
    </div>
  );
}

type Verdict = { mark: string; text: string };
function verdicts(d: Data): Verdict[] {
  const out: Verdict[] = [];
  const g = d.growth; const inf = d.inflation; const un = d.unemployment;
  out.push(!g ? { mark: '⚪', text: 'Growth: NO_DATA (World Bank NY.GDP.MKTP.KD.ZG)' }
    : g.value >= 3 ? { mark: '🟢', text: `Growing well: GDP growth ${pct(g)} — at/above our 3% "strong" line. Source: World Bank.` }
    : g.value >= 0 ? { mark: '🟡', text: `Slow growth: GDP growth ${pct(g)} — between 0% and our 3% "strong" line. Source: World Bank.` }
    : { mark: '🔴', text: `Shrinking: GDP growth ${pct(g)} — below 0%. Source: World Bank.` });
  out.push(!inf ? { mark: '⚪', text: 'Inflation: NO_DATA (World Bank FP.CPI.TOTL.ZG)' }
    : inf.value < 0 ? { mark: '🟡', text: `Prices falling: inflation ${pct(inf)} — deflation can stall spending. Source: World Bank.` }
    : inf.value <= 3 ? { mark: '🟢', text: `Prices calm: inflation ${pct(inf)} — at/below our 3% line. Source: World Bank.` }
    : inf.value <= 8 ? { mark: '🟡', text: `Prices rising fast: inflation ${pct(inf)} — between our 3% and 8% lines; cash loses value. Source: World Bank.` }
    : { mark: '🔴', text: `High inflation: ${pct(inf)} — above our 8% line; holding this currency in cash is costly. Source: World Bank.` });
  out.push(!un ? { mark: '⚪', text: 'Unemployment: NO_DATA (World Bank SL.UEM.TOTL.ZS)' }
    : un.value <= 5 ? { mark: '🟢', text: `Jobs picture OK: unemployment ${pct(un)} — at/below our 5% line. Source: World Bank.` }
    : un.value <= 10 ? { mark: '🟡', text: `Jobs tight: unemployment ${pct(un)} — between our 5% and 10% lines. Source: World Bank.` }
    : { mark: '🔴', text: `Jobs hard: unemployment ${pct(un)} — above our 10% line; people need work/income help. Source: World Bank.` });
  const bars = d.gdp.slice(-8);
  if (bars.length >= 2) {
    const first = bars[0]; const last = bars[bars.length - 1];
    const chg = ((last.value - first.value) / first.value) * 100;
    out.push(chg >= 10
      ? { mark: '🟢', text: `Economy bigger in dollars: GDP ${fmtUsd(first.value)} (${first.label}) → ${fmtUsd(last.value)} (${last.label}), +${chg.toFixed(0)}% (nominal US$; inflation + exchange rate both move this). Source: World Bank.` }
      : chg >= 0
        ? { mark: '🟡', text: `Economy roughly flat in dollars: GDP ${fmtUsd(first.value)} (${first.label}) → ${fmtUsd(last.value)} (${last.label}), +${chg.toFixed(0)}% (nominal US$). Source: World Bank.` }
        : { mark: '🔴', text: `Economy smaller in dollars: GDP ${fmtUsd(first.value)} (${first.label}) → ${fmtUsd(last.value)} (${last.label}), ${chg.toFixed(0)}% (nominal US$; currency falls can cause this). Source: World Bank.` });
  } else out.push({ mark: '⚪', text: 'GDP trend: NO_DATA (World Bank NY.GDP.MKTP.CD)' });
  return out;
}

const H: React.CSSProperties = { fontSize: 21, margin: '20px 0 8px', color: '#7dd3fc' };
const P: React.CSSProperties = { fontSize: 17, lineHeight: 1.5, margin: '6px 0' };

export default function CountryZoomWindow({ country, onClose }: { country: CountryCurrency; onClose: () => void }) {
  const [d, setD] = useState<Data>(EMPTY);
  const [loading, setLoading] = useState(true);
  useEffect(() => { // laneD2 a11y: aria-modal dialog closes on Escape
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    let live = true; setLoading(true); setD(EMPTY);
    load(country).then((v) => { if (live) { setD(v); setLoading(false); } });
    return () => { live = false; };
  }, [country]);

  const asset = capitalAssetOf(country.code);
  const intel = asset ? capitalIntelligenceOf(asset) : null;
  const gdpLatest = latest(d.gdp);
  const help: string[] = [];
  if (d.unemployment && d.unemployment.value > 10) help.push(`Unemployment ${pct(d.unemployment)} is high — job-finding, skills and small-business help could matter most here (research first, verify locally).`);
  if (d.inflation && d.inflation.value > 8) help.push(`Inflation ${pct(d.inflation)} is high — help people protect savings from cash erosion; never promise returns.`);
  if (d.growth && d.growth.value >= 3) help.push(`Growth ${pct(d.growth)} is strong — growing demand may reward prepared, verified small ventures and services.`);
  if (d.growth && d.growth.value < 0) help.push(`Growth ${pct(d.growth)} is negative — caution: smaller first steps, essentials and resilience over speculation.`);
  if (!help.length) help.push('Indicators are mixed or NO_DATA — research locally before naming any opportunity; nothing here is a recommendation.');

  return (
    <div role="dialog" aria-modal="true" aria-label={`${country.country} zoom-up`}
      style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(2,6,23,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <div style={{ background: '#0b1226', color: '#f1f5f9', border: '2px solid #164e63', borderRadius: 18, width: '100%', maxWidth: 680, maxHeight: '92vh', overflowY: 'auto', padding: '18px 20px 28px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>{country.country}</div>
            <div style={{ fontSize: 20, color: '#fbbf24' }}>{country.symbol} {country.code} — {country.name}</div>
            <div style={{ fontSize: 14, color: '#94a3b8' }}>
              Capital point {country.lat.toFixed(2)}, {country.lon.toFixed(2)} · DISCOVERED city-level (approximate)
              {asset ? ` · ${asset.profile}` : ''}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{ minWidth: 72, minHeight: 72, fontSize: 34, fontWeight: 800, borderRadius: 16, border: '2px solid #f87171', background: '#450a0a', color: '#fecaca', cursor: 'pointer', flexShrink: 0 }}>
            ✕
          </button>
        </div>

        {loading ? <p style={P}>Loading live World Bank + Frankfurter data…</p> : (<>
          <h3 style={H}>💰 How much this country earned</h3>
          <p style={P}>
            {gdpLatest
              ? <>GDP (whole economy, current US$): <b>{fmtUsd(gdpLatest.value)}</b> in <b>{gdpLatest.label}</b> — latest reported year. Source: World Bank NY.GDP.MKTP.CD.</>
              : 'GDP: NO_DATA (World Bank has no series for this code).'}
          </p>
          <GdpBars pts={d.gdp} />
          <p style={{ ...P, fontSize: 14, color: '#94a3b8' }}>📊 GDP by year, current US$ (World Bank). Annual figures lag the calendar — the year shown is the truth, not "today".</p>

          <h3 style={H}>💱 Currency vs US dollar</h3>
          <p style={P}>
            {country.code === 'USD'
              ? '1 USD = 1 USD — this is the base currency itself.'
              : d.fx
                ? <>1 USD = <b>{fmtFx(d.fx.value)} {country.code}</b>{d.fxDate ? <> on <b>{d.fxDate}</b></> : ''}. Source: Frankfurter (ECB daily reference, not a tradable quote).</>
                : `FX: NO_DATA — Frankfurter/ECB reference set does not cover ${country.code}; no rate is invented.`}
          </p>
          <FxLine pts={d.fxSeries} code={country.code} />

          <h3 style={H}>✅❌ What's good / what's bad here</h3>
          <p style={{ ...P, fontSize: 14, color: '#94a3b8' }}>DERIVED ANALYSIS — our plain reading of World Bank indicators using the thresholds stated in each line. Not a fact, not advice.</p>
          {verdicts(d).map((v, i) => <p key={i} style={P}>{v.mark} {v.text}</p>)}

          <h3 style={H}>🤝 Where we could make money &amp; be a help</h3>
          {help.map((t, i) => <p key={i} style={P}>• {t}</p>)}
          {asset ? (<>
            <p style={P}><b>Earn routes (Capital Hub catalogue):</b> {asset.earnRoutes.join(' · ')}</p>
            <p style={P}><b>Strategy notes:</b> {asset.strategy.join(' · ')}</p>
            <p style={P}><b>How money can be lost:</b> {asset.riskLoss.join(' · ')}</p>
            {intel && <p style={P}><b>Central bank:</b> {intel.centralBankOrNetwork}. {intel.globe.opportunity}.</p>}
          </>) : <p style={P}>Capital Hub catalogue: no entry for {country.code} yet — earn routes NO_DATA, not invented.</p>}
          <p style={{ ...P, border: '1px solid #b45309', borderRadius: 12, padding: '10px 12px', background: '#1c1005' }}>
            ⚠️ Prepare-only. Bots research and prepare; the owner approves and signs every move.
            Caps and loss stops first, verified routes only, no guaranteed earnings — money can be lost.
            CAN_EXECUTE = false: nothing here buys, sells, sends or converts anything.
          </p>
        </>)}
      </div>
    </div>
  );
}
