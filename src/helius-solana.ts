/* Helius (Solana) read-only observation via the gateway
 * solana.balance / solana.tokenAccounts /
 * solana.networkStatus actions. The MTI6_HELIUS_API_KEY
 * secret lives only in Netlify server env — this client
 * never sees it. Public addresses only: the gateway
 * refuses private-key/seed-shaped input, and no signing,
 * broadcasting, or execution path exists. Failed reads
 * read DATA_UNAVAILABLE; amounts are never invented. */

export interface SolanaBalance {
  state: 'KNOWN' | 'DATA_UNAVAILABLE';
  network: string;
  address: string;
  native: 'SOL';
  lamports: string | null;
  sol: string | null;
  slot: number | null;
  source: string;
  readOnly: true;
  execution: 'DISABLED';
}

export interface SolanaNetworkStatus {
  state: 'KNOWN' | 'DATA_UNAVAILABLE';
  network: string;
  slot: number | null;
  health: string | null;
  epoch: number | null;
  slotIndex: number | null;
  slotsInEpoch: number | null;
  blockHeight: number | null;
  source: string;
  readOnly: true;
  execution: 'DISABLED';
}

async function gateway<T>(action: string, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    const body = await res.json();
    if (!res.ok || !body?.ok || !body.data) return null;
    return body.data as T;
  } catch {
    return null;
  }
}

export async function fetchSolanaBalance(address: string): Promise<SolanaBalance> {
  const data = await gateway<SolanaBalance>('solana.balance', { address });
  if (data) return data;
  return {
    state: 'DATA_UNAVAILABLE', network: 'solana-mainnet', address,
    native: 'SOL', lamports: null, sol: null, slot: null,
    source: 'helius', readOnly: true, execution: 'DISABLED',
  };
}

export async function fetchSolanaNetworkStatus(): Promise<SolanaNetworkStatus> {
  const data = await gateway<SolanaNetworkStatus>('solana.networkStatus', {});
  if (data) return data;
  return {
    state: 'DATA_UNAVAILABLE', network: 'solana-mainnet',
    slot: null, health: null, epoch: null, slotIndex: null,
    slotsInEpoch: null, blockHeight: null,
    source: 'helius', readOnly: true, execution: 'DISABLED',
  };
}
