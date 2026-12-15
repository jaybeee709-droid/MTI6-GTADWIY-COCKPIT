/* Wallet depth-3 contract test (Lane 8, 2026-12-15).
 * Pins watch-only preparation: address book format checks + secret
 * wall, recorded-snapshot history (gaps preserved, UNKNOWN never $0,
 * partial never charted complete), allowance education links-out
 * only, unsigned intent draft ladder with no execute state.
 * Run: node scripts/wallet-depth3-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const D = await loadBundled('src/wallet-depth3.ts', 'wallet-depth3');
const { check, report } = makeChecks('Wallet Depth 3');

const panel = readFileSync('src/screens/WalletDepth3Panel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/WalletDepth3Panel.tsx', 'utf8');
const logic = readFileSync('packages/knowledge-data/src/wallet-depth3.ts', 'utf8');

const EVM = '0x' + 'ab'.repeat(20);
const SOL = '11111111111111111111111111111111';
const BTC = 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq';
const T = 1_700_000_000_000;
const DAY = 24 * 60 * 60 * 1000;

/* wall intact */
check('CAN_EXECUTE false, NOT_CONNECTED, self-check clean',
  D.CAN_EXECUTE === false && D.WALLET_DEPTH3_STATE === 'NOT_CONNECTED'
  && D.walletDepth3Violations().length === 0);
