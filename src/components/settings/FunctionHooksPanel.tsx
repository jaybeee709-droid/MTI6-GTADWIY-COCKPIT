/* Function Hooks (Lane B): pick a hook family, see every
 * function hook in it, flip the ones that can flip. Plain
 * and big — every button is at least 56px tall with large
 * text, one tap does the thing, choices save on this device.
 *
 * Data is the real audit: FUNCTION_HOOKS_AUDIT from
 * '../../function-hooks-audit' (Lane A). Hook PRESENT /
 * PARTIAL / MISSING describes code in this repo, never a
 * live connection, and the panel says so in plain words.
 *
 * Honest switches: a toggle is a saved preference only. It
 * does not connect a provider, open a socket, sign in, or
 * run anything — execution stays DISABLED. MISSING hooks
 * stay visible, disabled, and labelled NOT BUILT, and are
 * forced off on load and save. */
import { Suspense, lazy, useMemo, useState } from 'react';
const AnSurfacePanel = lazy(() => import('./AnSurfacePanel'));
import {
  FUNCTION_HOOKS_AUDIT,
  HOOK_CATEGORIES,
  type FunctionHookRow,
  type HookCategory,
} from '../../function-hooks-audit';
import {
  PROPER_CONNECTION_CENSUS,
  properConnectionCounts,
  type ProperConnectionVerdict,
} from '../../proper-connection-census';
import { DEX_CEX_FUNCTIONS, dexCexCounts } from '../../dex-cex-screen-functions';
import { UniversalBotExpressionPanel } from './UniversalBotExpressionPanel';
import {
  MASTER_API_DOMAINS, MASTER_PROTECTIONS, masterRegistryCounts,
} from '../../master-universal-api-registry';
import { GuardianApprovalsPanel } from './GuardianApprovalsPanel';
import { WorldCameraRegistryPanel } from './WorldCameraRegistryPanel';
import { LiveVideoPanel } from './LiveVideoPanel';
import { SocialLiveFeedsPanel } from './SocialLiveFeedsPanel';
import { WirelessConnectorsPanel } from './WirelessConnectorsPanel';
import { UniversalConnectorAcquisitionPanel } from './UniversalConnectorAcquisitionPanel';
import { Keyless420Panel } from './Keyless420Panel';
import { ProviderRegistry2100Panel } from './ProviderRegistry2100Panel';
import { DiscoveryStacPanel } from './DiscoveryStacPanel';
import { TileSectionsPanel } from './TileSectionsPanel';
import { TwentyLanesPanel } from './TwentyLanesPanel';
import { FiftyBLanesPanel } from './FiftyBLanesPanel';
import { FiftyDLanesPanel } from './FiftyDLanesPanel';
import { FiftyELanesPanel } from './FiftyELanesPanel';
import { universalProbe, universalRoute, type UniversalRouteResult } from '../../universal-runtime-connect';
import {
  GUARDIAN_PROVIDERS, guardianWorldSummary,
} from '../../guardian-keyless-world';

export const FUNCTION_HOOKS_STORAGE_KEY = 'mti6.function-hooks.v1';
/** Hook toggles are local preferences; they affect no canonical state. */
export const FUNCTION_HOOKS_AFFECTS_CANONICAL = false as const;

export type FunctionHooksState = Record<string, boolean>;

/* A hook can hold a preference only if its code exists.
 * MISSING hooks are always off, whatever was stored. */
const flippable = (row: FunctionHookRow): boolean => row.hook !== 'MISSING';
const defaultOn = (row: FunctionHookRow): boolean => row.hook === 'PRESENT';

function cleanState(raw: unknown): FunctionHooksState {
  const out: FunctionHooksState = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const row of FUNCTION_HOOKS_AUDIT) {
    if (!flippable(row)) continue;
    const v = (raw as Record<string, unknown>)[row.id];
    if (typeof v === 'boolean') out[row.id] = v;
  }
  return out;
}

export function loadFunctionHooks(): FunctionHooksState {
  try {
    const raw = localStorage.getItem(FUNCTION_HOOKS_STORAGE_KEY);
    return cleanState(raw ? JSON.parse(raw) : null);
  } catch {
    return {};
  }
}

export function saveFunctionHooks(state: FunctionHooksState): void {
  localStorage.setItem(FUNCTION_HOOKS_STORAGE_KEY, JSON.stringify(cleanState(state)));
}

