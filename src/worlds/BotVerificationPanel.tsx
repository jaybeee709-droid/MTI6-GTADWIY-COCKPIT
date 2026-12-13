/* Bot Verification Pipeline UI (Track B, 2026-12-13).
 * DISCOVERED -> REPUTATION_CHECKED -> ANALYZED ->
 * RISK_ASSESSED -> VERIFIED -> RATED -> DANIEL_REVIEW ->
 * ACTIVE. Qualitative Earnings Potential bands only
 * (Low/Medium/High/Exceptional), UNKNOWN never zero, no
 * numeric score anywhere. ACTIVE only by recorded Daniel
 * APPROVE then ACTIVATE; bots prepare only, execution
 * DISABLED. Contract: src/bot-verification-pipeline.ts
 * (shared package). Recording here is session-local and
 * UNVERIFIED — nothing is verified, rated, or activated
 * from this panel. */
import React, { useMemo, useState } from 'react';
import {
  EARNINGS_POTENTIAL_BANDS, VERIFICATION_BOTS, VERIFICATION_STAGE_RULES,
  createVerificationRecord, starVerificationLine, verificationSummary,
  type VerificationRecord, type VerificationStage,
} from '../bot-verification-pipeline';

const btn = (on: boolean): React.CSSProperties => ({
  minHeight: 44, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
  border: `1px solid ${on ? '#00B7FF' : 'rgba(255,255,255,.2)'}`,
  background: on ? 'rgba(0,183,255,.15)' : 'transparent',
  color: on ? '#fff' : '#B8B8B8', fontFamily: 'monospace', fontSize: 11,
});

export const BotVerificationPanel: React.FC = () => {
  const [stage, setStage] = useState<VerificationStage>('DISCOVERED');
  const [records, setRecords] = useState<VerificationRecord[]>([]);
  const [label, setLabel] = useState('');
  const [subjectKind, setSubjectKind] = useState('opportunity');
  const [provenance, setProvenance] = useState('');
  const [discoveredBy, setDiscoveredBy] = useState<string>('STAR');
  const [msg, setMsg] = useState<string | null>(null);
  const summary = useMemo(() => verificationSummary(records), [records]);
  const rule = VERIFICATION_STAGE_RULES.find((s) => s.stage === stage)
    ?? VERIFICATION_STAGE_RULES[0];

  const record = () => {
    const v = createVerificationRecord({
      label, subjectKind, provenance, discoveredBy,
      recordedAt: new Date().toISOString(),
    });
    if (!v.record) { setMsg(v.errors.join(' ')); return; }
    setRecords((prev) => [...prev, v.record as VerificationRecord]);
    setLabel(''); setProvenance('');
    setMsg(`"${v.record.label}" recorded DISCOVERED / UNVERIFIED, Earnings Potential UNKNOWN. `
      + 'It advances one stage at a time with provenance and evidence; only Daniel can '
      + 'approve, reject, watchlist, or activate it.');
  };

  return (
    <section aria-label="Bot Verification Pipeline"
      className="space-y-3 rounded-xl border border-[#00B7FF]/30 bg-[#101010] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          BOT VERIFICATION PIPELINE
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {summary.state} · DISCOVERY {summary.discoveryFeed} · EARNINGS {summary.earnings}
          {' '}· {summary.records} RECORDED · {summary.awaitingDaniel} AWAITING DANIEL
          {' '}· {summary.active} ACTIVE
        </span>
      </div>
      <p className="text-sm text-[#B8B8B8]">
        Discovered → reputation checked → analyzed → risk assessed → verified → rated →
        Daniel review → active. Stages are never skipped, VERIFIED needs two independent
        evidence references, and RATED is a qualitative Earnings Potential band only
        ({EARNINGS_POTENTIAL_BANDS.filter((b) => b !== 'UNKNOWN').join(' / ')}) — never a
        numeric score. STAR (he/him) coordinates; bots prepare only; Daniel decides.
      </p>
      <div className="flex flex-wrap gap-2">
        {VERIFICATION_STAGE_RULES.map((s, i) => (
          <button key={s.stage} type="button" style={btn(stage === s.stage)}
            aria-pressed={stage === s.stage} onClick={() => setStage(s.stage)}>
            {i + 1}. {s.label} · {s.readiness}
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
        {rule.label} — {rule.readiness} · disconnected: {rule.disconnectedState}. Gate: {rule.gate}
      </p>
      {records.length === 0 ? (
        <p className="font-mono text-[11px] text-white/50">
          NO_DATA — NO CANDIDATE IS RECORDED IN THIS SESSION. NOTHING IS VERIFIED, RATED,
          OR ACTIVE, AND NO DISCOVERY FEED IS CONNECTED.
        </p>
      ) : (
        <div className="space-y-1">
          {records.map((r) => (
            <p key={r.id} className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
              [{r.state}] {r.label} ({r.subjectKind}) · {r.truthState} · Earnings Potential{' '}
              {r.earningsPotential} · risk {r.riskBand} · discovered by {r.discoveredBy} ·
              provenance: {r.provenance} · execution {r.execution}
            </p>
          ))}
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <label className="font-mono text-[10px] text-[#B8B8B8]">CANDIDATE
          <input value={label} onChange={(e) => setLabel(e.target.value)}
            placeholder="what exactly was found?"
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">SUBJECT KIND
          <input value={subjectKind} onChange={(e) => setSubjectKind(e.target.value)}
            placeholder="opportunity / business / category"
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">PROVENANCE (REQUIRED)
          <input value={provenance} onChange={(e) => setProvenance(e.target.value)}
            placeholder="source of the discovery"
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">DISCOVERED BY
          <select value={discoveredBy} onChange={(e) => setDiscoveredBy(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15">
            {VERIFICATION_BOTS.map((b) => <option key={b} value={b}>{b}</option>)}
            <option value="Daniel">Daniel</option>
          </select>
        </label>
      </div>
      <button type="button" style={btn(false)} onClick={record}>
        RECORD CANDIDATE (DISCOVERED — UNVERIFIED, BAND UNKNOWN)
      </button>
      {msg ? <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{msg}</p> : null}
      <p className="font-mono text-[10px] leading-relaxed text-white/50">
        {starVerificationLine(records)}
      </p>
    </section>
  );
};
