/* Bot Video 2027-01-02 — Daniel: my bots can play any
 * video in decent quality like YouTube, Facebook, Instagram,
 * any web videos if I ask. Very interactive: zoom up on any
 * screen, give whatever information in a screen or bubble,
 * varies, change it in Settings. Chat or text with the bots.
 * Bots very human-like, realist look and expressions off the
 * charts. Change everything in Settings: design and how
 * interaction with the bot can be. Quality can change in
 * the video or pic. Bots bring up any info Daniel needs and
 * bring info to his attention.
 *
 * Extends Bots Right (STAR he/him, 12 Tribe, Angels separate
 * registry no wings, our rules) and live-video truth
 * (LIVE only playing or dated check, still is a still) and
 * Owner Command channels. Duplicates none of them.
 *
 * Honest: playback is prepared through each source official
 * player or link-out. No login, paywall, DRM, or rights
 * bypass; private video stays private. Quality changes only
 * where the source player offers it. Nothing claims a feed
 * is connected or LIVE today. Execution DISABLED. */
import { BOTS_RIGHT_ROWS, BOTS_MIND_RULES, NO_DATA }
  from './bots-right-20270102';
import { LIVE_VIDEO_RULES } from './live-video';
import { OWNER_COMMAND_CHANNELS } from './owner-commands-20270101';

export const BOT_VIDEO_CAN_EXECUTE = false as const;
export const BOT_VIDEO_DATE = '2027-01-02' as const;
export { NO_DATA };

export type BotVideoState = 'PREPARED' | 'NO_DATA' | 'NOT_CONNECTED';

