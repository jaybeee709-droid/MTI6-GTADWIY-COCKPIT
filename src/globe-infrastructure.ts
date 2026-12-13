/* Globe Infrastructure layer — pure recorded/measured model
 * (Track B, 2026-12-13).
 *
 * Surfaces the EXISTING RPC federation + Data Acquisition
 * Federation on the World Globe as an edge-toggle panel layer.
 * No new source, key, endpoint or fetch path: the panel reads
 * the governed gateway actions rpc.federation and
 * acquisition.priority/vault through the existing client reads
 * (live-data-rpc / live-data-acquisition), and only when Daniel
 * opens the panel — the Globe never probes on load.
 *
 * Honesty law:
 *  - No map pins. RPC endpoints and acquisition domains have no
 *    verified geographic location in MTI6 records, so this
 *    layer is panel-only; inventing node pins/activity would
 *    be fabrication (same spirit as owner ruling D6).
 *  - LIVE / UNREACHABLE / CHAIN_MISMATCH come only from a
 *    measured gateway read handed in by the caller. No read
 *    (or an unreadable gateway) = UNMEASURED / NO_DATA, never
 *    a live claim and never a zero standing in for UNKNOWN.
 *  - Keyed Alchemy/Helius legs and self-hosted VPS nodes stay
 *    NOT_CONNECTED / PLANNED exactly as recorded; no node is
 *    claimed to exist.
 *  - No health score: latency / height / chain identity stay
 *    separate dimensions on each row.
 *  - Read-only observation. No signing, no broadcast, no
 *    scraping, no CAPTCHA/paywall bypass — acquisition stays
 *    the lawful harvester queue already recorded. */
import {
  RPC_TIERS, rpcFederationSummary,
  type RpcHealthRow, type RpcTier,
} from './rpc-federation';
import type { AcquisitionRead } from './live-data-acquisition';

export interface InfraMeasuredCounts {
  live: number;
  unreachable: number;
  mismatch: number;
  unmeasured: number;
  notConnected: number;
  /** Rows actually probed this read: LIVE+UNREACHABLE+MISMATCH. */
  measured: number;
  total: number;
}

/** Counts from one measured read. `null` rows = no read yet /
 *  gateway unreadable: every count stays null-shaped via the
 *  caller keeping `measured: null` — this function is only
 *  called with real rows, so a 0 here is a measured 0. */
export function infraMeasuredCounts(rows: readonly RpcHealthRow[]): InfraMeasuredCounts {
  const count = (state: RpcHealthRow['state']) => rows.filter((r) => r.state === state).length;
  const live = count('LIVE');
  const unreachable = count('UNREACHABLE');
  const mismatch = count('CHAIN_MISMATCH');
  return {
    live,
    unreachable,
    mismatch,
    unmeasured: count('UNMEASURED'),
    notConnected: count('NOT_CONNECTED'),
    measured: live + unreachable + mismatch,
    total: rows.length,
  };
}

export interface InfraTierRow {
  tier: RpcTier;
  title: string;
  room: string;
  blurb: string;
  /** Recorded federation size for the tier (catalog, not health). */
  endpoints: number;
  verified: number;
  /** Measured counts for this tier, or null when no read yet. */
  measured: InfraMeasuredCounts | null;
  /** Panel state word: UNMEASURED until a read measures the tier. */
  stateLabel: 'UNMEASURED' | 'MEASURED' | 'NOT_CONNECTED';
}

export function infraTierRows(rows?: readonly RpcHealthRow[] | null): InfraTierRow[] {
  const summary = rpcFederationSummary(rows && rows.length ? [...rows] : undefined);
  return RPC_TIERS.map((t) => {
    const recorded = summary.byTier.find((b) => b.tier === t.tier);
    const tierRows = rows ? rows.filter((r) => r.tier === t.tier) : null;
    const measured = tierRows && tierRows.length ? infraMeasuredCounts(tierRows) : null;
    const stateLabel: InfraTierRow['stateLabel'] = !measured
      ? 'UNMEASURED'
      : measured.measured === 0 && measured.notConnected > 0
        ? 'NOT_CONNECTED'
        : measured.measured === 0
          ? 'UNMEASURED'
          : 'MEASURED';
    return {
      tier: t.tier,
      title: t.title,
      room: t.room,
      blurb: t.blurb,
      endpoints: recorded?.endpoints ?? 0,
      verified: recorded?.verified ?? 0,
      measured,
      stateLabel,
    };
  });
}