check('no signing/execution/provider calls, no wagmi/viem',
  !/eth_sendTransaction|personal_sign|eth_sign|\.request\s*\(/.test(logic + panel)
  && !/from ['\"](wagmi|viem)/.test(logic + panel + mobile));
check('panel has no connect/sign/send/revoke control; execute disabled only',
  !/>[^<]*(Connect wallet|Sign|Send now|Revoke now|Approve)</.test(panel)
  && panel.includes('EXECUTE — DISABLED IN MTI6'));

/* secret wall */
check('mnemonic + private-key shapes refused, not saved',
  D.makeAddressBookEntry({ label: 'x', publicAddress: 'word '.repeat(12).trim() }).secret === true
  && D.makeAddressBookEntry({ label: 'x', publicAddress: '0x' + 'a'.repeat(64) }).secret === true
  && D.makeIntentDraft({ intentType: 'SEND', toPublicAddress: 'b'.repeat(64) }).secret === true);

/* address book */
const evm = D.makeAddressBookEntry({ label: 'Main', publicAddress: EVM, tags: ['Savings', 'Bogus'] }, T);
check('EVM entry: format valid, ownership NOT_VERIFIED, NOT_CONNECTED, tags filtered',
  'entry' in evm && evm.entry.formatStatus === 'FORMAT_VALID'
  && evm.entry.ownershipStatus === 'NOT_VERIFIED'
  && evm.entry.connectionStatus === 'NOT_CONNECTED'
  && evm.entry.tags.join(',') === 'Savings');
check('Solana + Bitcoin formats recognised; garbage refused',
  D.checkAddressFormat(SOL).chainFamily === 'SOLANA'
  && D.checkAddressFormat(BTC).chainFamily === 'BITCOIN'
  && D.checkAddressFormat('not-an-address!!').ok === false);
check('mixed-case EVM labelled FORMAT_UNVERIFIED (checksum not asserted)',
  D.checkAddressFormat('0x' + 'aB'.repeat(20)).formatStatus === 'FORMAT_UNVERIFIED');
check('duplicate detection + truncation',
  'entry' in evm && D.findDuplicateAddress([evm.entry], EVM.toUpperCase())?.id === evm.entry.id
  && D.truncateAddress(EVM).includes('…'));

/* snapshots + history */
const s1 = D.makeSnapshot({ assets: [{ symbol: 'ETH', amount: 1, valueUsd: 3000 }] }, T).snapshot;
const s2 = D.makeSnapshot({ assets: [{ symbol: 'ETH', amount: 1, valueUsd: 3300 }] }, T + DAY).snapshot;
const s3 = D.makeSnapshot({ assets: [{ symbol: 'ETH', amount: 1, valueUsd: 3600 }] }, T + 10 * DAY).snapshot;
const partial = D.makeSnapshot({ assets: [{ symbol: 'ETH', amount: 1, valueUsd: null }] }, T + 2 * DAY).snapshot;
check('complete total derived; partial total UNKNOWN never $0',
  s1.completeness === 'COMPLETE' && s1.totalValueUsd === 3000
  && partial.completeness === 'PARTIAL' && partial.totalValueUsd === null);
check('empty/negative snapshots refused',
  'error' in D.makeSnapshot({ assets: [] })
  && 'error' in D.makeSnapshot({ assets: [{ symbol: 'ETH', amount: -1, valueUsd: 1 }] }));
const series = D.historySeries([s3, partial, s1, s2]);
check('series: complete points only, sorted, gap preserved, partial counted',
  series.points.length === 3 && series.points[0].recordedAt === T
  && series.gaps.length === 1 && series.partialCount === 1
  && series.verdict === 'RECORDED_SERIES');
check('verdicts: none / one point not a trend',
  D.historySeries([]).verdict === 'NO_RECORDED_SNAPSHOTS'
  && D.historySeries([s1]).verdict === 'ONE_POINT_NOT_A_TREND');
check('recorded change only between comparable complete snapshots',
  D.recordedChange([s1, s2]).deltaUsd === 300
  && D.recordedChange([s1, partial]).state === 'UNKNOWN');

/* allowance education */
check('education modules + links-out https only, state NOT_CONNECTED/DISABLED',
  D.ALLOWANCE_MODULES.length === 3
  && D.ALLOWANCE_LINKS_OUT.every((l) => l.url.startsWith('https://'))
  && D.allowanceEducationState(['what-is-approval', 'bogus']).modulesCompleted.join(',') === 'what-is-approval'
  && D.allowanceEducationState([]).executionStatus === 'DISABLED');

/* unsigned intent drafts */
const draft = D.makeIntentDraft(
  { intentType: 'SEND', toLabel: 'Savings', toPublicAddress: EVM, assetSymbol: 'eth', amount: 0.5 }, T).draft;
check('draft born unsigned, canExecute false, 7-day expiry',
  draft.signed === false && draft.executed === false && draft.canExecute === false
  && draft.expiresAt - draft.createdAt === 7 * DAY && draft.status === 'DRAFT');
check('blank amount stays UNKNOWN (null), zero/negative refused',
  D.makeIntentDraft({ intentType: 'SEND' }).draft.amount === null
  && 'error' in D.makeIntentDraft({ intentType: 'SEND', amount: 0 }));
check('ladder: review needs checklist; forward only; terminal stays',
  'error' in D.advanceDraft(draft, 'OWNER_REVIEWED')
  && (() => {
    const ready = { ...draft, checklist: {
      destinationChecked: true, amountChecked: true, networkChecked: true,
      notSavingsByMistake: true, understandsNoExecution: true } };
    const reviewed = D.advanceDraft(ready, 'OWNER_REVIEWED', T).draft;
    const external = D.advanceDraft(reviewed, 'READY_FOR_EXTERNAL_DECISION', T).draft;
    return external.status === 'READY_FOR_EXTERNAL_DECISION'
      && 'error' in D.advanceDraft(external, 'DRAFT')
      && 'error' in D.advanceDraft({ ...external, status: 'ARCHIVED' }, 'IN_REVIEW');
  })());
check('expiry derives EXPIRED; STAR review names unknowns + no-execution',
  D.draftStateAt(draft, T + 8 * DAY) === 'EXPIRED'
  && D.starDraftReview(D.makeIntentDraft({ intentType: 'SEND' }, T).draft).includes('UNKNOWN')
  && D.starDraftReview(draft).includes('cannot execute'));

/* persistence round-trip (shimmed localStorage) */
D.saveAddressBook('entry' in evm ? [evm.entry] : []);
D.saveSnapshots([s1, partial]);
D.saveIntentDrafts([draft]);
check('persistence round-trips; tampered executable draft filtered on load',
  D.loadAddressBook().length === 1 && D.loadSnapshots().length === 2
  && D.loadIntentDrafts().length === 1
  && (() => {
    localStorage.setItem('mti6_wallet_intent_drafts_v1',
      JSON.stringify([{ ...draft, canExecute: true }]));
    return D.loadIntentDrafts().length === 0;
  })());

/* summary + colour law surface */
const summary = D.walletDepth3Summary({ addresses: [], snapshots: [], drafts: [] });
check('summary honest at zero: UNKNOWN value, NOT_CONNECTED',
  summary.valueState === 'UNKNOWN' && summary.state === 'NOT_CONNECTED' && summary.canExecute === false);
check('no green in panel/mobile (verified-only absent), 44px targets present',
  !/#32D74B/.test(panel + mobile) && panel.includes('min-h-[44px]') && mobile.includes('touch.min'));

finish(report);