export interface BotVideoSource {
  id: string;
  name: string;
  playsHow: string;
  qualityHow: string;
  honestRule: string;
  state: BotVideoState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* Every video Daniel asks for, through its own official
 * player. Decent quality first, quality change in the
 * video or pic where the source offers it. */
export const BOT_VIDEO_SOURCES: BotVideoSource[] = [
  { id: 'youtube', name: 'YouTube',
    playsHow: 'Official embed player in the bot screen, full screen no scroll, play pause seek captions',
    qualityHow: 'Quality picker in the player: auto, decent, high, highest the source and connection allow',
    honestRule: 'Public or Daniel-shared video only; age, login, or rights gate stays a gate, never bypassed',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'facebook', name: 'Facebook video',
    playsHow: 'Official embed or link-out to Facebook when embed is not offered',
    qualityHow: 'Quality setting inside the Facebook player where offered, else honest source quality labelled',
    honestRule: 'Private, friends-only, or login-walled video is never pulled around the wall',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'instagram', name: 'Instagram video and reels',
    playsHow: 'Official embed or link-out to Instagram, reel or post in the bot screen',
    qualityHow: 'Source quality labelled plain; zoom and enhance view never claimed as higher source quality',
    honestRule: 'Private accounts stay private; no scraping around login or rights',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'web-video', name: 'Any web video',
    playsHow: 'Official player, permitted embed, or link-out, whichever the site itself offers',
    qualityHow: 'Quality picker where the player offers one; adaptive quality labelled auto',
    honestRule: 'Sites not known to scam people; if pulling scams, we out. Paywall and DRM stay gates',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'pics', name: 'Pics and stills',
    playsHow: 'Full-screen pic with zoom, pan, and info bubble; a still is labelled a still, never live video',
    qualityHow: 'Original, decent, or data-saver size where the source offers sizes; capture date shown',
    honestRule: 'Dated imagery keeps its date; satellite and camera stills never claimed real-time',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'live-feeds', name: 'Live feeds and cameras',
    playsHow: 'Public feed player when a dated probe proves it answers; scheduled routes labelled SCHEDULED',
    qualityHow: 'Feed quality as offered, labelled; buffering or stale shown plain, never smoothed over',
    honestRule: 'LIVE only playing or dated check; people anonymous, private and enforcement feeds excluded',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface BotVideoQuality {
  id: string;
  label: string;
  meaning: string;
  canExecute: false;
}

/* Quality Daniel can change in the video or pic itself. */
export const BOT_VIDEO_QUALITY: BotVideoQuality[] = [
  { id: 'auto', label: 'Auto', meaning: 'Player picks for the connection; label shows what it picked', canExecute: false },
  { id: 'data-saver', label: 'Data saver', meaning: 'Lowest decent quality, saves Daniel data', canExecute: false },
  { id: 'decent', label: 'Decent', meaning: 'Clear everyday quality, the default Daniel asked for', canExecute: false },
  { id: 'high', label: 'High', meaning: 'Sharper where source and connection allow', canExecute: false },
  { id: 'highest', label: 'Highest source', meaning: 'Best the source itself offers, never upscaled and claimed real', canExecute: false },
];

export interface BotVideoInfoMode {
  id: string;
  name: string;
  how: string;
  canExecute: false;
}

/* Interactive: zoom any screen, info screen or bubble. */
export const BOT_VIDEO_INFO_MODES: BotVideoInfoMode[] = [
  { id: 'zoom', name: 'Zoom up on any screen',
    how: 'Pinch, tap, or tell the bot zoom: video, pic, map, graph, or screen detail fills full screen',
    canExecute: false },
  { id: 'info-screen', name: 'Info screen',
    how: 'Bot opens a full info screen beside or over the video: what it is, source, date, numbers with graphs',
    canExecute: false },
  { id: 'info-bubble', name: 'Info bubble',
    how: 'Small bubble on the video with the one fact Daniel asked for; tap expands to the info screen',
    canExecute: false },
  { id: 'bring-up', name: 'Bring up any info',
    how: 'Daniel asks by chat, text, voice on his tap, or sign on his tap; bot brings the info up right away',
    canExecute: false },
  { id: 'attention', name: 'Bring to my attention',
    how: 'Bots surface what matters: confirmed alerts, money prepared, security flags, T-Mobile type notices, plain good or not good',
    canExecute: false },
];

export interface BotVideoSetting {
  id: string;
  group: string;
  choices: string;
  canExecute: false;
}

/* Everything changeable in Settings, design and interaction. */
export const BOT_VIDEO_SETTINGS: BotVideoSetting[] = [
  { id: 'default-quality', group: 'Video', choices: 'Auto, data saver, decent, high, highest source; changeable in the video too', canExecute: false },
  { id: 'info-style', group: 'Interaction', choices: 'Info screen, info bubble, or both; bubble size and place', canExecute: false },
  { id: 'zoom-style', group: 'Interaction', choices: 'Pinch, tap, voice zoom, auto-zoom on the part Daniel asked about', canExecute: false },
  { id: 'chat-style', group: 'Interaction', choices: 'Chat, text, voice on tap, sign on tap; short answers or full detail', canExecute: false },
  { id: 'attention-level', group: 'Attention', choices: 'Only urgent, money and security, or everything worth knowing; quiet hours Daniel sets', canExecute: false },
  { id: 'bot-look', group: 'Design', choices: 'Realist human-like look per bot, STAR portrait face, Tribe heroic, Angels dark metal no wings', canExecute: false },
  { id: 'expressions', group: 'Design', choices: 'Expression strength off the charts to calm; labelled avatar, never claimed a real person', canExecute: false },
  { id: 'panel-design', group: 'Design', choices: 'Panel colours, layout, toggles, bubble shape; MTI6 colour law and maps globe stay the same', canExecute: false },
];

export const BOT_VIDEO_LAWS = [
  'Daniel asks, bot plays: any video through its official player or link-out, decent quality default',
  'Quality changes in the video or pic where the source offers it; upscaled never claimed source quality',
  'No login, paywall, DRM, private-account, or rights bypass; a gate is a gate and the bot says so plain',
  'LIVE only playing or dated check; SCHEDULED labelled SCHEDULED; a still is a still with its date',
  'Zoom and info never invent detail: unknown stays UNKNOWN, no data shows NO_DATA, absence never green',
  'Human-like realist bots are labelled avatars; STAR he/him, Angels separate no wings, no impersonating real people',
  'Bots bring info to Daniel attention plain good or not good; red only confirmed active alerts',
  'Camera, mic, voice, and sign only on Daniel tap; nothing watches or listens when off',
  'Our rules in every bot mind: no scams, no stealing, no hurting people, protect Daniel family good people',
  'Settings change design and interaction; reserved gates and personal values never change by a setting',
] as const;

export const BOT_VIDEO_TRUTH = {
  state: 'PREPARED' as const,
  connected: 0 as const,
  live: 0 as const,
  execution: 'DISABLED' as const,
  canExecute: false as const,
  notes: [
    'Prepared design and rules; no source is claimed connected or playing live today.',
    'Dated probe per source owed before any LIVE label; embed and link-out honesty per source.',
    'Brain quality NO_DATA, tick live proof owed; human-like look is avatar design, not proven autonomy.',
  ],
} as const;

export interface BotVideoCounts {
  sources: number;
  qualityLevels: number;
  infoModes: number;
  settings: number;
  laws: number;
  bots: number;
  mindRules: number;
  liveVideoRules: number;
  channels: number;
  prepared: number;
  noData: number;
  connected: 0;
  live: 0;
  count: 'UNKNOWN';
  execution: 'DISABLED';
  canExecute: false;
}

export function botVideoCounts(): BotVideoCounts {
  return {
    sources: BOT_VIDEO_SOURCES.length,
    qualityLevels: BOT_VIDEO_QUALITY.length,
    infoModes: BOT_VIDEO_INFO_MODES.length,
    settings: BOT_VIDEO_SETTINGS.length,
    laws: BOT_VIDEO_LAWS.length,
    bots: BOTS_RIGHT_ROWS.length,
    mindRules: BOTS_MIND_RULES.length,
    liveVideoRules: LIVE_VIDEO_RULES.length,
    channels: OWNER_COMMAND_CHANNELS.length,
    prepared: BOT_VIDEO_SOURCES.filter((s) => s.state === 'PREPARED').length,
    noData: BOT_VIDEO_SOURCES.filter((s) => s.state === 'NO_DATA').length,
    connected: 0,
    live: 0,
    count: 'UNKNOWN',
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function validateBotVideo(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const row of [...BOT_VIDEO_SOURCES, ...BOT_VIDEO_QUALITY,
    ...BOT_VIDEO_INFO_MODES, ...BOT_VIDEO_SETTINGS]) {
    if (ids.has(row.id)) problems.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    if (row.canExecute !== false) problems.push(`canExecute ${row.id}`);
  }
  for (const s of BOT_VIDEO_SOURCES)
    if (s.fallback !== NO_DATA) problems.push(`fallback ${s.id}`);
  if (BOTS_RIGHT_ROWS.length !== 14) problems.push('bots not 14');
  if (OWNER_COMMAND_CHANNELS.length !== 3) problems.push('channels not 3');
  return problems;
}
