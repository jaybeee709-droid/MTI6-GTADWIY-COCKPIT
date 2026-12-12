/* REOWN / WALLETCONNECT — READ-ONLY ADDRESS CAPTURE.
 *
 * Connects major mobile wallets (MetaMask, Coinbase Wallet,
 * Trust, Rainbow, …) through the WalletConnect protocol using
 * the PUBLIC project ID baked at build time from
 * VITE_MTI6_REOWN_PROJECT_ID (Netlify env; a project ID is a
 * public identifier, not a secret — it ships in the bundle by
 * design, domain-allowlisted in the Reown dashboard).
 *
 * Governance, hard-coded here:
 *  - The session requests ONLY read methods (eth_accounts,
 *    eth_chainId). No signing, sending, or approval method is
 *    ever requested, so the wallet cannot be asked to sign
 *    through this session even by accident.
 *  - The only thing taken from the connection is the PUBLIC
 *    address, which lands in the existing read-only watch
 *    wallet. No seed phrase or private key is ever requested,
 *    seen, or stored — WalletConnect never exposes them.
 *  - The session is disconnected immediately after the address
 *    is read. MTI6 holds no live wallet session.
 *  - No project ID configured → NOT_CONFIGURED, honestly.
 *    Nothing is invented and no fallback ID exists.
 */
import { normalizeEvmAddress } from './contract-registry';

export const REOWN_ENV_NAME = 'VITE_MTI6_REOWN_PROJECT_ID';

/** The complete method list this session may request. Read-only. */
export const REOWN_READ_ONLY_METHODS = ['eth_accounts', 'eth_chainId'] as const;

/** Methods that must never appear in the session request. */
export const REOWN_FORBIDDEN_METHODS = [
  'eth_sendTransaction',
  'eth_signTransaction',
  'eth_sign',
  'personal_sign',
  'eth_signTypedData',
  'eth_signTypedData_v3',
  'eth_signTypedData_v4',
  'wallet_sendCalls',
  'wallet_sign',
] as const;

export type ReownStatus =
  | 'NOT_CONFIGURED'
  | 'READY'
  | 'CONNECTING'
  | 'ADDRESS_CAPTURED'
  | 'REJECTED'
  | 'ERROR';

export interface ReownResult {
  status: ReownStatus;
  /** Public address only; present solely on ADDRESS_CAPTURED. */
  address: string | null;
  message: string;
}

/** Public project ID from build-time env, or null when unset.
 * A malformed value (whitespace/short) is treated as unset —
 * never guessed at, never repaired. */
export function reownProjectId(
  env?: Record<string, string | undefined>,
): string | null {
  const source =
    env ??
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const v = source?.[REOWN_ENV_NAME];
  if (typeof v !== 'string') return null;
  const trimmed = v.trim();
  if (trimmed.length < 16 || /\s/.test(trimmed)) return null;
  return trimmed;
}

export function reownStatus(
  env?: Record<string, string | undefined>,
): 'NOT_CONFIGURED' | 'READY' {
  return reownProjectId(env) ? 'READY' : 'NOT_CONFIGURED';
}

/** Session config: Base first (the desk's low-fee leg),
 * Ethereum optional; read-only methods only. Pure and
 * harness-asserted — no signing method can slip in here. */
export function buildReownConfig(projectId: string) {
  return {
    projectId,
    chains: [8453] as [number],
    optionalChains: [1],
    methods: [...REOWN_READ_ONLY_METHODS],
    optionalMethods: [] as string[],
    events: ['accountsChanged', 'chainChanged'],
    showQrModal: true,
    metadata: {
      name: 'MTI6-GTADWIY-COCKPIT',
      description:
        'Read-only watch-wallet address capture. MTI6 never signs, broadcasts, or holds keys or funds.',
      url:
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://mti6-gtadwiy-cockpit.netlify.app',
      icons: [] as string[],
    },
  };
}

interface WalletConnectProviderLike {
  enable(): Promise<string[]>;
  disconnect(): Promise<void>;
  accounts?: string[];
}

/** Connect a major wallet via WalletConnect, read the public
 * address, disconnect. The provider module is loaded lazily so
 * its weight never rides the main bundle. `loadProvider` is
 * injectable for the harness; production uses the real SDK. */
export async function connectWalletReadOnly(
  loadProvider?: (projectId: string) => Promise<WalletConnectProviderLike>,
  env?: Record<string, string | undefined>,
): Promise<ReownResult> {
  const projectId = reownProjectId(env);
  if (!projectId) {
    return {
      status: 'NOT_CONFIGURED',
      address: null,
      message: `WalletConnect is NOT_CONFIGURED — set ${REOWN_ENV_NAME} in Netlify (public project ID from the Reown dashboard) and redeploy.`,
    };
  }
  let provider: WalletConnectProviderLike | null = null;
  try {
    provider = loadProvider
      ? await loadProvider(projectId)
      : await (async () => {
          /* Prebundled standalone SDK file (scripts/
           * build-walletconnect.mjs), loaded only on tap so the
           * main bundle stays single-chunk and the offline
           * precache stays lean. */
          const specifier = '/walletconnect-provider.js';
          const { EthereumProvider } = (await import(
            /* @vite-ignore */ specifier
          )) as {
            EthereumProvider: {
              init: (cfg: unknown) => Promise<WalletConnectProviderLike>;
            };
          };
          return EthereumProvider.init(buildReownConfig(projectId));
        })();
    const accounts = await provider.enable();
    const raw = accounts?.[0] ?? provider.accounts?.[0] ?? '';
    const address = normalizeEvmAddress(raw);
    if (!address) {
      return {
        status: 'ERROR',
        address: null,
        message:
          'Wallet connected but returned no valid public address — nothing was saved.',
      };
    }
    return {
      status: 'ADDRESS_CAPTURED',
      address,
      message:
        'Public address captured into the read-only watch wallet. Session disconnected; nothing was signed.',
    };
  } catch (err) {
    const text = err instanceof Error ? err.message : String(err);
    const rejected = /reject|denied|cancel|closed/i.test(text);
    return {
      status: rejected ? 'REJECTED' : 'ERROR',
      address: null,
      message: rejected
        ? 'Connection was rejected or closed in the wallet — nothing was saved.'
        : `WalletConnect did not complete (${text.slice(0, 120)}) — nothing was saved.`,
    };
  } finally {
    /* No live session is ever held: disconnect whatever opened. */
    try {
      await provider?.disconnect();
    } catch {
      /* already gone — the address read is what mattered */
    }
  }
}
