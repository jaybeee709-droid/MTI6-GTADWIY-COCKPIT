/* Wallet Strategy Tracks A-D contract test (2026-12-13).
 * Pins the hard boundary: no bot keys/seeds (masked or not), no bot
 * signing/broadcasting/contract approval/money movement, UNKNOWN
 * never zero, no scores, canonical Tribe names, honest
 * NOT_CONNECTED/PLANNED states. Run: node scripts/wallet-strategy-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const W = await loadBundled('src/wallet-strategy.ts', 'wallet-strategy');
const { check, report } = makeChecks('Wallet Strategy A-D');

const panel = readFileSync('src/screens/WalletStrategyPanel.tsx', 'utf8');
const accounts = readFileSync('src/screens/AccountsFinanceScreen.tsx', 'utf8');
const overlays = readFileSync('src/app-overlays.tsx', 'utf8');
const doc = readFileSync('docs/WALLET-STRATEGY.md', 'utf8');
const logic = readFileSync('src/wallet-strategy.ts', 'utf8');

/* A. Architecture + registry */
check('canonical Tribe 12 + STAR readers', W.CANONICAL_TRIBE.length === 12
  && W.BOT_READERS.length === 13 && W.BOT_READERS[0] === 'STAR'
  && ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN']
    .every((n, i) => W.CANONICAL_TRIBE[i] === n));
check('three layers Vault/Operations/Tracking', W.WALLET_LAYERS.map((l) => l.id).join() === 'VAULT,OPERATIONS,TRACKING');
const vault = W.WALLET_LAYERS[0], ops = W.WALLET_LAYERS[1], tracking = W.WALLET_LAYERS[2];
check('Vault hardware Ledger/Trezor examples', vault.examples.join(' ').includes('Ledger') && vault.examples.join(' ').includes('Trezor'));
check('Operations Rabby first, MetaMask fallback', ops.purpose.includes('Rabby is recommended first') && ops.examples[0].includes('Rabby'));
check('Operations Phantom/Backpack Solana', ops.examples.join(' ').includes('Phantom') && ops.examples.join(' ').includes('Backpack'));
check('7 EVM networks exact', W.EVM_NETWORKS.join() === 'Ethereum,Base,Arbitrum,Optimism,Polygon,Avalanche,BNB Chain');
check('Tracking same addresses, no wallet per bot', tracking.purpose.includes('SAME') && tracking.examples.join(' ').includes('No per-bot wallets'));
check('pseudonymous not invisible stated', W.PRIVACY_NOTE.includes('pseudonymous, not invisible'));
const evm = '0x' + 'aB'.repeat(20);
const reg = W.makeRegistryEntry('Rabby main', evm, 'OPERATIONS');
check('registry entry watch-only, balance UNKNOWN null never 0', 'entry' in reg
  && reg.entry.status === 'WATCH_ONLY' && reg.entry.balanceUsd === null
  && reg.entry.balanceState === 'UNKNOWN' && reg.entry.kyc === 'SELF_CUSTODY_NO_KYC'
  && reg.entry.networks.length === 7 && reg.entry.readers.length === 13);
const sol = W.makeRegistryEntry('Phantom', '11111111111111111111111111111111', 'OPERATIONS');
check('solana registry entry', 'entry' in sol && sol.entry.networks.join() === 'Solana');
check('private-key-shaped input refused', 'error' in W.makeRegistryEntry('x', 'a'.repeat(64), 'OPERATIONS')
  && 'error' in W.makeRegistryEntry('x', '0x' + 'a'.repeat(64), 'OPERATIONS'));
check('seed-phrase-shaped input refused', 'error' in W.makeRegistryEntry('x', 'word '.repeat(12).trim(), 'VAULT'));
check('garbage address refused', !W.checkPublicAddress('not-an-address!').ok);

