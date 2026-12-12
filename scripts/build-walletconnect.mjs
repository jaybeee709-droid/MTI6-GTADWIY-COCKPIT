// Prebundle the WalletConnect (Reown) provider SDK into a
// standalone lazy file. Runs as part of `npm run build`
// (prebuild) so Netlify always ships a fresh copy; the output
// is generated, never committed.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/walletconnect-entry.ts'],
  bundle: true,
  format: 'esm',
  minify: true,
  platform: 'browser',
  outfile: 'public/walletconnect-provider.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
console.log('walletconnect-provider.js bundled');
