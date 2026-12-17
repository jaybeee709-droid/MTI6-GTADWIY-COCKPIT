/* Master wallet stack: records only, no wallet connected, nothing executes. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/master-wallet-stack.ts', 'master-wallet-stack');
const { check, report } = makeChecks('Master wallet stack');

check('12 layers in order, logical only, execution DISABLED',
  M.WALLET_LAYERS.length === 12
  && M.WALLET_LAYERS.every((l, i) => l.order === i + 1 && l.logicalCategoryOnly
    && l.execution === 'DISABLED' && l.gateReason.length > 0));
check('layer ids match Daniel paste',
  JSON.stringify(M.WALLET_LAYERS.map((l) => l.id)) === JSON.stringify([
    'master-hub', 'evm', 'solana', 'bitcoin', 'connectors', 'hardware',
    'smart-contract', 'trading', 'defi', 'earnings', 'treasury', 'security-recovery']));
check('hardware purchase-gated, connectors not claimed live',
  M.WALLET_LAYERS.find((l) => l.id === 'hardware').status === 'PURCHASE_GATED'
  && M.WALLET_LAYERS.find((l) => l.id === 'connectors').status === 'NOT_CONNECTED'
  && M.WALLET_TECH.find((t) => t.id === 'reown-appkit').status === 'CONFIGURED_UNTESTED');
check('tech records cover EIP-1193/6963, Reown, viem, Safe, Solana standard, PSBT',
  ['eip-1193', 'eip-6963', 'reown-appkit', 'viem', 'safe', 'solana-wallet-standard', 'psbt']
    .every((id) => M.WALLET_TECH.some((t) => t.id === id)));
check('recommended order MetaMask, Phantom, Coinbase, Trezor later',
  JSON.stringify(M.RECOMMENDED_WALLETS.map((w) => w.app))
    === JSON.stringify(['MetaMask', 'Phantom', 'Coinbase', 'Trezor'])
  && M.RECOMMENDED_WALLETS[3].status === 'PURCHASE_GATED_LATER'
  && M.RECOMMENDED_WALLETS[1].status === 'RECOMMENDED_NOT_CREATED');
check('duplicate accounts separate per email, marketing never an account',
  M.RECOMMENDED_WALLETS[0].accounts.length === 2
  && M.RECOMMENDED_WALLETS[2].accounts.filter((a) => /Marketing/.test(a.evidence)).length === 2
  && M.WALLET_REGISTRY.every((r) => r.publicAddress === null));
check('no earnings guarantee anywhere',
  M.RECOMMENDED_WALLETS.every((w) => w.earningsGuaranteed === false));
check('permission levels Observe/Analyze/Prepare, Execute disabled by design',
  M.WALLET_PERMISSION_LEVELS.length === 4
  && M.WALLET_PERMISSION_LEVELS[3].state === 'DISABLED_BY_DESIGN'
  && M.walletExecutionAllowed() === false);
check('Urban Wallet 8 views, amounts NO_DATA never $0.00',
  M.URBAN_WALLET_VIEWS.length === 8
  && M.portfolioSummary().totalWealth === 'NO_DATA'
  && M.portfolioSummary().withPublicAddress === 0);
check('simulator proposal only, cost UNMEASURED null',
  (() => { const p = M.simulateProposal('swap'); return p.state === 'PREPARED'
    && p.execution === 'DISABLED' && p.simulatedCostUsd === null; })());
check('build order 8 steps, signing gated, address waiting on Daniel',
  M.WALLET_BUILD_ORDER.length === 8
  && M.WALLET_BUILD_ORDER[6].state === 'GATED'
  && M.WALLET_BUILD_ORDER[1].state === 'WAITING_OWNER');
check('validator clean and catches drift', M.masterWalletStackProblems().length === 0
  && (() => {
    const bad = M.WALLET_LAYERS.map((l) => ({ ...l }));
    bad[5].status = 'RECORD_ONLY';
    const badW = M.RECOMMENDED_WALLETS.map((w) => ({ ...w }));
    badW[0].earningsGuaranteed = true;
    return M.masterWalletStackProblems(bad, badW).length >= 2;
  })());
const src = readFileSync(path.join(WORKTREE, 'src/master-wallet-stack.ts'), 'utf8');
check('no network/env/key material in module',
  !/fetch\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/0x[0-9a-fA-F]{40}/.test(src));

check('fees MetaMask .875 Phantom .85 Coinbase up to 1, dated',
  M.WALLET_FEES.find(f=>f.app==='MetaMask').swapFeePct===0.875
  && M.WALLET_FEES.find(f=>f.app==='Phantom').swapFeePct===0.85
  && M.WALLET_FEES.find(f=>f.app==='Coinbase').swapFeePct===1
  && M.WALLET_FEES.find(f=>f.app==='Coinbase').feeKind==='UP_TO_PCT'
  && M.WALLET_FEES.every(f=>f.checkedDate && f.risks.length>=3 && f.extraCosts.length>=3));
check('Trezor promo prices dated, purchase gated',
  M.TREZOR_PRICES.length===3
  && M.TREZOR_PRICES[0].promoUsd===39 && M.TREZOR_PRICES[0].listUsd===59
  && M.TREZOR_PRICES[1].promoUsd===79 && M.TREZOR_PRICES[1].listUsd===129
  && M.TREZOR_PRICES.every(t=>t.promoEnds==='2027-01-05' && t.purchase==='PURCHASE_GATED_LATER'));
check('hypothetical examples labelled, $1000 fee math',
  M.HYPOTHETICAL_FEE_EXAMPLES.every(e=>e.label==='HYPOTHETICAL_EXAMPLE')
  && M.HYPOTHETICAL_FEE_EXAMPLES.find(e=>e.app==='MetaMask').oneWayFeeUsd===8.75
  && M.HYPOTHETICAL_FEE_EXAMPLES.find(e=>e.app==='Phantom').oneWayFeeUsd===8.5);
check('cost engine rejects inadequate round trip',
  M.roundTripCost({app:'MetaMask',amountUsd:1000,hypotheticalEdgePct:1,otherCostsPct:0.5}).verdict==='REJECT_INADEQUATE'
  && M.roundTripCost({app:'MetaMask',amountUsd:1000,hypotheticalEdgePct:1,otherCostsPct:0.5}).breakEvenEdgePct===2.25);
check('cost engine rejects unmeasured costs, clears only as proposal',
  M.roundTripCost({app:'Phantom',amountUsd:1000,hypotheticalEdgePct:9,otherCostsPct:null}).verdict==='REJECT_UNMEASURED_COSTS'
  && M.roundTripCost({app:'Phantom',amountUsd:1000,hypotheticalEdgePct:9,otherCostsPct:0.5}).verdict==='PROPOSAL_ONLY_CLEARS_COSTS'
  && M.roundTripCost({app:'Phantom',amountUsd:1000,hypotheticalEdgePct:9,otherCostsPct:0.5}).execution==='DISABLED');
check('STAR controls observe/analyze/prepare only, no execute level',
  M.STAR_WALLET_CONTROLS.length===6 && M.STAR_WALLET_CONTROLS.every(c=>c.level<=3 && c.guardrail.length>0));

finish(report);
