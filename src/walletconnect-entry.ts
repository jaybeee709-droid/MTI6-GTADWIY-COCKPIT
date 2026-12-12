/* Standalone WalletConnect provider entry, prebundled by
 * scripts/build-walletconnect.mjs into
 * public/walletconnect-provider.js and loaded lazily at
 * runtime only when Daniel taps CONNECT WALLET. Keeping it
 * out of the main Vite bundle preserves the single-chunk
 * classic-script shape the route smoke harness relies on and
 * keeps ~800 kB of SDK out of the offline precache. */
export { EthereumProvider } from '@walletconnect/ethereum-provider';
