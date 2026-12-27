// Realistic bot-character API registry (owner ask 2026-12-26:
// "what apis we need for the look of the bots character look realistic").
//
// RESEARCH + SAFE SEAM ONLY. This module makes NO network calls, holds
// NO key values (env var NAMES only), creates NO accounts, and consumes
// NO credits. 2026-12-26 evening census: Simli, Tavus, Anam,
// ElevenLabs, Deepgram and Cartesia keys are verified present in
// Netlify secrets (presence only) -> KEY_STORED below, still NOT
// connected/tested, no inference/credits/sessions. Every other
// hosted provider is NOT_CONNECTED until Daniel
// authorizes a signup, a key is stored in Netlify (KEY_STORED), a
// backend leg is configured, and a connection test passes — in that
// order. KEY_STORED is not connected. Inference / credit spend / STAR
// routing through any of these needs its own specific authorization;
// the guard at the bottom refuses all of it today.
//
// Full research, prices, licences and sources:
// docs/REALISTIC-BOT-CHARACTER-APIS-2026-12-26.md
//
// Honest headline findings (Dec 2026):
//  - Ready Player Me is DEAD: Netflix acquired it Dec 2025 and shut the
//    public creator/APIs down 2026-01-31. Do not sign up, do not build
//    on it.
//  - The free-first realistic route is LOCAL: a licensed GLB/VRM model
//    (ARKit/Oculus blendshapes + visemes) rendered with Three.js
//    (already a dependency) + TalkingHead/HeadTTS/HeadAudio (MIT) for
//    lip-sync and voice. No key, no per-minute cost, works offline.
//  - Photoreal cloud talking heads (Simli/Tavus/Anam) have small free
//    monthly minutes with no card per Dec 2026 sources; they stream
//    WebRTC video, so the phone does little GPU work but every minute
//    is metered and needs network.
//  - Selfie-to-3D-avatar APIs (Avaturn/MetaPerson) are free only as an
//    embed / first avatar; the real API is ~$800/mo. Skip the API,
//    use the free path once to mint character models, then own the GLB.
//  - Azure Speech visemes and NVIDIA ACE look free on paper but need a
//    card/phone (Azure) or paid cloud credits + heavy GPU (NVIDIA).
//    Both are SKIP under Daniel's no-card rule.

export type AvatarLayer =
  | 'local-open'        // open-source runtime that runs in the browser
  | 'model-3d'          // creates/exports the 3D character model itself
  | 'animation'         // rigging + motion clips for the model
  | 'talking-head-live' // real-time streamed photoreal face (WebRTC)
  | 'talking-video'     // async rendered talking-head video clips
  | 'voice-lipsync';    // TTS voice and/or viseme timing for lip-sync

export type AvatarProviderState =
  | 'NOT_CONNECTED'  // hosted provider, no key stored, never called
  | 'KEY_STORED'     // key exists in Netlify; still NOT connected/tested
  | 'NOT_INSTALLED'  // local library/tool not yet added to the app
  | 'DEAD';          // service shut down; never sign up

export type SignupRoute =
  | 'none'               // no account needed at all
  | 'email-only'         // free account with email, no card per sources
  | 'email-skip-if-card' // try email signup; abort if card/phone demanded
  | 'defer-trial-clock'  // free but time-boxed; start only when ready to test
  | 'skip-card'          // card/phone/billing required — needs Daniel's specific yes
  | 'skip-paid'          // no usable free API tier — needs Daniel's specific yes
  | 'skip-heavy'         // free but desktop/GPU-heavy, wrong fit for phone-first web
  | 'dead-do-not-signup';

export interface AvatarProviderRow {
  id: string;
  name: string;
  layer: AvatarLayer;
  /** Free-first rank across all layers; 1 = do this first. */
  rank: number;
  state: AvatarProviderState;
  signup: SignupRoute;
  /** Order for the parent browser signup run; null = do not sign up. */
  signupOrder: number | null;
  /** Netlify env var NAME only. Never a value. Null = no key exists. */
  envVar: string | null;
  freeTier: string;
  cardRequired: 'no' | 'yes' | 'unknown-verify-at-signup' | 'n/a';
  licence: string;
  latency: string;
  phoneFit: string;
  note: string;
}

