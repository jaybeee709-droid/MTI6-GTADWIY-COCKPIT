/* City Mode + Scraping Readiness test. Run: node scripts/city-mode-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/city-mode.ts', 'city-mode');
const { check, report } = makeChecks('City Mode + Scraping Readiness');
const panel = readFileSync('src/worlds/CityModePanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/CityModePanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');

const s = M.cityModeSummary();
check('4 city shells, NY 5 recorded places, others shell-only', s.cities === 4 && s.recordedPlaces === 5
  && M.CITY_SHELLS.filter((c) => c.id !== 'new-york').every((c) => c.recordedPlaces.length === 0));
check('interiors NOT_CONNECTED, sections honest', s.interiors === 'NOT_CONNECTED' && s.sections === 7 && s.sectionsNotConnected === 3);
check('beacons: UNVERIFIED blue only, green/red NONE_RECORDED', (() => {
  const b = M.beaconLegend([{ truthState: 'UNVERIFIED', placeLabel: 'New York' }, { truthState: 'UNVERIFIED' }]);
  return b.find((x) => x.beacon === 'RESEARCHING').count === 2
    && b.filter((x) => x.beacon !== 'RESEARCHING').every((x) => x.count === null);
})());
check('city opportunities pinned by recorded place label', M.cityOpportunities(M.CITY_SHELLS[0],
  [{ truthState: 'UNVERIFIED', placeLabel: 'New York City' }, { truthState: 'UNVERIFIED', placeLabel: 'Miami' }]) === 1);
check('STAR guidance from recorded counts, no money claims', (() => {
  const g = M.starEarningsGuidance({ recordedOpportunities: 3, discoverySeams: 23, earningSources: 100, miningSources: 61, workersActive: 0 });
  return g.length === 4 && g[0].text.includes('3 recorded') && g.every((x) => !x.text.includes('$'));
})());
check('ladder API>feed>scrape, gates name robots/terms/no bypass', s.ladderRungs === 3
  && M.SOURCE_LADDER[0].rung === 'API' && M.SOURCE_LADDER[2].rung === 'PUBLIC_SCRAPE'
  && M.SCRAPE_HARD_GATES.some((g) => g.includes('robots.txt'))
  && M.SCRAPE_HARD_GATES.some((g) => g.includes('CAPTCHA')));
check('scrape gate refuses bypass shapes', M.prepareScrapeJob({ seamId: 'x', targetKind: 'business', rung: 'PUBLIC_SCRAPE',
  sourceUrl: 'https://example.com', robotsChecked: true, termsChecked: true, requiresCaptchaBypass: true }).state === 'REFUSED_BYPASS');
check('scrape gate refuses unchecked robots/terms', M.prepareScrapeJob({ seamId: 'x', targetKind: 'business', rung: 'FEED',
  sourceUrl: 'https://example.com/feed', robotsChecked: false, termsChecked: true }).state === 'REFUSED_ROBOTS');
check('lawful job still OFF until owner ruling, provenance required', (() => {
  const d = M.prepareScrapeJob({ seamId: 'x', targetKind: 'business', rung: 'API',
    sourceUrl: 'https://example.com/api', robotsChecked: true, termsChecked: true });
  return d.state === 'REFUSED_GLOBAL_OFF' && d.provenanceRequired.includes('fetchedAt');
})());
check('panels mounted web+mobile, 44px, no green/red decoration', earnings.includes('<CityModePanel />')
  && mobileEarnings.includes('<CityModePanel />') && panel.includes('min-h-[44px]')
  && mobile.includes('touch.min') && !panel.includes('#32D74B') && !panel.includes('#FF3B30'));
report();
