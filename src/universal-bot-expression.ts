/* Universal Bot Intelligence & Expression Engine (owner Dec 26 2026).
 *
 * ONE engine for STAR, the 12 Tribe principals, the 7 Angels and
 * dynamically spawned workers. Identity, personality, voice and
 * appearance stay per-bot; intelligence, conversation, voice,
 * expression, movement, memory, tools and security routing are
 * shared modules behind Guardian.
 *
 * Angels ride the SAME engine — same conversation, voice and
 * expression — but security-gated: observe / record / alert /
 * prepare only. No enforcement, no execution, no credential
 * handling, no autonomous operations. An Angel may only look or
 * sound alarmed from a verified active alert record.
 *
 * Truth discipline: this module plans and guards; it makes NO
 * network calls, holds NO key values (env NAMES only), spends NO
 * credits and connects NOTHING. KEY_STORED is not connected.
 * A provider becomes usable only in order: key stored ->
 * backend configured -> connection tested (dated) -> provider
 * available -> STAR/bot routing authorized by Daniel.
 * Expressions are generated character performances, never proof
 * a bot feels human emotions. Execution is DISABLED everywhere.
 */
import { DIGITAL_HUMANS, type DigitalHumanKind } from './live-digital-humans';
import { AVATAR_REALISTIC_PROVIDERS } from './avatar-realistic-apis';

export type BotKind = DigitalHumanKind; // STAR | TRIBE | ANGEL | WORKER

/* ---------------- cast: one engine, preserved identities ---------------- */

export interface BotIdentity {
  id: string;
  name: string;
  kind: BotKind;
  /** Role is an assignment, never a permanent limitation. */
  assignment: string;
  /** Angels: security-gated lane inside the same engine. */
  securityGated: boolean;
  authority: 'COORDINATE' | 'PRINCIPAL' | 'NONE' | 'TASK_ONLY';
}

export const UNIVERSAL_CAST: readonly BotIdentity[] = DIGITAL_HUMANS.map((h) => ({
  id: h.id,
  name: h.name,
  kind: h.kind,
  assignment:
    h.kind === 'STAR' ? 'Coordinate STAR + Tribes + Angels + workers; prepare, Daniel approves'
    : h.kind === 'TRIBE' ? 'Tribe principal; domain leadership, assignments can widen'
    : h.kind === 'ANGEL' ? 'Watch, guard, alert, prepare — security-gated, no execution authority'
    : 'Dynamic worker template; authorized tasks only, in lane, report back',
  securityGated: h.kind === 'ANGEL',
  authority:
    h.kind === 'STAR' ? 'COORDINATE'
    : h.kind === 'TRIBE' ? 'PRINCIPAL'
    : h.kind === 'ANGEL' ? 'NONE'
    : 'TASK_ONLY',
}));

/** Spawn a dynamic worker identity on the same engine. The worker
 *  inherits every capability module; Guardian still decides what
 *  it may actually use for this assignment. */
export function spawnWorkerIdentity(id: string, name: string, assignment: string): BotIdentity {
  return {
    id: `worker:${id}`,
    name,
    kind: 'WORKER',
    assignment: assignment || 'Authorized task only',
    securityGated: false,
    authority: 'TASK_ONLY',
  };
}

/* ---------------- capability modules (same for every bot) ---------------- */

export type CapabilityId =
  | 'intelligence' | 'conversation' | 'voice' | 'expression'
  | 'movement' | 'vision' | 'memory' | 'tools' | 'research'
  | 'geography' | 'finance' | 'builder' | 'security' | 'communication';

export interface CapabilityModule {
  id: CapabilityId;
  label: string;
  does: string;
  /** How Angels use this module inside the security gate. */
  angelRule: string;
}

