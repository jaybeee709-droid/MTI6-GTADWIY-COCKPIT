/* Bot19 transit verify NA/Europe — derived from registry, faded until dated probe. */
import { TRANSIT_AUTHORITIES } from './world-reality-transit';
export const TRANSIT_VERIFY_NAEU_CAN_EXECUTE = false as const;
export interface TransitVerifyNaEuRow { authorityId: string; label: string; region: string; state: 'WIRED_PREDICTED' | 'CATALOG_INDEX' | 'UNVERIFIED_FADED'; auth: string; licence: string; endpoint: 'NO_DATA'; paintable: boolean; checklist: string[] }
const CHECK = ['Mobility Database index lookup','Read terms auth/licence','Keyed only: owner secure-box tap','Dated probe','Truth classification predicted/schedule never paints'];
export const TRANSIT_VERIFY_NAEU_ROWS: TransitVerifyNaEuRow[] = TRANSIT_AUTHORITIES
  .filter(a => a.region === 'NORTH_AMERICA' || a.region === 'EUROPE' || a.region === 'GLOBAL')
  .map(a => ({ authorityId: a.id, label: a.label, region: a.region,
    state: a.status === 'wired' ? 'WIRED_PREDICTED' : a.kind === 'INDEX' ? 'CATALOG_INDEX' : 'UNVERIFIED_FADED',
    auth: a.auth, licence: a.licence, endpoint: 'NO_DATA' as const,
    paintable: a.canPaintObserved, checklist: [...CHECK] }));
export function transitVerifyNaEuCounts() {
  const c = { total: TRANSIT_VERIFY_NAEU_ROWS.length, wiredPredicted: 0, catalogIndex: 0, unverifiedFaded: 0, paintable: 0 };
  for (const r of TRANSIT_VERIFY_NAEU_ROWS) { if (r.state === 'WIRED_PREDICTED') c.wiredPredicted++; else if (r.state === 'CATALOG_INDEX') c.catalogIndex++; else c.unverifiedFaded++; if (r.paintable) c.paintable++; }
  return c;
}
export function transitVerifyNaEuProblems(): string[] {
  const p: string[] = []; const c = transitVerifyNaEuCounts();
  if (c.wiredPredicted + c.catalogIndex + c.unverifiedFaded !== c.total) p.push('counts do not sum');
  for (const r of TRANSIT_VERIFY_NAEU_ROWS) if (r.paintable) p.push(`${r.authorityId} paintable without observed evidence`);
  return p;
}