/* Audit words, said plainly. */
function hookWord(row: FunctionHookRow): string {
  if (row.hook === 'PRESENT') return 'HOOK BUILT';
  if (row.hook === 'PARTIAL') return 'HOOK PART BUILT';
  return 'NOT BUILT';
}
function connectionWord(row: FunctionHookRow): string {
  if (row.connection === 'LOCAL_ONLY') return 'ON THIS DEVICE ONLY';
  if (row.connection === 'RECORDED_LIVE_NOT_REMEASURED') return 'WORKED BEFORE — NOT RECHECKED';
  return 'NOT CONNECTED';
}

const BG = '#101010';
const ACCENT = '#00B7FF';
const WHITE = '#FFFFFF';

const bigButton: React.CSSProperties = {
  minHeight: 56,
  minWidth: 56,
  padding: '14px 20px',
  fontSize: 20,
  fontWeight: 700,
  lineHeight: 1.25,
  borderRadius: 14,
  border: `2px solid ${ACCENT}`,
  background: BG,
  color: WHITE,
  cursor: 'pointer',
  textAlign: 'left',
};
const chosenButton: React.CSSProperties = { ...bigButton, background: ACCENT, color: BG };

const VERDICT_WORDS: Record<ProperConnectionVerdict, string> = {
  MEASURED_BEFORE_RECHECK: 'WORKED BEFORE — RECHECK',
  CONNECTION_TESTED_DATED_RECHECK: 'TESTED 2026-12-27 — NOT LIVE, RECHECK',
  RATE_LIMITED_HARD_STOP: 'RATE LIMITED 429 — STOPPED, NOT TESTED',
  UPSTREAM_ERROR_NOT_TESTED: 'UPSTREAM ERROR 502 — NOT TESTED',
  KEY_STORED_TEST_NEXT: 'KEY STORED — TEST NEXT',
  WIRED_UNTESTED: 'WIRED — NOT TESTED',
  LOCAL_ONLY: 'ON THIS DEVICE ONLY',
  SEAM_READY_NOT_CONNECTED: 'SEAM READY — NOT CONNECTED',
  BLOCKED_OR_GATED: 'BLOCKED / LOCKED',
};

/* Guardian keyless world (Lane A): the 8 keyless Guardian legs.
 * Read-only list — keyless is not tested live, dated imagery is
 * not live, forecasts/trip updates are predicted. Nothing fetches
 * from this panel; execution stays DISABLED. */