export const AVATAR_REALISTIC_PROVIDERS: readonly AvatarProviderRow[] = [
  {
    id: 'talkinghead-headtts',
    name: 'TalkingHead + HeadTTS + HeadAudio (met4citizen)',
    layer: 'local-open',
    rank: 1,
    state: 'NOT_INSTALLED',
    signup: 'none',
    signupOrder: null,
    envVar: null,
    freeTier: 'Free forever, MIT. HeadTTS = Kokoro neural TTS in-browser (WebGPU/WASM) with phoneme timestamps + Oculus visemes; HeadAudio detects visemes from any audio.',
    cardRequired: 'n/a',
    licence: 'MIT code; Kokoro model Apache-2.0. Sample avatars carry their own terms (some CC BY-NC) — bring our own licensed GLB.',
    latency: 'Local: no network. TTS compute on-device; WASM fallback slower than WebGPU.',
    phoneFit: 'Galaxy A14-class: one decimated GLB (target 1-3 MB) at a time, graphics AUTO already gates quality. UNMEASURED on device.',
    note: 'THE core realistic-look engine: Three.js (already in deps) renders a full-body GLB with ARKit/Oculus blendshapes, Mixamo-rig gestures, gaze/blink/idle, real-time lip-sync. Needs a licensed model (rows below) — that is the real gap, not an API.',
  },
  {
    id: 'three-vrm',
    name: '@pixiv/three-vrm (VRM runtime)',
    layer: 'local-open',
    rank: 2,
    state: 'NOT_INSTALLED',
    signup: 'none',
    signupOrder: null,
    envVar: null,
    freeTier: 'Free forever, MIT.',
    cardRequired: 'n/a',
    licence: 'MIT library; each .vrm model carries its creator terms.',
    latency: 'Local render only.',
    phoneFit: 'Light; VRM spring bones + expressions run fine on mid phones at one character.',
    note: 'Alternative/complement to TalkingHead if models come as VRM (VRoid). Expressions include aa/ih/ou visemes, look-at, blink. More assembly work than TalkingHead; keep as second local lane.',
  },
  {
    id: 'simli',
    name: 'Simli',
    layer: 'talking-head-live',
    rank: 3,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_SIMLI_API_KEY',
    freeTier: 'Free plan 50 min/month, 1 concurrent session, template avatars; $10 signup credit reported. Paid from $10/mo (~$0.01/min).',
    cardRequired: 'no',
    licence: 'Commercial use on paid plans; free-plan commercial terms UNVERIFIED — check at signup.',
    latency: 'WebRTC face layer driven by our own agent audio; vendor positions it as low-latency. UNMEASURED by us.',
    phoneFit: 'Excellent GPU-wise (video stream), costs mobile data + metered minutes.',
    note: 'Best first photoreal-live signup: biggest free minutes, face-only layer fits STAR speaking through our own stack. Custom avatars capped by plan; free = templates.',
  },
  {
    id: 'tavus',
    name: 'Tavus',
    layer: 'talking-head-live',
    rank: 4,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_TAVUS_API_KEY',
    freeTier: 'Free plan 20 min/month conversational video, stock faces, 1 session, 5-min cap, API access (x-api-key). Paid from $22/mo.',
    cardRequired: 'no',
    licence: 'Free = stock faces, no custom replica; commercial terms per plan — verify at signup.',
    latency: 'Real-time conversational video (CVI), perception + emotion; 30s minimum charge per conversation reported.',
    phoneFit: 'Video stream; light on phone GPU, metered minutes + data.',
    note: 'Most human-feeling live option (sees/hears/reacts). Free minutes small — evaluation only, never the always-on face.',
  },
  {
    id: 'anam',
    name: 'Anam',
    layer: 'talking-head-live',
    rank: 5,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_ANAM_API_KEY',
    freeTier: 'Free 30 min/month, 3-min sessions, API + voice cloning included, watermark.',
    cardRequired: 'no',
    licence: 'Free tier NON-COMMERCIAL. Paid from $12/mo.',
    latency: 'Real-time streamed avatar; UNMEASURED by us.',
    phoneFit: 'Video stream; light on phone GPU.',
    note: 'Good evaluation lane; watermark + non-commercial free tier means it cannot be the shipped face on free.',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs (voice)',
    layer: 'voice-lipsync',
    rank: 6,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_ELEVENLABS_API_KEY',
    freeTier: 'Free 10,000 credits/month (~10 min TTS; ~20k chars on Turbo/Flash via API), API access included, no rollover.',
    cardRequired: 'no',
    licence: 'Free = NON-COMMERCIAL, attribution required; commercial from Starter $6/mo. Voice Library voices not via API on free.',
    latency: 'Streaming TTS available; character timestamps can drive visemes.',
    phoneFit: 'Audio only; trivial for phone. Pairs with local TalkingHead face.',
    note: 'Best-sounding voice lane. Free tier is an audition: fine for Daniel private single-user evaluation, not a commercial ship licence.',
  },
  {
    id: 'deepgram',
    name: 'Deepgram Aura (voice)',
    layer: 'voice-lipsync',
    rank: 7,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_DEEPGRAM_API_KEY',
    freeTier: '$200 one-time credit, no card, no expiry (~6.6M Aura-2 chars).',
    cardRequired: 'no',
    licence: 'Commercial use allowed on the credit per Dec 2026 sources.',
    latency: 'Streaming TTS; no native viseme stream — pair with HeadAudio for lip-sync.',
    phoneFit: 'Audio only; trivial.',
    note: 'Biggest no-card voice allowance. Also covers speech-to-text later if authorized.',
  },
  {
    id: 'cartesia',
    name: 'Cartesia Sonic (voice)',
    layer: 'voice-lipsync',
    rank: 8,
    state: 'KEY_STORED',
    signup: 'email-only',
    signupOrder: null, // key stored 2026-12-26 evening; signup done, do not re-sign-up
    envVar: 'MTI6_CARTESIA_API_KEY',
    freeTier: 'Free 20,000 credits/month (~27 min).',
    cardRequired: 'no',
    licence: 'Free = non-commercial; commercial from ~$5/mo.',
    latency: 'Very low-latency streaming TTS (vendor claim, UNMEASURED).',
    phoneFit: 'Audio only; trivial.',
    note: 'Low-latency voice alternative; same non-commercial-free caveat as ElevenLabs.',
  },
  {
    id: 'avaturn',
    name: 'Avaturn (selfie -> 3D avatar)',
    layer: 'model-3d',
    rank: 9,
    state: 'NOT_CONNECTED',
    signup: 'email-skip-if-card',
    signupOrder: 7,
    envVar: 'MTI6_AVATURN_API_KEY',
    freeTier: 'Free embed/integration: avatar creator iframe, no stated avatar/export cap, users sign in to Avaturn. NO REST API / web SDK on free.',
    cardRequired: 'unknown-verify-at-signup',
    licence: 'Avatars export GLB with humanoid rig, ARKit blendshapes + visemes, Mixamo-compatible. API/branding/custom garments = Pro $800/mo (1,000 avatars) — SKIP.',
    latency: 'One-time model creation (minutes), then local render forever.',
    phoneFit: 'Exported GLB decimated for phone; creator itself is a web embed.',
    note: 'Use free path ONCE per character to mint realistic GLBs we own, render locally with TalkingHead. Never pay $800/mo for the API.',
  },
  {
    id: 'metaperson',
    name: 'MetaPerson / Avatar SDK (itSeez3D)',
    layer: 'model-3d',
    rank: 10,
    state: 'NOT_CONNECTED',
    signup: 'email-skip-if-card',
    signupOrder: 8,
    envVar: 'MTI6_METAPERSON_API_KEY',
    freeTier: 'First avatar free in browser incl. default export (LOD1/JPG/1K). Pro $800/mo — SKIP.',
    cardRequired: 'unknown-verify-at-signup',
    licence: 'GLB/glTF/FBX export, humanoid rig, Mixamo-compatible; check export licence terms at signup.',
    latency: 'One-time creation (~1 min), then local.',
    phoneFit: 'LOD exports suit phone after decimation.',
    note: 'Most realistic selfie likeness of the two. One free avatar = evaluate quality for STAR/Tribe faces; do not build a dependency on the $800 API.',
  },
  {
    id: 'mixamo',
    name: 'Mixamo (Adobe auto-rig + animation)',
    layer: 'animation',
    rank: 11,
    state: 'NOT_CONNECTED',
    signup: 'email-skip-if-card',
    signupOrder: 9,
    envVar: null,
    freeTier: 'Free with Adobe ID, no Creative Cloud subscription, no card. Thousands of mocap clips + auto-rigger.',
    cardRequired: 'no',
    licence: 'Royalty-free commercial use in projects; cannot redistribute raw character/animation files or train ML on them.',
    latency: 'Offline asset pipeline; FBX -> GLB conversion in Blender/build step.',
    phoneFit: 'Clips retarget onto our GLB; runtime cost is skeletal animation only.',
    note: 'No API key exists — account is only for downloading clips. TalkingHead already speaks Mixamo rig. Skip signup if Adobe demands phone verification.',
  },
  {
    id: 'vroid-studio',
    name: 'VRoid Studio (pixiv)',
    layer: 'model-3d',
    rank: 12,
    state: 'NOT_INSTALLED',
    signup: 'none',
    signupOrder: null,
    envVar: null,
    freeTier: 'Free desktop app (Windows/macOS/iPad), exports VRM 1.0.',
    cardRequired: 'n/a',
    licence: 'Commercial use allowed; per-model terms set by creator.',
    latency: 'Offline creation.',
    phoneFit: 'VRM renders via three-vrm; light.',
    note: 'Honest limit: anime style, NOT realistic. Useful for stylized workers only; needs a desktop Daniel does not have yet — defer.',
  },
  {
    id: 'd-id',
    name: 'D-ID',
    layer: 'talking-video',
    rank: 13,
    state: 'NOT_CONNECTED',
    signup: 'defer-trial-clock',
    signupOrder: 10,
    envVar: 'MTI6_DID_API_KEY',
    freeTier: '14-day trial only (12 credits, ~3 video min / 10 stream min), watermarked, personal use. Web signup asked no card (mobile app trial reportedly does).',
    cardRequired: 'no',
    licence: 'Trial/Lite personal only; commercial from Launch-tier API plans (~$35-50/mo).',
    latency: 'Async clip render (~1 min for short clip in tests) + streaming agents on paid.',
    phoneFit: 'Rendered video playback; trivial.',
    note: 'Do NOT start the 14-day clock until a test script is ready to run the same day. Portrait talking-head from one photo is its strength.',
  },
  {
    id: 'heygen-liveavatar',
    name: 'HeyGen LiveAvatar',
    layer: 'talking-head-live',
    rank: 14,
    state: 'NOT_CONNECTED',
    signup: 'email-skip-if-card',
    signupOrder: 11,
    envVar: 'MTI6_HEYGEN_API_KEY',
    freeTier: 'Free 10 credits/month, 2-min sessions, watermark. No free API credits for classic HeyGen video API since Feb 2026; paid Essential $99/mo.',
    cardRequired: 'unknown-verify-at-signup',
    licence: 'Per plan; free watermarked evaluation only.',
    latency: 'Real-time WebRTC, FULL (their agent) or LITE (our agent) modes.',
    phoneFit: 'Video stream; light GPU, metered.',
    note: 'Polished but priciest free-to-paid jump. Signup only if email-only with no card; abort otherwise. Old Interactive Avatar retired 2026-03-31 — LiveAvatar is the current product.',
  },
  {
    id: 'hedra',
    name: 'Hedra (Character/Avatar video)',
    layer: 'talking-video',
    rank: 15,
    state: 'NOT_CONNECTED',
    signup: 'skip-paid',
    signupOrder: null,
    envVar: 'MTI6_HEDRA_API_KEY',
    freeTier: 'No free plan listed Dec 2026 (welcome credits reported by one source, unconfirmed). API = prepaid USD wallet, ~2.5c/s 540p to 6.25c/s 1080p.',
    cardRequired: 'yes',
    licence: 'Commercial on paid plans from $20/mo.',
    latency: 'Async generation, clips up to 10 min.',
    phoneFit: 'Video playback; trivial.',
    note: 'SKIP: prepaid wallet = card step needing Daniel specific yes. Revisit only if he authorizes spend.',
  },
  {
    id: 'azure-speech',
    name: 'Azure AI Speech (visemes)',
    layer: 'voice-lipsync',
    rank: 16,
    state: 'NOT_CONNECTED',
    signup: 'skip-card',
    signupOrder: null,
    envVar: 'MTI6_AZURE_SPEECH_API_KEY',
    freeTier: 'F0 free tier: 500k neural TTS chars/month + viseme/blendshape output, commercial allowed.',
    cardRequired: 'yes',
    licence: 'Commercial allowed even on F0.',
    latency: 'Streaming TTS with viseme events; best-in-class lip-sync data.',
    phoneFit: 'Audio + tiny viseme stream; trivial.',
    note: 'CARD TRAP: Azure account demands phone + non-prepaid card and pay-as-you-go conversion. SKIP under no-card rule despite the great free tier. HeadTTS/HeadAudio cover visemes locally instead.',
  },
  {
    id: 'nvidia-ace',
    name: 'NVIDIA ACE / Audio2Face',
    layer: 'voice-lipsync',
    rank: 17,
    state: 'NOT_CONNECTED',
    signup: 'skip-paid',
    signupOrder: null,
    envVar: 'MTI6_NVIDIA_API_KEY',
    freeTier: 'API key free to generate, but cloud use burns paid credits; self-host needs NVIDIA GPU.',
    cardRequired: 'unknown-verify-at-signup',
    licence: 'NVIDIA developer terms; production use tied to cloud credits/enterprise.',
    latency: 'GPU inference; heavyweight pipeline (Omniverse/Unreal-centric).',
    phoneFit: 'Not phone-local; cloud-streamed only.',
    note: 'SKIP: paid credits + heavy stack, and Daniel NVIDIA account already has an unresolved sign-in split (see memory). Env name reuses the existing MTI6_NVIDIA_API_KEY seam; create no new account.',
  },
  {
    id: 'metahuman',
    name: 'Epic MetaHuman',
    layer: 'model-3d',
    rank: 18,
    state: 'NOT_INSTALLED',
    signup: 'skip-heavy',
    signupOrder: null,
    envVar: null,
    freeTier: 'Free under $1M revenue, included with Unreal Engine licence.',
    cardRequired: 'n/a',
    licence: 'Unreal EULA; no AI-training use of characters/curves.',
    latency: 'Offline authoring in Unreal; runtime is a game engine, not our web app.',
    phoneFit: 'Poor: photoreal MetaHuman assets are heavy; not a Galaxy A14 web runtime.',
    note: "Most photoreal model source, wrong delivery vehicle for a phone-first PWA today. Revisit if/when a desktop + Yahawah's World game build exists; exported/decimated meshes only.",
  },
  {
    id: 'character-creator',
    name: 'Reallusion Character Creator 5',
    layer: 'model-3d',
    rank: 19,
    state: 'NOT_INSTALLED',
    signup: 'skip-paid',
    signupOrder: null,
    envVar: null,
    freeTier: '30-day trial (watermarked, export-limited, non-commercial). CC5 Standard $299 perpetual or $29/mo; Windows only.',
    cardRequired: 'yes',
    licence: 'Commercial on licensed copy; base topology/rig restrictions, extended licence for some components in sold apps.',
    latency: 'Offline desktop authoring; FBX/OBJ/USD export.',
    phoneFit: 'Exported model must be decimated for phone.',
    note: 'SKIP: paid + Windows desktop Daniel does not have. Money step needs his specific yes.',
  },
  {
    id: 'ready-player-me',
    name: 'Ready Player Me',
    layer: 'model-3d',
    rank: 20,
    state: 'DEAD',
    signup: 'dead-do-not-signup',
    signupOrder: null,
    envVar: null,
    freeTier: 'Was free for developers. Service terminated 2026-01-31 after Netflix acquisition (Dec 2025); creator, APIs and SDKs offline, avatars not exportable.',
    cardRequired: 'n/a',
    licence: 'Moot — service gone.',
    latency: 'n/a',
    phoneFit: 'n/a',
    note: 'DEAD. Listed only so nobody wastes a signup or builds on old tutorials. Avaturn/MetaPerson are the living replacements.',
  },
];

