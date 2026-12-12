/* Living World 2.0 (Daniel spec 2026-12-12): adaptive visual
 * presence, digital personas, voice identity.
 * Themes/forms/layers/voices are OWNER presentation preferences —
 * they restyle how recorded state is shown, never invent state.
 * Voice mimic + speaker identification: permission-based and
 * transparent ONLY. Owner's own profile with his explicit
 * consent; NO cloning/mimicking other people, no covert
 * listening, no speaker ID without permission + a connected
 * provider (NOT_CONNECTED until then). Canonical Tribe names;
 * Risk/Yield/Research stay assignment roles, never bot names. */
import { TRIBE_PRINCIPALS } from './worlds-data';

/* 1 — Adaptive Visual Reality Engine: themes */
export type WorldThemeId = 'command' | 'real-world' | 'cyberpunk' | 'corporate' | 'adventure' | 'custom-owner';
export interface WorldTheme {
  id: WorldThemeId; label: string; icon: string; visuals: string; bestFor: string;
  accent: string; glow: string; surface: string;
}
export const WORLD_THEMES: WorldTheme[] = [
  { id: 'command', label: 'Command Center', icon: '🛰️', visuals: 'Holographic displays · digital maps · data walls · strategic tables · tactical overlays', bestFor: 'Security · Operations · Intelligence', accent: '#00B7FF', glow: 'rgba(0,183,255,.35)', surface: '#050505' },
  { id: 'real-world', label: 'Real World', icon: '🗺️', visuals: 'Streets · buildings · warehouses · stores · delivery vehicles · neighborhoods (digital twin)', bestFor: 'Deliveries · local earnings · place intelligence', accent: '#32D74B', glow: 'rgba(50,215,75,.3)', surface: '#071008' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: '🌆', visuals: 'Neon roads · flying vehicles · holographic signage · futuristic control hubs', bestFor: 'Crypto city · night operations', accent: '#FF2E9E', glow: 'rgba(255,46,158,.35)', surface: '#0d0514' },
  { id: 'corporate', label: 'Corporate', icon: '🏢', visuals: 'Offices · conference rooms · operations centers', bestFor: 'Reports · presentations · professional review', accent: '#C7D2FE', glow: 'rgba(199,210,254,.3)', surface: '#0a0c14' },
  { id: 'adventure', label: 'Adventure', icon: '🧭', visuals: 'Cities · regions · territories · missions · expeditions — activities become journeys', bestFor: 'Missions · discovery · exploration', accent: '#FFB020', glow: 'rgba(255,176,32,.32)', surface: '#120c04' },
  { id: 'custom-owner', label: 'Custom Owner', icon: '👑', visuals: 'Daniel designs his own world — stainless command center, crypto city, space station, futuristic New York, hybrid', bestFor: 'Owner-defined world identity', accent: '#8B5CFF', glow: 'rgba(139,92,255,.4)', surface: '#0a0616' },
];

/* 2 — Dynamic bot visual forms */
export type BotFormId = 'avatar' | 'workspace' | 'command' | 'ambient';
export const BOT_FORMS: { id: BotFormId; label: string; use: string }[] = [
  { id: 'avatar', label: 'Avatar Form', use: 'Human-like appearance during conversations' },
  { id: 'workspace', label: 'Workspace Form', use: 'Observed while working — researcher / engineer / analyst / builder dress' },
  { id: 'command', label: 'Command Form', use: 'Professional leadership appearance for reports and presentations' },
  { id: 'ambient', label: 'Ambient Form', use: 'Simple visual identity in the background while active' },
];

/* 4 — Digital Twin layers (toggle on/off; state honesty per layer) */
export type TwinLayerId = 'world' | 'crypto' | 'earnings' | 'assets' | 'opportunities' | 'deliveries' | 'bots' | 'security' | 'accounts' | 'missions';
export const TWIN_LAYERS: { id: TwinLayerId; label: string; icon: string; source: string }[] = [
  { id: 'world', label: 'World', icon: '🌍', source: 'Globe map + place intelligence (recorded)' },
  { id: 'crypto', label: 'Crypto', icon: '₿', source: '58 DEX screens, live legs labelled per screen' },
  { id: 'earnings', label: 'Earnings', icon: '💰', source: 'Recorded opportunities only — 0 pins until a real location is recorded' },
  { id: 'assets', label: 'Assets', icon: '📊', source: 'Watch-wallet balances; NO_DATA without a recorded public address' },
  { id: 'opportunities', label: 'Opportunities', icon: '🎯', source: 'Recorded pipeline, ends PREPARED — never EXECUTED' },
  { id: 'deliveries', label: 'Deliveries', icon: '📦', source: 'NOT_CONNECTED until a carrier/food provider connects — no fake pins' },
  { id: 'bots', label: 'Bots', icon: '🤖', source: 'STAR + 12 canonical Tribe, recorded assignments only' },
  { id: 'security', label: 'Security', icon: '🛡️', source: 'Alerts red only when CONFIRMED + ACTIVE' },
  { id: 'accounts', label: 'Accounts', icon: '🔐', source: 'Connected-account state only; secrets never shown' },
  { id: 'missions', label: 'Missions', icon: '🚀', source: 'Recorded missions/progress from real activity only' },
];

