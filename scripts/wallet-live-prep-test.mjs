/* Wallet live-prep (lane wallet-live2, base 3206abf).
 * Watch-only prep only: no address invented, amount NO_DATA,
 * Alchemy/Etherscan/Helius seams stored-not-called (names only),
 * EXECUTE disabled / canExecute false, prepared request never
 * sent. All addresses below are synthetic test vectors, never a
 * recorded owner address. No network is touched by this suite.
 * Run: node scripts/wallet-live-prep-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const W = await loadBundled('src/wallet-live-prep.ts', 'wallet-live-prep');
const { check, report } = makeChecks('Wallet Live-Prep');

const logic = readFileSync('src/wallet-live-prep.ts', 'utf8');
const evm = '0x' + 'aB'.repeat(20);
const sol = '11111111111111111111111111111111';

/* Module purity: prep calls nothing, signs nothing. */
check('module has no fetch/sign/broadcast path',
  !/fetch\s*\(|XMLHttpRequest|WebSocket|eth_send|signTransaction|sendTransaction|eth_sign/.test(logic));
check('no canExecuteTransaction implementation to flip',
  !/function\s+canExecuteTransaction|canExecuteTransaction\s*=\s*\(|canExecuteTransaction\s*:\s*\(/.test(logic));

/* Chain census derived from the registry seams. */
const census = W.walletLivePrepCensus();
check('census: 8 registry chains, 3 gateway-wired-not-called, 5 NOT_CONNECTED',
  census.chains === 8 && census.gatewayWiredNotCalled === 3 && census.notConnected === 5);
check('census: keyed seam NAMES only, zero legs called, NO_DATA, EXECUTE disabled',
  JSON.stringify(census.keyedSeamNames)
    === JSON.stringify(['ALCHEMY_API_KEY', 'ETHERSCAN_API_KEY', 'MTI6_HELIUS_API_KEY'])
  && census.legsCalled === 0 && census.amountState === 'NO_DATA'
  && census.addressInvented === false && census.canExecute === false
  && census.execution === 'DISABLED');
check('every leg stored-not-called; keyed ceiling KEY_STORED, stored UNKNOWN',
  W.WALLET_CHAIN_PREP.every((c) => c.legs.every((l) => l.called === false
    && (!l.keyed || (l.claimCeiling === 'KEY_STORED' && l.storedState === 'UNKNOWN')))));
check('gateway legs ordered Alchemy -> Etherscan -> public RPC (Base)',
  (() => {
    const base = W.WALLET_CHAIN_PREP.find((c) => c.network === 'Base');
    return base.gatewayAction === 'onchain.nativeBalance' && base.gatewayNetwork === 'base'
      && base.chainId === 8453
      && base.legs.map((l) => l.provider).join(',')
        === 'Alchemy,Etherscan,public-rpc,public-rpc';
  })());
check('unwired registry chains carry no gateway action (Arbitrum et al.)',
  W.WALLET_CHAIN_PREP.filter((c) => c.state === 'NOT_CONNECTED')
    .every((c) => c.gatewayAction === null && c.legs.length === 0));

/* No address: NO_DATA, nothing invented, nothing prepared. */
for (const input of [undefined, {}, { address: '' }, { address: null }, { address: '  ' }]) {
  const r = W.prepareWatchOnlyRead(input);
  check(`no address (${JSON.stringify(input)}) -> NO_DATA, null amount, no request`,
    r.state === 'NO_DATA' && r.address === null && r.amount === null
    && r.amountState === 'NO_DATA' && r.preparedRequest === null
    && r.addressInvented === false && r.canExecute === false
    && r.execution === 'DISABLED');
}

/* Secret-shaped / invalid input refused and never echoed. */
const secret = 'a'.repeat(64);
const refused = W.prepareWatchOnlyRead({ address: secret });
check('private-key-shaped input REFUSED, not echoed, no request',
  refused.state === 'REFUSED' && refused.address === null
  && !JSON.stringify(refused).includes(secret)
  && refused.preparedRequest === null && refused.amount === null);
const phrase = 'word '.repeat(12).trim();
check('seed-phrase-shaped input REFUSED, not echoed',
  W.prepareWatchOnlyRead({ address: phrase }).state === 'REFUSED'
  && !JSON.stringify(W.prepareWatchOnlyRead({ address: phrase })).includes('word word'));
check('garbage input REFUSED',
  W.prepareWatchOnlyRead({ address: 'not-an-address!' }).state === 'REFUSED');

/* Valid supplied address on wired chains: prepared, not sent. */
const base = W.prepareWatchOnlyRead({ address: evm });
check('EVM default Base: PREPARED_NOT_CALLED, exact gateway payload, amount still NO_DATA',
  base.state === 'PREPARED_NOT_CALLED' && base.network === 'Base' && base.chainId === 8453
  && base.preparedRequest.action === 'onchain.nativeBalance'
  && base.preparedRequest.payload.address === evm
  && base.preparedRequest.payload.network === 'base'
  && base.preparedRequest.readOnly === true && base.preparedRequest.sent === false
  && base.amount === null && base.amountState === 'NO_DATA'
  && base.canExecute === false && base.execution === 'DISABLED');
const eth = W.prepareWatchOnlyRead({ address: evm, network: 'ethereum' });
check('Ethereum (case-insensitive): prepared with network ethereum, chainId 1',
  eth.state === 'PREPARED_NOT_CALLED' && eth.chainId === 1
  && eth.preparedRequest.payload.network === 'ethereum');
const solana = W.prepareWatchOnlyRead({ address: sol });
check('Solana: solana.balance prepared, address-only payload, no chainId invented',
  solana.state === 'PREPARED_NOT_CALLED' && solana.network === 'Solana'
  && solana.chainId === null
  && solana.preparedRequest.action === 'solana.balance'
  && solana.preparedRequest.payload.address === sol
  && !('network' in solana.preparedRequest.payload)
  && solana.legs.map((l) => l.provider).join(',') === 'Helius,public-rpc');

/* Valid address, unwired/mismatched/unknown chain: NOT_CONNECTED. */
for (const network of ['Arbitrum', 'Optimism', 'Polygon', 'Avalanche', 'BNB Chain']) {
  const r = W.prepareWatchOnlyRead({ address: evm, network });
  check(`${network}: NOT_CONNECTED, no request, NO_DATA (never $0.00)`,
    r.state === 'NOT_CONNECTED' && r.preparedRequest === null
    && r.amount === null && r.amountState === 'NO_DATA' && r.canExecute === false);
}
check('kind mismatch both ways NOT_CONNECTED, nothing prepared',
  W.prepareWatchOnlyRead({ address: evm, network: 'Solana' }).state === 'NOT_CONNECTED'
  && W.prepareWatchOnlyRead({ address: sol, network: 'Base' }).state === 'NOT_CONNECTED');
check('unknown network NOT_CONNECTED, nothing prepared',
  W.prepareWatchOnlyRead({ address: evm, network: 'FakeChain' }).state === 'NOT_CONNECTED'
  && W.prepareWatchOnlyRead({ address: evm, network: 'FakeChain' }).preparedRequest === null);

/* Go-live gate: ordered evidence only, live label last. */
check('no evidence: nothing reached, address step next, no live claim',
  (() => {
    const g = W.evaluateWalletGoLive({});
    return g.reached === null && g.nextStep === 'OWNER_SUPPLIES_PUBLIC_ADDRESS'
      && g.mayClaimLive === false && g.canExecute === false && g.execution === 'DISABLED';
  })());
check('out-of-order evidence promotes nothing (key presence alone)',
  W.evaluateWalletGoLive({ KEY_PRESENCE_CHECKED_SERVER_SIDE: true }).reached === null);
check('full ordered evidence reaches LIVE_LABEL_GRANTED, still cannot execute',
  (() => {
    const all = Object.fromEntries(W.WALLET_GO_LIVE_STEPS.map((s) => [s, true]));
    const g = W.evaluateWalletGoLive(all);
    return g.reached === 'LIVE_LABEL_GRANTED' && g.nextStep === null
      && g.mayClaimLive === true && g.canExecute === false;
  })());

check('self-check violations clean', W.walletLivePrepViolations().length === 0,
  W.walletLivePrepViolations().join('; '));

report();
