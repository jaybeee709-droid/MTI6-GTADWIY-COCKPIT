/* World-map entry contract (owner Dec 25, 16:57-16:59 EST:
 * "menus/panels but no map", incl. the World Engine section).
 * Static-source checks only — no rendered/live claim. Pins:
 * CesiumGlobe autoOpen free-tier entry (persisted ULTRA_HD /
 * CINEMATIC_8K clamped to HD, no token until explicit tier/token
 * tap, so Google tiles never auto-load), honest RETRY failure
 * state, lazy Earth overlay on globe home over the flat map,
 * phone bubbles off, landing view normalization (night /
 * cinematic / tilt / yaw forced off/flat), brightened map floor,
 * onEnter -> globe, World Engine + Earnings autoOpen without a
 * double auto-open on the Earnings screen.
 * Run: node scripts/worldmap-entry-test.mjs */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => { try { return readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'); } catch { return ''; } };
/* Comments must not satisfy a pin. */
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const cesium = strip(read('src/worlds/CesiumGlobe.tsx'));
const core = strip(read('src/worlds/WorldGlobe-core.tsx'));
const view = strip(read('src/worlds/useGlobeView.ts'));
const tokens = strip(read('src/tokens.ts'));
const app = strip(read('src/app-core.tsx'));
const engine = strip(read('src/worlds/WorldEngineMapPanel.tsx'));
const earnings = strip(read('src/worlds/EarningsWorld.tsx'));

/* CesiumGlobe autoOpen + free-tier clamp */
check('CesiumGlobe: optional autoOpen prop', /autoOpen\?:boolean/.test(cesium) && /surface,autoOpen/.test(cesium));
check('entry clamp: ULTRA_HD/CINEMATIC_8K -> HD, AUTO/CLEAR/HD kept',
  /entryTier=\(t:string\)=>t==='ULTRA_HD'\|\|t==='CINEMATIC_8K'\?'HD':t/.test(cesium));
check('no Google tier on entry: guarded() clamps + passes no token until explicit tap',
  /autoOpen&&!explicit\.current\?\[entryTier\(t\),''\]/.test(cesium)
  && /explicit=useRef\(false\)/.test(cesium));
check('initial tier state clamped when autoOpen, unchanged otherwise',
  /useState\(\(\)=>autoOpen\?entryTier\(loadQMode\(\)\):loadQMode\(\)\)/.test(cesium));
check('auto-opens once on mount (guard ref)',
  /autoOpen&&!autoStarted\.current/.test(cesium) && /autoStarted\.current=true;void open\(\)/.test(cesium));
check('mti6-quality listener applies through guarded() (no untapped Google tier)',
  /addEventListener\('mti6-quality'/.test(cesium) && /guarded\(loadQMode\(\),tok\.trim\(\)\)/.test(cesium));
check('explicit tier tap + token tap lift the clamp',
  /pickTier=async\(t:string\)=>\{explicit\.current=true/.test(cesium)
  && /if\(t\)\{explicit\.current=true;setTier\('ULTRA_HD'\)/.test(cesium));
check('initial msg: Loading free Earth when autoOpen, NOT_CONNECTED tap-OPEN otherwise',
  /autoOpen\?'Loading free Earth…':'NOT_CONNECTED — tap OPEN \(free\)'/.test(cesium));
check('open() applies guarded tier/token', /guarded\(tier,tok\.trim\(\)\)/.test(cesium));

/* Failure state: never an empty black box */
check('failed flag set on mount error, cleared on retry attempt',
  /setFailed\(true\)/.test(cesium) && /setFailed\(false\)/.test(cesium));
check('failure overlay: large honest EARTH NOT_CONNECTED — CDN unreachable, NO_DATA',
  cesium.includes('🌐 EARTH NOT_CONNECTED — CDN unreachable, NO_DATA')
  && /role="alert"[\s\S]{0,300}fontSize:24/.test(cesium));
check('OPEN/FLY button relabels RETRY when failed with no handle',
  /failed&&!g\.current\?'🔁 RETRY'/.test(cesium) && cesium.includes('🌐 OPEN 3D GLOBE'));
check('viewport container has visible background + border (never empty black)',
  /linear-gradient\(180deg,#0A2E4A,#061E33\)/.test(cesium) && /border:'2px solid #00B7FF'/.test(cesium)
  && /\(on\|\|autoOpen\)&&/.test(cesium));
check('retry re-attempts mount into a cleared container',
  /ref\.current\.innerHTML=''/.test(cesium) && /mountCesium\(ref\.current!/.test(cesium));

/* Globe home overlay */
check('CesiumGlobe map-first: viewport above controls row',
  cesium.indexOf("{(on||autoOpen)&&<div style={{height,") >= 0
  && cesium.indexOf("{(on||autoOpen)&&<div style={{height,") < cesium.indexOf("'🌐 OPEN 3D GLOBE'")
  && cesium.includes("height='min(78dvh,900px)'"));
check('WorldGlobe-core: CesiumGlobe lazy (no static import), Suspense fallback null',
  /React\.lazy\(\(\) => import\('\.\/CesiumGlobe'\)/.test(core)
  && !/import \{ CesiumGlobe \}/.test(core)
  && /<React\.Suspense fallback=\{null\}>/.test(core));
check('globe home renders Earth overlay autoOpen, WORLD MAP — EARTH label',
  /<CesiumGlobe surface="WORLD MAP — EARTH" autoOpen \/>/.test(core));
check('flat map stays rendered underneath (GlobeMapContainer before overlay)',
  core.indexOf('<GlobeMapContainer') >= 0
  && core.indexOf('<GlobeMapContainer') < core.indexOf('<CesiumGlobe surface="WORLD MAP — EARTH"'));
check('overlay sized min(96vw,760px), maxHeight 62dvh, scrollable, z-45',
  core.includes("width: 'min(96vw,760px)'") && core.includes("maxHeight: '62dvh'")
  && core.includes("overflow: 'auto'") && /zIndex: 45/.test(core));
check('big CLOSE EARTH / OPEN EARTH buttons, session useState, min-height 56',
  core.includes('✕ CLOSE EARTH — SEE FLAT MAP') && core.includes('🌐 OPEN EARTH')
  && /const \[earthOpen, setEarthOpen\] = useState\(false\)/.test(core) /* owner Dec 26: satellite map start, Earth on tap */
  && (core.match(/minHeight: 56/g) || []).length >= 2);
check('bubbles default off on phone (<640px matchMedia initial state)',
  /matchMedia\('\(max-width: 639px\)'\)\.matches/.test(core)
  && /typeof window\.matchMedia !== 'function'/.test(core));

/* Landing normalization */
check('landing: night forced false (fresh + persisted + catch), never true',
  (view.match(/night: false/g) || []).length >= 3 && !/night: true/.test(view)
  && !/parsed\.night/.test(view.replace(/night: unknown/, '')));
check('landing: cinematic/tilt/yaw forced off/flat, persisted values not applied',
  /cinematic: false/.test(view) && /tilt: 0/.test(view) && /yaw: 0/.test(view)
  && !/parsed\.cinematic === true/.test(view) && !/parsed\.tilt/.test(view.replace(/tilt: unknown/, ''))
  && !/parsed\.yaw/.test(view.replace(/yaw: unknown/, '')));
check('landing keeps base/terrain/layer prefs + satellite fresh default',
  /base: 'satellite'/.test(view) && /terrain: parsed\.terrain/.test(view)
  && /cameras: parsed\.cameras/.test(view));

/* Brightened floor */
check('MTI6_MAP brightened: ocean/oceanDeep/land/landHigh/graticule',
  tokens.includes("ocean: '#0A2E4A'") && tokens.includes("oceanDeep: '#061E33'")
  && tokens.includes("land: '#1E5C3A'") && tokens.includes("landHigh: '#2E7D4F'")
  && tokens.includes("graticule: 'rgba(255,255,255,0.14)'"));
check('old near-black floor values gone',
  !/#04121E|#020A12|#0E1A12|#16241A/.test(tokens));
check('coastline/border/markers kept',
  /coastline: MTI6_COLORS\.accentBlue/.test(tokens) && /borderLine:/.test(tokens) && /marker:/.test(tokens));

/* Entry routing */
check("onEnter also shell.setActiveWorld('globe')",
  /onEnter=\{\(\) => \{[\s\S]{0,160}shell\.setActiveWorld\('globe'\)[\s\S]{0,60}setEntered\(true\)/.test(app));

/* World Engine section (addendum) */
check('WorldEngineMapPanel: Cesium autoOpen, earnings/hard-assets exclusion kept (no double)',
  engine.includes("<CesiumGlobe surface=\"WORLD MAP ENGINE\" autoOpen/>")
  && engine.includes("surface!=='earnings'&&surface!=='hard-assets'"));
check('WorldEngineMapPanel: map immediately under header, before descriptive paragraph',
  engine.indexOf('WORLD ENGINE MAP —') < engine.indexOf('<CesiumGlobe surface="WORLD MAP ENGINE" autoOpen/>')
  && engine.indexOf('<CesiumGlobe surface="WORLD MAP ENGINE" autoOpen/>') < engine.indexOf('The one master world map'));
check('EarningsWorld: own Cesium autoOpen',
  earnings.includes('<CesiumGlobe surface="EARNINGS WORLD" autoOpen height="min(82dvh,980px)"/>'));

console.log(`\nworldmap-entry: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