export const CAPABILITY_MODULES: readonly CapabilityModule[] = [
  { id: 'intelligence', label: 'Intelligence', does: 'AI reasoning through the provider router', angelRule: 'Same reasoning; SHARED knowledge scope only, no principal-private memory' },
  { id: 'conversation', label: 'Conversation', does: 'Natural dialogue, text + voice, interruptions', angelRule: 'Same conversation; security answers cite recorded evidence or say UNMEASURED' },
  { id: 'voice', label: 'Voice', does: 'Speech in/out, per-bot voice, pace and tone', angelRule: 'Same voice path, robot register; alarm tone only on verified active alert' },
  { id: 'expression', label: 'Expression', does: 'Face, gaze, blink, head and hand performance', angelRule: 'Same expression set; red/alert face only on verified active alert' },
  { id: 'movement', label: 'Movement', does: 'Idle, walk, run, wave, talk, sit, turn, interact', angelRule: 'Same movement; patrol/autonomous movement stays a locked runtime gate' },
  { id: 'vision', label: 'Vision', does: 'Authorized visual input only', angelRule: 'Observe authorized surfaces only; no scanning/monitoring feed is connected' },
  { id: 'memory', label: 'Memory', does: 'Persistent authorized context per bot', angelRule: 'Recorded alert/evidence register only; secret-shaped text refused un-echoed' },
  { id: 'tools', label: 'Tools', does: 'Function calling through Guardian-approved adapters', angelRule: 'Prepare-only tools; enforcement/execution/credential tools refused' },
  { id: 'research', label: 'Research', does: 'Information retrieval with provenance', angelRule: 'Evidence gathering for owner confirmation; detectors may only propose' },
  { id: 'geography', label: 'Geography', does: 'World Engine / map access', angelRule: 'Read geography; never paint alarm state from unverified data' },
  { id: 'finance', label: 'Finance', does: 'Authorized financial intelligence, observe/prepare', angelRule: 'Watch-only; no transfers, trades, signing or spending, ever' },
  { id: 'builder', label: 'Builder', does: 'Coding and development in authorized lanes', angelRule: 'May prepare security fixes for Daniel; may not deploy/enforce alone' },
  { id: 'security', label: 'Security', does: 'Guardian permissions, audit, alert lifecycle', angelRule: 'Home lane: DETECTED→…→POST_INCIDENT_REVIEW, owner is recorded actor' },
  { id: 'communication', label: 'Communication', does: 'Bot-to-bot coordination through STAR', angelRule: 'Alert via STAR summary/panel; no silent side channels' },
];

/* ---------------- provider router catalog ---------------- */

export type ProviderState =
  | 'LOCAL_READY'            // runs on device today, no key
  | 'RECORDED_LIVE_RECHECK'  // measured live before, dated, recheck owed
  | 'KEY_STORED'             // key in Netlify; NOT connected/tested
  | 'CONFIGURED_UNTESTED'    // wired/configured; no dated test on record
  | 'NOT_CONNECTED'          // candidate; no key/account leg yet
  | 'NOT_INSTALLED'          // local library not added yet
  | 'GATED'                  // needs Daniel ruling / paid / card step
  | 'EXCLUDED'               // revoked or ruled out; never route
  | 'DEAD';                  // shut down; never sign up

export type RouterCapability =
  | 'reasoning' | 'voice-in' | 'voice-out' | 'expression'
  | 'avatar' | 'memory' | 'tools';

export interface RouterProvider {
  id: string;
  name: string;
  capabilities: readonly RouterCapability[];
  transport: string;
  state: ProviderState;
  /** Netlify env var NAME only, never a value. Null = no key. */
  envVar: string | null;
  /** One home per key: gateway server-side, device, or none. */
  keyHome: 'NETLIFY_GATEWAY' | 'DEVICE' | 'NONE';
  freeFirstRank: number;
  note: string;
}

const P = (
  id: string, name: string, capabilities: RouterCapability[], transport: string,
  state: ProviderState, envVar: string | null, keyHome: RouterProvider['keyHome'],
  freeFirstRank: number, note: string,
): RouterProvider => ({ id, name, capabilities, transport, state, envVar, keyHome, freeFirstRank, note });

