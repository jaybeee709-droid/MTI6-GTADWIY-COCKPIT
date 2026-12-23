/* MTI6 Settings Roadmap — bot-followable setup list (Daniel
 * 2026-12-16 19:25 EST: "build a roadmap list in settings that
 * the bots can follow, most stuff we setting up in settings as
 * a list, clean each screen into toggles and scrollable
 * selectors, gamify neat classy professional").
 *
 * Presentation + planning record ONLY. It changes no canonical
 * data, IDs, taxonomy, provenance, verification, financial
 * state, permissions, authority, routing, credentials or
 * execution (Appearance Studio principle). Progress is DERIVED
 * from the Master Network Registry counts — never invented.
 * Gated items stay disabled until Daniel's specific ruling.
 * Snapshot base efa9b50 (2026-12-16): local integration head,
 * UNPUSHED and unsaved. Push/save rule (Daniel 2026-12-16
 * 20:37, supersedes save-at-90): build everything, push at
 * 95% (Daniel tap still required), save at 95% after
 * everything is pushed and built; nothing saved before 95%.
 * Free-signup queue at snapshot: IN_PROGRESS via secure
 * cards, no key in Netlify yet. Wave-2 measured truth
 * 2026-12-18 (truth refresh, wave 3): Groq, OpenWeather and
 * Finnhub LIVE via gateway; CoinGecko, CoinMarketCap, NASA
 * FIRMS, Geoapify, Frankfurter, Cloudflare DoH, GitHub
 * repoIntel, GDACS, Twitch, adsb.lol, Transitland, Windy,
 * NYCDOT, Utah cameras and the Solana RPC fallback LIVE;
 * LI.FI UNMEASURED (presence true, quote 502 twice);
 * Helius/LocationIQ/Alchemy/Etherscan UNMEASURED keyed
 * (keyless fallback answered); Alpha Vantage (env fix
 * separate, not claimed fixed), DexPaprika, OpenAQ, SerpApi,
 * Relay and Coinbase NOT_CONNECTED. The snapshot record
 * below (efa9b50) is historical and unchanged; item states
 * and counts are unchanged — only labels/details refreshed.
 * Wallet API keys: YES, dashboard -> Netlify secret only.
 * Seed phrase / private key: NEVER asked, stored or sent. */
/* Literal counts (bundle trim Dec 22 2026): importing the
 * 175-record registry just to print 3 numbers shipped it all.
 * Pinned equal to MASTER_REGISTRY_COUNTS by test. */
const MASTER_REGISTRY_COUNTS = { categories:35, records:175, liveVerified:56,
  configuredUntested:15, partiallyConnected:10, notConnected:69, planned:22,
  error:2, disabled:1 } as const;

export const ROADMAP_WORKFLOW = [
  'DISCOVER', 'RESEARCH', 'VERIFY', 'COMPARE', 'CLASSIFY',
  'PROPOSE', 'APPROVE', 'INTEGRATE', 'TEST', 'MONITOR',
] as const;
/** Bots expand the catalog only — never auto-activate. */
export const ROADMAP_BOUNDARY =
  'Bots expand catalog, not auto-activate accounts/paid/permissions/credentials/execution/production.';

/** Honest snapshot this roadmap was reconciled against. */
export const ROADMAP_SNAPSHOT = {
  base: 'efa9b50',
  pushed: false,
  saved: false,
  note: 'Local integration head, unpushed and unsaved by the 95% rule; main frozen, PR #1 on HOLD.',
} as const;

/** Daniel 2026-12-16 20:37: push at 95%, save at 95% after
 * everything pushed and built. Record only; push needs tap. */
export const PUSH_SAVE_RULE = {
  pushAtPercent: 95,
  saveAtPercent: 95,
  sequence: ['BUILD_EVERYTHING', 'PUSH_AT_95_WITH_OWNER_TAP', 'SAVE_AT_95_AFTER_PUSH_AND_BUILD'],
  pushRequiresOwnerTap: true,
  saveBefore95: false,
} as const;

