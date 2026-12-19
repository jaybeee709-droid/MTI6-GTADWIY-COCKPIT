/* Danieljrich169 platform seams (lane rich169-seams, base 3206abf).
 *
 * Catalog/seam registry ONLY. Evidence: 2026-12-16 other-email audit
 * (names/states only, no key values read or moved) found account/mail
 * presence for these platforms under Danieljrich169@gmail.com.
 * Account presence is HAVE-account evidence, never CONNECTED:
 * KEY STORED != CONNECTED, and no key is recorded, requested, or
 * placed by this module. Every seam below is NOT_CONNECTED with
 * health UNMEASURED and verification UNVERIFIED until a future
 * owner-authorized wave verifies official docs, places any key
 * dashboard-to-Netlify under an exact ruled env name, proxy-tests
 * read-only, and verifies in Deploy Preview (live-data-honesty
 * go-live sequence). No fetcher, no parser, no network, no env
 * read, no signing, no execution — execution stays DISABLED.
 *
 * Overlap honesty: `status` describes THIS account seam, not any
 * pre-existing leg. OpenStreetMap keyless tiles are already
 * ACTIVE_CHAIN (provider-adapters.ts), Coinbase public ticker is
 * already a price-chain leg, MetaMask injected-provider detection
 * already exists, an NVIDIA model already serves via OpenRouter,
 * and Mapbox is already a PLANNED adapter (D1). None of those
 * makes the account seam below connected, and this catalog does
 * not re-count or re-wire any of them.
 *
 * DeepSeek is revoked/excluded from every provider tier and role
 * and is deliberately absent here.
 */

export type Rich169SeamStatus = 'NOT_CONNECTED';
export type Rich169HealthState = 'UNMEASURED';
export type Rich169VerificationState = 'UNVERIFIED';
export type Rich169AccessMode =
  | 'SEAM_CANDIDATE'        // future governed read/observation seam
  | 'READ_ONLY_CANDIDATE'   // account data, read-only only if ruled
  | 'WATCH_ONLY_CANDIDATE'; // public-address watch only, never signing
export type Rich169CredentialState =
  | 'KEY_NOT_PLACED'        // keyed platform; no key placed/recorded
  | 'NONE_REQUIRED'         // keyless/local path; still NOT_CONNECTED
  | 'PUBLIC_ADDRESS_NOT_RECORDED'; // watch-only; no address on record

export interface Rich169PlatformSeam {
  id: string;
  platform: string;
  category: 'voice' | 'llm' | 'maps' | 'ai-compute' | 'exchange' | 'wallet' | 'ai-aggregator' | 'geo-data';
  /** What MTI6 would use it for, if a future wave is authorized. */
  role: string;
  accessMode: Rich169AccessMode;
  status: Rich169SeamStatus;
  healthState: Rich169HealthState;
  verificationState: Rich169VerificationState;
  credentialState: Rich169CredentialState;
  /** Proposed env var NAME only (never a value, never placed);
   *  null = keyless/local/watch-only path. Exact name must be
   *  ruled and verified against the proxy read site before use. */
  proposedKeyEnvName: string | null;
  execution: 'DISABLED';
  /** Names/states evidence from the 2026-12-16 audit. */
  accountEvidence: string;
  /** Pre-existing leg this seam must not be confused with. */
  existingOverlap: string;
  /** Hard boundary for any future wave. */
  boundary: string;
  nextStep: string;
}

const NEXT_STEP =
  'Future owner-authorized wave only: verify official docs/pricing/limits first ' +
  '(this catalog is UNVERIFIED, limits UNKNOWN — never unlimited), Daniel places any ' +
  'key dashboard-to-Netlify under the exact ruled env name (never in chat/GitHub/source), ' +
  'one governed read-only proxy test, then Deploy Preview verify before any label above ' +
  'NOT_CONNECTED. Until then NOT_CONNECTED / UNMEASURED / NO_DATA.';

const EVIDENCE = 'HAVE-account candidate: account/mail presence in Danieljrich169 inbox audit 2026-12-16 (names/states only).';

