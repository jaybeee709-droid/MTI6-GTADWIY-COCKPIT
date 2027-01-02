/* Blueprint interface reconciled into built platform. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const B = await loadBundled('src/blueprint.ts', 'blueprint');
const { check, report } = makeChecks('Blueprint interface');
check('validator clean', B.blueprintProblems().length === 0);
check('spatial root globe, route id unchanged',
  B.BLUEPRINT.spatialRoot.route === '#/globe' && B.BLUEPRINT.spatialRoot.routeId === 'globe');
check('5 layers, 7 taxonomy, 11 tokens',
  B.BLUEPRINT.worldLayers.length === 5 && B.BLUEPRINT.taxonomyLevels.length === 7
  && B.BLUEPRINT.tokens11.join(' ') ===
  '#050505 #101010 #151515 #00B7FF #0080FF #8B5CFF #FF3B30 #32D74B #FFFFFF #B8B8B8 #C8CFD8');
check('crypto vs earnings strict, unknown unclassified',
  B.classifyMoney('crypto') === 'DEX and CEX World'
  && B.classifyMoney('non-crypto-money') === 'Earnings'
  && B.classifyMoney('unknown') === 'DISCOVERED_BUT_UNCLASSIFIED'
  && B.classifyDiscovered(['a', null]) === 'DISCOVERED_BUT_UNCLASSIFIED');
check('12 tribes derived, 13 roles, Manasseh/Dan flag only',
  B.BLUEPRINT_TRIBES.length === 12 && B.FUNCTIONAL_ROLES.length === 13
  && B.BLUEPRINT.manassehDan === 'FLAG_ONLY_UNRESOLVED');
check('7 Angels security, no capability/activity claim',
  B.ANGEL_SECURITY.length === 7
  && B.ANGEL_SECURITY.every((a) => a.capability === 'NONE_UNTIL_DANIEL_RULES'));
check('OS shell 8/9/4/10, execution disabled',
  B.BLUEPRINT.osShell.framework8.length === 8
  && B.BLUEPRINT.osShell.verticalFlow9.length === 9
  && B.BLUEPRINT.osShell.breakpoints4.length === 4
  && B.BLUEPRINT.osShell.worlds10.length === 10
  && B.BLUEPRINT.canExecute === false);
const read = (f) => readFileSync(path.join(WORKTREE, f), 'utf8');
check('tokens css + worldMap css + config present',
  read('src/styles/mti6-tokens.css').includes('--mti6-token-live:#00B7FF')
  && read('src/components/globe/worldMap.css').includes('mti6-worldmap-layers')
  && JSON.parse(read('src/config/settingsRoadmap.config.json')).saveAtPercent === 95
  && JSON.parse(read('src/config/settingsRoadmap.config.json')).pushAtPercent === 95);
check('wired: Settings gamified + Globe layer strip, no fixed >360 width',
  read('src/worlds/OtherWorlds-settings.tsx').includes('GamifiedSettingsRoadmap')
  && read('src/worlds/GlobeMapContainer.tsx').includes('WorldMapLayerStrip')
  && !/w-\[(3[7-9]\d|[4-9]\d\d|\d{4,})px\]/.test(
    read('src/components/settings/GamifiedSettingsRoadmap.tsx')
    + read('src/components/globe/WorldMapView.tsx')));
finish(report);