/** Headline for the panel. Without a measured read it states
 *  the recorded federation and says UNMEASURED — it never
 *  borrows the 2026-12-13 probe day as a live claim. */
export function infraHeadline(rows?: readonly RpcHealthRow[] | null): string {
  const s = rpcFederationSummary(rows && rows.length ? [...rows] : undefined);
  const recorded = `${s.endpoints} endpoints · ${s.chains} chains · 6 tiers · ${s.verified} probe-verified 2026-12-13 · ${s.recordedUnverified} recorded-unverified`;
  if (!rows || rows.length === 0) {
    return `RPC FEDERATION — ${recorded} · health UNMEASURED in this panel session (open/refresh runs the gateway allowlist probe; nothing is claimed live before it answers).`;
  }
  const c = infraMeasuredCounts(rows);
  return `RPC FEDERATION — ${recorded} · measured this read: ${c.live} LIVE · ${c.unreachable} UNREACHABLE · ${c.mismatch} CHAIN_MISMATCH · ${c.unmeasured} UNMEASURED · ${c.notConnected} NOT_CONNECTED (keyed/planned). UNREACHABLE = UNKNOWN, never zero.`;
}

export const INFRA_NO_PINS_LINE =
  'PANEL-ONLY LAYER — no map pins: RPC endpoints and acquisition domains carry no verified geographic location in MTI6 records, so no node location or activity is invented on the Globe.';

export const INFRA_LAW_LINE =
  'Gateway allowlist probes only (read-only methods) · keyed Alchemy/Helius server-only, values never in client · self-hosted VPS nodes PLANNED, none exists yet · no signing/broadcast · lawful acquisition only, no scraping people, no paywall/CAPTCHA bypass.';

/** Acquisition line from the existing governed read. Null read
 *  = NO_DATA wording, never an empty-queue claim. */
export function infraAcquisitionLine(read: AcquisitionRead | null | undefined, loading: boolean): string {
  if (!read) {
    return loading
      ? 'DATA ACQUISITION — READING acquisition.priority + acquisition.vault…'
      : 'DATA ACQUISITION — NO_DATA: acquisition.* could not be read (preview may not serve it yet). Recorded lawful-harvester law stands; no queue or vault state invented.';
  }
  const queue = read.p1.length
    ? read.p1.map((q) => `${q.title} (${q.owner})`).join(' · ')
    : 'empty — every P1 domain wired or gated';
  return `DATA ACQUISITION — ${read.domains} domains · vault ${read.vault.configured} CONFIGURED · ${read.vault.rejected} REJECTED · ${read.vault.planned} PLANNED · ${read.vault.unknown} UNKNOWN (key NAMES only) · P1 free-key queue: ${queue}.`;
}

/** Guard used by tests: the model must never emit a score, a
 *  pin/coordinate, or a live claim without measured rows. */
export function infraModelViolations(): string[] {
  const bad: string[] = [];
  const unmeasured = infraHeadline(null);
  if (!unmeasured.includes('UNMEASURED')) bad.push('headline-not-unmeasured-without-read');
  if (/\b\d+ LIVE\b/.test(unmeasured)) bad.push('live-claim-without-read');
  if (/score/i.test(unmeasured) || /score/i.test(INFRA_LAW_LINE)) bad.push('health-score-present');
  if (!INFRA_NO_PINS_LINE.includes('no map pins')) bad.push('no-pins-line-missing');
  for (const t of infraTierRows(null)) {
    if (t.measured !== null || t.stateLabel !== 'UNMEASURED') bad.push(`tier-measured-without-read-${t.tier}`);
  }
  if (!infraAcquisitionLine(null, false).includes('NO_DATA')) bad.push('acquisition-no-data-missing');
  return bad;
}
