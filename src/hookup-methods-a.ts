/* MTI6 hookup methods lane A (Dec 30, 2026): WebRTC, gRPC,
 * GraphQL, JSON-RPC registry rows.
 *
 * Repo-first audit (development 8759ebd), NOT rebuilt:
 *  - src/provider-hookup-types.ts already names all four:
 *    GRAPHQL PRESENT, GRAPHQL_SUBSCRIPTIONS PARTIAL,
 *    GRPC_WEB PARTIAL, JSON_RPC PRESENT, WEBRTC PARTIAL —
 *    with where/auth-strings/evidence/limit per method.
 *  - src/universal-connector-registry.ts names GraphQL and
 *    JSON-RPC only as PUBLIC_API_FEED transports; it defines
 *    the auth classes A-G this module reuses by letter.
 *  - src/master-fallback-engine.ts is the generic fallback
 *    chooser (same capability + coverage + licence class +
 *    freshness class, else NO_DATA); it has no per-method rows.
 *  - src/method-fetchers.ts has no WebRTC/gRPC/GraphQL/
 *    JSON-RPC fetcher or parser.
 *
 * Missing, built here only: per-method provider-example rows
 * with auth class (A-G), honest state, fallback order, and
 * NO_DATA terminal. A row is a catalog entry, never a
 * connection: nothing here is measured, LIVE, or wired.
 * No network, no secrets (env NAME only where named), no
 * signing/sending/mutations. Execution DISABLED.
 * Erasable TS only. */

export const HOOKUP_METHODS_A_EXECUTION = 'DISABLED' as const;
export function hookupMethodsACanExecute(): false { return false; }

/* Auth classes A-G mirror src/universal-connector-registry.ts:
 * A public no key, B free key owner tap, C OAuth owner
 * authorize, D paid owner ruling, E local device,
 * F repository, G manual import. */
export type HookupAuthClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export type HookupMethodId = 'WEBRTC' | 'GRPC' | 'GRAPHQL' | 'JSON_RPC';

/** Honest state of an example row. No row here is connected. */
export type HookupExampleState =
  | 'CATALOG_ONLY'      // listed, gate named, inert
  | 'WAITING_OWNER_TAP' // key/OAuth/account step owed by owner
  | 'NOT_CONNECTED';    // seam may exist; provider unmeasured

export interface HookupProviderExample {
  id: string;
  provider: string;
  /** Official docs URL, only where certain; else null. */
  docs: string | null;
  authClass: HookupAuthClass;
  /** Env var NAME only, never a value; null when none named. */
  envName: string | null;
  state: HookupExampleState;
  /** What MTI6 may do if ever connected; read-only default. */
  permissions: string[];
  gateNote: string;
}

export interface HookupMethodRow {
  id: HookupMethodId;
  name: string;
  plain: string;
  /** State already recorded in provider-hookup-types.ts. */
  recordedState: 'PRESENT' | 'PARTIAL';
  evidence: string[];
  authClasses: HookupAuthClass[];
  examples: HookupProviderExample[];
  /** Ordered fallback legs; last leg is always NO_DATA.
   * A leg may substitute only when capability + coverage +
   * licence class + freshness class match (master fallback
   * rule); otherwise skip straight to NO_DATA. */
  fallbackOrder: string[];
  noData: 'NO_DATA';
  limit: string;
}

const E = (e: HookupProviderExample): HookupProviderExample => e;

