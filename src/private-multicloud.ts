/* Private multi-cloud architecture contract (owner directive Dec 29, 2026).
 * Netlify stays the frontend; Oracle/Google/Azure are supporting
 * infrastructure, each NOT_CONNECTED until its owner-held signup/card
 * step completes and a dated probe proves it. Names/status only — no
 * secret values, no endpoints with credentials, no fake live state.
 * Execution stays DISABLED; bots prepare, Daniel approves and signs. */

export type CloudState =
  | 'GATE_VERIFIED'   // dated live check passed (Dec 29, 2026)
  | 'NOT_CONNECTED'   // designed, no account/VM proven
  | 'BLOCKED_OWNER'   // waiting on Daniel-only step (card/sign-in)
  | 'EXPOSED_FLAG';   // known exposure, owner accepted Dec 29

export interface CloudNode {
  id: string; provider: string; role: string; state: CloudState; note: string;
}

export const CLOUD_NODES: CloudNode[] = [
  { id: 'netlify-frontend', provider: 'Netlify', role: 'Permanent frontend hosting (React PWA, Deploy Preview #1 = development)',
    state: 'GATE_VERIFIED',
    note: 'Edge gate on /* fail-closed: Basic auth humans, cron header bots.tick only. Verified Dec 29: unauthenticated preview = Authentication required; tick 200 count 1648.' },
  { id: 'netlify-production', provider: 'Netlify production (main)', role: 'Old dashboard shell, no edge gate in main',
    state: 'EXPOSED_FLAG',
    note: 'Platform public (owner accepted Dec 29 so bots tick) also opens old production. Fix paths: gate production separately or owner-approved production update; PR #1 merge NOT authorized.' },
  { id: 'oracle-backend', provider: 'Oracle Cloud', role: 'Backend servers, databases, bot worker orchestration (24/7 workers)',
    state: 'BLOCKED_OWNER',
    note: 'Always Free target; signup held at card verification (tenancy jaybeee709). No VM proven. Least-eyes home for workers + DB when live.' },
  { id: 'google-ai', provider: 'Google Cloud', role: 'AI intelligence, data processing, backup/alerting',
    state: 'BLOCKED_OWNER',
    note: 'Project MTI6 exists; free e2-micro held at billing/card step. No VM proven, no payment approved.' },
  { id: 'azure-ai', provider: 'Microsoft Azure', role: 'AI services, speech, orchestration spare',
    state: 'BLOCKED_OWNER',
    note: '$200 credit/free tier signup held at card form. No subscription/VM proven.' },
];

/* Individual bot identities: restricted credentials per bot, never shared
 * owner credentials, never wallet keys. Angels separate registry, 4
 * approved only, no wings. */
export interface BotIdentity {
  id: string; kind: 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';
  may: string[]; never: string[];
}
const NEVER = ['sign transactions', 'move money', 'see secret values',
  'see Personal Session contents', 'approve own work', 'public registration'];
export const BOT_IDENTITIES: BotIdentity[] = [
  { id: 'STAR', kind: 'STAR', may: ['coordinate Tribe/workers', 'prepare owner approvals', 'report measured state'], never: NEVER },
  ...['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI',
      'ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'].map((id): BotIdentity => ({
    id, kind: 'TRIBE', may: ['research', 'verify (not own work)', 'prepare PREPARED packages'], never: NEVER })),
  ...['MICHAEL','GABRIEL','RAPHAEL','URIEL'].map((id): BotIdentity => ({
    id, kind: 'ANGEL', may: ['monitor access attempts', 'alert owner', 'recommend kill switch'], never: NEVER })),
  { id: 'WORKER-POOL', kind: 'WORKER', may: ['scoped task execution under a Tribe principal'], never: NEVER },
];

/* Emergency shutdown + audit contract. Recommendation only until a
 * server-side halt is wired and dated-tested; never claim live. */
export const EMERGENCY_SHUTDOWN = {
  state: 'RECOMMENDATION_ONLY' as const,
  ownerOnly: true,
  scopes: ['STAR', 'TRIBE', 'WORKERS', 'TOOLS', 'TICK'] as const,
  note: 'Angel proposals never red; red only confirmed-and-active. Halt must fail closed server-side before it is called live.',
};
export interface AuditEvent {
  at: string; actor: string; action: string; target: string;
  result: 'ALLOWED' | 'DENIED' | 'PREPARED' | 'OWNER_APPROVED';
  provenance: string; // source label, never a secret value
}
export const AUDIT_RULES = [
  'Every sensitive operation appends an AuditEvent; hash-chained where the ledger exists.',
  'Denied access attempts are recorded and Angel-visible.',
  'No secret values, personal data, or raw inbox content in audit records.',
  'UNKNOWN stays UNKNOWN; unmeasured is never zero.',
] as const;

export const PRIVACY_RULES = [
  'Daniel is sole human owner/administrator; no public registration, no anonymous Cockpit access.',
  'Server-side gate before protected assets (edge function /*), not a login screen alone.',
  'No sensitive credentials in frontend JS; secrets server-side env only, names/status in UI.',
  'Encrypted connections between services; private networking where the provider allows.',
  'Providers retain infrastructure-level visibility; goal is minimized exposure, never promised invisibility.',
  '24/7 hosting is not 24/7 bot execution; workers need separately hosted, monitored services (Oracle target).',
] as const;

export function multicloudSummary() {
  return {
    nodes: CLOUD_NODES.length,
    gateVerified: CLOUD_NODES.filter(n => n.state === 'GATE_VERIFIED').length,
    notConnected: CLOUD_NODES.filter(n => n.state !== 'GATE_VERIFIED').length,
    identities: BOT_IDENTITIES.length,
    execution: 'DISABLED' as const,
  };
}