/* 5 — Voice identity: styles + packs, owner-controlled */
export const VOICE_STYLES = ['Professional', 'Friendly', 'Analytical', 'Casual', 'Corporate', 'Futuristic', 'Energetic', 'Calm', 'Luxury', 'Tactical'] as const;
export type VoiceStyle = (typeof VOICE_STYLES)[number];
export const VOICE_PACKS = ['Neutral International', 'New York', 'Southern US', 'British', 'Australian'] as const;
export type VoicePack = (typeof VOICE_PACKS)[number];
export interface VoiceProfile { style: VoiceStyle; pack: VoicePack; rate: number; pitch: number }
export const DEFAULT_VOICE: VoiceProfile = { style: 'Calm', pack: 'Neutral International', rate: 1, pitch: 1 };
/* Style -> speech-synthesis shaping (presentation only; the words
 * spoken are recorded lines, never invented). */
export function voiceShaping(style: VoiceStyle): { rate: number; pitch: number } {
  switch (style) {
    case 'Energetic': return { rate: 1.12, pitch: 1.08 };
    case 'Tactical': return { rate: 1.05, pitch: 0.85 };
    case 'Luxury': return { rate: 0.9, pitch: 0.95 };
    case 'Futuristic': return { rate: 0.98, pitch: 0.8 };
    case 'Friendly': case 'Casual': return { rate: 1.02, pitch: 1.05 };
    case 'Analytical': case 'Professional': case 'Corporate': return { rate: 0.97, pitch: 0.98 };
    default: return { rate: 0.95, pitch: 1 };
  }
}

/* 6+7 — Voice mimic + presence detection: permission model.
 * Hard rules, enforced in code and shown in UI. */
export const VOICE_IDENTITY_RULES = [
  'Owner profile only: a voice profile may be created solely from Daniel’s own voice, with his explicit consent recorded here',
  'NO cloning or mimicking other people — family/team profiles need that person’s own consent, never assumed',
  'No covert listening: microphones/cameras only while Daniel has them enabled, always visibly indicated',
  'Speaker identification is NOT_CONNECTED until Daniel grants permission AND a provider connects — unknown speakers stay UNKNOWN',
  'Live camera / social live feeds are observation surfaces only; faces/voices in them are never cloned or identified',
] as const;
export interface VoiceIdentityState {
  ownerConsent: boolean;          // Daniel's explicit consent for HIS profile
  micEnabledByOwner: boolean;     // transparent, owner toggled
  providerConnected: boolean;     // cloning/speaker-ID provider — false today
}
export function voiceIdentityStatus(s: VoiceIdentityState): { mimic: string; speakerId: string } {
  return {
    mimic: !s.ownerConsent ? 'OWNER CONSENT REQUIRED — no profile created'
      : !s.providerConnected ? 'CONSENT RECORDED · provider NOT_CONNECTED — no clone exists'
      : 'OWNER PROFILE ACTIVE (consent + provider)',
    speakerId: !s.micEnabledByOwner ? 'MIC OFF — nobody is being listened to'
      : !s.providerConnected ? 'MIC ON (owner-enabled) · speaker ID NOT_CONNECTED — speakers read UNKNOWN'
      : 'SPEAKER ID ACTIVE (permission + provider)',
  };
}

/* 8 — Conversational environment: spatial positions.
 * STAR center-top, Daniel center, Tribe around — glow = the
 * participant currently speaking (real speech only). */
export interface SpatialSeat { name: string; x: number; y: number; role: string }
export function spatialSeats(participants: string[]): SpatialSeat[] {
  const others = participants.filter((p) => p !== 'STAR' && p !== 'DANIEL');
  const seats: SpatialSeat[] = [
    { name: 'STAR', x: 50, y: 14, role: 'Orchestrator' },
    { name: 'DANIEL', x: 50, y: 86, role: 'Owner' },
  ];
  others.forEach((name, i) => {
    const angle = Math.PI * (0.15 + (0.7 * (others.length === 1 ? 0.5 : i / (others.length - 1))));
    seats.push({ name, x: 50 + 42 * Math.cos(angle), y: 52 - 30 * Math.sin(angle), role: 'Tribe principal' });
  });
  return seats;
}

