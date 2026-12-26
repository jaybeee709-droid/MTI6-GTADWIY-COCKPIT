/* MTI6 Blueprint interface (Daniel paste 2026-12-16 20:07 EST),
 * reconciled into the built platform — NOT a copy-paste replace.
 * Record + pure classification only: routes/ids/gates unchanged,
 * execution DISABLED, Manasseh/Dan FLAG ONLY (unresolved, no
 * canonical change here), appearance never changes canonical. */
import { TRIBES, ANGELS } from './workforce/tribes';
import { taxonomyWorldFor } from './crypto-workspace-depth';

export const BLUEPRINT = {
  spatialRoot: { route: '#/globe', routeId: 'globe', name: 'World Map' },
  execution: 'DISABLED', canExecute: false,
  manassehDan: 'FLAG_ONLY_UNRESOLVED',
  buildOrder: ['MAP', 'REVIEW', 'AUTHORIZE', 'BUILD', 'VERIFY_IN_PREVIEW'],
  // Paste said 4-step; built workflow is MAP→REVIEW→AUTHORIZE→
  // BUILD→VERIFY IN PREVIEW — kept, not regressed.
  guardrails: [
    'main frozen, PR #1 HOLD, production untouched without Daniel specific yes',
    'push needs Daniel approval-card tap',
    'no financial execution; wallet EXECUTE disabled by design',
    'keys in Netlify secrets / Secure Vault only, never chat/code',
    'hardware/sensitive device activation OWNER_ONLY_EXPLICIT, never silent',
  ],
  worldLayers: [
    { id: 'spatial', label: 'Spatial — World Map root (#/globe)' },
    { id: 'data', label: 'Data — live/configured/not-connected, honestly labelled' },
    { id: 'intelligence', label: 'Intelligence — STAR + Tribes observe/propose' },
    { id: 'action', label: 'Action — prepared only, execution gated' },
    { id: 'owner', label: 'Owner — Daniel rules, gates, save-at-90%' },
  ],
  taxonomyLevels: ['World', 'Family', 'Major', 'Type', 'Strategy', 'Action', 'Sub-action'],
  unclassified: 'DISCOVERED_BUT_UNCLASSIFIED',
  osShell: {
    framework8: ['TopBar', 'SpatialRoot', 'WorldPanel', 'LayerChips', 'STAROrb', 'PopOut', 'BottomNav', 'OwnerLock'],
    verticalFlow9: ['Status', 'Search', 'Selector', 'Hero', 'Cards', 'Toggles', 'Detail', 'Provenance', 'Gate'],
    breakpoints4: ['360 phone', '640 large phone', '1024 tablet', '1440 desktop'],
    worlds10: ['World Map', 'DEX and CEX World', 'Earnings', 'Bots', 'Knowledge', 'Networks', 'Wallet', 'Browser', 'Appearance', 'Settings'],
  },
  tokens11: ['#050505', '#101010', '#151515', '#00B7FF', '#0080FF', '#8B5CFF',
    '#FF3B30', '#32D74B', '#FFFFFF', '#B8B8B8', '#C8CFD8'],
} as const;

/** 12 canonical Tribes derived from registry — never re-typed. */
export const BLUEPRINT_TRIBES = TRIBES.map((t) => ({
  id: t.id, name: t.name, divisions: t.divisions.map((d) => d.name),
}));
/** 13 functional roles: 12 Tribe functions + STAR coordination
 *  (coordination is not a 13th Tribe, not authority). */
export const FUNCTIONAL_ROLES = [
  ...TRIBES.map((t) => t.function.split(' — ')[0]),
  'STAR coordination (not a Tribe)',
];
export const ANGEL_SECURITY = ANGELS.map((a) => ({
  id: a.id, name: a.name, domain: a.oversightDomain,
  capability: 'NONE_UNTIL_DANIEL_RULES', activity: 'APPROVED_NOT_ACTIVE',
}));

/** Strict separation, verified against existing taxonomy law. */
export function classifyMoney(kind: 'crypto' | 'non-crypto-money' | 'other' | 'unknown'): string {
  if (kind === 'unknown') return BLUEPRINT.unclassified;
  return taxonomyWorldFor(kind);
}
export function classifyDiscovered(levels: readonly (string | null)[]): string {
  return levels.length === 7 && levels.every(Boolean)
    ? levels.join(' / ') : BLUEPRINT.unclassified;
}
export function blueprintProblems(): string[] {
  const bad: string[] = [];
  if (BLUEPRINT_TRIBES.length !== 12) bad.push('tribes!=12');
  if (FUNCTIONAL_ROLES.length !== 13) bad.push('roles!=13');
  if (ANGEL_SECURITY.length !== 7) bad.push('angels!=7');
  if (BLUEPRINT.worldLayers.length !== 5) bad.push('layers!=5');
  if (BLUEPRINT.taxonomyLevels.length !== 7) bad.push('taxonomy!=7');
  if (BLUEPRINT.tokens11.length !== 11) bad.push('tokens!=11');
  if (classifyMoney('crypto') !== 'DEX and CEX World') bad.push('crypto-separation');
  if (classifyMoney('non-crypto-money') !== 'Earnings') bad.push('earnings-separation');
  if (classifyMoney('unknown') !== 'DISCOVERED_BUT_UNCLASSIFIED') bad.push('unclassified');
  if (BLUEPRINT.canExecute !== false) bad.push('execution');
  return bad;
}
