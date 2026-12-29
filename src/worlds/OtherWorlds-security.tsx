// Split from src/worlds/OtherWorlds.tsx (v266): SecurityWorld — move-only, no behaviour change.
import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Bot,
  Key,
  Lock,
  Power,
  Shield,
  Smartphone,
} from 'lucide-react';
import {
  ALERT_SEVERITIES,
  ALERT_TRANSITIONS,
  EVIDENCE_KINDS,
  SECURITY_DOMAINS,
  addEvidence,
  alertCounts,
  assignAngelToAlert,
  isVerifiedActiveAlert as isCanonicalRedAlert,
  unassignAngelFromAlert,
  alertVisibility,
  createAlert,
  loadAngelStore,
  openHoldFor,
  placeHold,
  recordedEvidence,
  releaseHold,
  remediationPlan,
  transitionAlert,
  type AlertState,
  type EvidenceKind,
} from '../angel-security';
import { ANGEL_REGISTRY, angelRosterSummary } from '../angel-registry';
import {
  PROXY_ACTIONS,
  PROXY_ENV_NAMES,
  PROXY_METHOD,
  PROXY_PROVIDERS,
} from '../security-posture-data';
import { RESOURCE_PROVIDERS } from '../resource-catalog-data';
import {
  CBOM_ENTRIES,
  CRYPTO_LAYER_DESCRIPTOR,
  CURRENT_ALGORITHMS,
  PQC_ALGORITHM_SLOTS,
  PQC_READINESS,
  cbomCounts,
} from '../security';

/* ============================================================================
 * 4. SecurityWorld — structure kept; every claimed fact replaced with an
 * honest state. No key count, encryption claim, incident count, audit
 * entry, device, or permission is asserted without a live source.
 * ============================================================================ */
const SEC_TABS = [
  'Security Dashboard',
  'Permissions',
  'Audit Logs',
  'Bot Permissions',
  'Devices',
  'Privacy',
] as const;
type SecTab = (typeof SEC_TABS)[number];

