/* Bottom-right STAR orb + mini-orbs (Daniel 2026-12-13).
 * Layouts: radial / arc / vertical / dock / wheel, context-aware
 * items, persisted layout. Pure contract shared web + mobile.
 * Mini-orbs are navigation/conversation shortcuts only — no
 * execution, no fake activity. Alert item appears only from a
 * recorded alert state handed in by the caller. */

export type OrbLayout = 'radial' | 'arc' | 'vertical' | 'dock' | 'wheel';
export const ORB_LAYOUTS: { id: OrbLayout; label: string; blurb: string }[] = [
  { id: 'arc', label: 'Arc', blurb: 'Quarter arc up-left from the STAR orb — default, thumb-friendly.' },
  { id: 'radial', label: 'Radial', blurb: 'Full ring around STAR for desktop/tablet.' },
  { id: 'vertical', label: 'Vertical', blurb: 'Column rising from the orb, best on narrow phones.' },
  { id: 'dock', label: 'Dock', blurb: 'Horizontal dock along the bottom edge.' },
  { id: 'wheel', label: 'Wheel', blurb: 'Large wheel with labels, Command Council style.' },
];

export type MiniOrbAction =
  | 'chat' | 'voice' | 'globe' | 'crypto' | 'earnings' | 'bots'
  | 'rpc' | 'alerts' | 'wallet' | 'collapse';

export interface MiniOrbItem {
  id: MiniOrbAction; label: string; glyph: string; color: string;
  /** World to open, when navigation. */
  world?: string;
  /** STAR prompt to send, when conversation. */
  prompt?: string;
}

export interface OrbContext {
  activeWorld: string;
  alertState: 'ACTIVE' | 'CONFIRMED' | 'NONE';
  starBusy: boolean;
  starOpen: boolean;
}

/** Context-aware item set: current world drops out (already
 *  there), alerts surface only when recorded, RPC shortcut
 *  appears in crypto/infrastructure contexts. */
export function miniOrbItems(ctx: OrbContext): MiniOrbItem[] {
  const all: MiniOrbItem[] = [
    { id: 'chat', label: ctx.starOpen ? 'Close chat' : 'STAR chat', glyph: '✦', color: '#8B5CFF' },
    { id: 'voice', label: 'Talk', glyph: '🎙', color: '#00B7FF', prompt: 'STAR, talk to me — what is happening right now?' },
    { id: 'globe', label: 'Globe', glyph: '🌐', color: '#00B7FF', world: 'globe' },
    { id: 'crypto', label: 'Crypto 58', glyph: '⬡', color: '#F7931A', world: 'crypto-workspaces' },
    { id: 'earnings', label: 'Earnings', glyph: '💰', color: '#32D74B', world: 'earnings' },
    { id: 'bots', label: 'Bots', glyph: '🤖', color: '#8B5CFF', world: 'bots' },
    { id: 'rpc', label: 'RPC', glyph: '⛓', color: '#00B7FF', prompt: 'Do we have every RPC? RPC federation health.' },
    { id: 'wallet', label: 'Wallet', glyph: '👛', color: '#FFB020', world: 'wallet' },
    { id: 'collapse', label: 'Collapse', glyph: '✕', color: '#B8B8B8' },
  ];
  const items = all.filter((i) => i.world !== ctx.activeWorld);
  if (ctx.alertState !== 'NONE') {
    items.splice(2, 0, { id: 'alerts', label: ctx.alertState === 'ACTIVE' ? 'ACTIVE alert' : 'Alert', glyph: '⚠',
      color: ctx.alertState === 'ACTIVE' ? '#FF3B30' : '#FFB020', world: 'security' });
  }
  return items;
}

/** Pure positions (px offsets from orb center) per layout.
 *  Bottom-right anchored: negative x/y go up-left on screen. */
export function miniOrbPositions(layout: OrbLayout, count: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    if (layout === 'vertical') out.push({ x: 0, y: -(64 + i * 56) });
    else if (layout === 'dock') out.push({ x: -(64 + i * 56), y: 0 });
    else if (layout === 'radial') {
      const a = (i / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
      out.push({ x: Math.round(Math.cos(a) * 96), y: Math.round(Math.sin(a) * 96) });
    } else if (layout === 'wheel') {
      const a = Math.PI + (count <= 1 ? 0.5 : i / (count - 1)) * (Math.PI / 2);
      out.push({ x: Math.round(Math.cos(a) * 150), y: Math.round(Math.sin(a) * 150) });
    } else { // arc: quarter arc up-left, radius grows slightly
      const t = count <= 1 ? 0.5 : i / (count - 1);
      const a = Math.PI + t * (Math.PI / 2);
      const r = 92 + (i % 2) * 18;
      out.push({ x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r) });
    }
  }
  return out;
}

const KEY = 'mti6-orb-layout-v1';
export function loadOrbLayout(): OrbLayout {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    return ORB_LAYOUTS.some((l) => l.id === v) ? (v as OrbLayout) : 'arc';
  } catch { return 'arc'; }
}
export function saveOrbLayout(layout: OrbLayout): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, layout); } catch { /* session only */ }
}
export function nextOrbLayout(layout: OrbLayout): OrbLayout {
  const i = ORB_LAYOUTS.findIndex((l) => l.id === layout);
  return ORB_LAYOUTS[(i + 1) % ORB_LAYOUTS.length].id;
}

export function orbMiniOrbViolations(): string[] {
  const bad: string[] = [];
  if (ORB_LAYOUTS.length !== 5) bad.push('layouts-not-5');
  for (const l of ORB_LAYOUTS) {
    const pos = miniOrbPositions(l.id, 8);
    if (pos.length !== 8 || pos.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) bad.push(`pos-${l.id}`);
  }
  const none = miniOrbItems({ activeWorld: 'globe', alertState: 'NONE', starBusy: false, starOpen: false });
  if (none.some((i) => i.id === 'alerts')) bad.push('alert-without-record');
  if (none.some((i) => i.world === 'globe')) bad.push('current-world-shown');
  const active = miniOrbItems({ activeWorld: 'crypto', alertState: 'ACTIVE', starBusy: false, starOpen: false });
  if (!active.some((i) => i.id === 'alerts' && i.color === '#FF3B30')) bad.push('active-alert-missing');
  return bad;
}
