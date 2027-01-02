/* Living Media 2027-01-02 — Daniel: we want a lot of live
 * moving pics. Bots change quality of video and live pic,
 * make their own story video staying on that subject, clear
 * and interesting, more graphics and emojis. Storyline off
 * researched information, like a movie with real information.
 * Tap any time for information. Town pic says welcome to
 * that town, click the photo of the name, how it looks, main
 * places they advertise and their ghettos honest. Toggle in
 * the live pic top right, information bottom half; in that
 * live videos section: record live video stored there, bot
 * videos about the town, live pics about the town, and real
 * live pics taken off live cameras.
 * Relayed Living World Media Engine fits the same design:
 * platform-wide cinematic research, media center, production
 * studio, touch anything, badges real versus generated.
 * Relay is design input; illustrative numbers never carried.
 *
 * Extends Bot Video (sources, quality, info modes, settings)
 * and Town Media (categories, source-named rules). Duplicates
 * neither. Colour law stands over the relay: LIVE is blue
 * #00B7FF, red only confirmed active alerts, green verified
 * or profits, absence never green.
 *
 * Honest: prepared design and rules. No camera, recording,
 * storage, or video generation is claimed connected or live
 * today. Recording only where the provider authorizes it.
 * Execution DISABLED, canExecute false every row. */
import { BOT_VIDEO_SOURCES, BOT_VIDEO_QUALITY,
  BOT_VIDEO_INFO_MODES, NO_DATA } from './bot-video-20270102';
import { MEDIA_CATEGORIES, TOWN_MEDIA_RULES } from './town-media';

export const LIVING_MEDIA_CAN_EXECUTE = false as const;
export const LIVING_MEDIA_DATE = '2027-01-02' as const;
export { NO_DATA };

export type LivingMediaState = 'PREPARED' | 'NO_DATA' | 'NOT_CONNECTED';