export const SecurityWorld: React.FC = () => {
  const [tab, setTab] = useState<SecTab>('Security Dashboard');
  const [killSwitches, setKillSwitches] = useState<Record<string, boolean>>({
    allExecution: false,
    railATransfer: true,
    botAutonomy: false,
  });
  // Angel Security (v153) — canonical alert store
  // (mti6_angel_security_v1). Owner intake + lifecycle only;
  // there are no detectors behind this surface.
  const [angelStore, setAngelStore] = useState(() => loadAngelStore());
  const [alertDomain, setAlertDomain] = useState<string>(SECURITY_DOMAINS[0].id);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertSystem, setAlertSystem] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<string>('UNKNOWN');
  const [alertMsg, setAlertMsg] = useState('');
  const [evidenceDraft, setEvidenceDraft] = useState<Record<string, { kind: EvidenceKind; summary: string; source: string }>>({});
  const counts = alertCounts(angelStore.alerts);
  // API connections (v170) — live configured state read from the
  // gateway itself (gateway.status reports env PRESENCE only,
  // never a value). When the gateway can't be reached from here
  // (e.g. a local preview with no functions), the panel says so
  // instead of guessing a state.
  const [gatewayState, setGatewayState] = useState<{
    state: 'checking' | 'ok' | 'unreachable';
    configured: Record<string, boolean>;
  }>({ state: 'checking', configured: {} });
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch('/api/mti6', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'gateway.status' }),
        });
        const env = (await res.json().catch(() => null)) as
          | { ok?: boolean; data?: { providersConfigured?: Record<string, boolean> } }
          | null;
        if (!live) return;
        if (env?.ok && env.data?.providersConfigured) {
          setGatewayState({ state: 'ok', configured: env.data.providersConfigured });
        } else {
          setGatewayState({ state: 'unreachable', configured: {} });
        }
      } catch {
        if (live) setGatewayState({ state: 'unreachable', configured: {} });
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  const doCreateAlert = () => {
    const res = createAlert(angelStore, {
      domain: alertDomain,
      title: alertTitle,
      description: alertDesc,
      affectedSystem: alertSystem,
      severity: alertSeverity,
    });
    if (res.error) return setAlertMsg(res.error);
    setAngelStore(res.store);
    setAlertTitle('');
    setAlertDesc('');
    setAlertSystem('');
    setAlertMsg('');
  };
  const doTransitionAlert = (id: string, to: AlertState) => {
    const res = transitionAlert(angelStore, id, to);
    if (res.error) return setAlertMsg(res.error);
    setAngelStore(res.store);
    setAlertMsg('');
  };
  const doAddEvidence = (id: string) => {
    const draft = evidenceDraft[id] ?? { kind: 'OWNER_OBSERVATION' as EvidenceKind, summary: '', source: '' };
    const res = addEvidence(angelStore, id, draft);
    if (res.error) return setAlertMsg(res.error);
    setAngelStore(res.store);
    setEvidenceDraft((prev) => ({ ...prev, [id]: { kind: draft.kind, summary: '', source: '' } }));
    setAlertMsg('');
  };
  const doAssignAngel = (id: string, angelId: string) => {
    const res = angelId ? assignAngelToAlert(angelStore, id, angelId) : unassignAngelFromAlert(angelStore, id);
    if (res.error) return setAlertMsg(res.error);
    setAngelStore(res.store);
    setAlertMsg('');
  };
  const doToggleHold = (id: string) => {
    const res = openHoldFor(angelStore, id)
      ? releaseHold(angelStore, id)
      : placeHold(angelStore, id, 'Owner hold while evidence is gathered');
    if (res.error) return setAlertMsg(res.error);
    setAngelStore(res.store);
    setAlertMsg('');
  };

  const toggleSwitch = (key: string) => {
    setKillSwitches((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/35">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Security World &amp; Governance</h2>
            <p className="text-xs text-[#B8B8B8]">
              Security Dashboard, Permissions, Audit Logs, Bot Permissions, Devices, Privacy &amp; Emergency Kill Switches
            </p>
            <p className="text-xs text-[#B8B8B8] mt-0.5">
              Execution is DISABLED by design. Security state below is NOT_CONNECTED / NO_DATA unless a live
              source is attached.
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          {SEC_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`min-h-[44px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === t
                  ? 'bg-[#00B7FF] text-black font-semibold'
                  : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Emergency Kill Switches — amber caution; red is verified-active alerts only */}
      <div
        className="rounded-2xl border p-5"
        style={{
          backgroundColor: 'rgba(255, 176, 32, 0.08)',
          borderColor: '#FFB020',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <AlertOctagon className="h-5 w-5 text-[#FFB020]" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFB020]">
            Emergency Kill Switches — NOT_WIRED
          </h3>
          <div className="text-[11px] text-[#B8B8B8]">These switches are not wired to any halt state yet (server kill switch: MTI6_BOT_HALT). Toggling changes nothing outside this panel.</div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { key: 'allExecution', label: 'Halt All Order Execution', desc: 'Execution is already disabled by design' },
            { key: 'railATransfer', label: 'Lock RAIL-A USD/JPY', desc: 'Enforce Read-Only on RAIL-A' },
            { key: 'botAutonomy', label: 'Revoke Bot Autonomy', desc: 'The in-page runtime runs research/check executors only — it holds no financial authority' },
          ].map((sw) => {
            const engaged = killSwitches[sw.key];
            return (
              <div key={sw.key} className="flex items-center justify-between rounded-xl border border-[#FFB020]/40 bg-[#101010] p-3.5">
                <div>
                  <div className="text-xs font-semibold text-white">{sw.label}</div>
                  <div className="text-[11px] text-[#B8B8B8]">{sw.desc}</div>
                </div>
                <button
                  onClick={() => toggleSwitch(sw.key)}
                  className={`flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                    engaged
                      ? 'bg-[#FFB020] text-white'
                      : 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/40 hover:bg-[#FFB020]/25'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {engaged ? 'ENGAGED (NOT_WIRED)' : 'ARMED (NOT_WIRED)'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Security Section */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 text-xs">
        <div className="text-sm font-semibold mb-3">{tab}</div>
        {tab === 'Security Dashboard' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#151515] p-3.5">Hardware Keys: <strong>NO_DATA</strong></div>
            <div className="rounded-xl bg-[#151515] p-3.5">Session Encryption: <strong>NO_DATA</strong></div>
            <div className="rounded-xl bg-[#151515] p-3.5">Active Incidents: <strong>NO_DATA</strong></div>
          </div>
        )}
        {tab === 'Permissions' && (
          <div className="flex items-center gap-2 text-[#B8B8B8]">
            <Key className="h-4 w-4 text-[#00B7FF]" /> Permissions: NO_DATA — no role or multi-sig state is claimed without a live source.
          </div>
        )}
        {tab === 'Audit Logs' && (
          <div className="text-[#B8B8B8]">Server audit: NOT_CONNECTED (gateway security decisions log to Netlify function logs, hash-chained per instance). Local hash-chained audit trail exists on this device (Settings/Bot Operations views); its count is not claimed here.</div>
        )}
        {tab === 'Bot Permissions' && (
          <div className="flex items-center gap-2 text-[#B8B8B8]">
            <Bot className="h-4 w-4 text-[#8B5CFF]" /> Bot permissions: the in-page runtime runs research/check executors only, while the app is open; financial execution is disabled by design.
          </div>
        )}
        {tab === 'Devices' && (
          <div className="flex items-center gap-2 text-[#B8B8B8]">
            <Smartphone className="h-4 w-4 text-[#00B7FF]" /> Devices: NO_DATA — no trusted device is claimed.
          </div>
        )}
        {tab === 'Privacy' && (
          <div className="flex items-center gap-2 text-[#B8B8B8]">
            <Lock className="h-4 w-4 text-[#B8B8B8]" /> Privacy: NO_DATA — no telemetry mode is claimed.
          </div>
        )}
      </div>

      {/* ANGEL SECURITY (v153) — owner alert intake + lifecycle over
          the canonical store. No detectors: an alert exists only
          because the owner recorded it. New alerts start at
          DETECTED; transitions follow the canonical allowlist only,
          with the owner as the recorded actor. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#FFB020]">ANGEL SECURITY — OWNER ALERT INTAKE &amp; LIFECYCLE</span>
          <span className="font-mono text-[11px] text-[#B8B8B8]">
            ALERTS RECORDED: {angelStore.alerts.length}
            {Object.entries(counts).map(([s, n]) => ` · ${s}: ${n}`).join('')}
            {' '}· DETECTORS: NONE CONNECTED
          </span>
        </div>

        <div className="grid gap-2 md:grid-cols-2">
          <select
            value={alertDomain}
            onChange={(e) => setAlertDomain(e.target.value)}
            aria-label="Alert domain"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#FFB020]"
          >
            {SECURITY_DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <select
            value={alertSeverity}
            onChange={(e) => setAlertSeverity(e.target.value)}
            aria-label="Alert severity"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#FFB020]"
          >
            {ALERT_SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            value={alertTitle}
            onChange={(e) => setAlertTitle(e.target.value)}
            placeholder="Alert title (required)"
            aria-label="Alert title"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#FFB020]"
          />
          <input
            value={alertSystem}
            onChange={(e) => setAlertSystem(e.target.value)}
            placeholder="Affected system (required) — e.g. wallet, star, crypto-world"
            aria-label="Affected system"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#FFB020]"
          />
          <input
            value={alertDesc}
            onChange={(e) => setAlertDesc(e.target.value)}
            placeholder="Description (required) — what was observed, in words"
            aria-label="Alert description"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#FFB020] md:col-span-2"
          />
        </div>
        <button
          type="button"
          onClick={doCreateAlert}
          className="flex min-h-[44px] items-center rounded-lg bg-[#FFB020] px-4 text-xs font-semibold text-black"
        >
          RECORD ALERT AT DETECTED
        </button>
        {alertMsg && <p className="font-mono text-[11px] text-[#FFB020]">{alertMsg}</p>}

        {angelStore.alerts.length === 0 ? (
          <p className="font-mono text-[11px] text-[#B8B8B8]">
            NO ALERTS RECORDED — THE REGISTER IS EMPTY, NOT CLEAR. NO DETECTOR RUNS BEHIND THIS
            SURFACE, SO NOTHING IS INVENTED TO FILL IT.
          </p>
        ) : (
          <div className="space-y-2">
            {angelStore.alerts.map((a) => (
              <div key={a.id} data-severity={a.severity} className={`mti6-alert-card rounded-lg border bg-[#050505] p-3 space-y-1.5 ${isCanonicalRedAlert(a) ? 'border-[#FF3B30]' : 'border-white/10'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{a.title}</span>
                  <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[11px] text-white">
                    {a.state} · {a.severity}
                  </span>
                </div>
                <p className="text-[11px] text-[#B8B8B8]">{a.description}</p>
                <p className="font-mono text-[11px] text-[#B8B8B8]">
                  {SECURITY_DOMAINS.find((d) => d.id === a.domain)?.label ?? a.domain} · SYSTEM {a.affectedSystem} ·
                  SOURCE {a.source} · DETECTED {a.detectedAt.slice(0, 10)} · {a.history.length} HISTORY ENTRIES ·{' '}
                  {alertVisibility(a).visibility} — {alertVisibility(a).reason}
                  {openHoldFor(angelStore, a.id) ? ' · ON HOLD (RAPHAEL)' : ''}
                </p>
                {recordedEvidence(a).length === 0 ? (
                  <p className="font-mono text-[11px] text-[#FFB020]">
                    NO EVIDENCE RECORDED — CONFIRMED/ACTIVE ARE EVIDENCE-GATED; THIS ALERT STAYS RECORD-ONLY.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {recordedEvidence(a).map((e) => (
                      <p key={e.id} className="font-mono text-[11px] text-[#B8B8B8]">
                        EVIDENCE {e.kind} · {e.summary} · SOURCE {e.source} · {e.recordedAt.slice(0, 10)}
                      </p>
                    ))}
                  </div>
                )}
                <div className="grid gap-1.5 md:grid-cols-[auto_1fr_1fr_auto]">
                  <select
                    value={(evidenceDraft[a.id]?.kind ?? 'OWNER_OBSERVATION') as EvidenceKind}
                    onChange={(e) =>
                      setEvidenceDraft((prev) => ({
                        ...prev,
                        [a.id]: { kind: e.target.value as EvidenceKind, summary: prev[a.id]?.summary ?? '', source: prev[a.id]?.source ?? '' },
                      }))
                    }
                    aria-label="Evidence kind"
                    className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2 text-[11px] text-white outline-none focus:border-[#FFB020]"
                  >
                    {EVIDENCE_KINDS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                  <input
                    value={evidenceDraft[a.id]?.summary ?? ''}
                    onChange={(e) =>
                      setEvidenceDraft((prev) => ({
                        ...prev,
                        [a.id]: { kind: prev[a.id]?.kind ?? 'OWNER_OBSERVATION', summary: e.target.value, source: prev[a.id]?.source ?? '' },
                      }))
                    }
                    placeholder="Evidence summary — what it shows (never a secret)"
                    aria-label="Evidence summary"
                    className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2.5 text-[11px] text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#FFB020]"
                  />
                  <input
                    value={evidenceDraft[a.id]?.source ?? ''}
                    onChange={(e) =>
                      setEvidenceDraft((prev) => ({
                        ...prev,
                        [a.id]: { kind: prev[a.id]?.kind ?? 'OWNER_OBSERVATION', summary: prev[a.id]?.summary ?? '', source: e.target.value },
                      }))
                    }
                    placeholder="Evidence source (required)"
                    aria-label="Evidence source"
                    className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2.5 text-[11px] text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#FFB020]"
                  />
                  <button
                    type="button"
                    onClick={() => doAddEvidence(a.id)}
                    className="flex min-h-[44px] items-center rounded border border-white/15 px-2.5 font-mono text-[11px] text-white hover:border-[#FFB020]"
                  >
                    RECORD EVIDENCE
                  </button>
                </div>
                <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                  SAFE REMEDIATION PLAN (PREPARE-ONLY): {remediationPlan(a).map((r) => r.label).join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="font-mono text-[11px] text-[#B8B8B8]">
                    ANGEL ASSIGNMENT ({angelRosterSummary().assignable} assignable; assignment never moves state)
                    <select
                      value={a.assignedAngelId ?? ''}
                      onChange={(e) => doAssignAngel(a.id, e.target.value)}
                      aria-label={`Assign Angel to ${a.title}`}
                      className="ml-2 min-h-[44px] rounded-lg border border-[#8B5CFF]/50 bg-[#050505] px-2 text-[11px] text-white outline-none focus:border-[#8B5CFF]"
                    >
                      <option value="">UNASSIGNED</option>
                      {ANGEL_REGISTRY.filter((g) => g.canBeAssigned).map((g) => (
                        <option key={g.id} value={g.id}>{g.name}{g.alias ? ` (${g.alias})` : ''} — {g.sourceReference ?? 'source UNKNOWN'}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => doToggleHold(a.id)}
                    className="flex min-h-[44px] items-center rounded border border-white/15 px-2.5 font-mono text-[11px] text-[#B8B8B8] hover:text-white"
                  >
                    {openHoldFor(angelStore, a.id) ? 'RELEASE HOLD' : 'PLACE HOLD (RAPHAEL)'}
                  </button>
                  {ALERT_TRANSITIONS[a.state].map((to) => (
                    <button
                      key={to}
                      type="button"
                      onClick={() => doTransitionAlert(a.id, to)}
                      className="flex min-h-[44px] items-center rounded border border-white/15 px-2.5 font-mono text-[11px] text-[#B8B8B8] hover:text-white"
                    >
                      → {to}
                    </button>
                  ))}
                  {ALERT_TRANSITIONS[a.state].length === 0 && (
                    <span className="font-mono text-[11px] text-[#B8B8B8]">TERMINAL — NO FURTHER TRANSITIONS</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          ALERTS ARE OWNER RECORDS WITH PROVENANCE (SOURCE + DETECTED-AT). THERE IS NO DISMISSED
          STATE AND NO SHORTCUT PAST VERIFYING AND CONFIRMED. THE MAP TURNS RED ONLY FOR A
          VERIFIED ACTIVE ALERT (CONFIRMED HISTORY + EVIDENCE RECORDED) — AN EMPTY REGISTER CLAIMS NOTHING.
        </p>
      </div>

      {/* API CONNECTIONS — THE PIPELINES (v170). Every provider
          the platform can use, what it unlocks, the NAME of the
          server variable that holds its key, and its LIVE
          configured state from the gateway. Values are never
          shown, never typed here, and never stored in the app —
          the owner adds them in Netlify; the gateway reports
          presence only. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#00B7FF]">API CONNECTIONS — THE PIPELINES</span>
          <span className="font-mono text-[11px] text-[#B8B8B8]">
            {gatewayState.state === 'checking'
              ? 'CHECKING THE GATEWAY…'
              : gatewayState.state === 'ok'
                ? 'LIVE FROM GATEWAY.STATUS'
                : 'GATEWAY UNREACHABLE FROM HERE — STATE NOT GUESSED'}
          </span>
        </div>
        {[
          { id: 'star', name: 'STAR BRAIN (OPENROUTER)', unlocks: "STAR's live model answers, grounded in the platform's records", env: 'MTI6_STAR_API_KEY', cost: 'FREE_WITH_LIMITS' },
          { id: 'transitland', name: 'TRANSITLAND', unlocks: 'Transit stops + departures on the World Map', env: 'TRANSITLAND_API_KEY', cost: 'FREE_WITH_LIMITS' },
          { id: 'coingecko', name: 'COINGECKO (DEMO KEY)', unlocks: 'Keyed price pipeline through the gateway — higher limits; prices also flow keyless at public limits', env: 'MTI6_COINGECKO_API_KEY / COINGECKO_API_KEY', cost: 'FREE_WITH_LIMITS' },
          { id: 'geoapify', name: 'GEOAPIFY', unlocks: 'Geocoding primary — GO TO PLACE on the World Map', env: 'MTI6_GEOAPIFY_KEY', cost: 'FREE_WITH_LIMITS' },
          { id: 'locationiq', name: 'LOCATIONIQ', unlocks: 'Geocoding fallback in the same chain', env: 'MTI6_LOCATIONIQ_KEY', cost: 'FREE_WITH_LIMITS' },
        ].map((p) => {
          const configured = gatewayState.configured[p.id];
          return (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/10 bg-[#050505] px-3 py-2">
              <div>
                <p className="font-mono text-[11px] text-white">{p.name}</p>
                <p className="font-mono text-[11px] text-[#B8B8B8]">
                  {p.unlocks} · ENV: {p.env} · {p.cost}
                </p>
              </div>
              <span
                className="rounded border px-2 py-0.5 font-mono text-[11px]"
                style={{
                  color: gatewayState.state !== 'ok' ? '#C8CFD8' : configured ? '#00B7FF' : '#FFB020',
                  borderColor: 'rgba(255,255,255,0.15)',
                }}
              >
                {gatewayState.state !== 'ok' ? 'STATE UNKNOWN HERE' : configured ? 'KEY PRESENT ON SERVER' : 'NOT SET — OWNER ADDS IN NETLIFY'}
              </span>
            </div>
          );
        })}
        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          HELD, NOT WIRED: MOBILITY DATABASE (REFRESH TOKEN IN THE OWNER'S ACCOUNT), HUGGING FACE
          (A FRESH TOKEN IS AN OWNER STEP), OPENAI (BILLING DECISION PENDING). PLANNED ONLY:
          MAPBOX / MAPTILER / CESIUM ION — REGISTERED AS CANDIDATES, NEVER CALLED. NOTHING
          AUTO-CONNECTS AND NOTHING IS PURCHASED.
        </p>
      </div>

      {/* PLATFORM SECURITY POSTURE (v154) — facts generated
          mechanically from the proxy source itself (its declared
          allowlist, providers, and the NAMES of the env vars it
          reads) plus credential-custody counts derived from the
          governed source catalog. No value is shown anywhere: a
          secret's existence and custody are the record, never the
          secret. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#00B7FF]">PLATFORM SECURITY POSTURE</span>
          <span className="font-mono text-[11px] text-[#B8B8B8]">DERIVED FROM THE PROXY SOURCE + GOVERNED CATALOG</span>
        </div>
        <div className="space-y-1.5 font-mono text-[11px] text-[#B8B8B8]">
          <p>
            PROXY GATEWAY: {PROXY_METHOD}-ONLY · ALLOWLIST {PROXY_ACTIONS.length} ACTIONS —{' '}
            {PROXY_ACTIONS.join(' · ')}. ANY ACTION NOT LISTED IS REJECTED BEFORE ANY UPSTREAM CODE RUNS.
          </p>
          <p>PROVIDERS BEHIND THE PROXY: {PROXY_PROVIDERS.join(' · ').toUpperCase()}</p>
          <p>
            SECRET CUSTODY: THE PROXY READS {PROXY_ENV_NAMES.length} ENVIRONMENT VARIABLES BY NAME —{' '}
            {PROXY_ENV_NAMES.join(' · ')}. VALUES LIVE ONLY IN THE NETLIFY ENVIRONMENT: NEVER IN THIS
            REPOSITORY, THE FRONTEND, OR ANY RECORD.
          </p>
          <p>
            CATALOG CREDENTIAL STATES (GOVERNED SOURCES):{' '}
            {Object.entries(
              RESOURCE_PROVIDERS.reduce<Record<string, number>>((acc, p) => {
                acc[p.credentialState] = (acc[p.credentialState] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .map(([k, n]) => `${k} ${n}`)
              .join(' · ')}
          </p>
          <p>
            EXECUTION BOUNDARY: FINANCIAL EXECUTION IS DISABLED BY DESIGN AT EVERY SURFACE. THE
            CAPABILITY LADDER ENDS AT OWNER APPROVAL — THE EXECUTE RUNG DOES NOT RUN.
          </p>
        </div>
        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          THIS PANEL READS THE PLATFORM'S OWN DECLARED FACTS. IT IS NOT A SCAN RESULT AND NOT A
          MONITOR: IT CLAIMS NO DETECTION, NO PENETRATION TEST, AND NO LIVE SECURITY FEED.
        </p>
      </div>

      {/* CRYPTOGRAPHY CENTER (PQC Phase 1, 2026-12-03) — architecture
          only. Active algorithms, key inventory, PQC readiness, hybrid
          status, migration progress, all read from the CBOM registry
          (src/security/cbom.ts) and the Crypto Layer descriptors
          (src/security/crypto-layer.ts). Nothing here encrypts, signs,
          or verifies: the Crypto Layer is NOT wired into any call
          path, and anything not implemented is labelled
          "Not Implemented Yet". Secret NAMES only, never values. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-mono text-xs text-[#00B7FF]">
            <Key className="h-4 w-4" /> CRYPTOGRAPHY CENTER — PQC PHASE 1 (ARCHITECTURE ONLY)
          </span>
          <span className="font-mono text-[11px] text-[#B8B8B8]">
            LAYER {CRYPTO_LAYER_DESCRIPTOR.version.toUpperCase()} ·{' '}
            {CRYPTO_LAYER_DESCRIPTOR.wired ? 'WIRED' : 'NOT WIRED INTO ANY CALL PATH'}
          </span>
        </div>

        <div className="space-y-1.5 font-mono text-[11px] text-[#B8B8B8]">
          <p>
            ACTIVE ALGORITHMS:{' '}
            {CURRENT_ALGORITHMS.map((a) => `${a.id} (${a.status})`).join(' · ')}
          </p>
          <p>
            PQC READINESS: {PQC_READINESS.algorithms} · HYBRID STATUS:{' '}
            {CRYPTO_LAYER_DESCRIPTOR.hybrid.status === 'NOT_IMPLEMENTED'
              ? 'NOT IMPLEMENTED YET'
              : CRYPTO_LAYER_DESCRIPTOR.hybrid.status}{' '}
            ({CRYPTO_LAYER_DESCRIPTOR.hybrid.classical} + {CRYPTO_LAYER_DESCRIPTOR.hybrid.pqc}) ·
            MIGRATION: {CRYPTO_LAYER_DESCRIPTOR.migration.state.replace('_', ' ')} ·{' '}
            {CRYPTO_LAYER_DESCRIPTOR.migration.note}
          </p>
          <p>
            KEY INVENTORY: {cbomCounts().ACTIVE} ACTIVE · {cbomCounts().NOT_IMPLEMENTED} NOT
            IMPLEMENTED YET · {cbomCounts().NOT_DEPLOYED} NOT DEPLOYED · {cbomCounts().NONE_IN_APP}{' '}
            NONE IN APP — {CBOM_ENTRIES.length} ENTRIES TOTAL. WALLET SIGNING KEYS: NONE IN APP —
            SIGNING HAPPENS ONLY INSIDE THE USER'S EXTERNAL WALLET; STAR AND TRIBE BOTS NEVER
            RECEIVE SIGNING-KEY MATERIAL.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold text-white">
            ACTIVE ALGORITHMS — WHAT ACTUALLY RUNS
          </p>
          {CURRENT_ALGORITHMS.map((a) => (
            <div key={a.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
              <p className="font-mono text-[11px] text-white">
                {a.id} <span className="text-[#00B7FF]">· {a.status}</span>
                {a.standard ? <span className="text-[#B8B8B8]"> · {a.standard}</span> : null}
              </p>
              <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                {a.runsAt} — {a.note}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold text-white">
            PQC SLOTS — NOT IMPLEMENTED YET (VOCABULARY ONLY, NO LIBRARY ADDED)
          </p>
          {PQC_ALGORITHM_SLOTS.map((a) => (
            <div key={a.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
              <p className="font-mono text-[11px] text-white">
                {a.id} <span className="text-[#FFB020]">· NOT IMPLEMENTED YET</span>
                <span className="text-[#B8B8B8]"> · {a.standard}</span>
              </p>
              <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{a.note}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold text-white">
            KEY &amp; SECRET INVENTORY — NAMES ONLY, NEVER VALUES
          </p>
          {CBOM_ENTRIES.map((e) => (
            <div key={e.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
              <p className="font-mono text-[11px] text-white">
                {e.name}{' '}
                <span
                  className={
                    e.status === 'ACTIVE'
                      ? 'text-[#00B7FF]'
                      : e.status === 'NOT_IMPLEMENTED'
                        ? 'text-[#FFB020]'
                        : 'text-[#C8CFD8]'
                  }
                >
                  · {e.status === 'NOT_IMPLEMENTED' ? 'NOT IMPLEMENTED YET' : e.status.replace('_', ' ')}
                </span>
              </p>
              <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                {e.category}
                {e.algorithm ? ` · ${e.algorithm}` : ''} · {e.location} · CUSTODY {e.custody} ·
                SOURCE {e.source}
              </p>
              <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{e.note}</p>
            </div>
          ))}
        </div>

        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          AI ISOLATION: THE CRYPTO LAYER HAS NO KEY-MATERIAL TYPE — NO FUNCTION ACCEPTS OR
          RETURNS RAW KEY BYTES — SO STAR AND TRIBE BOTS CANNOT RECEIVE SIGNING-KEY MATERIAL
          THROUGH IT. SIGNING LIVES BEHIND THE WALLET BOUNDARY ONLY. FINANCIAL EXECUTION IS
          DISABLED BY DESIGN (CAN_EXECUTE = FALSE). THIS CENTER IS AN INVENTORY AND A
          RESERVED ARCHITECTURAL SLOT, NOT A LIVE CRYPTO SYSTEM.
        </p>
      </div>
    </div>
  );
};

