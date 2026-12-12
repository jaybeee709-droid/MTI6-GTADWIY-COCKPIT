// Full-screen world map shell: edge toggles, zoom anywhere.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('World map shell');
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const container = readFileSync('src/worlds/GlobeMapContainer.tsx', 'utf8');
const gestures = readFileSync('src/worlds/WorldMapEngine-gestures.ts', 'utf8');
const engine = readFileSync('src/worlds/WorldMapEngine-core.tsx', 'utf8');

check('map full viewport height', core.includes('h-[calc(100dvh-72px)]') && core.includes('absolute inset-0'));
check('edge toggles top/bottom + named left/right tabs',
  core.includes("edgeBtn('top'") && core.includes("edgeBtn('bottom'") && core.includes('LEFT_TABS') && core.includes('RIGHT_TABS'));
check('drawers closed by default (map full screen)',
  core.includes('useState({ top: false, left: false, right: false, bottom: false })'));
check('all panels preserved in drawers',
  ['GlobeHeader', 'GlobeMapViewBar', 'GlobeStatusCard', 'GlobePlaceIntel', 'GlobeTiltBar', 'GlobeCoverageBar', 'DOMAIN_RADARS']
    .every((n) => core.includes(n)));
check('container fills shell', container.includes('relative h-full w-full'));
check('zoom to cursor wheel+pinch+dblclick', gestures.includes('zoomAt(e.offsetX') && gestures.includes('lastPinchDist'));
check('shift dblclick zoom out', gestures.includes('e.shiftKey ? -1 : 1'));
check('keyboard zoom/pan', gestures.includes("e.key === '+'") && gestures.includes('ArrowLeft'));
check('zoom slider z0-z21 + 44px controls', engine.includes('max={21}') && engine.includes('h-11 w-11'));
check('zoom cap 21 location level', gestures.includes('Math.min(21'));
check('no scroll past map (body locked)', core.includes("document.body.style.overflow = 'hidden'"));
check('small edge toggles + dropdown options', core.includes('h-8 min-w-8') && core.includes('dropdown options') && core.includes('EDGE_OPTIONS'));
check('collapse all', core.includes('COLLAPSE ALL') && core.includes('collapseAll'));
check('talk full screen + faded prior', core.includes('BotTalkFullScreen') && core.includes('opacity-40'));
check('info bubbles recorded', core.includes('BUBBLES') && core.includes('EXECUTION DISABLED · READ-ONLY'));
const talk = readFileSync('src/worlds/BotTalkFullScreen.tsx', 'utf8');
check('talk any bot STAR+12+4', talk.includes('TRIBE_PRINCIPALS') && talk.includes('ANGEL_LOOKS') && talk.includes('backdrop-blur'));
const orb = readFileSync('src/app-star-orb.tsx', 'utf8');
check('chat floating bottom-right above drawers', orb.includes('fixed bottom-5 right-5 z-[70]') && orb.includes('CHAT'));

check('named left edge tabs', ['Layers','Intelligence','Earnings','Bot Activity','Alerts'].every(n=>core.includes(`label:'${n}'`)));
check('named right edge tabs', ['Data Sources','Filters','View Modes','Analytics','Missions'].every(n=>core.includes(`label:'${n}'`)));
check('edge tab slide-out + auto-collapse', core.includes('tabPanel') && core.includes('setOpenTab(null)'));
check('alerts red only confirmed/active', core.includes("a.state === 'CONFIRMED' || a.state === 'ACTIVE'"));
check('talk exact context restore', core.includes('savedContextRef') && core.includes('closeTalk'));
check('multi-bot participant windows', talk.includes('ParticipantWindows') && talk.includes('PARTICIPANTS'));
check('window minimize/resize/dock/close', ['Minimize','Resize','Dock','Close'].every(n=>talk.includes(n)) && talk.includes("dock: 'none'"));
check('bubble expand/collapse/drag + tribe colour', talk.includes('expanded') && talk.includes('dragRef') && talk.includes('TRIBE_LOOKS'));
check('canonical names not Risk/Yield bots', !talk.includes('RISK BOT') && !talk.includes('YIELD BOT'));
check('floating states purple/blue/red', orb.includes('#8B5CFF') && orb.includes('#00B7FF') && orb.includes('#FF3B30') && orb.includes('data-orb-state'));
check('chat fade backdrop restore', orb.includes('backdrop-blur-[2px]'));
report();