export const ROUTER_PROVIDERS: readonly RouterProvider[] = [
  P('local-brain', 'STAR local brain (deterministic)', ['reasoning'], 'local', 'LOCAL_READY', null, 'NONE', 1,
    'Always-on floor: answers locally when no provider is authorized/available. Never presented as a cloud model.'),
  P('browser-tts', 'Browser speechSynthesis voices', ['voice-out'], 'device', 'LOCAL_READY', null, 'DEVICE', 2,
    'Per-bot pitch/rate profiles today (STAR/Tribes/Angels/workers). Mouth moves only while real speech speaks.'),
  P('browser-stt', 'Browser SpeechRecognition', ['voice-in'], 'device, mic owner-tap', 'LOCAL_READY', null, 'DEVICE', 3,
    'Where the browser supports it; honest NO_DATA where it does not. Mic never opens by itself.'),
  P('live-digital-stage', 'Live Digital stage (in-page figures)', ['expression', 'avatar'], 'local render', 'LOCAL_READY', null, 'NONE', 4,
    'Real-time talking/moving figures for all 21 cast. Styled depth, not photoreal 3D, not a photograph.'),
  P('openrouter', 'OpenRouter (STAR gateway chain)', ['reasoning'], 'HTTPS via gateway', 'CONFIGURED_UNTESTED', 'MTI6_STAR_API_KEY', 'NETLIFY_GATEWAY', 10,
    'Existing star.chat chain head. Sensitive data: some never sent, rest ZDR-only (from 2027-01-10). Recheck owed.'),
  P('groq', 'Groq', ['reasoning'], 'HTTPS via gateway', 'RECORDED_LIVE_RECHECK', 'MTI6_GROQ_API_KEY', 'NETLIFY_GATEWAY', 11,
    'Measured LIVE via gateway 2026-12-18, re-verified 2026-12-26 dated. Bot routing still needs Daniel authorization.'),
  P('gemini', 'Google Gemini', ['reasoning'], 'HTTPS via gateway', 'CONFIGURED_UNTESTED', 'GEMINI_API_KEY', 'NETLIFY_GATEWAY', 12,
    'Fallback leg in star.chat chain; Gemini Live (voice/video) is a separate NOT_CONNECTED candidate.'),
  P('ollama', 'Ollama Cloud', ['reasoning'], 'HTTPS via gateway', 'KEY_STORED', 'MTI6_OLLAMA_API_KEY', 'NETLIFY_GATEWAY', 13,
    'Key stored Dec 24; catalog leg only, no inference, STAR routing not authorized. Local Ollama = future self-host lane.'),
  P('edenai', 'Eden AI', ['reasoning'], 'HTTPS via gateway', 'KEY_STORED', 'MTI6_EDENAI_API_KEY', 'NETLIFY_GATEWAY', 14,
    'Key stored Dec 24; catalog may answer keyless so it never proves the key. No inference/credits.'),
  P('talkinghead', 'TalkingHead + HeadTTS + HeadAudio', ['expression', 'avatar', 'voice-out'], 'local MIT', 'NOT_INSTALLED', null, 'NONE', 20,
    'Free-first photoreal route: licensed GLB + Three.js + viseme lip-sync on device. Needs licensed models.'),
  P('three-vrm', '@pixiv/three-vrm', ['expression', 'avatar'], 'local MIT', 'NOT_INSTALLED', null, 'NONE', 21,
    'VRM expression/viseme runtime; second local lane.'),
  P('simli', 'Simli', ['avatar', 'expression'], 'WebRTC', 'KEY_STORED', 'MTI6_SIMLI_API_KEY', 'NETLIFY_GATEWAY', 22,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. Small free minutes; no session/credits without Daniel authorization + dated test.'),
  P('tavus', 'Tavus', ['avatar', 'expression'], 'WebRTC', 'KEY_STORED', 'MTI6_TAVUS_API_KEY', 'NETLIFY_GATEWAY', 23,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. Free minutes evaluation only; no session/credits without authorization.'),
  P('anam', 'Anam', ['avatar', 'expression'], 'WebRTC', 'KEY_STORED', 'MTI6_ANAM_API_KEY', 'NETLIFY_GATEWAY', 24,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. Free tier watermarked/non-commercial; evaluation only, no session/credits without authorization.'),
  P('elevenlabs', 'ElevenLabs', ['voice-out', 'voice-in'], 'HTTPS/WebSocket via gateway', 'KEY_STORED', 'MTI6_ELEVENLABS_API_KEY', 'NETLIFY_GATEWAY', 25,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. Free tier non-commercial audition; no inference/credits without authorization.'),
  P('deepgram', 'Deepgram Aura + STT', ['voice-out', 'voice-in'], 'HTTPS/WebSocket via gateway', 'KEY_STORED', 'MTI6_DEEPGRAM_API_KEY', 'NETLIFY_GATEWAY', 26,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. No inference/credits without authorization + dated test.'),
  P('cartesia', 'Cartesia Sonic', ['voice-out'], 'WebSocket via gateway', 'KEY_STORED', 'MTI6_CARTESIA_API_KEY', 'NETLIFY_GATEWAY', 27,
    'Key KEY_STORED in Netlify secrets 2026-12-26 evening, not connected/tested. Free tier non-commercial; no inference/credits without authorization.'),
  P('assemblyai', 'AssemblyAI', ['voice-in'], 'HTTPS via gateway', 'GATED', 'MTI6_ASSEMBLYAI_API_KEY', 'NETLIFY_GATEWAY', 28,
    'Account/key exist; Netlify variable empty pending Daniel paste/save. Not connected.'),
  P('openai-realtime', 'OpenAI Realtime', ['reasoning', 'voice-in', 'voice-out', 'tools'], 'WebRTC/WebSocket', 'GATED', null, 'NETLIFY_GATEWAY', 40,
    'Speech-to-speech candidate. OpenAI free does not exist; $5 prepaid step paused — specific yes required.'),
  P('gemini-live', 'Google Gemini Live', ['reasoning', 'voice-in', 'voice-out', 'tools'], 'WebSocket', 'NOT_CONNECTED', null, 'NETLIFY_GATEWAY', 41,
    'Live audio/video candidate; separate leg, licence/quota check before any signup.'),
  P('azure-avatar', 'Microsoft Azure Speech + Avatar', ['voice-out', 'avatar', 'expression'], 'SDK/API', 'GATED', null, 'NETLIFY_GATEWAY', 42,
    'Card/phone trap under no-card rule; specific yes per named service required.'),
  P('nvidia-audio2face', 'NVIDIA Audio2Face / ACE', ['expression'], 'SDK/inference', 'GATED', null, 'NETLIFY_GATEWAY', 43,
    'Paid credits/GPU + phone verification pending on NVIDIA account. Skip until Daniel rules.'),
  P('metahuman', 'Epic MetaHuman', ['avatar', 'expression'], 'Unreal tools', 'GATED', null, 'NONE', 44,
    'Photoreal but Unreal-heavy, wrong fit for Galaxy-first web today. Future desktop/cloud lane.'),
  P('anthropic', 'Anthropic Claude', ['reasoning'], 'HTTPS via gateway', 'EXCLUDED', null, 'NETLIFY_GATEWAY', 90,
    'All three keys lapsed 2026-12-18 by Daniel ruling; do not create/delete/rotate/replace.'),
  P('deepseek', 'DeepSeek', ['reasoning'], 'HTTPS', 'EXCLUDED', null, 'NETLIFY_GATEWAY', 91,
    'Revoked and excluded from every tier, list and role.'),
  P('ready-player-me', 'Ready Player Me', ['avatar'], 'HTTPS', 'DEAD', null, 'NONE', 92,
    'Shut down 2026-01-31. Do not sign up, do not build on it.'),
];

/* ---------------- expression engine ---------------- */

export type ExpressionId =
  | 'happy' | 'excited' | 'curious' | 'thinking' | 'surprised'
  | 'concerned' | 'confident' | 'listening' | 'explaining'
  | 'celebrating' | 'neutral' | 'alert-verified';

export interface ExpressionCue {
  id: ExpressionId;
  face: string;
  body: string;
  voice: string;
  /** Generated performance, not a felt emotion. */
  performanceOnly: true;
}

export const EXPRESSIONS: readonly ExpressionCue[] = [
  { id: 'happy', face: 'natural smile, soft eyes', body: 'relaxed posture, small nod', voice: 'warm, slightly faster', performanceOnly: true },
  { id: 'excited', face: 'bright eyes, open smile', body: 'animated hands, lean in', voice: 'energetic, rising tone', performanceOnly: true },
  { id: 'curious', face: 'brow lift, head tilt', body: 'lean toward Daniel', voice: 'questioning lift', performanceOnly: true },
  { id: 'thinking', face: 'gaze aside, brow knit', body: 'still, hand to chin', voice: 'slower, pauses', performanceOnly: true },
  { id: 'surprised', face: 'eyes wide, brows up', body: 'small step back, hands up', voice: 'short sharp intake', performanceOnly: true },
  { id: 'concerned', face: 'brows drawn, mouth flat', body: 'still, attentive', voice: 'lower, careful', performanceOnly: true },
  { id: 'confident', face: 'relaxed, steady gaze', body: 'upright, open hands', voice: 'even, assured', performanceOnly: true },
  { id: 'listening', face: 'eye contact, blink, nods', body: 'attentive posture', voice: 'silent; back-channel only', performanceOnly: true },
  { id: 'explaining', face: 'engaged, brow movement', body: 'coordinated hand gestures', voice: 'paced, emphasis on key words', performanceOnly: true },
  { id: 'celebrating', face: 'broad smile', body: 'arms up, wave', voice: 'joyful, louder', performanceOnly: true },
  { id: 'neutral', face: 'natural resting face', body: 'idle sway, breathing', voice: 'plain', performanceOnly: true },
  { id: 'alert-verified', face: 'alert face, red only here', body: 'upright, pointing to evidence', voice: 'urgent, clear', performanceOnly: true },
];

export type AvatarQuality =
  | 'STANDARD_3D' | 'HD' | 'PHOTOREALISTIC' | 'ULTRA_3D'
  | 'CINEMATIC' | 'MAXIMUM_DEVICE' | 'CUSTOM';

export const AVATAR_QUALITIES: readonly { id: AvatarQuality; label: string; truth: string }[] = [
  { id: 'STANDARD_3D', label: 'Standard 3D Avatar', truth: 'In-page figures today; device-safe' },
  { id: 'HD', label: 'HD Avatar', truth: 'Higher render scale where device allows; source detail is the ceiling' },
  { id: 'PHOTOREALISTIC', label: 'Photorealistic Avatar', truth: 'Needs licensed GLB or cloud face; NOT_CONNECTED today' },
  { id: 'ULTRA_3D', label: 'Ultra 3D Avatar', truth: 'Detail target, stepped down honestly per device' },
  { id: 'CINEMATIC', label: 'Cinematic Avatar', truth: 'Lighting/shadow emphasis; Reality Bubble prioritizes nearby bots' },
  { id: 'MAXIMUM_DEVICE', label: 'Maximum Device Quality', truth: 'Graphics AUTO ceiling for this device; unknown caps stay UNKNOWN' },
  { id: 'CUSTOM', label: 'Custom Avatar Quality', truth: 'Daniel profile; Guardian clamps to device + supported settings' },
];

/** Pick an expression from conversational context. Angels get the
 *  alert face ONLY from a verified active alert; unverified worry
 *  is 'concerned', never red, never alarm. */
export function planExpression(input: {
  kind: BotKind;
  intent: 'greet' | 'explain' | 'think' | 'listen' | 'celebrate' | 'warn' | 'question' | 'idle';
  verifiedActiveAlert?: boolean;
  speaking?: boolean;
}): { expression: ExpressionId; mouthMoves: boolean; truth: string } {
  const mouthMoves = input.speaking === true;
  if (input.verifiedActiveAlert) {
    return { expression: 'alert-verified', mouthMoves, truth: 'Verified active alert record drives alert expression' };
  }
  if (input.intent === 'warn') {
    return { expression: 'concerned', mouthMoves, truth: 'Unverified concern is concerned, never alarm/red' };
  }
  const map = {
    greet: 'happy', explain: 'explaining', think: 'thinking', listen: 'listening',
    celebrate: 'celebrating', question: 'curious', idle: 'neutral',
  } as const;
  return {
    expression: map[input.intent],
    mouthMoves,
    truth: 'Generated performance; mouth moves only while real speech speaks',
  };
}

/* ---------------- Guardian router ---------------- */

export type GuardianDecision =
  | 'ALLOW_LOCAL'
  | 'ALLOW_GATEWAY'
  | 'STEP_DOWN_LOCAL'
  | 'PARK_NOT_CONNECTED'
  | 'REFUSE_GATED'
  | 'REFUSE_EXCLUDED'
  | 'REFUSE_EXECUTION'
  | 'REFUSE_ANGEL_GATE';

export interface RouteRequest {
  bot: BotIdentity;
  capability: RouterCapability;
  /** What the bot wants to do with it. */
  action: 'converse' | 'observe' | 'record' | 'alert' | 'prepare' | 'enforce' | 'execute' | 'spend' | 'credential' | 'autonomous';
  /** Daniel authorized routing through hosted providers for this. */
  routingAuthorized?: boolean;
  /** Measured quota use 0..1 where known; null = UNKNOWN. */
  quotaUsed?: number | null;
  /** Provider just returned 429. */
  rateLimited?: boolean;
}

export interface RoutePlan {
  decision: GuardianDecision;
  provider: RouterProvider | null;
  fallback: string[];
  truth: string;
  canExecute: false;
}

const USABLE: ProviderState[] = ['LOCAL_READY', 'RECORDED_LIVE_RECHECK'];

export function planRoute(req: RouteRequest): RoutePlan {
  const candidates = ROUTER_PROVIDERS
    .filter((p) => p.capabilities.includes(req.capability))
    .sort((a, b) => a.freeFirstRank - b.freeFirstRank);
  const fallback = candidates.map((p) => `${p.name} (${p.state})`);

  if (req.action === 'execute' || req.action === 'spend') {
    return { decision: 'REFUSE_EXECUTION', provider: null, fallback, canExecute: false,
      truth: 'Financial execution DISABLED; canExecuteTransaction() always false. Observe/prepare only.' };
  }
  if (req.bot.kind === 'ANGEL' &&
      (req.action === 'enforce' || req.action === 'credential' || req.action === 'autonomous')) {
    return { decision: 'REFUSE_ANGEL_GATE', provider: null, fallback, canExecute: false,
      truth: 'Angels: observe/record/alert/prepare only. Enforcement, credentials and autonomous ops need Daniel ruling.' };
  }
  if (req.rateLimited) {
    const local = candidates.find((p) => p.state === 'LOCAL_READY') ?? null;
    return { decision: local ? 'STEP_DOWN_LOCAL' : 'PARK_NOT_CONNECTED', provider: local, fallback, canExecute: false,
      truth: '429 is a hard stop for that provider; no rotation hammering. Local floor or honest NO_DATA.' };
  }
  // Near-limit: switch before the wall at 80% measured use.
  const nearLimit = typeof req.quotaUsed === 'number' && req.quotaUsed >= 0.8;

  for (const p of candidates) {
    if (p.state === 'EXCLUDED' || p.state === 'DEAD') continue;
    if (p.state === 'LOCAL_READY') {
      return { decision: 'ALLOW_LOCAL', provider: p, fallback, canExecute: false,
        truth: nearLimit ? 'Near limit: local floor takes over before quota wall' : 'Local/free first; no key, no credits' };
    }
    if (USABLE.includes(p.state) && req.routingAuthorized && !nearLimit) {
      return { decision: 'ALLOW_GATEWAY', provider: p, fallback, canExecute: false,
        truth: 'Gateway holds the key server-side; bot receives data only, never the raw key' };
    }
  }
  const gated = candidates.some((p) => p.state === 'GATED');
  return {
    decision: gated ? 'REFUSE_GATED' : 'PARK_NOT_CONNECTED',
    provider: candidates.find((p) => p.state === 'LOCAL_READY') ?? null,
    fallback, canExecute: false,
    truth: req.routingAuthorized
      ? 'No tested+authorized provider for this capability yet; KEY_STORED is not connected'
      : 'Hosted routing not authorized by Daniel; local floor only, nothing silently connected',
  };
}

/* ---------------- screen API catalog ---------------- */

export interface ScreenApiRow {
  screen: string;
  families: string[];
  methods: string[];
  truth: string;
}

export const SCREEN_API_CATALOG: readonly ScreenApiRow[] = [
  { screen: 'World Map / Globe', families: ['Cesium ion', 'NASA GIBS/Earthdata', 'USGS', 'Copernicus', 'OSM/Overture', 'Mapbox', 'Esri', 'OpenSky/adsb', 'AIS ships', 'NOAA/weather', 'transit 511/MTA'], methods: ['HTTPS tiles', 'WMTS/WMS', '3D Tiles', 'WebSocket', 'gateway keyed HTTPS'], truth: 'Dated imagery never live; Cesium KEY_STORED preview-only until dated ULTRA load' },
  { screen: 'Crypto World (DEX)', families: ['Alchemy/Helius RPC', 'DexScreener/GeckoTerminal', 'DefiLlama', 'Etherscan/Blockscout', 'The Graph', 'LI.FI/DexPaprika/Relay quotes'], methods: ['JSON-RPC read-only', 'HTTPS', 'WebSocket', 'GraphQL'], truth: 'Observe/prepare only; DEX flips gated; execution DISABLED' },
  { screen: 'Crypto Market (CEX/Pocket)', families: ['CoinGecko', 'CoinMarketCap', 'Coinbase candles', 'Finnhub', 'Alpha Vantage'], methods: ['gateway HTTPS', 'keyless fallback chain'], truth: 'Payout/balance/positions NO_DATA, never $0; order book feed NOT_CONNECTED' },
  { screen: 'Earnings World', families: ['FRED', 'World Bank/IMF/OECD', 'Census/BLS', 'SEC EDGAR', 'procurement/grants'], methods: ['gateway HTTPS', 'RSS/file'], truth: 'Non-crypto money = Earnings; amounts NO_DATA until sourced; ends at PREPARED' },
  { screen: 'Urban Wallet', families: ['WalletConnect/Reown', 'MetaMask/Coinbase watch-only', 'explorers', 'CoinGecko prices'], methods: ['EIP-1193 read', 'HTTPS read-only'], truth: 'Watch-only; no address recorded; EXECUTE disabled; seed/private never' },
  { screen: 'Opportunities', families: ['procurement', 'grants', 'jobs APIs', 'directories', 'geo indicators'], methods: ['HTTPS', 'RSS'], truth: 'Source→eligibility→cost→risk→verification; no invented returns' },
  { screen: 'Positions & Assets', families: ['RPC read-only', 'explorers', 'portfolio data', 'price providers'], methods: ['JSON-RPC', 'HTTPS'], truth: 'No fabricated balances/earnings; UNKNOWN is not zero' },
  { screen: 'Bot Operations', families: ['AI router (this engine)', 'voice/avatar providers', 'knowledge layer', 'work ledger'], methods: ['gateway HTTPS', 'WebRTC/WebSocket candidates', 'local'], truth: 'Worker runtime not autonomous live; enforcement OFF' },
  { screen: 'Security / Angels', families: ['Angel register', 'evidence records', 'STAR summary'], methods: ['local records', 'governed read'], truth: 'No detectors connected; quiet = nothing recorded, not measured all-clear' },
  { screen: 'Encyclopedia / Knowledge / Search', families: ['knowledge layer', 'geocoding', 'web search candidates'], methods: ['local index', 'gateway HTTPS'], truth: 'Provenance kept; secret-shaped queries refused' },
  { screen: 'Mission Control / Operations / Live Work', families: ['task queues', 'telemetry seams', 'audit chain'], methods: ['local', 'SSE/WebSocket candidates'], truth: 'Shadow/observe until Daniel rules runtime/enforcement' },
  { screen: 'Accounts & Finance', families: ['read-only account seams', 'Stripe candidate'], methods: ['HTTPS'], truth: 'No payment execution; money OWNER_ONLY' },
  { screen: 'Settings / Appearance / Sound & Voice', families: ['device capability', 'voice profiles', 'quality profiles'], methods: ['local prefs'], truth: 'Appearance never changes canonical data, authority or execution' },
  { screen: "Yahawah's World Free-Roam / Drone", families: ['Cesium Earth', 'weather sky', 'live planes', 'SIM ambient'], methods: ['HTTPS tiles', 'gateway', 'local SIM'], truth: 'SIM labelled simulated; virtual drone is not live footage' },
  { screen: 'Data Analytics / Cockpit Status', families: ['gateway status', 'probe registry', 'health records'], methods: ['gateway HTTPS', 'local'], truth: 'UNMEASURED is not 0; dated live is not current live' },
];

export const CONNECTION_METHODS: readonly string[] = [
  'HTTPS REST', 'GraphQL', 'WebSocket', 'Socket.IO', 'SSE', 'MQTT-over-WS',
  'gRPC-web', 'webhooks', 'RSS/Atom', 'HLS/DASH', 'WebRTC', 'map tiles',
  'WMTS/WMS/WFS', '3D Tiles', 'STAC/COG', 'JSON-RPC read-only',
  'device wireless (owner tap)', 'file/email drop', 'Tailscale (gated)',
];

export const UNIVERSAL_ENGINE_TRUTH = {
  cast: 'STAR + 12 Tribes + 7 Angels + dynamic workers, one engine',
  angels: 'same engine, security-gated: observe/record/alert/prepare only',
  photorealToday: false,
  autonomousRuntime: false,
  enforcement: 'OFF',
  execution: 'DISABLED',
  canExecute: false,
  keyStoredIsConnected: false,
  botsTouchRawKeys: false,
  affectsCanonical: false,
} as const;

export function universalEngineCounts() {
  const byState = (s: ProviderState) => ROUTER_PROVIDERS.filter((p) => p.state === s).length;
  return {
    cast: UNIVERSAL_CAST.length,
    star: UNIVERSAL_CAST.filter((b) => b.kind === 'STAR').length,
    tribes: UNIVERSAL_CAST.filter((b) => b.kind === 'TRIBE').length,
    angels: UNIVERSAL_CAST.filter((b) => b.kind === 'ANGEL').length,
    workers: UNIVERSAL_CAST.filter((b) => b.kind === 'WORKER').length,
    modules: CAPABILITY_MODULES.length,
    expressions: EXPRESSIONS.length,
    providers: ROUTER_PROVIDERS.length,
    localReady: byState('LOCAL_READY'),
    recordedLive: byState('RECORDED_LIVE_RECHECK'),
    keyStored: byState('KEY_STORED'),
    configuredUntested: byState('CONFIGURED_UNTESTED'),
    notConnected: byState('NOT_CONNECTED'),
    notInstalled: byState('NOT_INSTALLED'),
    gated: byState('GATED'),
    excluded: byState('EXCLUDED'),
    dead: byState('DEAD'),
    avatarProviders: AVATAR_REALISTIC_PROVIDERS.length,
    screens: SCREEN_API_CATALOG.length,
    methods: CONNECTION_METHODS.length,
  };
}

export function validateUniversalEngine(): string[] {
  const bad: string[] = [];
  const c = universalEngineCounts();
  if (c.cast !== 21 || c.star !== 1 || c.tribes !== 12 || c.angels !== 7) bad.push('cast');
  if (UNIVERSAL_CAST.some((b) => b.kind === 'ANGEL' && (!b.securityGated || b.authority !== 'NONE'))) bad.push('angel-gate');
  if (new Set(UNIVERSAL_CAST.map((b) => b.id)).size !== c.cast) bad.push('dup-ids');
  if (ROUTER_PROVIDERS.some((p) => /deepseek/i.test(p.name) && p.state !== 'EXCLUDED')) bad.push('deepseek');
  if (ROUTER_PROVIDERS.some((p) => p.envVar && !/^MTI6_|^GEMINI_/.test(p.envVar))) bad.push('env-name');
  if (UNIVERSAL_ENGINE_TRUTH.canExecute !== false) bad.push('execution');
  const angel = UNIVERSAL_CAST.find((b) => b.kind === 'ANGEL')!;
  if (planRoute({ bot: angel, capability: 'tools', action: 'enforce' }).decision !== 'REFUSE_ANGEL_GATE') bad.push('angel-enforce');
  if (planRoute({ bot: UNIVERSAL_CAST[0], capability: 'reasoning', action: 'execute' }).decision !== 'REFUSE_EXECUTION') bad.push('execute');
  if (planExpression({ kind: 'ANGEL', intent: 'warn' }).expression !== 'concerned') bad.push('angel-warn');
  if (planExpression({ kind: 'ANGEL', intent: 'warn', verifiedActiveAlert: true }).expression !== 'alert-verified') bad.push('angel-alert');
  return bad;
}