/** Wallet keys: provider API keys yes, seed/private never. */
export const WALLET_KEY_RULE = {
  walletApiKeys: 'YES_DASHBOARD_TO_NETLIFY_SECRET_ONLY',
  publicAddress: 'YES_WATCH_ONLY',
  seedPhrase: 'NEVER',
  privateKey: 'NEVER',
  passwordInChat: 'NEVER',
} as const;

/** Free-signup queue progress, measured 2026-12-18: Groq,
 * OpenWeather and Finnhub LIVE via gateway (key in Netlify,
 * dated measured ok); DexPaprika/SerpApi/OpenAQ measured
 * NOT_CONNECTED, still in progress via secure cards
 * (codeState from src/free-api-gateway-seams.ts; key stored
 * != connected, LIVE only after a dated measured test). */
export const FREE_SIGNUP_PROGRESS = [
  { provider: 'Groq', state: 'LIVE_VERIFIED', via: 'SECURE_CARD', keyInNetlify: true, codeState: 'LIVE_VERIFIED', envName: 'MTI6_GROQ_API_KEY' },
  { provider: 'OpenWeather', state: 'LIVE_VERIFIED', via: 'SECURE_CARD', keyInNetlify: true, codeState: 'LIVE_VERIFIED', envName: 'MTI6_OPENWEATHER_API_KEY' },
  { provider: 'DexPaprika', state: 'IN_PROGRESS', via: 'SECURE_CARD', keyInNetlify: false, codeState: 'KEY_NOT_YET', envName: 'MTI6_DEXPAPRIKA_API_KEY' },
  { provider: 'Finnhub', state: 'LIVE_VERIFIED', via: 'SECURE_CARD', keyInNetlify: true, codeState: 'LIVE_VERIFIED', envName: 'MTI6_FINNHUB_API_KEY' },
  { provider: 'SerpApi', state: 'IN_PROGRESS', via: 'SECURE_CARD', keyInNetlify: false, codeState: 'KEY_NOT_YET', envName: 'MTI6_SERPAPI_API_KEY' },
  { provider: 'OpenAQ', state: 'IN_PROGRESS', via: 'SECURE_CARD', keyInNetlify: false, codeState: 'VERIFICATION_PENDING', envName: 'MTI6_OPENAQ_API_KEY' },
] as const;

/** Ordered next steps at snapshot efa9b50. */
export const ROADMAP_NEXT_STEPS = [
  'Groq/OpenWeather/Finnhub measured LIVE 2026-12-18. Finish the remaining free-signup secure cards (DexPaprika, SerpApi, OpenAQ — measured NOT_CONNECTED); Daniel taps approvals only.',
  'Move each new key dashboard -> Netlify secret in-browser (never chat), then gateway-test; LIVE only after dated measured ok. Alpha Vantage env fix is separate — NOT_CONNECTED until measured.',
  'Re-probe LI.FI (presence true, quote 502 twice 2026-12-18) and the unmeasured keyed legs (Helius, LocationIQ, Alchemy, Etherscan) via the 28 gateway probe plans; configured/untested is not live, a fallback answer proves nothing.',
  'Daniel device checks: preview unlock, rendered 360px, APPROVE (SHADOW), public wallet address + chains.',
  'Expand missing chains and fix Blast/Moonbeam free read routes, re-probe honestly.',
  'At 95%: push with Daniel tap, then save exact code everywhere (GitHub/Drive/OneDrive + email record).',
  'Keep gated until Daniel rules: main/PR #1/production, wallet EXECUTE, money, Runtime, DEX flip, browser live fetch, Manasseh/Dan.',
] as const;

export type RoadmapState =
  | 'DONE' | 'IN_PROGRESS' | 'NEXT' | 'WAITING_OWNER' | 'GATED' | 'PLANNED';

export interface RoadmapItem {
  id: string;
  label: string;
  detail: string;
  state: RoadmapState;
  /** Toggle may be flipped in Settings UI (local pref only). */
  toggleable: boolean;
  /** Honest reason when toggle is disabled. */
  gate?: string;
  botStep: string;
}