function GuardianKeylessWorld() {
  const s = guardianWorldSummary();
  return (
    <div style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Guardian keyless world — no key needed
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {s.providers} keyless legs (weather, imagery, transit, flights,
        quakes, maps, DeFi). New legs built, not tested live yet:
        {' '}{s.notTestedLive} ready to probe, {s.planOnly} plan-only.
        Dated pictures are not live. Forecasts and train times are
        predicted, not live. If a source says slow down (429), we stop
        that leg and fall to the next one or show NO_DATA.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {GUARDIAN_PROVIDERS.map((r) => (
          <div key={r.id} style={{ border: `2px solid ${ACCENT}`,
            borderRadius: 14, padding: 16, fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {r.label} · {r.newLegState === 'PLAN_ONLY_NOT_TESTED_LIVE'
                ? 'PLAN ONLY — NOT TESTED LIVE' : 'BUILT — NOT TESTED LIVE'}
            </div>
            <div>New: {r.gapFilledHere}</div>
            <div>Already had: {r.existingSeam}</div>
            <div style={{ color: ACCENT }}>{r.attribution}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProperConnectionCensus() {
  const [verdict, setVerdict] = useState<ProperConnectionVerdict | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const rows = PROPER_CONNECTION_CENSUS.filter((r) =>
    (verdict === 'ALL' || r.verdict === verdict) &&
    (!query || `${r.provider} ${r.transports.join(' ')} ${r.status}`
      .toLowerCase().includes(query.toLowerCase())));
  const c = properConnectionCounts();
  return (
    <div style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Every provider — proper connection path
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.total} rows: {c.byVerdict.MEASURED_BEFORE_RECHECK} worked before (recheck owed) ·{' '}
        {c.byVerdict.CONNECTION_TESTED_DATED_RECHECK} connection-tested 2026-12-27 (dated only, not LIVE) ·{' '}
        {c.byVerdict.RATE_LIMITED_HARD_STOP} rate-limited 429 hard stop (not tested) ·{' '}
        {c.byVerdict.UPSTREAM_ERROR_NOT_TESTED} upstream-error 502 (not retried, not tested) ·{' '}
        {c.byVerdict.KEY_STORED_TEST_NEXT} key stored, test next · {c.byVerdict.WIRED_UNTESTED} wired, not tested ·{' '}
        {c.byVerdict.LOCAL_ONLY} on this device only · {c.byVerdict.SEAM_READY_NOT_CONNECTED} seam ready, not connected ·{' '}
        {c.byVerdict.BLOCKED_OR_GATED} blocked/locked. Key stored is not connected.
        Nothing here runs or connects by itself.
      </p>
      <input
        aria-label="Search providers"
        placeholder="Search provider, socket, RPC…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20, borderRadius: 14,
          border: `2px solid ${ACCENT}`, background: BG, color: WHITE,
          padding: '12px 16px', marginBottom: 12, boxSizing: 'border-box' }}
      />
      <div role="group" aria-label="Filter by connection state"
        style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12 }}>
        {(['ALL', ...Object.keys(VERDICT_WORDS)] as const).map((v) => (
          <button key={v} type="button" aria-pressed={verdict === v}
            onClick={() => setVerdict(v as ProperConnectionVerdict | 'ALL')}
            style={{ ...(verdict === v ? chosenButton : bigButton),
              flex: '0 0 auto', textAlign: 'center' }}>
            {v === 'ALL' ? 'ALL' : VERDICT_WORDS[v as ProperConnectionVerdict]}
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 20, fontWeight: 700 }}>
        Showing {rows.length} of {c.total}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((r) => (
          <div key={r.id} style={{ border: `2px solid ${ACCENT}`,
            borderRadius: 14, padding: 16, fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {r.provider} · {VERDICT_WORDS[r.verdict]}
            </div>
            <div>Hookup: {r.transports.join(' + ')} — {r.transportDetail}</div>
            <div>Key home: {r.keyHome.replace(/_/g, ' ')}
              {r.keyEnvNames.length ? ` · env NAME${r.keyEnvNames.length > 1 ? 's' : ''}: ${r.keyEnvNames.join(', ')}` : ''}</div>
            <div>Path: {r.path.join(' → ')}</div>
            <div>Fallback: {r.fallback}</div>
            <div><strong>Next:</strong> {r.nextStep}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DexCexScreenFunctions() {
  const c = dexCexCounts();
  const [area, setArea] = useState<'ALL'|'DEX'|'CEX'|'BOTH'>('ALL');
  const rows = DEX_CEX_FUNCTIONS.filter(f => area === 'ALL' || f.area === area);
  return (
    <section aria-label="DEX and CEX screen functions">
      <h3>DEX + CEX screens — every function, fallback, rate-limit plan</h3>
      <p>{c.total} functions ({c.dex} DEX · {c.cex} CEX · {c.both} both) across {c.screens} screens. Live-capable {c.liveCapable}, recorded live {c.recordedLive}, key stored {c.keyStored}, not connected {c.notConnected}, gated {c.gated}. Execution DISABLED — observe/prepare only.</p>
      <div>{(['ALL','DEX','CEX','BOTH'] as const).map(a => (
        <button key={a} type="button" aria-pressed={area===a} onClick={() => setArea(a)} style={{minHeight:56,padding:'0 16px'}}>{a}</button>))}
      </div>
      {rows.map(f => (
        <article key={f.id}>
          <strong>{f.area} · {f.need}</strong> — {f.state}<br/>
          Screens: {f.screens.join(', ')}<br/>
          Primary: {f.primary}. Fallback: {f.fallbacks.join(' → ')}<br/>
          {f.nearLimit}<br/><em>{f.truth}</em>
        </article>))}
    </section>
  );
}
const MASTER_STATE_WORDS: Record<string, string> = {
  RECORDED_LIVE: 'WORKED BEFORE — RECHECK',
  CONNECTION_TESTED: 'TESTED 2026-12-27 — NOT LIVE, RECHECK',
  RATE_LIMITED: 'RATE LIMITED 429 — STOPPED, NOT TESTED',
  UPSTREAM_ERROR: 'UPSTREAM ERROR 502 — NOT TESTED',
  KEY_STORED: 'KEY STORED — NOT CONNECTED',
  CONFIGURED_UNTESTED: 'WIRED — NOT TESTED',
  WIRED_KEYLESS_UNTESTED: 'WIRED KEYLESS — NOT TESTED',
  LOCAL_ONLY: 'ON THIS DEVICE ONLY',
  NOT_CONNECTED: 'NOT CONNECTED',
  CANDIDATE_NOT_CONNECTED: 'CANDIDATE — NOT CONNECTED',
  DEAD_DO_NOT_GET: 'DEAD — DO NOT GET',
  SKIP_DELIBERATE: 'SKIP',
  GATED_OWNER_RULING: 'NEEDS YOUR RULING',
};

function MasterUniversalRegistry() {
  const c = masterRegistryCounts();
  const [query, setQuery] = useState('');
  const rows = MASTER_API_DOMAINS.filter((d) => !query ||
    `${d.label} ${d.screens.join(' ')} ${d.chain.map((l) => l.provider).join(' ')}`
      .toLowerCase().includes(query.toLowerCase()));
  return (
    <section aria-label="Master universal API registry" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Master API registry — every screen, fallback behind each provider
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.domains} capability areas · {c.chainLegs} provider legs · all{' '}
        {c.screensCovered} of {c.screensTotal} main screens · {c.censusRows}{' '}
        census rows placed · {c.fallbackLanes} fallback lanes · {c.hookupTypes}{' '}
        hookup types. Candidate means not connected. Key stored is not
        connected. At 80% of a limit the next provider takes over before the
        limit hits; a 429 hard-stops that provider. Execution DISABLED.
      </p>
      <input
        aria-label="Search master registry"
        placeholder="Search area, screen, provider…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20, borderRadius: 14,
          border: `2px solid ${ACCENT}`, background: BG, color: WHITE,
          padding: '12px 16px', marginBottom: 12, boxSizing: 'border-box' }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((d) => (
          <div key={d.id} style={{ border: `2px solid ${ACCENT}`,
            borderRadius: 14, padding: 16, fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>{d.label}</div>
            <div>Screens: {d.screens.join(', ')}
              {d.surfaces.length ? ` · ${d.surfaces.join(', ')}` : ''}</div>
            <div>Hookups: {d.connectionMethods.join(' · ')}</div>
            <div>Chain: {d.chain.map((l) =>
              `${l.provider} (${MASTER_STATE_WORDS[l.state] ?? l.state})`,
            ).join(' → ')}</div>
            <div>Local fallback: {d.localFallback} Floor: {d.floor}.</div>
            <div><em>{d.truth}</em></div>
          </div>
        ))}
      </div>
      <h4 style={{ fontSize: 22, margin: '20px 0 8px' }}>Protections</h4>
      {MASTER_PROTECTIONS.map((p) => (
        <div key={p.id} style={{ fontSize: 17, lineHeight: 1.45, marginBottom: 8 }}>
          <strong>{p.label} — {p.state.replace(/_/g, ' ')}</strong>. {p.note}
        </div>
      ))}
    </section>
  );
}

function UniversalRuntimeConnect() {
  const [domain, setDomain] = useState(MASTER_API_DOMAINS[0].id);
  const [result, setResult] = useState<UniversalRouteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (probe: boolean) => {
    setBusy(true);
    try { setResult(probe ? await universalProbe(domain) : await universalRoute(domain)); }
    finally { setBusy(false); }
  };
  return (
    <section aria-label="Universal runtime connect" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Universal runtime — providers connect through the gateway, fallback behind each
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        Pick an area, tap once. The gateway tries each provider in order
        (read/catalog only — no inference, sessions or credits) and names who
        answered, or says NO DATA / NOT CONNECTED plain. Key stored is not
        connected until a dated test answers.
      </p>
      <select aria-label="Universal capability area" value={domain}
        onChange={(e) => setDomain(e.target.value)}
        style={{ width: '100%', minHeight: 60, fontSize: 20, borderRadius: 14,
          border: `2px solid ${ACCENT}`, background: BG, color: WHITE,
          padding: '12px 16px', marginBottom: 12, boxSizing: 'border-box' }}>
        {MASTER_API_DOMAINS.map((d) => (
          <option key={d.id} value={d.id}>{d.label}</option>
        ))}
      </select>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button type="button" disabled={busy} onClick={() => run(true)}
          style={{ ...bigButton, flex: '1 1 200px' }}>
          {busy ? 'Testing…' : 'Dated test'}
        </button>
        <button type="button" disabled={busy} onClick={() => run(false)}
          style={{ ...bigButton, flex: '1 1 200px' }}>
          {busy ? 'Routing…' : 'Route read'}
        </button>
      </div>
      {result ? (
        <div aria-live="polite" style={{ border: `2px solid ${ACCENT}`,
          borderRadius: 14, padding: 16, fontSize: 17, lineHeight: 1.45, marginTop: 12 }}>
          <div style={{ fontSize: 21, fontWeight: 800 }}>
            {result.answeredBy
              ? `Answered by ${result.answeredBy} (${result.dated})`
              : `No provider answered — ${result.floor ?? 'NOT_CONNECTED'} (${result.dated})`}
          </div>
          <div>{result.attempts.map((a) =>
            `${a.provider}: ${a.outcome.replace(/_/g, ' ')}`).join(' → ')}</div>
          <div><em>{result.note}</em></div>
        </div>
      ) : null}
    </section>
  );
}

export function FunctionHooksPanel() {
  const [choices, setChoices] = useState<FunctionHooksState>(() => loadFunctionHooks());
  const [category, setCategory] = useState<HookCategory>(HOOK_CATEGORIES[0]);
  const [saved, setSaved] = useState(false);

  const rows = useMemo(
    () => FUNCTION_HOOKS_AUDIT.filter((r) => r.category === category),
    [category],
  );
  const hookOn = (row: FunctionHookRow): boolean =>
    flippable(row) && (choices[row.id] ?? defaultOn(row));
  const onCount = rows.filter(hookOn).length;

  const flipHook = (row: FunctionHookRow) => {
    if (!flippable(row)) return;
    const next = { ...choices, [row.id]: !hookOn(row) };
    setChoices(next);
    try {
      saveFunctionHooks(next);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  return (
    <section aria-label="Function hooks" style={{ background: BG, color: WHITE, padding: 20, borderRadius: 16 }}>
      <h2 style={{ fontSize: 28, margin: '0 0 8px' }}>Function Hooks</h2>
      <p style={{ fontSize: 18, margin: '0 0 16px' }}>
        Every hook the app has, family by family. A switch saves your choice on this
        device only — it does not connect anything or run anything. Built does not mean
        connected.
      </p>

      {/* Pick a hook family: big buttons in a sideways-scrolling row. */}
      <div
        role="group"
        aria-label="Choose a hook family"
        style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12, WebkitOverflowScrolling: 'touch' }}
      >
        {HOOK_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
            style={{ ...(c === category ? chosenButton : bigButton), flex: '0 0 auto', textAlign: 'center' }}
          >
            {c}
          </button>
        ))}
      </div>

      <p aria-live="polite" style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 20px' }}>
        NOW: {category} · {onCount} of {rows.length} hooks on{saved ? ' · Saved' : ''}
      </p>

      <h3 style={{ fontSize: 24, margin: '0 0 12px' }}>{category} hooks</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((row) => {
          const blocked = !flippable(row);
          const on = hookOn(row);
          return (
            <button
              key={row.id}
              type="button"
              aria-pressed={on}
              disabled={blocked}
              onClick={() => flipHook(row)}
              style={{
                ...bigButton,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                opacity: blocked ? 0.55 : 1,
                cursor: blocked ? 'not-allowed' : 'pointer',
              }}
            >
              <span>
                <span style={{ display: 'block' }}>{row.fn}</span>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 400, color: blocked ? ACCENT : WHITE }}>
                  {hookWord(row)} · {connectionWord(row)}
                </span>
                {row.missing ? (
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 400 }}>
                    Still missing: {row.missing}
                  </span>
                ) : null}
              </span>
              <span
                aria-hidden="true"
                style={{
                  flex: '0 0 auto',
                  minWidth: 72,
                  textAlign: 'center',
                  padding: '10px 14px',
                  borderRadius: 999,
                  border: `2px solid ${ACCENT}`,
                  background: on ? ACCENT : BG,
                  color: on ? BG : WHITE,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {blocked ? '—' : on ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
        {rows.length === 0 ? (
          <p style={{ fontSize: 20, margin: 0 }}>No hooks in this family yet.</p>
        ) : null}
      </div>
      <GuardianKeylessWorld />
      <UniversalRuntimeConnect />
      <UniversalConnectorAcquisitionPanel />
      <Keyless420Panel />
      <ProviderRegistry2100Panel />
      <DiscoveryStacPanel />
      <MasterUniversalRegistry />
      <GuardianApprovalsPanel />
      <ProperConnectionCensus />
      <DexCexScreenFunctions />
      <UniversalBotExpressionPanel />
      <LiveVideoPanel />
      <SocialLiveFeedsPanel />
      <WirelessConnectorsPanel />
      <WorldCameraRegistryPanel />
      <TileSectionsPanel />
      <TwentyLanesPanel />
      <Suspense fallback={null}><AnSurfacePanel /></Suspense>
      <FiftyBLanesPanel />
      <FiftyDLanesPanel />
      <FiftyELanesPanel />
    </section>
  );
}

export default FunctionHooksPanel;