export const RICH169_PLATFORM_SEAMS: Rich169PlatformSeam[] = [
  {
    id: 'rich169.assemblyai-voice',
    platform: 'AssemblyAI',
    category: 'voice',
    role: 'Voice transcription / speech-to-text candidate for STAR voice input.',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_ASSEMBLYAI_API_KEY',
    execution: 'DISABLED',
    accountEvidence: EVIDENCE,
    existingOverlap: 'AssemblyAI gateway seam wired (assemblyai.transcribe); NOT_CONNECTED until magic-link tap + key + one dated call.',
    boundary: 'Audio is personal data: no upload/transcription until Daniel rules what audio may leave the device; transcripts are recorded text, never identity or intent verdicts.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.ollama-llm',
    platform: 'Ollama',
    category: 'llm',
    role: 'Local/cloud LLM candidate — local-first model serving for STAR enhancement, never replacing the canonical World Engine truth layer.',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_OLLAMA_API_KEY',
    execution: 'DISABLED',
    accountEvidence: EVIDENCE,
    existingOverlap: 'No Ollama leg exists in the base; STAR provider chain is unchanged by this catalog.',
    boundary: 'Local path needs a reachable host (none authorized/paired for this); cloud path is keyed and quota-bound. Model output is never canonical truth and never execution authority.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.mapbox-maps',
    platform: 'Mapbox',
    category: 'maps',
    role: 'Maps candidate: deep-zoom base map / terrain / geocoding seam for World Map.',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
    execution: 'DISABLED',
    accountEvidence: EVIDENCE,
    existingOverlap: 'Mapbox is already a PLANNED adapter in provider-adapters.ts (D1: not wired, owner approval + pricing check + Netlify-proxy-only). This seam records the account evidence; it does not activate that adapter.',
    boundary: 'Paid surface: pricing verified at approval time; token only in Netlify env, calls only via /api/mti6 proxy; keyless chain stays the floor.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.nvidia-ai',
    platform: 'NVIDIA',
    category: 'ai-compute',
    role: 'AI compute / model API candidate (NVIDIA API catalog) as a provider-independence slot.',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_NVIDIA_API_KEY',
    execution: 'DISABLED',
    accountEvidence: 'HAVE-account candidate: NVIDIA account created 2024, GeForce NOW mail in Danieljrich169 inbox audit 2026-12-16 (names/states only).',
    existingOverlap: 'An NVIDIA Nemotron model already serves STAR via OpenRouter — that is an OpenRouter leg, not an NVIDIA account/API connection.',
    boundary: 'GeForce NOW account presence does not prove API access, credits, or quota; verify entitlement in official docs/dashboard before any probe. No credit consumption because an account exists.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.coinbase-readonly',
    platform: 'Coinbase',
    category: 'exchange',
    role: 'Exchange account read-only candidate: balances/positions observation only, if Daniel rules it.',
    accessMode: 'READ_ONLY_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_COINBASE_API_KEY',
    execution: 'DISABLED',
    accountEvidence: 'HAVE-account candidate: Coinbase account mail/price alerts in Danieljrich169 inbox audit 2026-12-16; existing-account check item still open.',
    existingOverlap: 'Coinbase public ticker is already a leg of the price fallback chain (observation of public prices) — that is not account access and reads no balance.',
    boundary: 'READ-ONLY ONLY if ruled: view-scope key, no trade/transfer/withdraw scope ever, no signing, no money movement. Absent balance is NO_DATA, never $0.00.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.metamask-watchonly',
    platform: 'MetaMask',
    category: 'wallet',
    role: 'Wallet watch-only candidate: public-address balance/activity observation.',
    accessMode: 'WATCH_ONLY_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'PUBLIC_ADDRESS_NOT_RECORDED',
    proposedKeyEnvName: null,
    execution: 'DISABLED',
    accountEvidence: 'HAVE-account candidate: MetaMask mail/rewards/card interest in Danieljrich169 inbox audit 2026-12-16; no wallet address recorded anywhere.',
    existingOverlap: 'Injected-provider detection (EIP-6963/isMetaMask) already exists for naming a browser wallet — detection is not a watch connection and holds no address.',
    boundary: 'WATCH-ONLY: needs Daniel to supply a public address; never seed phrase/private key, never signing, never sending. Wallet EXECUTE stays disabled by design.',
    nextStep: 'Daniel supplies a public address (public only, never seed/private key) in a future authorized wave; then read-only chain observation with provenance. Until then NOT_CONNECTED / UNMEASURED / NO_DATA.',
  },
  {
    id: 'rich169.edenai-aggregator',
    platform: 'Eden AI',
    category: 'ai-aggregator',
    role: 'AI aggregator candidate: one seam over multiple AI providers (provider-independence slot).',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'KEY_NOT_PLACED',
    proposedKeyEnvName: 'MTI6_EDENAI_API_KEY',
    execution: 'DISABLED',
    accountEvidence: EVIDENCE,
    existingOverlap: 'No Eden AI leg exists in the base; aggregator routing must not silently re-route STAR or consume credits.',
    boundary: 'Aggregator must respect the excluded-provider rule (no DeepSeek routing through any aggregator), sensitive-data routing limits, and per-provider provenance — an aggregated answer still names its actual source model/provider.',
    nextStep: NEXT_STEP,
  },
  {
    id: 'rich169.openstreetmap-geo',
    platform: 'OpenStreetMap',
    category: 'geo-data',
    role: 'Geo-data platform candidate: OSM account/data seam (editing/contribution identity stays owner-only; data legs stay keyless).',
    accessMode: 'SEAM_CANDIDATE',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
    credentialState: 'NONE_REQUIRED',
    proposedKeyEnvName: null,
    execution: 'DISABLED',
    accountEvidence: EVIDENCE,
    existingOverlap: 'OSM keyless raster tiles are already ACTIVE_CHAIN in provider-adapters.ts and Photon/Nominatim/Overpass legs are already catalogued — those data legs are unchanged; only this account seam is NOT_CONNECTED.',
    boundary: 'Tile/data usage policies and attribution (© OpenStreetMap contributors) apply; no map editing or contribution under Daniel identity without his specific ruling.',
    nextStep: NEXT_STEP,
  },
];