export interface RoadmapPhase {
  /** Bot order 0-12; bots finish a phase, then move to next. */
  phaseNumber: number;
  id: string;
  title: string;
  icon: string;
  badge: string;
  items: RoadmapItem[];
}

const I = (id: string, label: string, detail: string, state: RoadmapState,
  botStep: string, toggleable = false, gate?: string): RoadmapItem =>
  ({ id, label, detail, state, botStep, toggleable, gate });

export const SETTINGS_ROADMAP: RoadmapPhase[] = [
  {
    phaseNumber: 0, id: 'foundation', title: 'Foundation — Platform Built', icon: '🏗️', badge: 'PHASE 0',
    items: [
      I('found.waves', '97 waves built', 'Built; head efa9b50 local and UNPUSHED, main frozen, PR #1 on HOLD',
        'DONE', 'Verify live head before claiming done; push only at 95% with Daniel tap.'),
      I('found.next-wave', 'Next-wave lanes integrated',
        'Gateway, roadmap, appearance, accounts, STAR/Tribe, encyclopedia, security, ops, adopt, wallet, payment and money lanes merged locally (through efa9b50), unpushed',
        'DONE', 'Keep building lanes; nothing pushed or saved before 95%.'),
      I('found.truth', 'Truth discipline', 'UNKNOWN ≠ 0, key stored ≠ connected, demo labelled demo',
        'DONE', 'Never fabricate live activity, earnings or connectivity.'),
      I('found.workflow', 'Bot workflow', ROADMAP_WORKFLOW.join(' → '),
        'DONE', 'Follow workflow; APPROVE is Daniel for gated steps.'),
    ],
  },
  {
    phaseNumber: 1, id: 'networks', title: 'Networks — 35 Categories', icon: '🌐', badge: 'NETWORK',
    items: [
      I('net.registry', 'Master registry (35 categories)',
        `${MASTER_REGISTRY_COUNTS.liveVerified} live verified · ${MASTER_REGISTRY_COUNTS.configuredUntested} configured untested · ${MASTER_REGISTRY_COUNTS.notConnected} not connected`,
        'DONE', 'Re-probe live rows before relying; update dated record only.'),
      I('net.rpc', 'Blockchain RPC federation',
        '53 rows measured 2026-12-16: 48 live read-only, Blast/Moonbeam unreachable',
        'DONE', 'Probe one chain at a time, read-only, record block height.'),
      I('net.fallback', 'Network fallback engine',
        '$0 budget, capability-aware (explorer ≠ RPC), honest UNAVAILABLE',
        'DONE', 'Select route by capability + quota + licence; never execute.'),
      I('net.expand', 'Expand missing chains',
        'Litecoin, XRP, Cosmos, Starknet, Lightning, Filecoin, DePIN + more seams built',
        'NEXT', 'Add free public read route per chain, verify, then mark live.'),
      I('net.blast-moonbeam', 'Fix Blast / Moonbeam routes', 'ERROR state, unreachable at last probe',
        'NEXT', 'Find working free endpoint, re-probe, record honestly.'),
    ],
  },
  {
    phaseNumber: 2, id: 'apis', title: 'APIs — Have / Need', icon: '🔑', badge: 'API',
    items: [
      I('api.live', 'Live APIs',
        'Measured LIVE 2026-12-18: Groq, Finnhub, OpenWeather, CoinGecko, CoinMarketCap, NASA FIRMS, Geoapify, Frankfurter, Cloudflare DoH, GitHub repoIntel, GDACS, Twitch, adsb.lol, Transitland, Windy, NYCDOT, Utah cameras, Solana RPC fallback (OpenRouter/STAR live per earlier record, not re-measured 2026-12-18)',
        'DONE', 'Keep keys in Netlify secrets only; re-probe through gateway after env/deploy changes.'),
      I('api.stored', 'Keys stored, test next',
        'UNMEASURED keyed 2026-12-18 (keyless fallback answered): Alchemy, Etherscan, Helius, LocationIQ; LI.FI presence true, quote 502 twice; Gemini, Reown not re-measured; 28 gateway probe plans built, LIVE refused without dated measured ok',
        'IN_PROGRESS', 'Test one by one through gateway; key stored ≠ connected, fallback ≠ proof.'),
      I('api.free-signup', 'Free-signup queue: 3 live, 3 not connected',
        'Groq, OpenWeather, Finnhub measured LIVE via gateway 2026-12-18; DexPaprika, SerpApi, OpenAQ measured NOT_CONNECTED, still via secure cards (KEY_NOT_YET / OpenAQ VERIFICATION_PENDING)',
        'IN_PROGRESS', 'Finish remaining secure cards, key dashboard → Netlify, gateway-test; never in chat, never auto-upgrade or add card.'),
      I('api.need-key', 'Have account, need key in Netlify',
        'AssemblyAI, Mapbox, Ollama, NVIDIA, Eden AI, OpenStreetMap (Danieljrich169)',
        'NEXT', 'Move key dashboard → Netlify in-browser for Daniel; never in chat.'),
      I('api.need-get', 'Need to get',
        'Relay signup, Alpha Vantage (env fix separate, NOT_CONNECTED until measured) + Tailscale still queued; LI.FI key present but quote 502 twice — re-probe, not re-signup (quote/observe only)',
        'WAITING_OWNER', 'Finish verification; observation only, never execute.'),
      I('api.duplicates', 'Duplicate accounts per email',
        'Same app in two emails = two accounts, both added (25 account seams)',
        'DONE', 'Keep account-scoped ids and env names separate.'),
      I('api.claude-lapse', 'Claude keys lapse Dec 18', 'Daniel ruled: let all three lapse, no replacement',
        'GATED', 'Do not create, delete or rotate any Claude key.', false,
        'Owner ruling: lapse Dec 18'),
    ],
  },
  {
    phaseNumber: 3, id: 'wireless', title: 'Wireless & Devices', icon: '📡', badge: 'WIRELESS',
    items: [
      I('wl.tailscale', 'Tailscale private network', 'Personal free, jaybeee709@gmail.com scope; NOT_CONNECTED, join flow recorded (8 owner steps)',
        'WAITING_OWNER', 'Ask Daniel one tap, then join Galaxy first; never silent, no key in MTI6.'),
      I('wl.wifi-gps-bt', 'Wi-Fi · GPS · Bluetooth', 'Connect order Tailscale → Wi-Fi → GPS → Bluetooth → hotspot → Wi-Fi Direct → NFC; all NOT_CONNECTED',
        'PLANNED', 'Enable only with explicit permission per feature; sensitive features never silent.'),
      I('wl.tiers', 'Wireless tiers 1–3', '18 tier seams: USB, hotspot, NFC, Matter, LoRa, satellite…',
        'DONE', 'Hardware-gated items stay NOT_CONNECTED until device exists.'),
      I('wl.devices', 'Devices panel in Settings', 'Screens/monitors, cast & pin controls',
        'DONE', 'Report only what the browser can actually see.'),
    ],
  },
  {
    phaseNumber: 4, id: 'wallet', title: 'Wallet — Watch Only', icon: '👛', badge: 'WALLET',
    items: [
      I('wal.watch', 'Watch-only wallet', 'NO_DATA until Daniel gives a public address + chains',
        'WAITING_OWNER', 'Ask for public address only; never seed/private key/password.'),
      I('wal.api-keys', 'Wallet API keys yes, seed/private never',
        'Provider API keys YES dashboard → Netlify secret only; seed phrase and private key NEVER asked, stored or sent',
        'NEXT', 'Move wallet provider keys dashboard → Netlify in-browser; refuse any seed/private-key step.'),
      I('wal.execute', 'Wallet EXECUTE', 'Disabled by design; canExecuteTransaction() always false',
        'GATED', 'Never enable without Daniel specific ruling.', false,
        'Execution disabled by design'),
      I('wal.accounts', 'MetaMask ×2 · Coinbase ×3 · Uphold', 'Account-scoped, read/watch-only candidates',
        'DONE', 'Keep separate per email; marketing-only labelled honestly.'),
      I('wal.stack-plan', 'Master wallet stack + master plan',
        '12 layers, 10 wallet apps, 16 account categories, 48 roadmap capabilities built as records; NOT_CONNECTED, no address, balances NO_DATA',
        'DONE', 'Summary wired in Settings Roadmap; connect only after Daniel ruling + public address.'),
      I('wal.payment-engine', 'Universal Payment Engine PAY-1..20',
        '11 payment apps, flows, currency router, STAR quote pending-verified, PAY-13..20 audit built; DESIGN_ONLY, no account accessed, no funds moved',
        'DONE', 'Live activation stays PAY-12 separate Daniel approval; never fabricate quotes.'),
      I('wal.money-movement', 'Universal Money Movement Engine',
        '23 acquisition apps, 3 spending-card routes, Wise fiat-only, Kraken excluded NY; NOT_CONNECTED, execution DISABLED',
        'DONE', 'Compare real fees only when measured; Daniel approves, provider executes.'),
    ],
  },
  {
    phaseNumber: 5, id: 'screens', title: 'Screens — Clean & Gamified', icon: '✨', badge: 'DESIGN',
    items: [
      I('ui.roadmap', 'Roadmap list in Settings', 'This list — bots follow it phase by phase',
        'DONE', 'When a phase finishes, move bots to the next phase.'),
      I('ui.toggles', 'Toggles & scrollable selectors', 'Clean cards, progress rings, badges on every screen',
        'IN_PROGRESS', 'Presentation only; routes/ids/data/gates unchanged.', true),
      I('ui.appearance', 'Appearance Studio', 'Change how MTI6 looks, never what MTI6 is',
        'DONE', 'Appearance never changes canonical state.', true),
      I('ui.360', '360px Galaxy check', 'Structure verified; rendered check is Daniel on his phone',
        'WAITING_OWNER', 'Daniel unlocks preview and checks rendered view.'),
    ],
  },
  {
    phaseNumber: 6, id: 'data-intelligence', title: 'Data & World Intelligence', icon: '🌍', badge: 'PHASE 6',
    items: [
      I('data.verify', 'Verify configured data networks', 'Transit, geo, weather, cameras, disasters, flights',
        'IN_PROGRESS', 'Test through gateway one by one; configured ≠ live.'),
      I('data.gaps', 'Fill data gaps',
        'OpenWeather, Groq, Finnhub measured LIVE 2026-12-18; SerpApi, DexPaprika, OpenAQ measured NOT_CONNECTED, still in free-signup queue; NewsAPI skipped, not free for production',
        'IN_PROGRESS', 'Finish queue, then DISCOVER→VERIFY licence/cost/quota before any new PROPOSE.'),
      I('data.encyclopedia', 'Encyclopedia adoption',
        'Universal controls over 2784 census (nav/modes/selectors/search/favorites/zoom/unclassified, gaps honest)',
        'DONE', 'Keep unclassified honest; catalog only, never auto-activate.'),
      I('data.categories-35', '35 network categories', 'Categories 26–35 added: telecom, edge, decentralized AI, privacy, sensor, health, education, agriculture, manufacturing, discovery',
        'DONE', 'Catalog only; classify, never auto-activate.'),
    ],
  },
  {
    phaseNumber: 7, id: 'ai-compute', title: 'AI & Compute', icon: '🧠', badge: 'PHASE 7',
    items: [
      I('ai.star', 'STAR via gateway', 'OpenRouter free model verified; provider-independent',
        'DONE', 'STAR enhances, never replaces World Engine truth.'),
      I('ai.local', 'Local / decentralized AI',
        'Ollama account found; Groq measured LIVE via gateway 2026-12-18; STAR routing still needs its own ruling — live is not routing authorized',
        'NEXT', 'Configure only with Daniel approval; $0 first; never silently route STAR.'),
    ],
  },
  {
    phaseNumber: 8, id: 'discovery', title: 'Discovery & Interoperability', icon: '🧭', badge: 'PHASE 8',
    items: [
      I('disc.catalog', 'Bots discover new networks', 'Expand catalog continuously, classify into 35 categories',
        'IN_PROGRESS', 'DISCOVER→RESEARCH→VERIFY→COMPARE→CLASSIFY→PROPOSE; stop at APPROVE.'),
      I('disc.no-auto', 'No auto-activation', ROADMAP_BOUNDARY,
        'GATED', 'Accounts/paid/permissions/credentials need Daniel specific yes.', false,
        'Owner approval required'),
    ],
  },
  {
    phaseNumber: 9, id: 'physical', title: 'Physical — IoT, Robotics, Home', icon: '🏠', badge: 'PHASE 9',
    items: [
      I('phys.iot', 'IoT & smart devices', 'Matter, Thread, Zigbee, LoRa seams; hardware-gated',
        'PLANNED', 'No device activation without hardware + permission.'),
      I('phys.workshop', 'Workshop networks', 'Manufacturing/supply category; CNC/3D-print/robotics later',
        'PLANNED', 'Catalog now, connect when hardware exists.'),
    ],
  },
  {
    phaseNumber: 10, id: 'earning-intel', title: 'Earning Intelligence — Observe Only', icon: '📈', badge: 'PHASE 10',
    items: [
      I('earn.observe', 'Opportunities pipeline', 'Ends at PREPARED; numeric returns forbidden',
        'DONE', 'Observation only; never claim income not proven.'),
      I('earn.execute', 'Earning execution', 'No financial execution of any kind',
        'GATED', 'Never enable without Daniel specific ruling.', false,
        'Execution disabled by design'),
    ],
  },
  {
    phaseNumber: 11, id: 'gates', title: 'Owner Gates — Daniel Rules', icon: '🛡️', badge: 'GATES',
    items: [
      I('gate.push', 'Push approval tap', 'Push at 95% only, every push needs Daniel tap; efa9b50 unpushed (Daniel at 92%, push at 95%)',
        'GATED', 'Present exact head + what it covers, one tap.', false, 'Owner tap required'),
      I('gate.main', 'main / PR #1 / production', 'Frozen; PR #1 on HOLD, never merge',
        'GATED', 'Never touch without Daniel explicit specific yes.', false, 'Frozen by owner'),
      I('gate.rulings', 'Manasseh/Dan · Runtime · DEX flip · Browser live fetch',
        'Unresolved rulings, leave alone until Daniel rules',
        'WAITING_OWNER', 'Ask one plain tap at a time; silence is not approval.'),
      I('gate.money', 'Money & purchases', 'No financial execution, no purchases without specific yes',
        'GATED', 'Observation only; earnings never fabricated.', false, 'Owner specific yes'),
    ],
  },
  {
    phaseNumber: 12, id: 'save', title: 'Save Everything', icon: '💾', badge: 'SAVE',
    items: [
      I('save.95', 'Push at 95%, save at 95%',
        'Build everything; push at 95% with Daniel tap; save at 95% after everything pushed and built; nothing saved before 95%',
        'IN_PROGRESS', 'At 95%: GitHub + Drive + OneDrive exact code, email plain-text record.'),
      I('save.each-push', 'Save after each push',
        'Prior six-file exact-code sets verified; efa9b50 intentionally not saved until 95%',
        'DONE', 'Never claim a leg closed without filename verification.'),
      I('save.preview', 'Verify in preview', 'Deploy Preview loads to owner lock; Daniel unlocks',
        'WAITING_OWNER', 'Check build identity + APPROVE (SHADOW) after unlock.'),
    ],
  },
];

