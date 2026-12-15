/* Lane 09 (2026-12-15): @walletconnect/ethereum-provider@2.26.2
 * (resolved by the ^2.17.5 range on a fresh install — no root
 * lockfile is tracked) ships dist/types/*.d.ts.map but no .d.ts,
 * so `tsc` fails TS7016 and the whole build is red on any clean
 * install. This declaration covers exactly the surface this repo
 * uses: the standalone entry re-export (src/walletconnect-entry.ts,
 * bundled by esbuild) and EthereumProvider.init, whose result is
 * already narrowed to WalletConnectProviderLike at the call site
 * in src/reown-walletconnect.ts. Delete this file when upstream
 * ships working types again — it would otherwise shadow them. */
declare module '@walletconnect/ethereum-provider' {
  export class EthereumProvider {
    static init(config: unknown): Promise<EthereumProvider>;
  }
}
