// Reown/WalletConnect guard: public project ID env gate,
// read-only methods only, public-address capture, immediate
// disconnect, no seed/signing/execution path anywhere.
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };

const mod = readFileSync('src/reown-walletconnect.ts', 'utf8');
const watch = readFileSync('src/screens/SwapDesk-watch.tsx', 'utf8');
const core = readFileSync('src/screens/SwapDeskPanel-core.tsx', 'utf8');

check('env name is the public VITE_ project id', mod.includes("'VITE_MTI6_REOWN_PROJECT_ID'"));
check('not configured is honest', mod.includes("'NOT_CONFIGURED'") && watch.includes('NOT_CONFIGURED — VITE_MTI6_REOWN_PROJECT_ID'));
check('read-only methods exact', mod.includes("['eth_accounts', 'eth_chainId']"));
check('no signing method requested', !/methods: \[[^\]]*(sign|sendTransaction)/.test(mod));
check('lazy standalone provider import', mod.includes("'/walletconnect-provider.js'") && mod.includes('@vite-ignore'));
check('disconnect in finally', mod.includes('finally') && mod.includes('provider?.disconnect()'));
check('ui major wallets read-only copy', watch.includes('WALLETCONNECT — MAJOR WALLETS (READ-ONLY ADDRESS)') && watch.includes('NO SEED PHRASE, NO PRIVATE KEY, NO SIGNING'));
check('core saves captured address to watch wallet', core.includes('connectWalletReadOnly') && core.includes('saveWatchWallet(result.address)'));
check('no seed/private key handling', !/seedPhrase|privateKey|mnemonic/.test(mod + watch + core.split('doConnectWalletConnect')[1]?.split('doBridge')[0] ?? ''));

// Behavioral: bundle the module and run it with mocked providers.
const out = join(mkdtempSync(join(tmpdir(), 'reown-')), 'reown.mjs');
await build({
  entryPoints: ['src/reown-walletconnect.ts'],
  bundle: true, format: 'esm', platform: 'node', outfile: out,
  external: ['@walletconnect/ethereum-provider'],
  logLevel: 'silent',
});
const m = await import(out);

check('unset env -> NOT_CONFIGURED', m.reownStatus({}) === 'NOT_CONFIGURED' && m.reownProjectId({}) === null);
check('malformed env -> NOT_CONFIGURED', m.reownProjectId({ VITE_MTI6_REOWN_PROJECT_ID: 'short' }) === null
  && m.reownProjectId({ VITE_MTI6_REOWN_PROJECT_ID: 'has spaces in this value ok' }) === null);
const env = { VITE_MTI6_REOWN_PROJECT_ID: '0123456789abcdef0123456789abcdef' };
check('valid env -> READY', m.reownStatus(env) === 'READY');

const cfg = m.buildReownConfig(env.VITE_MTI6_REOWN_PROJECT_ID);
check('config chains base+ethereum', cfg.chains[0] === 8453 && cfg.optionalChains[0] === 1);
check('config methods read-only only', JSON.stringify(cfg.methods) === JSON.stringify(['eth_accounts', 'eth_chainId'])
  && cfg.optionalMethods.length === 0);
check('config has no forbidden method', m.REOWN_FORBIDDEN_METHODS.every((f) => !cfg.methods.includes(f)));
check('config qr modal on', cfg.showQrModal === true);

let disconnected = false;
const ok = await m.connectWalletReadOnly(async () => ({
  enable: async () => ['0xAbC0000000000000000000000000000000000001'],
  disconnect: async () => { disconnected = true; },
}), env);
check('address captured normalized', ok.status === 'ADDRESS_CAPTURED' && ok.address === '0xabc0000000000000000000000000000000000001');
check('session disconnected after capture', disconnected === true);

const rejected = await m.connectWalletReadOnly(async () => ({
  enable: async () => { throw new Error('User rejected the request'); },
  disconnect: async () => {},
}), env);
check('rejection honest, nothing saved', rejected.status === 'REJECTED' && rejected.address === null);

const noAddr = await m.connectWalletReadOnly(async () => ({
  enable: async () => ['not-an-address'],
  disconnect: async () => {},
}), env);
check('invalid address refused', noAddr.status === 'ERROR' && noAddr.address === null);

const unconfigured = await m.connectWalletReadOnly(async () => { throw new Error('must not load'); }, {});
check('unconfigured never loads provider', unconfigured.status === 'NOT_CONFIGURED');

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
