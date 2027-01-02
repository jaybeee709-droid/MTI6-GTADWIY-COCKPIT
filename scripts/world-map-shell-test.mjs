// Full-screen world map shell: edge toggles, zoom anywhere.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('World map shell');
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const container = readFileSync('src/worlds/GlobeMapContainer.tsx', 'utf8');
const gestures = readFileSync('src/worlds/WorldMapEngine-gestures.ts', 'utf8');
const engine = readFileSync('src/worlds/WorldMapEngine-core.tsx', 'utf8');

const appCore = readFileSync('src/app-core.tsx', 'utf8');
check('globe full-screen shell h-dvh, main p-0 max-w-none, globe h-full min-h-0',
  appCore.includes("'h-dvh overflow-hidden'") && appCore.includes('absolute inset-0 z-0 w-full max-w-none p-0')
  && core.includes('relative h-full min-h-0') && !core.includes('min-h-[540px]')
  && core.includes('absolute inset-0'));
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
check('no scroll past map (html+body locked, overscroll none, restored)',
  core.includes("html.style.overflow = 'hidden'") && core.includes("document.body.style.overflow = 'hidden'")
  && core.includes("overscrollBehavior = 'none'") && core.includes('prev.htmlOverflow'));
check('small edge toggles (44px hit target) + dropdown options', core.includes('min-h-[44px] min-w-[44px]') && core.includes('dropdown options') && core.includes('EDGE_OPTIONS'));
check('collapse all', core.includes('COLLAPSE ALL') && core.includes('collapseAll'));
check('talk full screen + faded prior', core.includes('BotTalkFullScreen') && core.includes('opacity-40'));
check('info bubbles recorded', core.includes('BUBBLES') && core.includes('EXECUTION DISABLED · READ-ONLY'));
const talk = readFileSync('src/worlds/BotTalkFullScreen.tsx', 'utf8');
check('talk any bot STAR+12+4', talk.includes('TRIBE_PRINCIPALS') && talk.includes('ANGEL_LOOKS') && talk.includes('backdrop-blur'));
const orb = readFileSync('src/app-star-orb.tsx', 'utf8');
check('chat floating bottom-right above drawers, safe-area orb, rounded-full img',
  orb.includes('fixed z-[70]') && orb.includes('env(safe-area-inset-bottom)')
  && orb.includes('env(safe-area-inset-right)') && orb.includes('rounded-full object-cover')
  && orb.includes('CHAT'));

check('named left edge tabs', ['Layers','Intelligence','Earnings','Bot Activity','Alerts'].every(n=>core.includes(`label:'${n}'`)));
check('named right edge tabs', ['Data Sources','Filters','View Modes','Analytics','Missions'].every(n=>core.includes(`label:'${n}'`)));
check('edge tab slide-out + auto-collapse', core.includes('tabPanel') && core.includes('setOpenTab(null)'));
check('alerts red only verified ACTIVE+CONFIRMED+evidence, CONFIRMED amber (globe+orb+shell)',
  core.includes("isCanonicalRedAlert(a)?'border-[#FF3B30]") && core.includes("a.state==='CONFIRMED'?'border-[#FFB020]")
  && !core.includes("a.state === 'CONFIRMED' || a.state === 'ACTIVE'") && !core.includes('isRedAlert')
  && orb.includes('alerts.some((a) => isVerifiedActiveAlert(a))') && orb.includes("'confirmed' ? '#FFB020'") && !orb.includes('isRedAlert')
  && readFileSync('src/app-shell-state.ts', 'utf8').includes('store.alerts.some((a) => isVerifiedActiveAlert(a))')
  && readFileSync('src/appearance.css', 'utf8').includes("[data-mti6-mood='confirmed']"));
check('talk exact context restore', core.includes('savedContextRef') && core.includes('closeTalk'));
check('multi-bot participant windows', talk.includes('ParticipantWindows') && talk.includes('PARTICIPANT WINDOWS'));
check('window minimize/resize/dock/close', ['Minimize','Resize','Dock','Close'].every(n=>talk.includes(n)) && talk.includes("dock: 'none'"));
check('bubble expand/collapse/drag + tribe colour', talk.includes('expanded') && talk.includes('dragRef') && talk.includes('TRIBE_LOOKS'));
check('canonical names not Risk/Yield bots', !talk.includes('RISK BOT') && !talk.includes('YIELD BOT'));
check('floating states purple/blue/red + amber confirmed', orb.includes('#8B5CFF') && orb.includes('#00B7FF') && orb.includes('#FF3B30') && orb.includes('#FFB020') && orb.includes('data-orb-state'));
check('chat fade backdrop restore', orb.includes('backdrop-blur-[6px]'));
check('safe-area globe top/bottom controls', core.includes('env(safe-area-inset-top)') && core.includes('env(safe-area-inset-bottom)'));
const living = readFileSync('src/worlds/LivingWorldLayer.tsx', 'utf8');
check('living panel collapsed pill on phone + QUEUED not DONE',
  living.includes('(max-width: 639px)') && living.includes("'Open Living World'")
  && living.includes('rounded-r-2xl') && living.includes('aria-controls="mti6-living-world-panel"')
  && living.includes('setWork(plan)')
  && !living.includes("state: 'DONE' as const"));
const css = readFileSync('src/index.css', 'utf8');
check('coarse-pointer inputs 16px + focus-visible ring',
  css.includes('@media (pointer: coarse)') && css.includes('font-size: 16px') && css.includes(':focus-visible'));
const cats = readFileSync('src/crypto-categories.ts', 'utf8');
check('crypto category accents non-status violet/cyan/grey',
  !['#FFB020', '#32D74B', '#00E5A0', '#FF5C8A', '#FF3B30'].some((c) => cats.includes(c)));
const cg58 = readFileSync('src/worlds/CryptoGlobe58.tsx', 'utf8');
check('CryptoGlobe58 icons violet/cyan/grey, no status green/amber icons',
  cg58.includes("m.done ? 'text-[#8B5CFF]' : 'text-[#B8B8B8]'")
  && cg58.includes("a.earned ? 'text-[#00B7FF]'") && !cg58.includes('text-[#32D74B]'));
report();
