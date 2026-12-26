/* Wave 51 Crypto/World/Knowledge cross-check depth-3
 * (2026-12-16, base 3f35e5f).
 *
 * Third pass composing, without changing any of them:
 *  - Wave37 cross-surface verdict whole (Crypto 58 /
 *    WorldMap count UNMEASURED-null / Encyclopedia UNVERIFIED
 *    / Knowledge gate F2-OPEN-1 + Manasseh/Dan flags only),
 *  - Wave29 Crypto census (category x dataState matrix +
 *    per-check census over the canonical 58), checked for
 *    agreement with Wave37's crypto surface: same universe
 *    (58), execution DISABLED on all 58, gap partition exact.
 * Totals stay per-surface and are deliberately NOT summed:
 * workspaces, encyclopedia rows, gate cells and check cells
 * are different universes. Taxonomy law unchanged: crypto =
 * DEX and CEX World; non-crypto money-making = Earnings and never
 * appears here. Manasseh/Dan and F2-OPEN-1 are flags only —
 * never ruled or closed here. Pure; fetches nothing, prices
 * nothing. Execution DISABLED, canExecute false. */
import {
  crossSurfaceWave37, crossSurfaceWave37Violations,
  type CrossSurface37, type Wave37Input,
} from './cross-surface-crosscheck-w37';
import {
  cryptoDepth29Census, cryptoDepth29Violations,
  type CryptoDepth29Census,
} from './crypto-world-depth29';

export type Wave51Input = Wave37Input;

export interface Wave51Crosscheck {
  wave37: CrossSurface37;
  crypto29: CryptoDepth29Census;
  /** Per-surface totals only; no grand total exists. */
  totalsBySurface: CrossSurface37['totalsBySurface'];
  /** Crypto agreement between Wave37 surface and Wave29 census. */
  cryptoAgreement: {
    wave37CryptoTotal: number | null;
    wave29Total: number;
    executionDisabled29: number;
    gapPartitionExact: boolean;
    agrees: boolean;
  };
  defects: string[];
  flags: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

export function crosscheckWave51(input: Wave51Input): Wave51Crosscheck {
  const wave37 = crossSurfaceWave37(input);
  const crypto29 = cryptoDepth29Census();
  const defects: string[] = [...wave37.defects];
  const flags: string[] = [...wave37.flags];

  const cryptoAgreement = {
    wave37CryptoTotal: wave37.totalsBySurface.crypto,
    wave29Total: crypto29.total,
    executionDisabled29: crypto29.executionDisabled,
    gapPartitionExact:
      crypto29.complete + crypto29.withGaps === crypto29.total,
    agrees: false,
  };
  cryptoAgreement.agrees =
    cryptoAgreement.wave37CryptoTotal === crypto29.total
    && crypto29.total === 58
    && crypto29.executionDisabled === 58
    && cryptoAgreement.gapPartitionExact
    && crypto29.canExecute === false;
  if (!cryptoAgreement.agrees) {
    defects.push(
      'W51_CRYPTO_DISAGREEMENT — Wave37 crypto total '
      + `${cryptoAgreement.wave37CryptoTotal} vs Wave29 total ${crypto29.total}, `
      + `executionDisabled ${crypto29.executionDisabled}/58, `
      + `gap partition exact=${cryptoAgreement.gapPartitionExact}`);
  }
  if (wave37.totalsBySurface.worldmap !== null) {
    defects.push(
      'W51_WORLDMAP_COUNT_PROMOTED — worldmap total must stay '
      + 'UNMEASURED (null), never a counted claim here');
  }
  const enc = wave37.surfaces.find((s) => s.surface === 'encyclopedia');
  if (enc && enc.state !== 'UNVERIFIED') {
    defects.push(
      `W51_ENCYCLOPEDIA_PROMOTED — state=${enc.state}; clean structure `
      + 'never promotes truth past UNVERIFIED');
  }
  if (crypto29.withGaps > 0) {
    flags.push(
      `CRYPTO_GAPS_NOT_RECORDED — ${crypto29.withGaps}/58 workspaces carry `
      + 'gaps; a gap is NOT_RECORDED (cost UNKNOWN never zero, risk '
      + 'unprofiled never safe), not a defect in this cross-check');
  }

  return {
    wave37,
    crypto29,
    totalsBySurface: wave37.totalsBySurface,
    cryptoAgreement,
    defects,
    flags,
    label: `WAVE51 CRYPTO/WORLD/KNOWLEDGE depth-3 — crypto `
      + `${crypto29.total} (execution DISABLED ${crypto29.executionDisabled}/58, `
      + `gaps ${crypto29.withGaps} NOT_RECORDED), worldmap count UNMEASURED, `
      + `encyclopedia ${wave37.totalsBySurface.encyclopedia} UNVERIFIED, `
      + `knowledge gate ${wave37.totalsBySurface.knowledge} cells; `
      + 'totals per surface, never summed'
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function wave51Violations(input: Wave51Input): string[] {
  const c = crosscheckWave51(input);
  const bad: string[] = [];
  bad.push(...crossSurfaceWave37Violations(input).map((v) => `wave37:${v}`));
  bad.push(...cryptoDepth29Violations().map((v) => `crypto29:${v}`));
  if (!c.cryptoAgreement.agrees) bad.push('crypto-agreement');
  if ('grandTotal' in c) bad.push('grand-total-fabricated');
  if (c.totalsBySurface.worldmap !== null) bad.push('worldmap-count-promoted');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  const text = JSON.stringify({
    label: c.label, agreement: c.cryptoAgreement, flags: c.flags,
  });
  if (/guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(text)) {
    bad.push('forbidden-claim');
  }
  return bad;
}
