// Lane 23 — grant confirmation prep + DEX58 seat shells.
// Availability 0 until owner confirms; partition render-derived
// 53+2+3+0=58; shells honest; panel source pins.
// Run: node scripts/grants-dex58-shells-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
installLocalStorageShim();
const router = await loadBundled('src/tool-router.ts', 'grants-prep');
const shells = await loadBundled('src/dex58-seat-shells.ts', 'dex58-shells');
const immersive = await loadBundled('src/dex58-immersive.ts', 'dex58-immersive23');
const { check, report } = makeChecks('grants-dex58-shells');

// Grants: 0 until owner confirms.
check('STAR available 0 before confirm', router.starGrantState().available === 0);
check('confirmable excludes wallet-watch-read',
  !router.confirmableStarTools().includes('wallet-watch-read'));
check('confirmable = 15 of 16 proposed', router.confirmableStarTools().length === 15 && router.starGrantState().proposed === 16);
let threw = false;
try { router.confirmStarGrants('star'); } catch { threw = true; }
check('non-owner confirm throws', threw);
check('still 0 after refused confirm', router.starGrantState().available === 0);
const r = router.confirmStarGrants('owner');
check('owner confirm grants 15', r.confirmedTools.length === 15, String(r.confirmedTools.length));
check('skipped NOT_CONNECTED named', r.skippedNotConnected.join() === 'wallet-watch-read');
check('available 15 after confirm', router.starGrantState().available === 15);
check('scope in-force', router.starGrantState().scopeInForce === true);
const r2 = router.confirmStarGrants('owner');
check('idempotent re-confirm', r2.confirmedTools.length === 0 && r2.alreadyGranted.length === 15);
const events = router.loadToolGrantEvents();
check('grant events persisted', events.some((e) => e.kind === 'SCOPE_GRANTED'));
const rv = router.revokeStarGrants('owner');
check('revoke 15', rv.revokedTools.length === 15);
check('available back to 0', router.starGrantState().available === 0);

// Partition render-derived.
const part = immersive.dex58Partition();
check('partition 53+2+3+0=58',
  part.liveLeg === 53 && part.structured === 2 &&
  part.gatedOrNoFeed === 3 && part.noLiveLeg === 0 && part.total === 58,
  JSON.stringify(part));
check('gated seats named', part.seats.GATED.join() === 'ai-compute,modular');
check('no-feed seat named', part.seats.NO_FEED.join() === 'cex-intelligence');
check('no-live-leg seats none (options flipped live on Deribit leg)', part.seats.NO_LIVE_LEG.length === 0 && part.seats.LIVE_LEG.includes('options'));
check('counts line four tiers, never 56/58 LIVE',
  /53\/58 LIVE-LEG \+ 2 STRUCTURED \+ 3 GATED\/NO-FEED \+ 0 NO LIVE LEG/.test(immersive.dex58CountsLine()) &&
  !immersive.dex58CountsLine().includes('56/58'));
check('screen states honest',
  immersive.dex58ScreenState('ai-compute') === 'GATED_OR_NO_FEED' &&
  immersive.dex58ScreenState('cex-intelligence') === 'GATED_OR_NO_FEED' &&
  immersive.dex58ScreenState('options') === 'LIVE_PANEL' &&
  immersive.dex58ScreenState('globe') === 'STRUCTURED' &&
  immersive.dex58ScreenState('futures') === 'LIVE_PANEL' &&
  immersive.dex58ScreenState('nope') === 'UNKNOWN');
check('immersive violations empty', immersive.dex58ImmersiveViolations().length === 0,
  immersive.dex58ImmersiveViolations().join(','));
check('shell violations empty', shells.dex58SeatShellViolations().length === 0);
check('options live-leg: no seat shell, Deribit note on live screen',
  shells.dex58SeatShellFor('options') === null &&
  /Deribit DVOL/.test(immersive.WEAKEST_LIVE_NOTES.options.observes));

// Panel source pins.
const panel = readFileSync(path.join(ROOT, 'src/worlds/ToolsBoardPanel.tsx'), 'utf8');
check('panel 44px confirm target', panel.includes('min-h-[44px]') && panel.includes('CONFIRM STAR GRANTS (OWNER)'));
check('panel session-only copy', /session-only \(in-memory\)/.test(panel));
check('panel no red', !/#FF3B30|#FF453A/.test(panel));
check('no grant call on mount (only in onClick)',
  (panel.match(/confirmStarGrants\(/g) || []).length === 1 &&
  panel.includes("onClick={() => {"));

finish(report);