export interface LivingMediaModule {
  id: string;
  name: string;
  does: string;
  honestRule: string;
  state: LivingMediaState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* Five connected modules, one system platform-wide. */
export const LIVING_MEDIA_MODULES: LivingMediaModule[] = [
  { id: 'media-engine', name: 'Living World Media Engine',
    does: 'Interactive moving pics everywhere: globe, towns, encyclopedia, crypto, earnings, game world',
    honestRule: 'Every visual badged real, live, generated, enhanced, reconstruction, or unverified',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'cinematic-studio', name: 'STAR Cinematic Research Studio',
    does: 'Bots research a subject and build a story video like a movie with real information',
    honestRule: 'Every scene tied to a sourced fact; unknown stays UNKNOWN, never filled with invention',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'media-vault', name: 'Location Media Vault',
    does: 'One reusable template per place: research, photos, cameras, recordings, bot videos, sources',
    honestRule: 'Empty shelf shows NO_DATA plain; no fake counts, no invented media',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'camera-gateway', name: 'Live Camera Gateway',
    does: 'Authorized public live cameras, country to state to town, real live pics off live cameras',
    honestRule: 'LIVE only playing or dated probe; private and enforcement feeds excluded, people anonymous',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'visual-intelligence', name: 'Interactive Visual Intelligence',
    does: 'Tap a building, street, business, landmark, or neighborhood in the pic, info opens',
    honestRule: 'Tap panel shows source and date; no source, the panel says NO_DATA, never a guess',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface LivingMediaScreenPart {
  id: string;
  name: string;
  how: string;
  canExecute: false;
}

/* Town screen: welcome pic top, information bottom half,
 * live videos toggle top right of the pic. */
export const LIVING_MEDIA_SCREEN: LivingMediaScreenPart[] = [
  { id: 'welcome-pic', name: 'Welcome live pic',
    how: 'Moving pic of the town with its name welcome sign; click the photo to enter that town',
    canExecute: false },
  { id: 'whole-town', name: 'Whole town honest',
    how: 'Main places they advertise and the ghettos and underserved neighborhoods, shown respectful and real',
    canExecute: false },
  { id: 'media-toggle', name: 'Live videos toggle top right',
    how: 'Toggle button in the pic top right opens the location media center, one tap, full screen',
    canExecute: false },
  { id: 'info-bottom', name: 'Information bottom half',
    how: 'Overview, history, neighborhoods, businesses, places, transport, opportunities, sources below the pic',
    canExecute: false },
  { id: 'tap-anything', name: 'Tap any time for information',
    how: 'Tap anything in the pic or story video; info screen or bubble opens, zoom up on any detail',
    canExecute: false },
  { id: 'ask-star', name: 'Ask STAR',
    how: 'Chat, text, voice on Daniel tap, or sign on Daniel tap; STAR he/him explains the subject plain',
    canExecute: false },
];

export interface LivingMediaSection {
  id: string;
  name: string;
  holds: string;
  state: LivingMediaState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* Inside the toggle: the location media center shelves. */
export const LIVING_MEDIA_SECTIONS: LivingMediaSection[] = [
  { id: 'live-cameras', name: 'Live cameras', holds: 'Authorized real-world camera streams for this place',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'recorded-live', name: 'Recorded live videos', holds: 'Live video Daniel records, stored here, only where recording is authorized',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'bot-videos', name: 'Bot videos about the town', holds: 'Story videos STAR and Tribe make about this town from researched information',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'live-pics', name: 'Live pics about the town', holds: 'Moving living pictures of the town, quality changeable in the pic',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'camera-pics', name: 'Real live pics off live cameras', holds: 'Real stills taken off live cameras, capture time and camera named on every pic',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'real-photos', name: 'Real photographs', holds: 'Authentic photographs, source, author, and license shown',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'documentaries', name: 'Documentaries', holds: 'Research-based cinematic stories, narrator and length Daniel picks',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'historical', name: 'Historical media', holds: 'Historical photographs and footage with their real dates',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'my-recordings', name: 'My recordings', holds: 'Videos Daniel personally records, his shelf, his delete',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { id: 'sources', name: 'Media sources', holds: 'Original sources and verification behind every pic, video, and claim',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export const LIVING_MEDIA_RECORD_CONTROLS = [
  'Record', 'Stop', 'Save', 'Replay', 'Edit', 'Create story', 'Export', 'Delete',
] as const;

export interface LivingMediaScene {
  id: string;
  name: string;
  builtFrom: string;
  canExecute: false;
}

/* Bot story video: storyline off researched information. */
export const LIVING_MEDIA_SCENES: LivingMediaScene[] = [
  { id: 'welcome', name: 'Welcome introduction', builtFrom: 'Place name, where it is, why it matters, STAR narration', canExecute: false },
  { id: 'history', name: 'Historical background', builtFrom: 'Sourced history with dates, historical media badged with its date', canExecute: false },
  { id: 'today', name: 'Present-day place', builtFrom: 'Current streets, transport, and movement, scheduled labelled SCHEDULED', canExecute: false },
  { id: 'places', name: 'Important places', builtFrom: 'Landmarks and main places they advertise, tap each for information', canExecute: false },
  { id: 'business', name: 'Businesses and money', builtFrom: 'Businesses, opportunities, numbers with a graph next to every number', canExecute: false },
  { id: 'neighborhoods', name: 'Neighborhoods whole town', builtFrom: 'Every neighborhood including ghettos and underserved areas, respectful, no mocking', canExecute: false },
  { id: 'discoveries', name: 'Interesting discoveries', builtFrom: 'Researched finds bots surface to Daniel attention, plain good or not good', canExecute: false },
  { id: 'sources', name: 'Sources and more', builtFrom: 'Every claim source named; unverified labelled UNVERIFIED, never dressed as fact', canExecute: false },
];

export interface LivingMediaBadge {
  id: string;
  label: string;
  meaning: string;
  colour: string;
  canExecute: false;
}

/* Real versus generated, badge on every visual. MTI6 colour
 * law: LIVE blue, red confirmed alerts only, green verified. */
export const LIVING_MEDIA_BADGES: LivingMediaBadge[] = [
  { id: 'authentic', label: 'AUTHENTIC', meaning: 'Verified real-world media, source and date shown', colour: 'green verified', canExecute: false },
  { id: 'live', label: 'LIVE', meaning: 'Actual live camera feed playing or dated probe proven', colour: 'blue #00B7FF live', canExecute: false },
  { id: 'ai-generated', label: 'AI-GENERATED', meaning: 'Created by the bots, never claimed real footage', colour: 'violet bots', canExecute: false },
  { id: 'ai-enhanced', label: 'AI-ENHANCED', meaning: 'Original media improved: quality, stabilize, colour, subtitles, graphics, emojis', colour: 'violet bots', canExecute: false },
  { id: 'reconstruction', label: 'RECONSTRUCTION', meaning: 'Historical or conceptual recreation, labelled in the info', colour: 'amber paper', canExecute: false },
  { id: 'unverified', label: 'UNVERIFIED', meaning: 'Authenticity not established yet, discovery is not verification', colour: 'neutral absence never green', canExecute: false },
];

export interface LivingMediaControl {
  id: string;
  group: string;
  choices: string;
  canExecute: false;
}

/* Everything changeable in Settings, clean and right. */
export const LIVING_MEDIA_CONTROLS: LivingMediaControl[] = [
  { id: 'video-quality', group: 'Quality', choices: 'Auto, data saver, decent, high, highest source; changeable in the video itself', canExecute: false },
  { id: 'pic-quality', group: 'Quality', choices: 'Original or enhanced live pic; enhanced badged AI-ENHANCED', canExecute: false },
  { id: 'presentation', group: 'Story', choices: 'Documentary, cinematic, or educational; story length Daniel picks', canExecute: false },
  { id: 'narrator', group: 'Story', choices: 'STAR or a selected Tribe bot narrates; Angels security separate, no wings', canExecute: false },
  { id: 'audio-music', group: 'Story', choices: 'Narration on or off, cinematic music on or off', canExecute: false },
  { id: 'graphics-emojis', group: 'Design', choices: 'Graphics basic or advanced, emojis on or off, labels on or off', canExecute: false },
  { id: 'info-detail', group: 'Interaction', choices: 'Compact or detailed information; info screen, bubble, or both', canExecute: false },
  { id: 'media-type', group: 'Interaction', choices: 'Live, recorded, bot-made, or real photos first in the media center', canExecute: false },
  { id: 'zoom', group: 'Interaction', choices: 'Manual pinch and tap zoom, or auto-zoom on what Daniel asked about', canExecute: false },
  { id: 'recording', group: 'Recording', choices: 'Authorized recording controls only; where recordings store, Daniel delete anytime', canExecute: false },
  { id: 'interaction', group: 'Interaction', choices: 'Touch, chat, text, voice on tap, sign on tap; maps and globe stay the same', canExecute: false },
  { id: 'attention', group: 'Attention', choices: 'Bots bring discoveries to Daniel attention; quiet hours Daniel sets', canExecute: false },
];

/* Platform-wide subjects, not towns only. */
export const LIVING_MEDIA_SUBJECTS = [
  'country state city town neighborhood', 'business building landmark venue',
  'ocean river lake land', 'cryptocurrency DEX CEX earnings',
  'vehicle plane boat transport', 'historical event person culture',
  'science discovery how things are made', 'encyclopedia research any subject',
] as const;

export const LIVING_MEDIA_LAWS = [
  'Real information movie: storyline built off researched information, every claim source named',
  'Badge every visual AUTHENTIC, LIVE, AI-GENERATED, AI-ENHANCED, RECONSTRUCTION, or UNVERIFIED',
  'LIVE only playing or dated probe, blue not red; red only confirmed active alerts, absence never green',
  'Quality changes in the video or live pic where the source offers it; enhanced never claimed original',
  'Whole town honest: main places they advertise and ghettos shown respectful, people anonymous, no mocking',
  'Record and store only where the camera provider authorizes recording; a gate is a gate, said plain',
  'No login, paywall, DRM, private, or rights bypass; private places and private video stay private',
  'Tap anything for information with source and date; unknown UNKNOWN, empty shelf NO_DATA, never invented',
  'Our rules in every bot mind: no scams, no stealing, no hurting people, protect Daniel family good people',
  'Settings change design and interaction; reserved gates and personal values never change by a setting',
] as const;

export const LIVING_MEDIA_TRUTH = {
  state: 'PREPARED' as const,
  connected: 0 as const,
  live: 0 as const,
  execution: 'DISABLED' as const,
  canExecute: false as const,
  notes: [
    'Prepared design and rules; no camera, recording, storage, or generation claimed connected today.',
    'Dated probe per camera owed before any LIVE label; recording rights recorded per provider first.',
    'Relay illustrative statistics, test results, and worker activity not carried as live platform data.',
  ],
} as const;

export interface LivingMediaCounts {
  modules: number;
  screenParts: number;
  sections: number;
  recordControls: number;
  scenes: number;
  badges: number;
  controls: number;
  subjects: number;
  laws: number;
  videoSources: number;
  qualityLevels: number;
  infoModes: number;
  townMediaCategories: number;
  townMediaRules: number;
  prepared: number;
  noData: number;
  connected: 0;
  live: 0;
  count: 'UNKNOWN';
  execution: 'DISABLED';
  canExecute: false;
}

export function livingMediaCounts(): LivingMediaCounts {
  const rows = [...LIVING_MEDIA_MODULES, ...LIVING_MEDIA_SECTIONS];
  return {
    modules: LIVING_MEDIA_MODULES.length,
    screenParts: LIVING_MEDIA_SCREEN.length,
    sections: LIVING_MEDIA_SECTIONS.length,
    recordControls: LIVING_MEDIA_RECORD_CONTROLS.length,
    scenes: LIVING_MEDIA_SCENES.length,
    badges: LIVING_MEDIA_BADGES.length,
    controls: LIVING_MEDIA_CONTROLS.length,
    subjects: LIVING_MEDIA_SUBJECTS.length,
    laws: LIVING_MEDIA_LAWS.length,
    videoSources: BOT_VIDEO_SOURCES.length,
    qualityLevels: BOT_VIDEO_QUALITY.length,
    infoModes: BOT_VIDEO_INFO_MODES.length,
    townMediaCategories: MEDIA_CATEGORIES.length,
    townMediaRules: TOWN_MEDIA_RULES.length,
    prepared: rows.filter((r) => r.state === 'PREPARED').length,
    noData: rows.filter((r) => r.state === 'NO_DATA').length,
    connected: 0,
    live: 0,
    count: 'UNKNOWN',
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function validateLivingMedia(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const row of [...LIVING_MEDIA_MODULES, ...LIVING_MEDIA_SCREEN,
    ...LIVING_MEDIA_SECTIONS, ...LIVING_MEDIA_SCENES,
    ...LIVING_MEDIA_BADGES, ...LIVING_MEDIA_CONTROLS]) {
    if (ids.has(row.id)) problems.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    if (row.canExecute !== false) problems.push(`canExecute ${row.id}`);
  }
  for (const row of [...LIVING_MEDIA_MODULES, ...LIVING_MEDIA_SECTIONS])
    if (row.fallback !== NO_DATA) problems.push(`fallback ${row.id}`);
  if (BOT_VIDEO_SOURCES.length !== 6) problems.push('video sources not 6');
  if (MEDIA_CATEGORIES.length !== 6) problems.push('town media categories not 6');
  return problems;
}