export const HOOKUP_METHODS_A: HookupMethodRow[] = [
  {
    id: 'WEBRTC',
    name: 'WebRTC live video/data',
    plain: 'real-time camera/voice peer line',
    recordedState: 'PARTIAL',
    evidence: ['src/provider-hookup-types.ts', 'src/function-hooks-audit.ts'],
    authClasses: ['B', 'C', 'D'],
    examples: [
      E({ id: 'livekit', provider: 'LiveKit (WebRTC rooms)',
        docs: 'https://docs.livekit.io/',
        authClass: 'B', envName: null, state: 'WAITING_OWNER_TAP',
        permissions: ['join-room-read-only-if-owner-enables'],
        gateNote: 'needs account + API key/secret server-side to mint join tokens; signaling + TURN; no provider measured' }),
      E({ id: 'daily', provider: 'Daily (WebRTC video)',
        docs: 'https://docs.daily.co/',
        authClass: 'B', envName: null, state: 'WAITING_OWNER_TAP',
        permissions: ['join-room-read-only-if-owner-enables'],
        gateNote: 'needs account + API key server-side; paid tiers are class D, owner ruling first; no provider measured' }),
      E({ id: 'mediasoup', provider: 'mediasoup (self-hosted WebRTC SFU)',
        docs: 'https://mediasoup.org/documentation/',
        authClass: 'F', envName: null, state: 'CATALOG_ONLY',
        permissions: ['discovery-only'],
        gateNote: 'repository/self-host path: needs our own server + TURN + upkeep ruling; a repo is not a live feed' }),
    ],
    fallbackOrder: [
      'same provider HLS/DASH leg if offered (authorized stream only)',
      'official embed / link-out where provider offers one',
      'dated still image, labelled still, never live',
      'NO_DATA',
    ],
    noData: 'NO_DATA',
    limit: 'needs signaling + TURN; camera/mic permission is owner tap per session; no provider measured, nothing LIVE',
  },
  {
    id: 'GRPC',
    name: 'gRPC / gRPC-web',
    plain: 'fast binary API calls, proto-defined',
    recordedState: 'PARTIAL',
    evidence: ['src/provider-hookup-types.ts', 'src/hooks-lane-a-socket-seams.ts'],
    authClasses: ['A', 'B', 'C', 'D'],
    examples: [
      E({ id: 'etcd', provider: 'etcd gRPC API (self-hosted)',
        docs: 'https://etcd.io/docs/',
        authClass: 'F', envName: null, state: 'CATALOG_ONLY',
        permissions: ['discovery-only'],
        gateNote: 'self-host path only; MTI6 runs no etcd; browser needs gRPC-web proxy, native gRPC is gateway/server only' }),
      E({ id: 'google-cloud-apis', provider: 'Google Cloud APIs (gRPC surfaces)',
        docs: 'https://cloud.google.com/apis',
        authClass: 'C', envName: null, state: 'WAITING_OWNER_TAP',
        permissions: ['read-only-if-owner-authorizes'],
        gateNote: 'OAuth/service-account server-side only; billing-bearing APIs are class D, owner ruling first; no leg measured' }),
      E({ id: 'provider-grpc-generic', provider: 'Any provider gRPC service (proto required)',
        docs: 'https://grpc.io/docs/',
        authClass: 'B', envName: null, state: 'NOT_CONNECTED',
        permissions: ['read-only-methods-only'],
        gateNote: 'needs the provider .proto + endpoint + auth placed server-side; seam refuses without transport' }),
    ],
    fallbackOrder: [
      'same provider HTTPS REST leg, same capability/coverage/licence/freshness',
      'same provider file/dataset export, dated',
      'official link-out / catalog only',
      'NO_DATA',
    ],
    noData: 'NO_DATA',
    limit: 'browsers cannot speak native gRPC; gRPC-web needs a proxy; write methods refused, execution DISABLED',
  },
  {
    id: 'GRAPHQL',
    name: 'GraphQL query (+ subscriptions)',
    plain: 'ask for exactly the fields you want',
    recordedState: 'PRESENT',
    evidence: ['src/provider-hookup-types.ts', 'src/hooks-lane-a-graphql.ts',
      'src/hooks-lane-a-socket-seams.ts'],
    authClasses: ['A', 'B', 'C'],
    examples: [
      E({ id: 'github-graphql', provider: 'GitHub GraphQL API',
        docs: 'https://docs.github.com/en/graphql',
        authClass: 'C', envName: null, state: 'NOT_CONNECTED',
        permissions: ['public-repo-read'],
        gateNote: 'seam exists (mutations refused); no dated GraphQL probe on record, so NOT_CONNECTED, never LIVE' }),
      E({ id: 'shopify-graphql', provider: 'Shopify GraphQL Admin/Storefront APIs',
        docs: 'https://shopify.dev/docs/api',
        authClass: 'B', envName: null, state: 'WAITING_OWNER_TAP',
        permissions: ['read-only-if-owner-connects-store'],
        gateNote: 'needs owner store + token server-side; commerce writes stay owner-approved, never bot-executed' }),
      E({ id: 'the-graph', provider: 'The Graph (subgraph GraphQL)',
        docs: 'https://thegraph.com/docs/',
        authClass: 'B', envName: null, state: 'WAITING_OWNER_TAP',
        permissions: ['query-read-only'],
        gateNote: 'needs API key in gateway env (NAME only here); subgraph freshness/licence per provider terms; unmeasured' }),
    ],
    fallbackOrder: [
      'same provider HTTPS REST leg, same capability/coverage/licence/freshness',
      'same provider RSS/file/dataset export, dated',
      'official link-out / catalog only',
      'NO_DATA',
    ],
    noData: 'NO_DATA',
    limit: 'queries only, mutations refused by seam; subscriptions ride WebSocket and need a measured message before any LIVE claim',
  },
  {
    id: 'JSON_RPC',
    name: 'JSON-RPC (blockchain RPC)',
    plain: 'call a chain node method',
    recordedState: 'PRESENT',
    evidence: ['src/provider-hookup-types.ts',
      'netlify/functions/mti6-proxy-rpc.mjs', 'src/rpc-api-catalog.ts'],
    authClasses: ['A', 'B'],
    examples: [
      E({ id: 'ethereum-json-rpc', provider: 'Ethereum JSON-RPC (public endpoints)',
        docs: 'https://ethereum.org/en/developers/docs/apis/json-rpc/',
        authClass: 'A', envName: null, state: 'NOT_CONNECTED',
        permissions: ['read-only-methods-only'],
        gateNote: 'catalogued in rpc-api-catalog; this row adds no endpoint and no measurement; sign/send absent by design' }),
      E({ id: 'solana-json-rpc', provider: 'Solana JSON-RPC (public endpoints)',
        docs: 'https://solana.com/docs/rpc',
        authClass: 'A', envName: null, state: 'NOT_CONNECTED',
        permissions: ['read-only-methods-only'],
        gateNote: 'catalogued in rpc-api-catalog; rate limits apply, 429 is a hard stop; sign/send absent by design' }),
      E({ id: 'bitcoin-core-rpc', provider: 'Bitcoin Core RPC (own node)',
        docs: 'https://developer.bitcoin.org/reference/rpc/',
        authClass: 'F', envName: null, state: 'CATALOG_ONLY',
        permissions: ['discovery-only'],
        gateNote: 'own-node/self-host path; MTI6 runs no Bitcoin node; wallet methods never exposed' }),
    ],
    fallbackOrder: [
      'alternate public endpoint for the SAME chain, same method, read-only',
      'indexer/explorer HTTPS REST read, same coverage, dated',
      'last measured value labelled with its date, never current',
      'NO_DATA',
    ],
    noData: 'NO_DATA',
    limit: 'read-only observation only; signing, sending, and wallet methods are absent, execution DISABLED',
  },
];