export const ROADMAP_COUNTS = (() => {
  const items = SETTINGS_ROADMAP.flatMap((p) => p.items);
  const by = (s: RoadmapState) => items.filter((i) => i.state === s).length;
  const done = by('DONE');
  return {
    phases: SETTINGS_ROADMAP.length,
    items: items.length,
    done,
    inProgress: by('IN_PROGRESS'),
    next: by('NEXT'),
    waitingOwner: by('WAITING_OWNER'),
    gated: by('GATED'),
    planned: by('PLANNED'),
    /** Derived, never invented: DONE / total items. */
    percentDone: Math.round((done / items.length) * 100),
    saveAt95Reached: done / items.length >= 0.95,
  } as const;
})();

export function roadmapProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const phase of SETTINGS_ROADMAP) {
    if (!phase.items.length) problems.push(`empty phase: ${phase.id}`);
    for (const item of phase.items) {
      if (ids.has(item.id)) problems.push(`duplicate item: ${item.id}`);
      ids.add(item.id);
      if (!item.label || !item.detail || !item.botStep) {
        problems.push(`empty field: ${item.id}`);
      }
      if (item.state === 'GATED' && item.toggleable) {
        problems.push(`gated item toggleable: ${item.id}`);
      }
      if (item.state === 'GATED' && !item.gate) {
        problems.push(`gated item without gate reason: ${item.id}`);
      }
      if (/deepseek/i.test(item.id + item.label + item.detail)) {
        problems.push(`excluded provider: ${item.id}`);
      }
    }
  }
  const nums = SETTINGS_ROADMAP.map((p) => p.phaseNumber).sort((a, b) => a - b);
  if (nums.join(',') !== '0,1,2,3,4,5,6,7,8,9,10,11,12') {
    problems.push('roadmap phases are not exactly 0-12');
  }
  if (ROADMAP_WORKFLOW.length !== 10) problems.push('workflow != 10 steps');
  if (ROADMAP_SNAPSHOT.base !== 'efa9b50' || ROADMAP_SNAPSHOT.pushed
    || ROADMAP_SNAPSHOT.saved) problems.push('snapshot must be efa9b50 unpushed/unsaved');
  if (PUSH_SAVE_RULE.pushAtPercent !== 95 || PUSH_SAVE_RULE.saveAtPercent !== 95
    || PUSH_SAVE_RULE.saveBefore95 || !PUSH_SAVE_RULE.pushRequiresOwnerTap) {
    problems.push('push/save rule must be 95/95 with owner tap, no save before 95');
  }
  if (WALLET_KEY_RULE.seedPhrase !== 'NEVER' || WALLET_KEY_RULE.privateKey !== 'NEVER'
    || !WALLET_KEY_RULE.walletApiKeys.startsWith('YES')) {
    problems.push('wallet key rule must be API keys yes, seed/private never');
  }
  const queueProviders = FREE_SIGNUP_PROGRESS.map((q) => q.provider).join(',');
  // Measured 2026-12-18: Groq/OpenWeather/Finnhub LIVE_VERIFIED
  // with key in Netlify; DexPaprika/SerpApi/OpenAQ IN_PROGRESS,
  // no key yet. LIVE state and keyInNetlify must agree.
  if (queueProviders !== 'Groq,OpenWeather,DexPaprika,Finnhub,SerpApi,OpenAQ'
    || FREE_SIGNUP_PROGRESS.some((q) => q.via !== 'SECURE_CARD'
      || (q.state === 'LIVE_VERIFIED') !== q.keyInNetlify
      || (q.state !== 'LIVE_VERIFIED' && q.state !== 'IN_PROGRESS'))) {
    problems.push('free-signup queue must be six providers via secure cards; LIVE_VERIFIED exactly when key in Netlify (measured 2026-12-18)');
  }
  if (!ROADMAP_NEXT_STEPS.length || ROADMAP_NEXT_STEPS.some((s) => !s)) {
    problems.push('next steps list empty');
  }
  const allIds = SETTINGS_ROADMAP.flatMap((p) => p.items.map((i) => i.id));
  if (!allIds.includes('save.95') || allIds.includes('save.90')) {
    problems.push('save item must be save.95, not save.90');
  }
  const c = ROADMAP_COUNTS;
  if (c.done + c.inProgress + c.next + c.waitingOwner + c.gated + c.planned !== c.items) {
    problems.push('counts do not sum to items');
  }
  return problems;
}