/** Providers the parent browser may sign up for, in exact order.
 *  Email-only-or-skip: abort that signup (and move to the next) the
 *  moment a card, bank, ID, or phone-verification step appears. */
export function avatarSignupQueue(): AvatarProviderRow[] {
  return AVATAR_REALISTIC_PROVIDERS
    .filter((p) => p.signupOrder !== null)
    .sort((a, b) => (a.signupOrder ?? 0) - (b.signupOrder ?? 0));
}

export function avatarProvidersByLayer(layer: AvatarLayer): AvatarProviderRow[] {
  return AVATAR_REALISTIC_PROVIDERS.filter((p) => p.layer === layer);
}

/** Honest state from env var NAMES present in Netlify (names only,
 *  never values). A stored key upgrades NOT_CONNECTED -> KEY_STORED
 *  and nothing more: not configured, not tested, not connected,
 *  no STAR routing. Local rows report NOT_INSTALLED until the
 *  library actually lands in the bundle. */
export function avatarProviderState(
  row: AvatarProviderRow,
  envNamesPresent: ReadonlySet<string>,
): AvatarProviderState {
  if (row.state === 'DEAD' || row.state === 'NOT_INSTALLED') return row.state;
  // Recorded KEY_STORED (2026-12-26 evening census) never downgrades
  // just because this caller did not pass the env-name set.
  if (row.state === 'KEY_STORED') return 'KEY_STORED';
  if (row.envVar && envNamesPresent.has(row.envVar)) return 'KEY_STORED';
  return 'NOT_CONNECTED';
}

