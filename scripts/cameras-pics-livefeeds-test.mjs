// Lane F: Cameras / Pics / Live Feeds shared section (Settings +
// Bot Operations). Text/evidence checks only — fetches nothing,
// builds nothing. Counts are derived in the registry from home
// registries; this test pins that derivation, the honesty labels,
// and the panel contract (tabs, 48px targets, 360px-safe grid).
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const reg = read('src/cameras-pics-livefeeds.ts');
const panel = read('src/CamerasPicsLiveFeedsPanel.tsx');

/* Section identity: one title, both mounting places, one panel. */
check('title is Cameras / Pics / Live Feeds',
  reg.includes("CAMERAS_PICS_LIVEFEEDS_TITLE = 'Cameras / Pics / Live Feeds'"));
check('variants settings + botops, same registry/panel',
  reg.includes("settings: 'Settings'") && reg.includes("botops: 'Bot Operations'")
  && panel.includes("variant: CamerasPicsLiveFeedsVariant")
  && panel.includes('same section in Settings and Bot Operations'));
check('tabs Live Feeds | Videos | Pics in order',
  /MEDIA_TABS[\s\S]{0,300}'live-feeds', label: 'Live Feeds'[\s\S]{0,120}'videos', label: 'Videos'[\s\S]{0,120}'pics', label: 'Pics'/.test(reg)
  && panel.includes('role="tablist"') && panel.includes('MEDIA_TABS.map'));

/* Repo-first derivation: rows come from home registries only. */
for (const [name, needle] of [
  ['camera categories + 179 coverage', "from './world-camera-engine'"],
  ['world camera registry', "from './world-camera-registry'"],
  ['keyless feeds', "from './live-feeds-keyless'"],
  ['place feed providers', "from './world-feeds-registry'"],
  ['place streams', "from './worlds/WorldGlobe-streams-data'"],
  ['town cameras fish/parse', "from './town-cameras'"],
  ['social platforms', "from './social-live-feeds'"],
  ['landmark feeds/gaps', "from './world-landmarks-feeds'"],
  ['media library kinds', "from './world-camera-network'"],
  ['real photo pack', "from './real-photo-pack'"],
  ['satellite census', "from './satellite-live-feed-census'"],
]) check(`derives from ${name}`, reg.includes(needle));
check('home registries really export what is imported',
  read('src/world-camera-engine.ts').includes('export const CAMERA_CATEGORIES')
  && read('src/world-camera-engine.ts').includes('WORLD_TRAFFIC_COVERAGE_179')
  && read('src/world-camera-registry.ts').includes('export const WORLD_CAMERA_REGISTRY')
  && read('src/live-feeds-keyless.ts').includes('export const KEYLESS_FEEDS')
  && read('packages/knowledge-data/src/world-feeds-registry.ts').includes('export const WORLD_FEED_PROVIDERS')
  && read('src/worlds/WorldGlobe-streams-data.ts').includes('export const LIVE_STREAMS')
  && read('src/town-cameras.ts').includes('export const FISH_CAMS')
  && read('src/social-live-feeds.ts').includes('export const SOCIAL_PLATFORMS')
  && read('src/world-landmarks-feeds.ts').includes('export const PUBLIC_FEED_ENTRIES')
  && read('src/world-camera-network.ts').includes('export const MEDIA_KINDS')
  && read('src/real-photo-pack.ts').includes('export const REAL_PHOTO_PACK')
  && read('src/satellite-live-feed-census.ts').includes('export const SAT_PROVIDERS'));
check('no duplicate data lists invented in panel',
  !panel.includes('LIVE_STREAMS') && !panel.includes('REAL_PHOTO_PACK')
  && !panel.includes('WORLD_CAMERA_REGISTRY') && panel.includes("from './cameras-pics-livefeeds'"));
