// Lane H: country/state/town picker for Videos | Pics | Live
// Cameras. Text/evidence checks only — fetches nothing, builds
// nothing. The model derives places/items from home registries;
// this test pins that derivation, the hierarchy + breadcrumb/back
// + search contract, per-level counts, NO_DATA honesty, workforce
// helpers, and the panel contract (48px taps, 360px wrap).
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const model = read('src/cameras-place-picker.ts');
const panel = read('src/CamerasPlacePicker.tsx');

/* Owner hierarchy + media tabs, exact order. */
check('media tabs Videos | Pics | Live Cameras in owner order',
  /PICKER_MEDIA_TABS[\s\S]{0,200}'videos', label: 'Videos'[\s\S]{0,120}'pics', label: 'Pics'[\s\S]{0,140}'live-cameras', label: 'Live Cameras'/.test(model)
  && panel.includes('role="tablist"') && panel.includes('PICKER_MEDIA_TABS.map'));
check('picker maps onto shared cameras/pics/livefeeds registry tabs',
  model.includes("registryTab: 'videos'") && model.includes("registryTab: 'pics'")
  && model.includes("registryTab: 'live-feeds'")
  && model.includes("from './cameras-pics-livefeeds'"));
check('hierarchy Country -> State/Province -> City/Town -> items',
  model.includes('Country -> State/Province -> City/Town')
  && panel.includes('1 · Choose a country')
  && panel.includes('2 · States / Provinces in')
  && panel.includes('3 · Cities / Towns in')
  && panel.includes('its states/provinces pull up')
  && panel.includes('its\n        cities/towns pop up'));
check('panel props carry initial media, geo injection, select hook',
  panel.includes('initialMedia = \'live-cameras\'')
  && panel.includes('initialMedia?: PickerMedia')
  && panel.includes('geo?: WorldGeoData | null')
  && panel.includes('onSelectPlace')
  && panel.includes('getWorldGeo()'));

/* Repo-first derivation: no new place/item lists invented. */
for (const [name, needle] of [
  ['town hierarchy', "from './town-cameras'"],
  ['179 country coverage rows', "from './research2928-worldcams'"],
  ['179 coverage split', "from './world-camera-engine'"],
  ['world camera registry', "from './world-camera-registry'"],
  ['real photo pack', "from './real-photo-pack'"],
  ['town media routes', "from './town-media'"],
  ['place completeness', "from './place-completeness'"],
]) check(`derives from ${name}`, model.includes(needle));
check('home registries really export what is imported',
  read('src/town-cameras.ts').includes('export function buildTowns')
  && read('src/town-cameras.ts').includes('export function streamsForTown')
  && read('src/research2928-worldcams.ts').includes('export const WORLD_CAM_ROWS')
  && read('src/world-camera-engine.ts').includes('WORLD_TRAFFIC_COVERAGE_179')
  && read('src/world-camera-registry.ts').includes('export const WORLD_CAMERA_REGISTRY')
  && read('src/real-photo-pack.ts').includes('export const REAL_PHOTO_PACK')
  && read('src/town-media.ts').includes('export function townMedia')
  && read('src/place-completeness.ts').includes('export const PLACE_SPINE'));
check('town/country counts derived at runtime, never hardcoded totals',
  model.includes('buildTowns(geo)') && model.includes('countriesOf(geo, towns)')
  && model.includes('towns: towns.length') && model.includes('countries: countries.length')
  && panel.includes('{model.counts.countries} countries')
  && panel.includes('{model.counts.towns}'));
