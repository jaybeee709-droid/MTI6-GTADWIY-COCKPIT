/* Inventory fill batch 1 (2026-12-30): every platform inventory
 * list with derived count, thin/empty named, hunts owed.
 * Invents NO items/counts: counts derive by import from owning
 * registries; unmeasured = UNKNOWN (null), never zero.
 * Denominators never summed across lists. Execution DISABLED. */
import { PLATFORM_INVENTORY_LISTS, INVENTORY_FILL_ACTIONS } from './platform-inventory-completeness';
import { INVENTORY_SECTIONS, INVENTORY_GAP_QUEUE } from './inventory-dashboard';
import { inventoryRows } from './inventory-fill-data';
import { inventoryAzCounts } from './inventory-az';
import { inventoryBoxPlaybookCounts } from './inventory-box-playbooks';
import { TRADING_RISKS, TRADING_RISK_CATEGORIES, RISK_PROFILES } from './trading-risk-inventory';
import { summarizeApiKeySeams } from './api-key-seam-inventory';

export const INVENTORY_FILL_BATCH1_EXECUTION = 'DISABLED' as const;
export function inventoryFillBatch1CanExecute(): false { return false; }

export type InventoryFillState = 'FILLED' | 'THIN' | 'EMPTY' | 'UNKNOWN';
export interface InventoryFillRow {
  id: string; label: string; source: string;
  count: number | null; // null = UNKNOWN, never zero-for-absence
  state: InventoryFillState;
  thin: string[]; huntOwed: string; lawfulSources: string;
  fallback: string;
}

const LAWFUL = (s: string) =>
  `Official API/feed/dataset first, then permitted public pages; provenance per record; no CAPTCHA/auth/paywall bypass, no ToS evasion, no private harvesting. ${s}`;
const FALLBACK = 'primary -> fallback -> cached-labelled -> NO_DATA';

function lawfulFor(id: string): string {
  if (/camera/.test(id)) return LAWFUL('Official DOT/511, transit, port, airport-landside, weather-service and park camera registries; link-out where embedding not licensed.');
  if (/provider|connector|gateway|hookup|acquisition|keyless|key-seam|master|method|fallback/.test(id)) return LAWFUL('Provider official docs/pricing/terms, APIs.guru, public-apis, data.gov/EU agency catalogs; free-first, dated probe before any bright state.');
  if (/coin|asset|dex|trading/.test(id)) return LAWFUL('Official protocol/exchange docs and public chain explorers; identity needs network-qualified anchors, never name/ticker alone.');
  if (/encyclopedia|knowledge|resource|inventory-az/.test(id)) return LAWFUL('Owner-frozen datasets and official references only; frozen sets never silently edited, promotion by owner ruling.');
  if (/database/.test(id)) return LAWFUL('Official agency/institution datasets (data.gov, EU, UN, national statistics) with licence recorded per source.');
  if (/bot|tool|tap/.test(id)) return LAWFUL('Owner registry/rulings only; worker names from owner scriptural registry, grants owner-tap only.');
  return LAWFUL('Owning registry evidence only; hunt fills from named official sources, never invented entries.');
}