/* 10 — Reality layers: every scene value classified */
export type RealityClass = 'VERIFIED_REAL' | 'ESTIMATED' | 'SIMULATION' | 'UNKNOWN';
export const REALITY_LAYERS: { id: RealityClass; label: string; color: string; examples: string }[] = [
  { id: 'VERIFIED_REAL', label: 'VERIFIED REAL', color: '#32D74B', examples: 'Connected data — deliveries, packages, orders, wallet balances, assets (only when actually connected)' },
  { id: 'ESTIMATED', label: 'ESTIMATED', color: '#FFB020', examples: 'System forecasts — ETA predictions, earnings projections — always labelled ESTIMATED' },
  { id: 'SIMULATION', label: 'SIMULATION', color: '#00B7FF', examples: 'Demonstrations, planning, what-if scenarios — always labelled SIMULATION' },
  { id: 'UNKNOWN', label: 'UNKNOWN', color: '#B8B8B8', examples: 'No source yet — reads UNKNOWN / NO_DATA / NOT_CONNECTED, never zero, never invented' },
];
export function classifyReality(input: { connected: boolean; forecast: boolean; simulated: boolean }): RealityClass {
  if (input.simulated) return 'SIMULATION';
  if (input.connected && !input.forecast) return 'VERIFIED_REAL';
  if (input.forecast) return 'ESTIMATED';
  return 'UNKNOWN';
}

/* 11 — Emotional presence: behaviour from real state only */
export function presenceBehaviour(input: { confirmedActiveAlert: boolean; complexTask: boolean; presenting: boolean }): string {
  if (input.confirmedActiveAlert) return 'Walking with urgency — CONFIRMED + ACTIVE alert (real state)';
  if (input.presenting) return 'Presenting findings together — recorded lines only';
  if (input.complexTask) return 'Collaborating / gathering around the mission — recorded task';
  return 'Stationed — believable operational presence, bots never pretend to be human';
}

/* Owner preferences, persisted + validated */
export interface Living2Prefs {
  theme: WorldThemeId;
  customWorldName: string;
  form: BotFormId;
  twinLayers: Record<TwinLayerId, boolean>;
  voices: Record<string, VoiceProfile>;
  identity: VoiceIdentityState;
}
export const LIVING2_KEY = 'mti6_living_world_2_v1';
export const BOT_NAMES = ['STAR', ...TRIBE_PRINCIPALS.map((p) => p.displayName)];
export function defaultPrefs(): Living2Prefs {
  return {
    theme: 'command', customWorldName: '', form: 'avatar',
    twinLayers: Object.fromEntries(TWIN_LAYERS.map((l) => [l.id, l.id !== 'deliveries'])) as Record<TwinLayerId, boolean>,
    voices: {}, identity: { ownerConsent: false, micEnabledByOwner: false, providerConnected: false },
  };
}
export function loadPrefs(): Living2Prefs {
  const d = defaultPrefs();
  try {
    const raw = JSON.parse((typeof localStorage !== 'undefined' ? localStorage.getItem(LIVING2_KEY) : null) ?? 'null') as Partial<Living2Prefs> | null;
    if (!raw) return d;
    return {
      theme: WORLD_THEMES.some((t) => t.id === raw.theme) ? raw.theme as WorldThemeId : d.theme,
      customWorldName: typeof raw.customWorldName === 'string' ? raw.customWorldName.slice(0, 60) : '',
      form: BOT_FORMS.some((f) => f.id === raw.form) ? raw.form as BotFormId : d.form,
      twinLayers: { ...d.twinLayers, ...(raw.twinLayers ?? {}) },
      voices: raw.voices && typeof raw.voices === 'object' ? raw.voices : {},
      /* providerConnected can never be self-granted from storage */
      identity: {
        ownerConsent: raw.identity?.ownerConsent === true,
        micEnabledByOwner: raw.identity?.micEnabledByOwner === true,
        providerConnected: false,
      },
    };
  } catch { return d; }
}
export function savePrefs(p: Living2Prefs): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(LIVING2_KEY, JSON.stringify(p)); } catch { /* applies anyway */ }
}

export function living2Violations(p: Living2Prefs): string[] {
  const v: string[] = [];
  if (!WORLD_THEMES.some((t) => t.id === p.theme)) v.push('unknown-theme');
  if (p.identity.providerConnected) v.push('provider-self-granted');
  for (const name of Object.keys(p.voices)) {
    if (!BOT_NAMES.includes(name)) v.push(`voice-for-noncanonical:${name}`);
  }
  return v;
}
