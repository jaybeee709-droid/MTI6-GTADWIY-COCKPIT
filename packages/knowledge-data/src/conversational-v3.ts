/* Conversational v3 (Daniel 2026-12-12): participation levels,
 * entry/exit, layouts, response priority, dock settings for the
 * multi-bot conversation surface. Presentation + turn-taking
 * order over recorded lines only — priority never invents a
 * response, muted/observer bots never speak, STAR orchestrates,
 * canonical Tribe identities (roles are assignments only). */

export type ParticipationLevel = 'lead' | 'active' | 'observer' | 'muted';
export const PARTICIPATION_LEVELS: { id: ParticipationLevel; label: string; canSpeak: boolean; note: string }[] = [
  { id: 'lead', label: 'LEAD', canSpeak: true, note: 'Orchestrates — STAR by default, speaks first' },
  { id: 'active', label: 'ACTIVE', canSpeak: true, note: 'Full participant — speaks in priority order' },
  { id: 'observer', label: 'OBSERVER', canSpeak: false, note: 'Present and visible — listens, does not speak' },
  { id: 'muted', label: 'MUTED', canSpeak: false, note: 'Present but silent until Daniel unmutes' },
];
export function canSpeak(level: ParticipationLevel): boolean {
  return level === 'lead' || level === 'active';
}
export function nextLevel(level: ParticipationLevel): ParticipationLevel {
  const order: ParticipationLevel[] = ['lead', 'active', 'observer', 'muted'];
  return order[(order.indexOf(level) + 1) % order.length];
}

export type EntryExitStyle = 'fade' | 'slide' | 'rise' | 'none';
export const ENTRY_EXIT_STYLES: { id: EntryExitStyle; label: string; note: string }[] = [
  { id: 'fade', label: 'FADE', note: 'Participants fade in/out in place' },
  { id: 'slide', label: 'SLIDE', note: 'Slide in from the nearest edge' },
  { id: 'rise', label: 'RISE', note: 'Rise up into position like joining the floor' },
  { id: 'none', label: 'NONE', note: 'Instant — no motion (reduced-motion safe)' },
];
export function entryExitMs(style: EntryExitStyle, reducedMotion: boolean): number {
  if (style === 'none' || reducedMotion) return 0;
  return style === 'fade' ? 220 : 320;
}

export type ConversationLayout = 'spatial' | 'grid' | 'focus' | 'theater';
export const CONVERSATION_LAYOUTS: { id: ConversationLayout; label: string; note: string }[] = [
  { id: 'spatial', label: 'SPATIAL', note: 'Around Daniel — STAR top, Tribe in an arc' },
  { id: 'grid', label: 'GRID', note: 'Equal windows in rows — compare everyone' },
  { id: 'focus', label: 'FOCUS', note: 'Lead large, others small along the bottom' },
  { id: 'theater', label: 'THEATER', note: 'One presenter center stage, audience row below' },
];
export interface LayoutSeat { x: number; y: number; w: number }
/* Every seat is clamped inside the stage at any width (phone
 * included): width never exceeds stage-16, x stays in
 * [8, stageW-w-8], secondary rows wrap instead of overflowing. */
export function clampSeat(seat: LayoutSeat, stageW: number): LayoutSeat {
  const stage = Math.max(120, stageW || 900);
  const w = Math.max(80, Math.min(seat.w, stage - 16));
  return { w, y: Math.max(8, seat.y), x: Math.min(Math.max(8, seat.x), Math.max(8, stage - w - 8)) };
}
export function layoutSeats(layout: ConversationLayout, count: number, stageW = 900): LayoutSeat[] {
  if (count <= 0) return [];
  const stage = Math.max(120, stageW || 900);
  const wrap = (seats: LayoutSeat[]) => seats.map((s) => clampSeat(s, stage));
  if (layout === 'grid') {
    /* Responsive grid: 1 col phone, 2 col small, 3 col wide. */
    const cols = Math.min(count, stage < 420 ? 1 : stage < 720 ? 2 : 3);
    const cellW = Math.floor((stage - 16) / cols);
    return wrap(Array.from({ length: count }, (_, i) => ({
      x: 8 + (i % cols) * cellW, y: 8 + Math.floor(i / cols) * 150, w: cellW - 8,
    })));
  }
  if (layout === 'focus' || layout === 'theater') {
    const leadW = layout === 'focus' ? 420 : 340;
    const subW = layout === 'focus' ? 180 : 150;
    const perRow = Math.max(1, Math.floor((stage - 16) / (subW + 10)));
    return wrap(Array.from({ length: count }, (_, i) => i === 0
      ? { x: stage / 2 - leadW / 2, y: 8, w: leadW }
      : {
          x: 8 + ((i - 1) % perRow) * (subW + 10),
          y: (layout === 'focus' ? 190 : 205) + Math.floor((i - 1) / perRow) * 150,
          w: subW,
        }));
  }
  /* spatial arc — arc radius/width shrink with the stage */
  const leadW = Math.min(300, stage - 16);
  const subW = Math.min(240, stage - 16);
  return wrap(Array.from({ length: count }, (_, i) => {
    if (i === 0) return { x: stage / 2 - leadW / 2, y: 8, w: leadW };
    const rest = count - 1;
    const angle = Math.PI * (0.12 + 0.76 * (rest === 1 ? 0.5 : (i - 1) / (rest - 1)));
    return {
      x: stage / 2 + Math.max(0, stage / 2 - subW / 2 - 8) * Math.cos(angle) - subW / 2,
      y: 180 - 70 * Math.sin(angle) + Math.floor((i - 1) / 4) * 150, w: subW,
    };
  }));
}