/* B. Tap-to-Pay + payments + prepare-only */
const galaxy = W.TAP_ROUTES.find((r) => r.id === 'galaxy-counter-tap');
check('Galaxy counter-tap NOT_CONNECTED honest + crypto card route', galaxy.status === 'NOT_CONNECTED'
  && galaxy.note.includes('crypto-card issuer') && galaxy.note.includes('never faked'));
check('crypto card route PLANNED', W.TAP_ROUTES.find((r) => r.id === 'crypto-card').status === 'PLANNED');
check('in-app flow MTI6->Pay->wallet popup->tap-sign', W.TAP_ROUTES[0].flow.includes('wallet pops up')
  && W.TAP_ROUTES[0].flow.includes('tap-signs') && W.TAP_ROUTES[0].status === 'PREPARE_ONLY');
check('payments globe actions', ['Send','Receive','Request','QR pay','Contacts','History']
  .every((a) => W.PAYMENTS_GLOBE.actions.includes(a)));
check('safeguards signature always', W.safeguardsForAmount(1).walletSignature === true
  && !W.safeguardsForAmount(1).passkey && !W.safeguardsForAmount(1).hardwareConfirmation);
check('safeguards passkey larger, hardware $1000+', W.safeguardsForAmount(100).passkey
  && !W.safeguardsForAmount(999).hardwareConfirmation && W.safeguardsForAmount(1000).hardwareConfirmation);
check('UNKNOWN amount highest safeguards, never zero', (() => { const s = W.safeguardsForAmount(null);
  return s.passkey && s.hardwareConfirmation && s.label.includes('never treated as $0'); })());
const intentR = W.preparePaymentIntent({ toPublicAddress: evm, amount: '25', asset: 'USDC', now: 1000 });
check('intent PREPARED_UNSIGNED, botCanSign false, expiry set', 'intent' in intentR
  && intentR.intent.state === 'PREPARED_UNSIGNED' && intentR.intent.botCanSign === false
  && intentR.intent.expiresAt === 1000 + W.INTENT_TTL_MS && W.intentExpired(intentR.intent, 1000 + W.INTENT_TTL_MS + 1));
check('intent quote/gas UNKNOWN unsourced, risk notes present', intentR.intent.quote.startsWith('UNKNOWN')
  && intentR.intent.gasEstimate.startsWith('UNKNOWN') && intentR.intent.riskNotes.length >= 3);
check('intent rejects secret destination + bad amount', 'error' in W.preparePaymentIntent({ toPublicAddress: 'b'.repeat(64), amount: '1', asset: 'ETH' })
  && 'error' in W.preparePaymentIntent({ toPublicAddress: evm, amount: '0', asset: 'ETH' }));
check('QR payload is unsigned request string', W.qrRequestPayload(intentR.intent).startsWith('ethereum:0x'));

/* C. Vault District */
check('masked card ABCD ••• WXYZ from name only', W.maskedCardLabel('MTI6_STAR_API_KEY') === 'MTI6 ••• IKEY');
check('visibility levels 1-4, reveal PLANNED no secure backend', W.VISIBILITY_LEVELS.length === 4
  && W.VISIBILITY_LEVELS[3].meaning.includes('PLANNED') && W.REVEAL_STATE.includes('no secure backend'));
check('seed cards names only, no value field', W.VAULT_SEED_CARDS.every((c) => !('value' in c) && typeof c.keyName === 'string'));
check('bot vault view exists/status/permission only', (() => { const v = W.botVaultView(W.VAULT_SEED_CARDS[0]);
  return Object.keys(v).sort().join() === 'exists,permission,status' && v.exists === true; })());
check('sort pinned first, group, reorder, pin, tag', (() => {
  const cards = W.VAULT_SEED_CARDS;
  if (W.sortVaultCards(cards)[0].pinned !== true) return false;
  if (W.groupVaultCards(cards).length < 2) return false;
  const moved = W.reorderVaultCards(cards, cards[2].id, cards[0].id);
  if (moved.find((c) => c.id === cards[2].id).order === cards[2].order) return false;
  if (!W.toggleVaultPin(cards, cards[1].id).find((c) => c.id === cards[1].id).pinned) return false;
  return W.tagVaultCard(cards, cards[1].id, 'Rotation!').find((c) => c.id === cards[1].id).tags.includes('rotation');
})());