export function hookupMethodsACounts() {
  const examples = HOOKUP_METHODS_A.flatMap((m) => m.examples);
  const byState: Record<string, number> = {};
  const byAuthClass: Record<string, number> = {};
  for (const e of examples) {
    byState[e.state] = (byState[e.state] ?? 0) + 1;
    byAuthClass[e.authClass] = (byAuthClass[e.authClass] ?? 0) + 1;
  }
  return {
    methods: HOOKUP_METHODS_A.length,
    examples: examples.length,
    examplesWithDocs: examples.filter((e) => e.docs !== null).length,
    byState,
    byAuthClass,
    connected: 0,
    live: 0,
    execution: HOOKUP_METHODS_A_EXECUTION,
  };
}

const SECRET_VALUE = /(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN|api[_-]?key\s*[:=]\s*\S+)/i;

export function hookupMethodsAProblems(
  rows: HookupMethodRow[] = HOOKUP_METHODS_A,
): string[] {
  const p: string[] = [];
  const methodIds = new Set<string>();
  const exampleIds = new Set<string>();
  for (const m of rows) {
    if (methodIds.has(m.id)) p.push(`duplicate-method:${m.id}`);
    methodIds.add(m.id);
    if (!m.evidence.length) p.push(`no-evidence:${m.id}`);
    if (!m.examples.length) p.push(`no-examples:${m.id}`);
    if (m.noData !== 'NO_DATA') p.push(`no-data-terminal-missing:${m.id}`);
    if (m.fallbackOrder[m.fallbackOrder.length - 1] !== 'NO_DATA')
      p.push(`fallback-must-end-no-data:${m.id}`);
    if (new Set(m.fallbackOrder).size !== m.fallbackOrder.length)
      p.push(`fallback-duplicate-leg:${m.id}`);
    for (const e of m.examples) {
      if (exampleIds.has(e.id)) p.push(`duplicate-example:${e.id}`);
      exampleIds.add(e.id);
      if (e.docs !== null && !e.docs.startsWith('https://'))
        p.push(`docs-not-https:${e.id}`);
      if (!m.authClasses.includes(e.authClass)
        && e.authClass !== 'F' && e.authClass !== 'D')
        p.push(`auth-class-not-declared:${m.id}/${e.id}`);
      if (e.envName !== null && !/^[A-Z][A-Z0-9_]*$/.test(e.envName))
        p.push(`env-name-not-a-name:${e.id}`);
      if (!e.gateNote || !e.permissions.length)
        p.push(`thin-example:${e.id}`);
      if (SECRET_VALUE.test(JSON.stringify(e)))
        p.push(`secret-value-refused:${e.id}`);
    }
  }
  for (const id of ['WEBRTC', 'GRPC', 'GRAPHQL', 'JSON_RPC'] as const)
    if (!methodIds.has(id)) p.push(`missing-method:${id}`);
  if (HOOKUP_METHODS_A_EXECUTION !== 'DISABLED') p.push('execution-not-disabled');
  return p;
}
