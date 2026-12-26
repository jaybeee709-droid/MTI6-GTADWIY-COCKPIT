/* Wave 64 (2026-12-16, base e95dee7): mobile / Galaxy prep
 * UNMEASURED + Crypto/World crosscheck.
 *
 * Composes, without changing any of them:
 *  - Wave50 mobile/Galaxy/Lane B prep packet whole (prep
 *    complete is READY_FOR_OWNER_SESSION and still
 *    UNMEASURED until Daniel runs it on his Galaxy A14 5G
 *    on the named build; structure parity 25/25 is not
 *    device proof; kv/session-only layers block a restart
 *    claim and are never relabelled persisted),
 *  - Wave51 Crypto/World/Knowledge crosscheck whole (Crypto
 *    58 agreement, execution DISABLED 58/58, worldmap count
 *    UNMEASURED-null, encyclopedia UNVERIFIED, totals per
 *    surface never summed).
 * Crosscheck added here: the mobile, crypto, worldmap,
 * encyclopedia and knowledge totals are different universes
 * and are never summed into a grand total; a promoted
 * deviceProof or worldmap count over UNMEASURED evidence is
 * a defect, flagged, never papered over. Taxonomy: crypto
 * = DEX and CEX World; non-crypto money = Earnings, absent here.
 * Manasseh/Dan and F2-OPEN-1 flags only. No device access,
 * no fetch, no install. Execution DISABLED, canExecute
 * false. Pure composition over caller-supplied inputs. */
import {
  wave50MobileGalaxyLaneB, wave50Violations,
  type Wave50Packet,
} from './wave50-mobile-galaxy-laneb-depth';
import {
  crosscheckWave51, wave51Violations,
  type Wave51Crosscheck, type Wave51Input,
} from './wave51-crypto-world-knowledge-crosscheck';
import type {
  LaneBHonestyLike, MobileDepthLike,
} from './galaxy-proof-depth36';
import type { GalaxySessionRecord } from './galaxy-proof-session-prep';

export const WAVE64_EXECUTION = 'DISABLED' as const;

export interface Wave64Input {
  session: GalaxySessionRecord;
  laneB: LaneBHonestyLike;
  mobileDepth: MobileDepthLike;
  nowMs: number;
  freshnessWindowMs: number;
  crosscheck: Wave51Input;
}

export interface Wave64Depth {
  wave50: Wave50Packet;
  wave51: Wave51Crosscheck;
  /** Per-surface totals only; no grand total exists. */
  totalsBySurface: {
    mobileParity: 'STRUCTURE_ONLY_NOT_DEVICE_PROOF';
    crypto: number | null;
    worldmap: null;
    encyclopedia: number | null;
    knowledge: number | null;
  };
  deviceProof: Wave50Packet['deviceProof'];
  galaxyState: Wave50Packet['state'];
  defects: string[];
  flags: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

export function crosscheckWave64(input: Wave64Input): Wave64Depth {
  const wave50 = wave50MobileGalaxyLaneB(
    input.session, input.laneB, input.mobileDepth,
    input.nowMs, input.freshnessWindowMs);
  const wave51 = crosscheckWave51(input.crosscheck);
  const defects: string[] = [...wave50.defects, ...wave51.defects];
  const flags: string[] = [...wave50.flags, ...wave51.flags];

  if (wave50.deviceProof !== 'UNMEASURED' && wave50.packet36.proven === 0) {
    defects.push(
      'W64_DEVICE_PROOF_PROMOTED — deviceProof='
      + `${wave50.deviceProof} with 0 proven Galaxy steps; prep and `
      + 'parity are UNMEASURED, never proof');
  }
  if (input.mobileDepth.parityMaintained
    && input.mobileDepth.deviceProof !== 'UNMEASURED'
    && wave50.deviceProof === 'UNMEASURED') {
    defects.push(
      'W64_PARITY_AS_DEVICE_PROOF — structure parity promoted to '
      + `deviceProof=${input.mobileDepth.deviceProof} while Galaxy `
      + 'proof stays UNMEASURED');
  }
  if (wave51.totalsBySurface.worldmap !== null) {
    defects.push(
      'W64_WORLDMAP_COUNT_PROMOTED — worldmap total must stay '
      + 'UNMEASURED (null)');
  }
  if (!wave51.cryptoAgreement.agrees) {
    defects.push('W64_CRYPTO_DISAGREEMENT — Wave51 agreement broken');
  }
  if (wave50.packet36.proven === 0) {
    flags.push(
      'GALAXY_PREP_UNMEASURED — 0/'
      + `${wave50.packet36.total} steps proven; READY_FOR_OWNER_SESSION `
      + 'is prep only until Daniel runs it on Galaxy A14 5G');
  }

  return {
    wave50, wave51,
    totalsBySurface: {
      mobileParity: 'STRUCTURE_ONLY_NOT_DEVICE_PROOF',
      crypto: wave51.totalsBySurface.crypto,
      worldmap: null,
      encyclopedia: wave51.totalsBySurface.encyclopedia,
      knowledge: wave51.totalsBySurface.knowledge,
    },
    deviceProof: wave50.deviceProof,
    galaxyState: wave50.state,
    defects, flags,
    label: `WAVE64 MOBILE/GALAXY + CRYPTO/WORLD — Galaxy `
      + `${wave50.state} ${wave50.packet36.proven}/${wave50.packet36.total}, `
      + `deviceProof ${wave50.deviceProof}, parity structure-only; `
      + `crypto ${wave51.cryptoAgreement.wave29Total} DISABLED `
      + `${wave51.cryptoAgreement.executionDisabled29}/58, worldmap `
      + 'count UNMEASURED, encyclopedia UNVERIFIED; totals per '
      + 'surface, never summed'
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function wave64Violations(input: Wave64Input): string[] {
  const c = crosscheckWave64(input);
  const bad: string[] = [...c.defects];
  bad.push(...wave50Violations().map((v) => `wave50:${v}`));
  bad.push(...wave51Violations(input.crosscheck).map((v) => `wave51:${v}`));
  if ('grandTotal' in c || 'grandTotal' in c.totalsBySurface)
    bad.push('grand-total-fabricated');
  if (c.totalsBySurface.worldmap !== null) bad.push('worldmap-promoted');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('execution-not-disabled');
  return bad;
}
