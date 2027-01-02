/* Lane 30 (2026-12-15) lazy encyclopedia perf — source pins.
 * The 2,784-record encyclopedia index must not be statically
 * reachable from the precached entry: STAR send modules and deep
 * search load via dynamic import on first use, the STAR avatar
 * ships as a lazy base64 chunk (not in entry; binary public
 * assets cannot ride the text push route), and recharts
 * (zero imports) stays out of dependencies. */
import { readFileSync } from 'node:fs';

let pass = 0;
let fail = 0;
function check(name, ok) {
  if (ok) { pass += 1; console.log(`ok - ${name}`); }
  else { fail += 1; console.log(`FAIL - ${name}`); }
}
const read = (p) => readFileSync(p, 'utf8');

const appStar = read('src/app-star.ts');
check('app-star: no static star-context import', !/^import .* from '\.\/star-context';/m.test(appStar));
check('app-star: no static star-local import', !/^import .* from '\.\/star-local';/m.test(appStar));
check('app-star: no static worker-runtime import', !/^import .* from '\.\/worker-runtime';/m.test(appStar));
check('app-star: no static star-missions import', !/^import .* from '\.\/star-missions';/m.test(appStar));
check('app-star: dynamic star-context import', appStar.includes("import('./star-context')"));
check('app-star: dynamic star-local import', appStar.includes("import('./star-local')"));
check('app-star: honest chunk-load failure reply', appStar.includes('could not be fetched (offline?)'));

const searchState = read('src/app-search-state.ts');
check('search: no static deepSearch value import', !/^import \{ deepSearch/m.test(searchState));
check('search: dynamic global-search import', searchState.includes("import('./global-search')"));
check('search: loading state exported', searchState.includes('deepLoading'));
const searchField = read('src/app-search-field.tsx');
check('search field: LOADING WORLD fallback text', searchField.includes('LOADING WORLD RECORDS'));
check('search field: honest load-failed state', searchField.includes('deepLoadFailed'));

const avatar = read('src/star-avatar-data.ts');
check('avatar: no base64 in loader module', !avatar.includes('data:image'));
check('avatar: lazy dynamic import of images chunk', avatar.includes("import('./star-avatar-images')"));
check('avatar: no broken /star/*.webp URL refs', !avatar.includes('"/star/'));
const avatarImages = read('src/star-avatar-images.ts');
check('avatar: images chunk carries 4 webp data URIs', (avatarImages.match(/data:image\/webp/g) ?? []).length === 4);
const orb = read('src/app-star-orb.tsx');
check('avatar: orb uses hook, no static images import', orb.includes('useStarAvatar') && !orb.includes("from './star-avatar-images'"));

const pkg = JSON.parse(read('package.json'));
check('recharts removed from dependencies', !('recharts' in (pkg.dependencies ?? {})));

const vite = read('vite.config.ts');
check('vite: no dead /star/*.webp SW rule', !vite.includes('mti6-star-assets'));
check('vite: lazy world chunks out of precache (boot-graph only)', (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */);

console.log(`lazy-perf: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