/* Response priority: who speaks next. Urgent confirmed alerts
 * first, then LEAD, then ACTIVE by owner-set rank, then join
 * order. Observer/muted never enter the queue. */
export interface ResponseCandidate {
  name: string; level: ParticipationLevel; rank: number; joinedAt: number; urgentAlert: boolean;
}
export function responseQueue(candidates: ResponseCandidate[]): ResponseCandidate[] {
  const weight = (c: ResponseCandidate) =>
    (c.urgentAlert ? 0 : 100) + (c.level === 'lead' ? 0 : 10) + c.rank;
  return candidates
    .filter((c) => canSpeak(c.level))
    .sort((a, b) => weight(a) - weight(b) || a.joinedAt - b.joinedAt);
}
export function priorityLabel(c: ResponseCandidate, queue: ResponseCandidate[]): string {
  if (!canSpeak(c.level)) return c.level.toUpperCase();
  const idx = queue.findIndex((q) => q.name === c.name);
  return idx === 0 ? 'SPEAKS NEXT' : `PRIORITY ${idx + 1}`;
}

/* Dock settings */
export type DockSide = 'none' | 'left' | 'right' | 'bottom';
export interface DockSettings {
  defaultDock: DockSide;
  autoDockOnMinimize: boolean;
  snapToEdge: boolean;
  dockWidth: number;
}
export const DEFAULT_DOCK: DockSettings = { defaultDock: 'none', autoDockOnMinimize: false, snapToEdge: true, dockWidth: 300 };
export function snapDock(x: number, stageW: number, winW: number, settings: DockSettings): DockSide {
  if (!settings.snapToEdge) return 'none';
  if (winW >= stageW - 16) return 'none'; /* too wide to dock beside anything */
  if (x <= 24) return 'left';
  if (x + winW >= stageW - 24) return 'right';
  return 'none';
}

export interface ConversationalPrefs {
  layout: ConversationLayout;
  entryExit: EntryExitStyle;
  dock: DockSettings;
  levels: Record<string, ParticipationLevel>;
}
export const CONVERSATIONAL_KEY = 'mti6_conversational_v3';
export function defaultConversationalPrefs(): ConversationalPrefs {
  return { layout: 'spatial', entryExit: 'fade', dock: { ...DEFAULT_DOCK }, levels: { STAR: 'lead' } };
}
export function loadConversationalPrefs(): ConversationalPrefs {
  const d = defaultConversationalPrefs();
  try {
    const raw = JSON.parse((typeof localStorage !== 'undefined' ? localStorage.getItem(CONVERSATIONAL_KEY) : null) ?? 'null') as Partial<ConversationalPrefs> | null;
    if (!raw) return d;
    return {
      layout: CONVERSATION_LAYOUTS.some((l) => l.id === raw.layout) ? raw.layout as ConversationLayout : d.layout,
      entryExit: ENTRY_EXIT_STYLES.some((s) => s.id === raw.entryExit) ? raw.entryExit as EntryExitStyle : d.entryExit,
      dock: {
        defaultDock: ['none', 'left', 'right', 'bottom'].includes(raw.dock?.defaultDock ?? '') ? raw.dock!.defaultDock : 'none',
        autoDockOnMinimize: raw.dock?.autoDockOnMinimize === true,
        snapToEdge: raw.dock?.snapToEdge !== false,
        dockWidth: Math.min(520, Math.max(200, Number(raw.dock?.dockWidth) || DEFAULT_DOCK.dockWidth)),
      },
      levels: raw.levels && typeof raw.levels === 'object' ? raw.levels : d.levels,
    };
  } catch { return d; }
}
export function saveConversationalPrefs(p: ConversationalPrefs): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(CONVERSATIONAL_KEY, JSON.stringify(p)); } catch { /* applies anyway */ }
}
export function conversationalViolations(p: ConversationalPrefs): string[] {
  const v: string[] = [];
  if (Object.values(p.levels).filter((l) => l === 'lead').length > 1) v.push('multiple-leads');
  if (!CONVERSATION_LAYOUTS.some((l) => l.id === p.layout)) v.push('unknown-layout');
  return v;
}
