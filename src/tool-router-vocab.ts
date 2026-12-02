/* MTI6-GTADWIY-COCKPIT — Tool router vocabulary (WF-1C Cut 1)
 *
 * Registry-slice mirror of js/tool-router-vocab.js (155 lines). The 23
 * tool classes, risk tiers, availabilities, access kinds, per-class
 * access kinds, and the financial / media / read-only class lists are
 * carried over verbatim, including descriptions, risk tiers, default
 * availabilities, and access kinds.
 *
 * NOT carried here (per the WF-1B port plan, section 3a):
 *   - FALLBACK_PERMISSIONS -> src/permissions.ts (the single authority).
 *   - FALLBACK_TRUTH_STATES -> not carried; src has no Truth vocabulary
 *     and the registry slice does not need truth states.
 *   - NS.SECRET_PATTERN -> src/secret-pattern.ts (the single authority).
 *   - EXECUTION_RE / QUESTION_RE / ACTOR_RE -> decide slice (deferred).
 *   - DECISIONS / DECISION_LOG_MAX -> decide slice (deferred); the
 *     decision log does not exist in this slice.
 *   - WRITE_RE / SEND_MONEY_RE / normalizeIntent -> decide slice
 *     (deferred); they normalise requestTool intents.
 *
 * Note on the class count: the campaign brief's test line says "22",
 * but the enumerated class list it gives contains 23 entries, so the
 * registry implements the full enumerated list (23) — as in js.
 */

export const RISK_TIERS = [
  "READ_ONLY",
  "ASSISTED",
  "APPROVAL_REQUIRED",
  "TRANSACTIONAL",
  "UNAVAILABLE",
] as const;

export type RiskTier = (typeof RISK_TIERS)[number];

// Availability is a capability state, not a truth claim: AVAILABLE
// means the class/tool is in principle usable once granted;
// UNAVAILABLE and DISABLED are Truth states (see truth.js).
export const AVAILABILITIES = ["AVAILABLE", "UNAVAILABLE", "DISABLED"] as const;

export type ToolAvailability = (typeof AVAILABILITIES)[number];

// Closed access-kind set. What a tool may touch, independent of its
// risk tier: READ/WRITE are the capability direction, FINANCIAL /
// NON_FINANCIAL the money boundary, SENSITIVE the private-data
// boundary, DEVICE the on-device hardware boundary, NETWORK /
// EXTERNAL the off-device boundary. FINANCIAL and NON_FINANCIAL
// never co-occur on one class.
export const ACCESS_KINDS = [
  "READ",
  "WRITE",
  "FINANCIAL",
  "NON_FINANCIAL",
  "SENSITIVE",
  "DEVICE",
  "NETWORK",
  "EXTERNAL",
] as const;

export type AccessKind = (typeof ACCESS_KINDS)[number];

export interface ToolClass {
  id: string;
  label: string;
  description: string;
  riskTier: RiskTier;
  defaultAvailability: ToolAvailability;
  accessKinds: AccessKind[];
}

// Per-class access kinds (spec mapping, extended to the classes the
// spec's examples do not name: rpc-network reads over the network
// like web; aggregator, RWA, and NFT are financial in the same
// sense as DEX, so they share the DEX kinds).
export const CLASS_ACCESS_KINDS: Record<string, readonly AccessKind[]> = {
  web: ["READ", "NETWORK", "EXTERNAL"],
  "github-code": ["READ", "WRITE", "NETWORK", "EXTERNAL"],
  files: ["READ", "WRITE"],
  knowledge: ["READ", "NON_FINANCIAL"],
  "market-data": ["READ", "NON_FINANCIAL"],
  "wallet-data": ["READ", "SENSITIVE"],
  "rpc-network": ["READ", "NETWORK", "EXTERNAL"],
  dex: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  aggregator: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  bridge: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  lending: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  staking: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  restaking: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  yield: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  derivatives: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  rwa: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  nft: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"],
  security: ["READ", "SENSITIVE"],
  voice: ["READ", "SENSITIVE", "DEVICE"],
  camera: ["READ", "SENSITIVE", "DEVICE"],
  device: ["READ", "WRITE", "SENSITIVE", "DEVICE"],
  "local-compute": ["READ", "WRITE", "NON_FINANCIAL"],
  "cloud-compute": ["READ", "WRITE", "NON_FINANCIAL", "NETWORK", "EXTERNAL"],
};