function build(): InventoryFillRow[] {
  const rows: InventoryFillRow[] = PLATFORM_INVENTORY_LISTS.map((l) => ({
    id: l.id, label: l.label, source: l.source, count: l.total,
    state: l.total === 0 ? 'EMPTY'
      : (l.parts.gap > 0 || l.parts.wired === 0 || l.thin.length > 0) ? 'THIN' : 'FILLED',
    thin: l.thin.length ? l.thin
      : (l.parts.gap > 0 ? [`gap ${l.parts.gap} of ${l.total}`] : []),
    huntOwed: l.huntOwed, lawfulSources: lawfulFor(l.id), fallback: FALLBACK,
  }));
  // Dashboard sections (Dec 19 snapshot; totals are recorded strings,
  // count UNKNOWN here — re-derive from canonical source, never parse).
  for (const s of INVENTORY_SECTIONS) rows.push({
    id: `dashboard-${s.id}`, label: `Dashboard: ${s.label}`, source: s.source,
    count: null, state: 'UNKNOWN',
    thin: [`recorded total "${s.total}" as of 2026-12-19; current count UNKNOWN until re-derived`],
    huntOwed: `Re-derive from ${s.source}; ${s.truth}. Assigned: ${s.assignedBot}.`,
    lawfulSources: lawfulFor(s.id), fallback: FALLBACK,
  });
  for (const r of inventoryRows()) rows.push({
    id: `fill-${r.category.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`,
    label: r.category, source: 'src/inventory-fill-data.ts', count: r.count,
    state: 'THIN', thin: [r.gap], huntOwed: r.gap,
    lawfulSources: lawfulFor(r.category), fallback: FALLBACK,
  });
  const az = inventoryAzCounts();
  rows.push({ id: 'az-boxes-detail', label: 'Inventory A-Z boxes (detail)', source: 'src/inventory-az.ts',
    count: az.totalBoxes, state: 'THIN', thin: ['instruction cards only, 0 wired'],
    huntOwed: 'Bots prepare/monitor per card; owner approves; no card upgrades honest state.',
    lawfulSources: lawfulFor('inventory-az'), fallback: FALLBACK });
  const pb = inventoryBoxPlaybookCounts() as unknown as Record<string, number>;
  rows.push({ id: 'box-playbooks', label: 'Inventory box + gap playbooks', source: 'src/inventory-box-playbooks.ts',
    count: (pb.boxPlaybooks ?? pb.boxes ?? pb.total ?? null) as number | null,
    state: 'UNKNOWN', thin: ['playbook count shape cited, not summed with A-Z boxes'],
    huntOwed: 'Work gap playbooks in order; evidence before any state upgrade.',
    lawfulSources: lawfulFor('inventory-az'), fallback: FALLBACK });
  rows.push({ id: 'trading-risks', label: 'Trading risk inventory', source: 'src/trading-risk-inventory.ts',
    count: TRADING_RISKS.length, state: 'THIN',
    thin: [`${TRADING_RISK_CATEGORIES.length} categories, ${RISK_PROFILES.length} profiles; states UNMEASURED/UNKNOWN/NOT_CONNECTED, no single score`],
    huntOwed: 'Measure per-risk evidence; qualitative bands only; execution stays DISABLED.',
    lawfulSources: lawfulFor('trading'), fallback: FALLBACK });
  const seams = summarizeApiKeySeams();
  rows.push({ id: 'key-seams-detail', label: 'API key seams (detail)', source: 'src/api-key-seam-inventory.ts',
    count: seams.totalNames, state: seams.registryGaps > 0 ? 'THIN' : 'FILLED',
    thin: seams.registryGaps > 0 ? [`${seams.registryGaps} provider seams missing from registry`] : [],
    huntOwed: 'Record every provider seam (env NAME only); values in Netlify/Secure Vault only.',
    lawfulSources: lawfulFor('key-seam'), fallback: FALLBACK });
  return rows;
}

export const INVENTORY_FILL_ROWS: InventoryFillRow[] = build();
export const INVENTORY_FILL_GAP_QUEUE = INVENTORY_GAP_QUEUE;
export const INVENTORY_FILL_ACTIONS_REF = INVENTORY_FILL_ACTIONS;

export function inventoryFillBatch1Counts() {
  const by = (s: InventoryFillState) => INVENTORY_FILL_ROWS.filter((r) => r.state === s).length;
  return {
    lists: INVENTORY_FILL_ROWS.length,
    platformLists: PLATFORM_INVENTORY_LISTS.length,
    dashboardSections: INVENTORY_SECTIONS.length,
    filled: by('FILLED'), thin: by('THIN'), empty: by('EMPTY'), unknown: by('UNKNOWN'),
    gapQueue: INVENTORY_GAP_QUEUE.length,
    fillActions: INVENTORY_FILL_ACTIONS.length,
    canExecute: false as const,
  };
}

export function inventoryFillBatch1Problems(rows = INVENTORY_FILL_ROWS): string[] {
  const bad: string[] = []; const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) bad.push(`dup:${r.id}`); ids.add(r.id);
    if (r.count !== null && (!Number.isInteger(r.count) || r.count < 0)) bad.push(`count:${r.id}`);
    if (r.state === 'UNKNOWN' && r.count !== null && r.id.startsWith('dashboard-')) bad.push(`unknown-count:${r.id}`);
    if ((r.state === 'THIN' || r.state === 'EMPTY' || r.state === 'UNKNOWN') && r.thin.length === 0) bad.push(`thin-unnamed:${r.id}`);
    if (r.huntOwed.length < 15) bad.push(`hunt:${r.id}`);
    if (!/Official|Owner|Owning/.test(r.lawfulSources)) bad.push(`lawful:${r.id}`);
    if (!r.fallback.endsWith('NO_DATA')) bad.push(`fallback:${r.id}`);
    if (/\bsk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*\S+/i.test(JSON.stringify(r))) bad.push(`secret:${r.id}`);
  }
  for (const l of PLATFORM_INVENTORY_LISTS)
    if (!rows.some((r) => r.id === l.id)) bad.push(`missing-platform-list:${l.id}`);
  return bad;
}
