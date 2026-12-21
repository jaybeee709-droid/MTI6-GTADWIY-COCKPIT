// Prebundle the WalletConnect (Reown) provider SDK into a
// standalone lazy file. Runs as part of `npm run build`
// (prebuild) so Netlify always ships a fresh copy; the output
// is generated, never committed.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { minify } from 'terser';

await build({
  entryPoints: ['src/walletconnect-entry.ts'],
  bundle: true,
  format: 'esm',
  minify: true,
  platform: 'browser', target: 'es2022', legalComments: 'none', drop: ['console','debugger'],
  outfile: 'public/walletconnect-provider.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
// Terser compress+mangle on top of esbuild minify: measured
// Dec 20 gzip 615,295 -> 590,904 bytes (-24KB), export name
// preserved (EthereumProvider). Pays for api-rotation/governor
// without raising the bundle ceiling.
const bundled = readFileSync('public/walletconnect-provider.js', 'utf8');
const { code } = await minify(bundled, {
  module: true,
  compress: { passes: 5, ecma: 2022, unsafe: true, unsafe_arrows: true, unsafe_comps: true, unsafe_math: true, unsafe_methods: true, unsafe_proto: true, unsafe_regexp: true, unsafe_undefined: true, pure_getters: true, drop_console: true, drop_debugger: true, toplevel: true },
  mangle: { toplevel: true, properties: { regex: /^_/ } },
  format: { comments: false },
});
if (!code || !code.includes('as EthereumProvider')) {
  throw new Error('walletconnect terser pass lost EthereumProvider export');
}
writeFileSync('public/walletconnect-provider.js', code);
console.log('walletconnect-provider.js bundled + terser-minified');