// The 23 tool classes.
export const TOOL_CLASSES: readonly ToolClass[] = [
  { id: "web", label: "Web", description: "Web search and web reading through a connected web capability.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "NETWORK", "EXTERNAL"] },
  { id: "github-code", label: "GitHub / Code", description: "Repository and code-change work. Always approval-required; never executed by Star.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NETWORK", "EXTERNAL"] },
  { id: "files", label: "Files", description: "Local file read/write through an approved file capability.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE"] },
  { id: "knowledge", label: "Knowledge", description: "Saved knowledge and encyclopedia answers. Read-only.", riskTier: "READ_ONLY", defaultAvailability: "AVAILABLE", accessKinds: ["READ", "NON_FINANCIAL"] },
  { id: "market-data", label: "Market Data", description: "Price, market, and trading-activity data. Read-only; never a trade.", riskTier: "READ_ONLY", defaultAvailability: "AVAILABLE", accessKinds: ["READ", "NON_FINANCIAL"] },
  { id: "wallet-data", label: "Wallet Data", description: "Wallet balances and positions as data only. Read-only; no signing, no execution.", riskTier: "READ_ONLY", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE"] },
  { id: "rpc-network", label: "RPC / Network", description: "Blockchain RPC and network reads through a connected node or provider.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "NETWORK", "EXTERNAL"] },
  { id: "dex", label: "DEX", description: "Decentralised-exchange interaction. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "aggregator", label: "Aggregator", description: "Swap / route aggregation. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "bridge", label: "Bridge", description: "Cross-chain bridging. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "lending", label: "Lending", description: "Lending and borrowing. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "staking", label: "Staking", description: "Staking. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "restaking", label: "Restaking", description: "Restaking. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "yield", label: "Yield", description: "Yield strategies. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "derivatives", label: "Derivatives", description: "Derivatives. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "rwa", label: "RWA", description: "Real-world-asset instruments. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "nft", label: "NFT", description: "NFT interaction. Financial: always approval-required, execution unavailable.", riskTier: "TRANSACTIONAL", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "FINANCIAL", "NETWORK", "EXTERNAL"] },
  { id: "security", label: "Security", description: "Security scanning and threat monitoring. Assisted; threat knowledge never becomes transactional.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE"] },
  { id: "voice", label: "Voice", description: "Microphone / voice input. Disabled by default; always requires owner approval, never silently enabled.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE", "DEVICE"] },
  { id: "camera", label: "Camera", description: "Camera / image capture. Disabled by default; always requires owner approval, never silently enabled.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "SENSITIVE", "DEVICE"] },
  { id: "device", label: "Device", description: "On-device capabilities beyond voice and camera. Always requires owner approval.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "SENSITIVE", "DEVICE"] },
  { id: "local-compute", label: "Local Compute", description: "On-device computation. Assisted.", riskTier: "ASSISTED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NON_FINANCIAL"] },
  { id: "cloud-compute", label: "Cloud Compute", description: "Off-device computation. Always requires owner approval.", riskTier: "APPROVAL_REQUIRED", defaultAvailability: "UNAVAILABLE", accessKinds: ["READ", "WRITE", "NON_FINANCIAL", "NETWORK", "EXTERNAL"] },
];

// Financial classes: always REQUIRE_APPROVAL, execution availability
// UNAVAILABLE in this build. The brief names DEX, bridge, lending,
// staking, restaking, yield, derivatives; aggregator, RWA, and NFT
// are financial in the same sense and are governed identically.
export const FINANCIAL_CLASSES = [
  "dex",
  "aggregator",
  "bridge",
  "lending",
  "staking",
  "restaking",
  "yield",
  "derivatives",
  "rwa",
  "nft",
] as const;

// Media classes: always REQUIRE_APPROVAL, never silently enabled.
export const MEDIA_CLASSES = ["voice", "camera"] as const;

// Read-only classes: the only classes that may return ALLOWED, and
// only when the tool is enabled AND available.
export const READ_ONLY_CLASSES = ["knowledge", "market-data", "wallet-data"] as const;