/* D. Authority */
const fresh = W.defaultAuthority();
check('default LOCKED/OFF No Authority Granted', fresh.master === 'LOCKED'
  && W.authorityLabel(fresh) === 'LOCKED / OFF — No Authority Granted'
  && W.BOT_READERS.every((b) => W.GRANTABLE_ACTIONS.every((a) => !W.botMay(fresh, b, a))));
check('grantable ceiling is PREPARE', W.GRANTABLE_ACTIONS.join() === 'WATCH,ANALYZE,SIMULATE,RECOMMEND,PREPARE');
check('forbidden actions denied for every bot + audited', W.BOT_READERS.every((b) =>
  W.BOT_FORBIDDEN_ACTIONS.every((a) => {
    const r = W.grantAuthority({ master: 'OWNER_UNLOCKED', grants: {} }, b, a);
    return r.denied && r.audit.event === 'GRANT_DENIED' && !W.botMay(r.state, b, a);
  })));
check('non-canonical bot denied', !!W.grantAuthority(fresh, 'ELARA', 'WATCH').denied);
const granted = W.grantAuthority(fresh, 'JUDAH', 'PREPARE');
check('owner grant per-bot/per-action + audit', !granted.denied && W.botMay(granted.state, 'JUDAH', 'PREPARE')
  && !W.botMay(granted.state, 'REUBEN', 'PREPARE') && granted.audit.actor === 'DANIEL');
const revoked = W.revokeAuthority(granted.state, 'JUDAH', 'PREPARE');
check('revoke returns to LOCKED', revoked.state.master === 'LOCKED' && !W.botMay(revoked.state, 'JUDAH', 'PREPARE'));
const emergency = W.emergencyRevokeAll();
check('emergency revoke all + audit', emergency.state.master === 'LOCKED'
  && emergency.audit.event === 'EMERGENCY_REVOKE_ALL');
check('stored forbidden grants stripped on load', (() => {
  localStorage.setItem('mti6_financial_authority_v1', JSON.stringify({
    master: 'OWNER_UNLOCKED', grants: { JUDAH: { SIGN: true, MOVE_MONEY: true } },
  }));
  const loaded = W.loadAuthority();
  return loaded.master === 'LOCKED' && !W.botMay(loaded, 'JUDAH', 'SIGN');
})());

/* wiring + docs + boundary scan */
check('panel mounted in Our Accounts', accounts.includes('<WalletStrategyPanel'));
check('slide-over summary present', overlays.includes('Wallet Strategy') && overlays.includes('No Authority Granted'));
check('panel tabs A-D + responsive grid + 44px targets', ['A · Architecture','B · Tap-to-Pay','C · Vault District','D · Authority']
  .every((t) => panel.includes(t)) && panel.includes('md:grid-cols-2') && panel.includes('min-h-[44px]'));
check('panel drag/sort + pin/tag + emergency revoke UI', panel.includes('draggable') && panel.includes('reorderVaultCards')
  && panel.includes('EMERGENCY REVOKE ALL'));
check('docs cover all four tracks', ['## A.', '## B.', '## C.', '## D.'].every((h) => doc.includes(h))
  && doc.includes('pseudonymous, not invisible'));
check('no signing/broadcast/key-holding code paths', !/signTransaction|sendTransaction|broadcastTransaction|eth_send|privateKey\s*[:=]|seedPhrase\s*[:=]/.test(logic + panel));
check('no score fields', !/riskScore|overallScore|confidenceScore|walletScore/.test(logic + panel));
check('honesty self-check clean', W.walletStrategyViolations().length === 0, W.walletStrategyViolations().join('; '));

report();