export interface AvatarGuardVerdict {
  allowed: false;
  action: string;
  reason: string;
}

/** Hard guard: no avatar inference, credit spend, live session, or
 *  STAR routing through any provider in this registry is authorized
 *  by this module. Each needs Daniel's specific authorization after
 *  KEY_STORED -> BACKEND CONFIGURED -> CONNECTION TESTED. */
export function avatarActionGuard(action: string): AvatarGuardVerdict {
  return {
    allowed: false,
    action,
    reason:
      'NOT_AUTHORIZED: realistic-avatar providers are registry-only ' +
      '(KEY_STORED at most, not connected). No inference, credits, ' +
      'live sessions, or STAR routing without Daniel specific yes.',
  };
}

export const canRunAvatarInference = (): false => false;
export const canSpendAvatarCredits = (): false => false;
export const canRouteStarToAvatarProvider = (): false => false;

/** What each layer of the realistic look actually needs, in build order. */
export const AVATAR_LAYER_NEEDS: readonly { layer: AvatarLayer; needs: string }[] = [
  {
    layer: 'local-open',
    needs: 'TalkingHead (+HeadTTS/HeadAudio) in the bundle, one avatar at a time, graphics AUTO. No key, no account. This replaces styled-depth 3D with a real rigged model.',
  },
  {
    layer: 'model-3d',
    needs: 'One licensed GLB per character (STAR, 12 Tribes, Angels, workers) with ARKit/Oculus blendshapes + visemes, decimated to 1-3 MB for Galaxy A14. Mint via free Avaturn embed / MetaPerson first avatar, or commissioned/CC0 models. Own the files; never depend on a hosted creator at runtime (Ready Player Me lesson).',
  },
  {
    layer: 'animation',
    needs: 'Mixamo idle/gesture/walk clips retargeted to the model rig (free, Adobe ID), plus procedural blink/gaze/breathing from TalkingHead. No API.',
  },
  {
    layer: 'voice-lipsync',
    needs: 'HeadTTS local voice first (free, offline). Optional cloud voice upgrade: ElevenLabs/Deepgram/Cartesia free tiers, key in Netlify, audio -> HeadAudio visemes. Azure visemes skipped (card).',
  },
  {
    layer: 'talking-head-live',
    needs: 'Optional photoreal upgrade for Live Digital mode only: Simli (50 free min) then Tavus/Anam, WebRTC video, session caps + minute budget enforced in code before any live use. Metered — never always-on.',
  },
  {
    layer: 'talking-video',
    needs: 'Optional pre-rendered clips (D-ID trial when ready, Hedra only if spend authorized). Not needed for the live cockpit look.',
  },
];
