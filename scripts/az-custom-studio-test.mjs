/* A-Z Custom Studio (owner Dec 26): fly/ride/float A-Z, dealer + home
 * customizer, wearables, trademark honesty, game credits only. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('A-Z Custom Studio');
const m = await loadBundled('src/az-custom-studio.ts', 'az-custom-studio');
const { AZ_CATALOG, AZ_WEARABLES, AZ_CUSTOM_OPTIONS, AZ_TRUTH, azByLetter,
  azItem, defaultOptions, makeBuild, sanitizeAzPrefs, buildCredits } = m;

check('78 catalog rows = 26 letters x ride/fly/float', AZ_CATALOG.length === 78);
check('every letter A-Z has ride + fly + float',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').every((l) => {
    const modes = azByLetter(l).map((i) => i.mode).sort().join(',');
    return modes === 'FLOAT,FLY,RIDE';
  }));
check('wearables cover clothes jewelry watches',
  ['clothes', 'jewelry', 'watch'].every((k) => AZ_WEARABLES.some((i) => i.kind === k)));
check('no brand names/logos in catalog (trademark honest)',
  !/nike|adidas|gucci|rolex|cartier|lamborghini|ferrari|porsche|mercedes|bmw|tesla|jeep®/i
    .test(JSON.stringify([...AZ_CATALOG, ...AZ_WEARABLES])));
check('truth names style-reference + game credits + execution disabled',
  /STYLE REFERENCES ONLY/.test(AZ_TRUTH.trademark) &&
  /game credits only/.test(AZ_TRUTH.money) && /DISABLED/.test(AZ_TRUTH.money));
const dealer = makeBuild('ride-c', 'DEALER', { ...defaultOptions(), paint: 'Gold Flake' });
const home = makeBuild('fly-p', 'HOME', defaultOptions());
check('dealer + home builds both work', dealer.place === 'DEALER' && home.place === 'HOME');
check('custom options add game credits', dealer.credits > azItem('ride-c').baseCredits);
check('unknown item refused', makeBuild('nope', 'HOME', defaultOptions()) === null);
const junk = sanitizeAzPrefs({ builds: [
  { itemId: 'float-l', place: 'HOME', credits: 1, options: { paint: 'Hacked', wheels: 'Gold Rims' } },
  { itemId: 'fake', place: 'HOME' }, 'junk', null] });
check('sanitize: junk dropped, credits recomputed, bad option reset',
  junk.builds.length === 1 && junk.builds[0].credits ===
  buildCredits(azItem('float-l'), junk.builds[0].options) &&
  junk.builds[0].options.paint === 'Electric Blue' &&
  junk.builds[0].options.wheels === 'Gold Rims' && junk.affectsCanonical === false);
check('6 custom option groups', Object.keys(AZ_CUSTOM_OPTIONS).length === 6);
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/AzCustomStudioPanel.tsx'), 'utf8');
const world = readFileSync(path.join(WORKTREE, 'src/worlds/GtadwiyWorld.tsx'), 'utf8');
check('panel wired into Free-Roam, dealer/home + A-Z + save present',
  world.includes('AzCustomStudioPanel') && panel.includes('Auto-Body Dealer') &&
  panel.includes('At Home') && panel.includes('SAVE BUILD'));

const shops = await loadBundled('src/custom-shops.ts', 'custom-shops');
check('6 shops: world dealer/shop/home/internet, fake credits only',
  shops.CUSTOM_SHOPS.length === 6 &&
  shops.CUSTOM_SHOPS.every((x) => x.money === 'FAKE_CREDITS_ONLY' && x.realPurchase === 'GATED_OWNER_ONLY') &&
  shops.CUSTOM_SHOPS.some((x) => x.kind === 'INTERNET_SHOP'));
check('real purchase always refused OWNER_GATE, execution DISABLED',
  shops.realPurchase().ok === false && shops.realPurchase().reason === 'OWNER_GATE');
const spend = shops.spendFakeCredits(shops.fakeWallet(100), dealer);
check('fake wallet refuses overspend, never convertible',
  spend.ok === false && shops.fakeWallet(5).convertible === false);
check('own brand ok, known trademark refused',
  shops.makeOwnBrand('MTI6 Royal', ['Gold'], '').ok === true &&
  shops.makeOwnBrand('Rolex King', [], '').ok === false);
const bot = shops.botCustomize('ride-c', 'gold chrome neon, add a nike logo and buy for real');
check('bots apply supported, name unsupported logo/real-money',
  bot.applied.length >= 3 && bot.unsupported.length === 2 && bot.credits > 0);
check('panel shows shops + bots + own brand',
  panel.includes('CUSTOM SHOPS') && panel.includes('BOTS CUSTOMIZE') && panel.includes('MAKE MY BRAND'));
report();