export const RICH169_SEAM_COUNT = RICH169_PLATFORM_SEAMS.length;

/** Honest label for a seam: always NOT_CONNECTED from this catalog;
 *  nothing here can promote itself to LIVE/CONNECTED. */
export function rich169SeamLabel(seam: Rich169PlatformSeam): 'NOT_CONNECTED' {
  void seam;
  return 'NOT_CONNECTED';
}

/** Structural validation. [] is clean. */
export function rich169SeamProblems(
  seams: Rich169PlatformSeam[] = RICH169_PLATFORM_SEAMS,
): string[] {
  const problems: string[] = [];
  const expectedIds = [
    'rich169.assemblyai-voice', 'rich169.ollama-llm', 'rich169.mapbox-maps',
    'rich169.nvidia-ai', 'rich169.coinbase-readonly', 'rich169.metamask-watchonly',
    'rich169.edenai-aggregator', 'rich169.openstreetmap-geo',
  ];
  if (seams.map((s) => s.id).join(',') !== expectedIds.join(',')) {
    problems.push('seam ids/order must match the eight Danieljrich169 platforms');
  }
  const ids = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) problems.push(`duplicate seam: ${s.id}`);
    ids.add(s.id);
    if (s.status !== 'NOT_CONNECTED') problems.push(`seam must stay NOT_CONNECTED: ${s.id}`);
    if (s.healthState !== 'UNMEASURED') problems.push(`health must stay UNMEASURED: ${s.id}`);
    if (s.verificationState !== 'UNVERIFIED') problems.push(`verification must stay UNVERIFIED: ${s.id}`);
    if (s.execution !== 'DISABLED') problems.push(`execution must stay DISABLED: ${s.id}`);
    if (/deepseek/i.test(s.id) || /deepseek/i.test(s.platform)) {
      problems.push(`excluded provider present: ${s.id}`);
    }
    if (s.proposedKeyEnvName !== null && !/^MTI6_[A-Z0-9_]+$/.test(s.proposedKeyEnvName)) {
      problems.push(`proposed env name must be an MTI6_* name only: ${s.id}`);
    }
    if (s.credentialState === 'KEY_NOT_PLACED' && s.proposedKeyEnvName === null) {
      problems.push(`keyed seam needs a proposed env name: ${s.id}`);
    }
    if (!s.accountEvidence || !s.existingOverlap || !s.boundary || !s.nextStep) {
      problems.push(`seam missing evidence/overlap/boundary/nextStep: ${s.id}`);
    }
  }
  const coinbase = seams.find((s) => s.id === 'rich169.coinbase-readonly');
  if (!coinbase || coinbase.accessMode !== 'READ_ONLY_CANDIDATE') {
    problems.push('Coinbase must stay READ_ONLY_CANDIDATE');
  }
  const metamask = seams.find((s) => s.id === 'rich169.metamask-watchonly');
  if (!metamask || metamask.accessMode !== 'WATCH_ONLY_CANDIDATE'
    || metamask.credentialState !== 'PUBLIC_ADDRESS_NOT_RECORDED'
    || metamask.proposedKeyEnvName !== null) {
    problems.push('MetaMask must stay WATCH_ONLY with no address recorded and no key seam');
  }
  return problems;
}