check('registry fetches/plays nothing',
  !/fetch\(|attachHls|new WebSocket/.test(reg) && !/fetch\(/.test(panel));

/* Counts: wired/catalog/faded/gap per category, parts sum. */
check('bucket type wired/catalog/faded/gap',
  reg.includes("export type MediaBucket = 'wired' | 'catalog' | 'faded' | 'gap'"));
check('counts derived from items, validator recomputes + sums',
  reg.includes('export const countItems')
  && reg.includes('counts: countItems(items)')
  && reg.includes('c.counts.wired + c.counts.catalog + c.counts.faded + c.counts.gap !== c.counts.total'));
check('12 subject categories + media kinds enforced',
  reg.includes('subject.length !== 12')
  && reg.includes('picsCategories.length !== MEDIA_KINDS.length'));
check('every camera source listed exactly once under subjects',
  reg.includes('subjectItems.length !== WORLD_CAMERA_REGISTRY.length')
  && reg.includes('camera source listed more than once'));
check('streams/photos counts tied to home registries',
  reg.includes('streamItems.length !== LIVE_STREAMS.length')
  && reg.includes('landmark.counts.wired !== REAL_PHOTO_PACK.length')
  && reg.includes('landmark.counts.gap !== WORLD_LANDMARK_GAPS.length'));
check('179 coverage cited, whole-world NOT done',
  reg.includes('12 wired + 28 catalog + 10 faded + 129 gap')
  && reg.includes('whole-world NOT done')
  && panel.includes('whole-world NOT done'));
check('UNKNOWN gap categories keep a gap row, empty kinds UNKNOWN',
  reg.includes("c.coverage === 'UNKNOWN_GAP'")
  && reg.includes('empty without UNKNOWN note')
  && panel.includes('Empty is not zero'));

/* Honesty: still is never live, catalog UNMEASURED, faded inert. */
check('still never live video (registry + panel + validator)',
  reg.includes('STILL — not live video')
  && reg.includes('still labelled LIVE')
  && panel.includes('still photo is')
  && panel.includes('never live video'));
check('catalog UNMEASURED until player/fetch shows',
  reg.includes('UNMEASURED until player shows')
  && reg.includes('UNMEASURED until fetched')
  && panel.includes('UNMEASURED until the player shows'));
check('faded inert, tap explains what turns it on',
  reg.includes('FADED = INERT') && panel.includes('faded means inert'));
check('no playing-live claim from a catalog list',
  reg.includes('claims playing live video from a catalog list')
  && !reg.includes("statusLabel: 'LIVE VIDEO — playing"));

/* Existing surfaces linked, not duplicated. */
check('linked surfaces with homes + onOpenSurface routing hook',
  reg.includes('CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES')
  && reg.includes("home: 'src/LiveFeedsPanel.tsx'")
  && reg.includes("home: 'src/worlds/TownCamerasPanel.tsx'")
  && reg.includes("home: 'src/components/settings/WorldCameraRegistryPanel.tsx'")
  && reg.includes("home: 'src/components/LiveVideoPlayer.tsx'")
  && panel.includes('onOpenSurface')
  && panel.includes('linked, not duplicated'));

/* Panel contract: tap category opens list, 48px, 360px-safe. */
check('category buttons expandable, minHeight 48',
  panel.includes('aria-expanded={isOpen}') && panel.includes('minHeight: 48'));
check('tab buttons minHeight 56, links/surfaces minHeight 48',
  panel.includes('minHeight: 56')
  && (panel.match(/minHeight: 48/g) ?? []).length >= 3);
check('360px-safe wrap/minmax grid, anywhere wrapping',
  panel.includes("gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))'")
  && panel.includes("flexWrap: 'wrap'")
  && panel.includes("overflowWrap: 'anywhere'")
  && panel.includes("boxSizing: 'border-box'"));
check('MTI6 black/navy/electric blue inline styles, no CSS import',
  panel.includes('#050B16') && panel.includes('#071426') && panel.includes('#00B7FF')
  && !panel.includes('.css'));
check('status labels + counts shown per category and item',
  panel.includes('countsLine(c.counts)') && panel.includes('item.statusLabel')
  && panel.includes('item.bucket.toUpperCase()'));
check('execution disabled',
  reg.includes('CAMERAS_PICS_LIVEFEEDS_CAN_EXECUTE = false'));

console.log(`cameras-pics-livefeeds: ${pass} pass, ${fail} fail`);
console.log('tabs=live-feeds,videos,pics variants=settings,botops counts=wired/catalog/faded/gap per category');
process.exit(fail ? 1 : 0);
