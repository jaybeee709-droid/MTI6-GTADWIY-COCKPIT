/* Secure Credentials — names/status ONLY. No values ever rendered, stored,
 * or accepted here. There is deliberately NO input field for a secret:
 * keys are added in Netlify env vars or the Secure Vault, never pasted
 * into the app. Bots see existence/status only. Statuses are recorded
 * states (Dec 29, 2026 probes/records), not live browser verification. */
import { useMemo, useState, type FC } from 'react';
import {
  HOOKUP_CATEGORIES, HOOKUP_RUNTIME_ROWS, HARD_STOP_RULE, QUOTA_GUARD_NOTE,
  hookupCategoryCounts,
} from '../hookup-categories-runtime';

type CredStatus =
  | 'CONNECTION_TESTED' // dated probe answered (Dec 29); promotion may pend
  | 'KEY_STORED'        // present server-side, not proven good
  | 'NOT_STORED'        // account/leg exists, key not placed yet
  | 'BLOCKED'           // human step / rejected / held
  | 'PUBLIC_ID';        // public identifier, not a secret

interface Cred { name: string; env: string; where: string; status: CredStatus; note: string }

const CREDS: Cred[] = [
  // Platform secrets (Netlify env, secret-marked)
  { name: 'Edge Gate user', env: 'MTI6_EDGE_GATE_USER', where: 'Netlify env', status: 'KEY_STORED', note: 'Non-secret username; gate armed Dec 29' },
  { name: 'Edge Gate password', env: 'MTI6_EDGE_GATE_PASSWORD', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Preview private; value never shown' },
  { name: 'Bot Tick cron secret', env: 'MTI6_BOT_TICK_CRON_SECRET', where: 'Netlify env (secret) + Secure Vault', status: 'CONNECTION_TESTED', note: 'Matched Dec 29; tick 200 count 1648, gate verified' },
  { name: 'Owner Session secret', env: 'MTI6_OWNER_SESSION_SECRET', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Seals Personal Session' },
  { name: 'Gateway auth mode', env: 'MTI6_GATEWAY_AUTH_MODE', where: 'Netlify env', status: 'KEY_STORED', note: 'ratecap armed Dec 29 (non-secret flag)' },
  // Brains
  { name: 'STAR brain key', env: 'MTI6_STAR_API_KEY', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Server-side only' },
  { name: 'OpenRouter', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'STAR primary chain; routing authorization pending per provider' },
  { name: 'Gemini', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Fallback verified Dec 11' },
  { name: 'Groq', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Recorded live; routing authorization pending' },
  { name: 'Ollama Cloud', env: '(gateway env)', where: 'Netlify env (secret)', status: 'CONNECTION_TESTED', note: 'Dec 29 probe good, keyProven=true' },
  { name: 'Eden AI', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Catalog answers keyless; key not proven' },
  { name: 'Hugging Face', env: 'MTI6_HUGGINGFACE_API_KEY', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Token in, keyProven=false; whoami proof owed' },
  { name: 'Anthropic', env: '(gateway env)', where: 'Netlify env (secret)', status: 'BLOCKED', note: 'Funding excluded by owner; $0 credits' },
  // Dec 29 probe-good (17)
  ...['LI.FI Earn','OpenAQ','Guardian','GNews','CourtListener','OpenChargeMap','FRED','Congress.gov','Census','NPS','Simli','Tavus','ElevenLabs','Deepgram','Cartesia','NSW cameras'].map((name): Cred => ({
    name, env: '(gateway env)', where: 'Netlify env (secret)', status: 'CONNECTION_TESTED',
    note: 'Dec 29 dated probe answered good; promotion pending preview access',
  })),
  { name: 'CoinMarketCap', env: 'MTI6_CMC_API_KEY', where: 'Netlify env (secret)', status: 'CONNECTION_TESTED', note: 'Gateway verified; always reuse this login' },
  { name: 'CoinGecko', env: 'MTI6_COINGECKO_API_KEY', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Governor-capped; demo quota' },
  { name: 'Geoapify', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: '3,000 credits/day recorded' },
  { name: 'LocationIQ', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Validity unverified; conservative 5,000/month' },
  { name: 'Windy', env: 'MTI6_WINDY_API_KEY', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Stored Nov 25' },
  { name: 'Helius', env: 'MTI6_HELIUS_API_KEY', where: 'Netlify env (secret)', status: 'BLOCKED', note: 'AUTH_REJECTED Dec 13; clean re-copy owed' },
  // Stored but not proven good (Dec 29)
  { name: 'DexPaprika', env: '(gateway env)', where: 'Netlify env (secret)', status: 'BLOCKED', note: '401 Dec 29; Authorization-header trap; prove via /usage' },
  { name: 'EIA', env: '(gateway env)', where: 'Netlify env (secret)', status: 'BLOCKED', note: '401 Dec 29; re-copy owed' },
  { name: 'USDA QuickStats', env: '(gateway env)', where: 'Netlify env (secret)', status: 'BLOCKED', note: '401 Dec 29; re-copy owed' },
  { name: 'NREL', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: '502 Dec 29; code fix owed' },
  { name: 'NASA APOD', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: '502 Dec 29; code fix owed' },
  { name: 'Cesium', env: '(gateway env)', where: 'Netlify env (secret)', status: 'KEY_STORED', note: 'Presence only; dated tiles load owed' },
  // Queue: exists, not stored / human step
  { name: 'Anam', env: 'MTI6_ANAM_API_KEY', where: 'Netlify env (secret)', status: 'BLOCKED', note: 'Stored key AUTH_REJECTED; replacement copy step held (owner tap)' },
  { name: 'Mapbox public token', env: 'MTI6_MAPBOX_PUBLIC_TOKEN', where: 'Not placed yet', status: 'NOT_STORED', note: 'Account exists; public pk token only, never sk' },
  { name: 'AssemblyAI', env: 'MTI6_ASSEMBLYAI_API_KEY', where: 'Not placed yet', status: 'NOT_STORED', note: 'Key created; owner paste into Netlify owed' },
  { name: 'TomTom', env: 'MTI6_TOMTOM_API_KEY', where: 'Not placed yet', status: 'NOT_STORED', note: 'No account on connected records; signup needs owner approval' },
  { name: 'Relay', env: 'MTI6_RELAY_API_KEY', where: 'Not placed yet', status: 'BLOCKED', note: 'Human checkbox held; quote-only, never signing' },
  // Public identifiers (not secrets)
  { name: 'Reown / WalletConnect project', env: 'VITE_MTI6_REOWN_PROJECT_ID', where: 'Netlify env (public)', status: 'PUBLIC_ID', note: 'Public ID; read-only wallet connect; breach notice Dec 24 — check team/domains' },
];

const BADGE: Record<CredStatus, string> = {
  CONNECTION_TESTED: 'text-[#32D74B] border-[#32D74B]/40',
  KEY_STORED: 'text-[#00B7FF] border-[#00B7FF]/40',
  NOT_STORED: 'text-white/50 border-white/20',
  BLOCKED: 'text-[#FFB020] border-[#FFB020]/40',
  PUBLIC_ID: 'text-white/70 border-white/30',
};

/* Hookups / Universal Connector — all 113 methods grouped by the 14
 * categories in hookup-categories-runtime, with provider name/examples,
 * runtime state, recorded rate limit, limit-left UNKNOWN until measured
 * (unmeasured is never zero), last probe UNKNOWN unless evidenced.
 * Names/status only, masked, no secret values, no input. */
const HOOKUP_COUNTS = hookupCategoryCounts();

export const SecureCredentialsPanel: FC = () => {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'ALL' | CredStatus>('ALL');
  const rows = useMemo(() => CREDS.filter(c =>
    (filter === 'ALL' || c.status === filter) &&
    (c.name + c.env + c.note).toLowerCase().includes(q.toLowerCase())), [q, filter]);
  const count = (s: CredStatus) => CREDS.filter(c => c.status === s).length;
  return (
    <section aria-label="Secure Credentials" className="rounded-2xl border border-[#8B5CFF]/40 bg-black/60 p-4 md:p-5 space-y-3">
      <header>
        <h2 className="text-lg font-bold">🔐 Secure Credentials</h2>
        <p className="text-sm text-white/70">
          Names and status only — values are never shown, stored, or typed here.
          Keys live server-side in Netlify env vars / the Secure Vault. Bots see
          existence and status only, never a value. To add or rotate a key, use
          Netlify or the Secure Vault — never paste a secret into this app or chat.
        </p>
        <p className="text-xs text-white/50">
          Recorded states as of Dec 29, 2026 (dated probes/records), not a live
          check from this screen. {CREDS.length} credentials listed ·{' '}
          {count('CONNECTION_TESTED')} tested · {count('KEY_STORED')} stored ·{' '}
          {count('NOT_STORED')} not stored · {count('BLOCKED')} blocked/held ·{' '}
          {count('PUBLIC_ID')} public ID.
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} aria-label="Search credentials by name or env var" placeholder="Search name or env var…"
          className="min-w-0 flex-1 rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-base" />
        {(['ALL','CONNECTION_TESTED','KEY_STORED','NOT_STORED','BLOCKED','PUBLIC_ID'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-lg border px-2 py-2 text-xs ${filter === s ? 'border-[#8B5CFF] text-white' : 'border-white/15 text-white/60'}`}>{s}</button>
        ))}
      </div>
      <ul className="divide-y divide-white/10">
        {rows.map(c => (
          <li key={c.name} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-semibold">{c.name}</span>
            <code className="text-xs text-white/60">{c.env}</code>
            <span className="text-white/60" aria-label="value hidden">••••••••</span>
            <span className={`rounded border px-1.5 py-0.5 text-[11px] ${BADGE[c.status]}`}>{c.status}</span>
            <span className="text-xs text-white/50">{c.where}</span>
            <span className="w-full text-xs text-white/60">{c.note}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="py-3 text-sm text-white/50">No credentials match.</li>}
      </ul>
      <div className="border-t border-[#8B5CFF]/30 pt-3">
        <h3 className="font-bold">🔌 Hookups / Universal Connector</h3>
        <p className="text-xs text-white/50">
          {HOOKUP_COUNTS.total} connection methods in {HOOKUP_CATEGORIES.length} categories.
          Provider, runtime state and rate limit shown per hookup; limit left is
          UNKNOWN until a dated probe or dashboard reading measures it — never
          invented, never zero for unmeasured. Masked, no secret values, nothing
          to type here. Fallback ends honest NO_DATA. Execution disabled.
        </p>
        <p className="text-xs text-white/50">{HARD_STOP_RULE}</p>
        <p className="text-xs text-white/50">{QUOTA_GUARD_NOTE}</p>
        {HOOKUP_CATEGORIES.map(cat => {
          const catRows = HOOKUP_RUNTIME_ROWS.filter(r => r.category === cat.id &&
            (r.name + r.id + r.categoryLabel + r.providerName + r.providerExamples.join(' ') +
             r.runtimeState + r.rateLimit + r.limitLeft + r.lastProbe)
              .toLowerCase().includes(q.toLowerCase()));
          if (catRows.length === 0) return null;
          return (
            <div key={cat.id} className="pt-2">
              <h4 className="text-sm font-bold">
                {cat.label} <span className="text-white/50">({HOOKUP_COUNTS.byCategory[cat.id]})</span>
              </h4>
              <ul className="divide-y divide-white/10">
                {catRows.map(r => (
                  <li key={r.key} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold">{r.name}</span>
                    <code className="text-xs text-white/60">{r.key}</code>
                    <span className="text-white/60" aria-label="value hidden">••••••••</span>
                    <span className="rounded border border-[#00B7FF]/40 px-1.5 py-0.5 text-[11px] text-[#00B7FF]">{r.runtimeState}</span>
                    <span className="w-full text-xs text-white/60">
                      Provider: {r.providerName}
                      {r.providerExamples.length > 1 && <> · Examples: {r.providerExamples.join(', ')}</>}
                    </span>
                    <span className="w-full text-xs text-white/50">
                      Rate limit: {r.rateLimit} · Limit left: {r.limitLeft} · Last probe: {r.lastProbe}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
};
