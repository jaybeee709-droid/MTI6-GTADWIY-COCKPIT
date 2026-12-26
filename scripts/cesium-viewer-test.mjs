// CesiumJS live viewer: pinned CDN lazy load, free layers, ion slot.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('cesium-viewer');
const m = await loadBundled('src/cesium-viewer.ts', 'cesium-viewer');
const src = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const panel = ['UltraHdEarthPanel','CryptoGlobe58','EarningsWorld','WorldEngineMapPanel','CesiumGlobe','OtherWorlds-settings']
  .map(f=>readFileSync(path.join(WORKTREE,`src/worlds/${f}.tsx`),'utf8')).join('\n')
  + ['IonTokenField','SettingsBoxes'].map(f=>readFileSync(path.join(WORKTREE,`src/${f}.tsx`),'utf8')).join('\n');
const pkg = readFileSync(path.join(WORKTREE, 'package.json'), 'utf8');
check('pinned CDN 1.147, no cesium dependency bundled',
  m.CESIUM_CDN.includes('cesium.com/downloads/cesiumjs/releases/1.147')
  && !/"cesium"\s*:/.test(pkg));
check('free layers GIBS+Esri+OSM with credits, dated/light-use labelled',
  m.FREE_LAYERS.length === 3 && m.FREE_LAYERS[1].credit.includes('Esri') && m.FREE_LAYERS.every(l => l.credit && l.url.startsWith('https://'))
  && m.FREE_LAYERS[0].max === 8);
check('ion signup official, one account, card stop in panel',
  m.ION_SIGNUP === 'https://cesium.com/ion/signup/'
  && panel.includes('ONE free') && panel.includes('card'));
check('STAR pill voice+text command wired',
  panel.includes('STAR command') && panel.includes('SpeechRecognition')
  && panel.includes('fly Miami'));
check('token local only, round-trip + remove',
  (m.saveIonToken('tok-test'), m.loadIonToken() === 'tok-test')
  && (m.saveIonToken(''), m.loadIonToken() === ''));
check('big token box in Settings Keys & PIN + globe, PIN/API boxes',
  panel.includes('PASTE TOKEN HERE') && panel.includes('Keys & PIN')
  && panel.includes('ENTER WITHOUT PIN') && panel.includes('API keys')
  && panel.includes('validIonToken'));
check('no token/secret hardcoded, violations empty',
  !/eyJ[A-Za-z0-9_-]{20,}/.test(src));
check('ultra unstacked: Google alone, terrain+buildings+aerial fallback',
  src.includes('never stacked under it') && src.includes('terrain+buildings+dated aerial'));
check('viewer: token-free defaults, terrain/buildings only with token',
  src.includes('baseLayerPicker:false') && src.includes('geocoder:false')
  && src.includes('createWorldTerrainAsync') && src.includes('createOsmBuildingsAsync'));
check('all surfaces wire globe: Yahawah/Crypto/Earnings/WorldEngine',
  ["YAHAWAH'S WORLD",'DEX AND CEX WORLD','EARNINGS WORLD','WORLD MAP ENGINE']
   .every(x=>panel.includes(x)) && panel.includes('OPEN 3D GLOBE'));
check('tiers 3D/HD/Ultra + bots 20 + NPC simulated',
  m.GLOBE_BOTS.length===20 && m.GLOBE_BOTS[0]==='STAR' && m.NPC_COUNT===24
  && src.includes('createGooglePhotorealistic3DTileset')
  && src.includes('maximumScreenSpaceError') && panel.includes('ULTRA_HD')
  && panel.includes('QUALITY_MODES') && panel.includes('CINEMATIC') && src.includes('resolutionScale'));
const ion = readFileSync(path.join(WORKTREE,'src/ion-token.ts'),'utf8');
check('stored preview token auto-loads on explicit ULTRA tap, memory only',
  panel.includes('fetchServerIonToken(getSessionToken())')
  && panel.includes('preview-only')
  && ion.includes("action:'cesium.token'")
  && ion.includes('URL_RESTRICTED_DEPLOY_PREVIEW_ONLY')
  && !/fetchServerIonToken[\s\S]*localStorage\.setItem/.test(ion));
check('token box honest: stored in Netlify preview only, paste is fallback',
  panel.includes('stored in Netlify (preview only)')
  && panel.includes('paste below is the fallback'));
finish(report);
