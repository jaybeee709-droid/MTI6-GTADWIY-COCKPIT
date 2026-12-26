import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('crypto-work-screens');
const d = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data');
const list = d.CRYPTO_WORKSPACES;
check('58 work screens exist', list.length === 58);
check('ids unique', new Set(list.map((w) => w.id)).size === 58);
check('titles unique', new Set(list.map((w) => w.title)).size === 58);
const groups = {};
for (const w of list) groups[w.group] = (groups[w.group] ?? 0) + 1;
check('group partition 14/6/2/12/5/8/11',
  groups.core === 14 && groups.trading === 6 && groups.routing === 2
  && groups.yield === 12 && groups.derivatives === 5
  && groups.infrastructure === 8 && groups.specialized === 11);
check('key screens present', ['home', 'markets-assets', 'portfolio', 'dex-aggregation',
  'swap', 'mining', 'staking', 'lending', 'perpetuals', 'prediction', 'encyclopedia',
  'live-data', 'bot-ops', 'security', 'risk'].every((id) => list.some((w) => w.id === id)));
const om = await loadBundled('src/one-map.ts', 'one-map');
check('exchanges still 16 stock + 11 crypto',
  om.EXCHANGES.filter((e) => e.kind === 'stock').length === 16
  && om.EXCHANGES.filter((e) => e.kind === 'crypto').length === 11);
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const globe = strip(readFileSync('src/worlds/OneMapCryptoGlobe.tsx', 'utf8'));
check('work toggles container + all 58 mapped',
  globe.includes('data-testid="work-screen-toggles"')
  && globe.includes('CRYPTO_WORKSPACES.map')
  && globe.includes('data-work-screen={w.key.slice'));
check('work chip tap opens screen, no drag',
  globe.includes('setSelectedWork(w.key.slice(7))') && globe.includes('ev.stopPropagation()'));
check('work window lazy WorkspaceDetail',
  globe.includes("import('../screens/CryptoWorkspaces-detail')")
  && globe.includes('CRYPTO WORK SCREEN'));
const workBlock = globe.slice(globe.indexOf('work-screen-toggles'),
  globe.indexOf('Big zoom buttons'));
check('no lines in work-screen block',
  !workBlock.includes('<svg') && !workBlock.includes('<path')
  && !workBlock.includes('<line') && !workBlock.includes('pointFor('));
const lineBlock = globe.slice(globe.indexOf('exchange-lines'),
  globe.indexOf('showCurrencies &&'));
check('exchange lines kept, exchanges only',
  lineBlock.includes('ordered.map') && lineBlock.includes('setSelected(e)')
  && !lineBlock.includes('CRYPTO_WORKSPACES') && !lineBlock.includes('data-work-screen'));
check('work hit area >=44', globe.includes('minWidth: 44, minHeight: 44'));
check('phone scrollable arcs', globe.includes("overflowX: 'auto'")
  && globe.includes('scroll sideways'));
check('original look + light glow', globe.includes('★')
  && globe.includes('boxShadow') && globe.includes('categoryForWorkspace'));
check('no watchPosition', !globe.includes('watchPosition'));
finish(report);