check('model + panel fetch/play nothing',
  !/fetch\(|attachHls|new WebSocket/.test(model) && !/fetch\(/.test(panel));

/* Counts at every level, parts sum, no double counting. */
check('bucket type wired/catalog/faded/gap',
  model.includes("export type PickerBucket = 'wired' | 'catalog' | 'faded' | 'gap'"));
check('counts roll town -> state -> country per media',
  model.includes('countsByMedia: Record<PickerMedia, PickerCounts>')
  && model.includes('sumByMedia(nodes)') && model.includes('sumByMedia(states)')
  && panel.includes('countsLine(c.countsByMedia[media])')
  && panel.includes('countsLine(s.countsByMedia[media])')
  && panel.includes('countsLine(t.countsByMedia[media])'));
check('validator recomputes counts and bucket sums',
  model.includes('country counts do not sum from states')
  && model.includes('bucket counts do not sum')
  && model.includes('town counts do not match items'));
check('country-scope rows excluded from town counts (no per-town double count)',
  model.includes("items.filter((i) => i.scope !== 'country')")
  && model.includes('not town-assigned')
  && panel.includes('Country-scope rows are context only, not town-assigned'));
check('179 coverage cited with split, whole-world NOT done',
  model.includes('12 wired + 28 catalog + 10 faded + 129 gap')
  && model.includes('whole-world NOT done') && panel.includes('whole-world NOT done'));

/* NO_DATA honesty: gaps named, nothing fabricated. */
check('coverage-only country keeps named NO_DATA state/town gap',
  model.includes("NO_DATA_STATE_LABEL = 'State / Province — NO_DATA (not catalogued)'")
  && model.includes('isNoDataGap: true')
  && model.includes('coverage-only country lacks named NO_DATA state/town gap')
  && panel.includes('NO_DATA — no city/town is catalogued in'));
check('NO_DATA town gets a named gap row per media',
  model.includes('NO_DATA — nothing catalogued for this town yet')
  && model.includes('NO_DATA town has no named gap row')
  && panel.includes('NO_DATA town for this media')
  && panel.includes('honest empty, not zero in the real world'));
check('source routes are not results; routes never erase NO_DATA',
  model.includes('a route is not a result')
  && model.includes('cataloguedByMedia')
  && model.includes("i.scope === 'town' && i.bucket !== 'gap'"));
check('still never live video, catalog UNMEASURED, faded inert + linkless',
  model.includes('STILL — NEAR-LIVE at best, not live video')
  && model.includes('UNMEASURED until player shows')
  && model.includes('faded row carries a live link (must stay inert)')
  && panel.includes('Faded / inert — turns on with the owner tap'));
check('every town placed exactly once, state/country mismatch caught',
  model.includes('appears under two states')
  && model.includes('town country mismatch') && model.includes('town state mismatch')
  && model.includes('towns placed'));

/* Search + breadcrumb + back navigation. */
check('search covers country, state and town, capped, NO_DATA on miss',
  model.includes('export function searchPlaces')
  && model.includes('countries: CountryNode[]; states: StateNode[]; towns: TownNode[]')
  && panel.includes('Search country, state or town')
  && panel.includes('no catalogued country, state or town matches'));
check('breadcrumb + back one level, All Countries reset',
  model.includes('export function pickerBreadcrumb')
  && model.includes('export const pickerBack')
  && panel.includes('aria-label="Breadcrumb"')
  && panel.includes('🌍 All Countries') && panel.includes('← Back'));

/* Workforce helpers: gap work is prepare-only, owner-approved. */
check('workforce plan kinds cover gap/faded/state-layer/towns',
  model.includes('export function pickerWorkforcePlan')
  && model.includes("'COVERAGE_GAP_COUNTRY'") && model.includes("'FADED_COUNTRY_TAP_QUEUE'")
  && model.includes("'NO_DATA_STATE_LAYER'") && model.includes("'NO_DATA_TOWNS_COUNTRY'"));
check('workforce tasks prepare-only + owner approval, never execute',
  model.includes('prepareOnly: true; ownerApproval: true; canExecute: false')
  && model.includes('workforce task is not prepare-only / owner-approval')
  && model.includes('CAMERAS_PLACE_PICKER_CAN_EXECUTE = false'));

/* Panel contract: 48px taps, 360px wrap, MTI6 inline styles. */
check('row/breadcrumb/link targets minHeight 48, tabs/search 56',
  (panel.match(/minHeight: 48/g) ?? []).length >= 2
  && (panel.match(/minHeight: 56/g) ?? []).length >= 2);
check('360px-safe wrap/minmax grid, anywhere wrapping, border-box',
  panel.includes("gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))'")
  && panel.includes("flexWrap: 'wrap'")
  && panel.includes("overflowWrap: 'anywhere'")
  && panel.includes("boxSizing: 'border-box'"));
check('MTI6 black/navy/electric blue inline styles, no CSS import',
  panel.includes('#050B16') && panel.includes('#071426') && panel.includes('#00B7FF')
  && !panel.includes('.css'));
check('categorized town items with counts, status, source, source link',
  panel.includes('categoriesForTown(townNode.town, media)')
  && panel.includes('category.counts') && panel.includes('item.statusLabel')
  && panel.includes('Source: {item.source}') && panel.includes('Open at source ↗'));

console.log(`cameras-place-picker: ${pass} pass, ${fail} fail`);
console.log('tabs=videos,pics,live-cameras hierarchy=country>state>town>items counts=wired/catalog/faded/gap per level');
process.exit(fail ? 1 : 0);
