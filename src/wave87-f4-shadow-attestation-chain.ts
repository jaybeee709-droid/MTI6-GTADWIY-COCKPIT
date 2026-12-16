/* Wave87 F4 shadow attestation chain (2026-12-16, base
 * 55a8f4f). Shadow/read-only prep: enforcement, gate, and
 * dual-write stay OFF; unauthenticated access is denied and
 * never counted verified; unattested records are UNVERIFIED,
 * not verified; secret-shaped entries are refused and no key
 * value is ever read. The attestation chain is only as strong
 * as its weakest link: a record whose prev-link is missing or
 * mismatched breaks the chain from that point, and later
 * records do not heal it. Pure classification of supplied
 * evidence; nothing writes or connects. Execution DISABLED. */

export interface Wave87Record {
  id: string;
  attested: boolean;
  prevLink?: string | null;
  secretShaped?: boolean;
}
export interface Wave87Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  mode: 'SHADOW_READ_ONLY_PREP';
  enforcement: false;
  gate: false;
  dualWrite: false;
  authenticated: boolean;
  records: number;
  attestedVerified: number;
  unverified: number;
  secretShapedRefused: number;
  chainIntactThrough: number;
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave87Census(
  input: { records?: Wave87Record[]; authenticated?: boolean;
    enforcementClaimed?: boolean; gateClaimed?: boolean; dualWriteClaimed?: boolean } = {},
): Wave87Census {
  const defects: string[] = [];
  const list = input.records ?? [];
  const authenticated = input.authenticated === true;
  if (input.enforcementClaimed) defects.push('enforcement claimed ON — enforcement stays OFF in shadow');
  if (input.gateClaimed) defects.push('gate claimed ON — global gate stays OFF in shadow');
  if (input.dualWriteClaimed) defects.push('dual-write claimed — no dual-write in shadow/read-only prep');
  let attestedVerified = 0;
  let unverified = 0;
  let secretShapedRefused = 0;
  let chainIntactThrough = 0;
  let chainBroken = false;
  list.forEach((r, i) => {
    if (r.secretShaped) {
      secretShapedRefused++;
      defects.push(`record ${r.id}: secret-shaped entry refused — no key value read or stored`);
      chainBroken = true;
      return;
    }
    const linkOk = i === 0 ? r.prevLink == null || r.prevLink === 'GENESIS'
      : r.prevLink === list[i - 1].id;
    if (!linkOk && !chainBroken) {
      defects.push(`record ${r.id}: prev-link missing/mismatched — attestation chain broken here`);
      chainBroken = true;
    }
    if (r.attested && authenticated && !chainBroken) { attestedVerified++; chainIntactThrough = i + 1; }
    else {
      unverified++;
      if (r.attested && !authenticated) {
        defects.push(`record ${r.id}: attested but unauthenticated — denied, never counted verified`);
      }
    }
  });
  return {
    state: list.length ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    mode: 'SHADOW_READ_ONLY_PREP', enforcement: false, gate: false, dualWrite: false,
    authenticated, records: list.length, attestedVerified, unverified,
    secretShapedRefused, chainIntactThrough, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Shadow/read-only; enforcement/gate/dual-write OFF; unauthenticated denied; '
      + 'unattested UNVERIFIED; broken chain does not heal. Execution DISABLED.',
  };
}
export function wave87Violations(c: Wave87Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.enforcement || c.gate || c.dualWrite) v.push('shadow-switch-on');
  if (c.attestedVerified + c.unverified + c.secretShapedRefused !== c.records) {
    v.push('record-partition-inexact');
  }
  if (!c.authenticated && c.attestedVerified > 0) v.push('unauthenticated-verified');
  return v;
}
