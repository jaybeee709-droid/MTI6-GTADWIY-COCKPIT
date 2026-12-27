/* Guardian approvals panel (lane C, Dec 26 2026): read-only view of
 * src/guardian-approvals.ts. Shows approval states honestly —
 * submitted/blocked legs say so, dated legs say recheck owed,
 * commercial legs say Daniel specific yes. No switch here connects,
 * applies, signs, spends, or flips enforcement. */
import {
  CAMERA_TRAFFIC_APPROVALS, GUARDIAN_SURFACES,
  guardianApprovalsCounts,
} from '../../guardian-approvals.ts';

const WORDS: Record<string, string> = {
  APPLICATION_SUBMITTED_DO_NOT_REAPPLY: 'APPLICATION SENT — DO NOT RE-APPLY',
  BLOCKED_AGREEMENT_UNSIGNED: 'BLOCKED — AGREEMENT NOT SIGNED',
  RECORDED_LIVE_DATED: 'WORKED BEFORE — RECHECK',
  CONNECTION_TESTED: 'TESTED 2026-12-27 — NOT LIVE, RECHECK',
  RATE_LIMITED: 'RATE LIMITED 429 — STOPPED, NOT TESTED',
  CONFIGURED_UNTESTED: 'WIRED — NOT TESTED',
  WIRED_KEYLESS_UNTESTED: 'WIRED KEYLESS — NOT TESTED',
  KEY_STORED: 'KEY STORED — NOT CONNECTED',
  NOT_CONNECTED: 'NOT CONNECTED',
  CANDIDATE_NOT_CONNECTED: 'CANDIDATE — NOT CONNECTED',
  COMMERCIAL_GATED_OWNER_YES: 'COMMERCIAL — NEEDS YOUR SPECIFIC YES',
};

export function GuardianApprovalsPanel() {
  const c = guardianApprovalsCounts();
  return (
    <section aria-label="Guardian approvals, cameras and traffic"
      style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Guardian approvals — cameras, traffic, commercial gate
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        {c.records} approval records ({c.cameras} camera, {c.traffic}{' '}
        traffic) · {c.canIngest} may serve, dated and recheck owed ·
        enforcement OFF, observe only · commercial ceiling $0 by
        default, free first, card/paid needs your specific yes.
        Reachable is not rights: an unsigned agreement or a sent
        application stays blocked.
      </p>
      {GUARDIAN_SURFACES.map((s) => (
        <div key={s.id} style={{ fontSize: 17, lineHeight: 1.45, marginBottom: 8 }}>
          <strong>{s.label} — {s.state.replace(/_/g, ' ')}</strong>. {s.note}
        </div>
      ))}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
        {CAMERA_TRAFFIC_APPROVALS.map((r) => (
          <div key={r.id} style={{ border: '2px solid currentColor',
            borderRadius: 14, padding: 16, fontSize: 17, lineHeight: 1.45 }}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {r.provider} — {WORDS[r.approval] ?? r.approval}
            </div>
            <div>{r.domain}{r.datedAt ? ` · dated ${r.datedAt}` : ''} ·{' '}
              {r.canIngest ? 'may serve dated, recheck owed' : 'cannot serve yet'}</div>
            <div>{r.terms}</div>
            <div><em>Next: {r.nextStep}</em></div>
          </div>
        ))}
      </div>
    </section>
  );
}
export default GuardianApprovalsPanel;
