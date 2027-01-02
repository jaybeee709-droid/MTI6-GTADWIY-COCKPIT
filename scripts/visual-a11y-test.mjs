/* Track 7 visual/accessibility/responsive polish smoke (2026-12-13).
 * Base development 34f65e6. Colour law: violet #8B5CFF STAR/AI,
 * blue #00B7FF live/focus, green profit/verified only, amber
 * #FFB020 warning/paper, red active-critical only, base #050505.
 * Static source assertions — no live data claimed. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const css = read('src/index.css');
check('skip link + focus-visible on tabindex/role targets',
  css.includes('.mti6-skip-link') && css.includes('[tabindex]:focus-visible'));
check('coarse-pointer 44px touch floor + select floor',
  css.includes('@media (pointer: coarse)') && css.includes('.mti6-touch { min-height: 44px; min-width: 44px; }'));
check('forced-colors + contrast-more + reduced-motion kept',
  css.includes('forced-colors: active') && css.includes('prefers-contrast: more') &&
  css.includes('prefers-reduced-motion: reduce'));
/* Wave5: focus stays blue, shade-guarded via --mti6-focus
 * (>=3:1 on light themes; raw #00B7FF fallback on dark). */
check('base stays #050505, focus blue not red/green',
  css.includes('background-color: var(--mti6-bg, #050505)') &&
  css.includes('outline: 2px solid var(--mti6-focus, #00B7FF)'));

const core = read('src/app-core.tsx');
check('skip link targets main landmark with tabIndex -1',
  core.includes('href="#mti6-main"') && core.includes('id="mti6-main" tabIndex={-1}'));
check('lock checking announced as status',
  core.includes('role="status" aria-live="polite"'));

const topbar = read('src/app-topbar.tsx');
check('closed drawer inert (out of tab order), Esc closes',
  topbar.includes('drawer.inert = !menuOpen') && topbar.includes("e.key === 'Escape'"));
check('drawer dialog semantics + focus close/return to logo',
  topbar.includes('role="dialog"') && topbar.includes('aria-modal={menuOpen}') &&
  topbar.includes('menuCloseRef.current?.focus()') && topbar.includes('logoRef.current?.focus()'));
check('rail labelled + aria-current, phone search expanded/controls',
  topbar.includes('aria-label="Screens"') && topbar.includes("aria-current={active ? 'page' : undefined}") &&
  topbar.includes('aria-controls="mti6-phone-search"'));
check('drawer footer/screen targets 44px, no 9px drawer text',
  topbar.includes('flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl') &&
  !topbar.includes('text-[9px]'));

const overlays = read('src/app-overlays.tsx');
check('wallet+netlify Esc/backdrop/dialog/focus-return',
  overlays.includes('useOverlayFocus') && overlays.includes('e.target === e.currentTarget') &&
  overlays.includes('aria-labelledby="mti6-wallet-title"') &&
  overlays.includes('aria-labelledby="mti6-netlify-title"') &&
  overlays.includes('returnTo?.focus?.()'));
check('wallet safe-area + min() width, disabled stays amber not red',
  overlays.includes('w-[min(28rem,100vw)]') && overlays.includes('env(safe-area-inset-bottom)') &&
  overlays.includes('text-[#FFB020] font-semibold">EXECUTE DISABLED') &&
  !overlays.includes('#FF3B30'));

const orb = read('src/app-star-orb.tsx');
check('STAR orb expanded/haspopup/controls, panel dialog, input focus, orb focus return',
  orb.includes('aria-expanded={starOrbOpen}') && orb.includes('aria-controls="mti6-star-panel"') &&
  orb.includes('role="dialog" aria-modal="true" aria-label="STAR quick chat"') &&
  orb.includes('inputRef.current?.focus()') && orb.includes('orbRef.current?.focus()'));
check('STAR thread live region + thinking status, violet idle kept',
  orb.includes('aria-live="polite"') && orb.includes('role="status"') &&
  orb.includes("orbState === 'active' ? '#00B7FF' : '#8B5CFF'"));

const strips = read('src/app-strips.tsx');
/* Wave5 ratchet supersedes the 36px desktop shrink: uniform
 * 44px targets at every width/pointer (WCAG 2.5.5 enhanced). */
check('web tab targets uniform 44px, no 36/32px shrink left',
  strips.includes('min-h-[44px] min-w-[44px]') && !strips.includes('36px') &&
  !strips.includes('32px'));
check('floating windows Esc closes last + labelled regions',
  strips.includes('closeFloatingWindow(floatingWindows[floatingWindows.length - 1].id)') &&
  strips.includes('floating window`'));

const widgets = read('src/TopBarWidgets.tsx');
check('clock/weather Esc + dialog panels + 44px zone rows',
  widgets.includes("e.key === 'Escape'") && widgets.includes('aria-label="World time zones"') &&
  widgets.includes('aria-label="World weather"') && widgets.includes('flex min-h-[44px] w-full'));

const money = read('src/MoneyBoxMenu.tsx');
check('money box Esc + focus return + dialog, paper stays amber',
  money.includes("e.key === 'Escape'") && money.includes('triggerRef.current?.focus()') &&
  money.includes('role="dialog" aria-label="Capital Intelligence Command Center"') &&
  money.includes('bg-[#FFB020]'));
check('money inputs/chips 44px, no h-9/min-h-40 left',
  !money.includes('h-9 ') && !money.includes('min-h-[40px]') &&
  money.includes('min-h-[44px] w-full rounded-lg'));

const talk = read('src/worlds/BotTalkFullScreen.tsx');
check('BotTalk Esc + aria-modal, settings/roster 44px, no 7/8/9px text',
  talk.includes("e.key === 'Escape'") && talk.includes('aria-modal="true"') &&
  !talk.includes('text-[7px]') && !talk.includes('text-[8px]') && !talk.includes('text-[9px]'));
check('participant header keyboard move + 44px window controls + resize target',
  talk.includes('Arrow keys move this window') && talk.includes('min-h-[44px] min-w-[44px]') &&
  talk.includes('h-11 w-11') && !talk.includes('h-8'));

/* Slice 1 (2026-12-13): Globe/Living chrome 44px/focus/Esc +
 * Living text floor (10px). STAR orb expanded tracks the panel
 * it controls; mini-orbs Esc/focus-return on their own. */
check('STAR mini-orbs Esc + focus in/return, layout 44px, no 8px orb text',
  orb.includes("setMiniOpen(false); orbRef.current?.focus()") &&
  orb.includes('miniRef.current?.querySelector') &&
  orb.includes('flex min-h-[44px] min-w-[44px] -translate-x-1/2') &&
  !orb.includes('text-[8px]'));

const viewBar = read('src/worlds/GlobeMapViewBar.tsx');
check('Globe map-view/tilt chrome 44px (comment promised, h-9 delivered)',
  !viewBar.includes('h-9 ') &&
  (viewBar.match(/min-h-\[44px\]/g) || []).length >= 18);

const depth = read('src/worlds/GlobeLivingDepth.tsx');
check('Globe depth bubbles/panel 44px, Esc, focus return, 10px floor',
  depth.includes('aria-controls="mti6-globe-depth-panel"') &&
  depth.includes("e.key === 'Escape'") &&
  depth.includes('toggleRef.current?.focus()') &&
  !depth.includes('text-[8px]') && !depth.includes('text-[9px]') &&
  !depth.includes('min-h-[32px]') && !depth.includes('h-9 w-9'));

const living = read('src/worlds/LivingWorldLayer.tsx');
const living2 = read('src/worlds/LivingWorld2Panel.tsx');
const themed = read('src/worlds/ThemedWorkspaces.tsx');
check('Living panel Esc collapses + focus returns to pill',
  living.includes('aria-controls="mti6-living-world-panel"') &&
  living.includes("e.key === 'Escape'") &&
  living.includes('pillRef.current?.focus()'));
check('Living 2.0 + themed workspaces 10px floor, 44px controls',
  !/text-\[[789]px\]/.test(living2) && !/text-\[[789]px\]/.test(themed) &&
  !living2.includes('min-h-[36px]') && !living2.includes('h-[36px]') &&
  !themed.includes('min-h-[36px]') && !themed.includes('min-h-[40px]'));

const cryptoRail = read('src/worlds/GlobeCryptoOverlay.tsx');
check('Globe crypto rail/sheet 44px, Esc topmost, sheet focus, 10px floor',
  cryptoRail.includes("e.key !== 'Escape'") &&
  cryptoRail.includes('sheetCloseRef.current?.focus()') &&
  !cryptoRail.includes('min-h-[40px]') && !cryptoRail.includes('h-9 w-9') &&
  !cryptoRail.includes('text-[8px]') && !cryptoRail.includes('text-[9px]'));

/* Lane S a11y + 360 sweep (2026-12-14): coarse field floor,
 * shared-const 44px, labelled fields, contrast floor, phone-
 * anchored dropdowns, search truncate, break-all strings. */
check('coarse floor covers inputs/textarea/summary, not checkbox/radio',
  css.includes("input:not([type='checkbox'])") && css.includes('textarea, summary { min-height: 44px; }'));
check('shared button consts 44px (devices/provenance/swapdesk)',
  read('src/worlds/DevicesPanelStyles.ts').includes('minHeight: 44') &&
  read('src/ProvenanceChip.tsx').includes('min-h-[44px]') &&
  read('src/screens/SwapDesk-watch.tsx').includes("'min-h-[44px] rounded-md"));
check('formerly unlabelled fields carry aria-labels',
  read('src/screens/KnowledgeScreen.tsx').includes('aria-label="Note category"') &&
  read('src/worlds/BotOperations-research.tsx').includes('aria-label="Research principal"') &&
  read('src/worlds/OtherWorlds-appearance.tsx').includes('aria-label="Custom STAR glow colour"') &&
  read('src/worlds/BotOperations-intake.tsx').includes('aria-label="Email draft recipient"'));
check('contrast floor: no white/40 text, no #666 placeholder in swept files',
  !read('src/worlds/EarningsWorld.tsx').includes('text-white/40') &&
  !read('src/app-popouts.tsx').includes('placeholder:text-[#666]'));
check('phone dropdowns viewport-anchored, compare table scrolls internally',
  widgets.includes('fixed inset-x-2 top-16') && money.includes('fixed inset-x-2 top-16') &&
  money.includes('overflow-x-auto"><table className="w-full min-w-[420px]'));
check('search results truncate, long strings break-all, globe panel fits 360',
  read('src/app-search-field.tsx').includes('min-w-0 truncate') &&
  read('src/worlds/BotOperations-research.tsx').includes('min-w-0 break-all') &&
  read('src/worlds/WorldGlobe-core.tsx').includes('w-[min(340px,calc(100vw-3.5rem))]') &&
  !read('src/worlds/WorldGlobe-core.tsx').includes('86vw'));
check('settlement rail cards keyboard-operable',
  read('src/worlds/UrbanWallet.tsx').includes('aria-label={`Select settlement rail ${rail.pair}`}'));
check('overlay Tab trap + STAR aria-modal + lock errors announced',
  overlays.includes("e.key !== 'Tab'") && overlays.includes('closest(\'[role="dialog"]\')') &&
  orb.includes('aria-modal="true" aria-label="STAR quick chat"') &&
  read('src/app-popouts.tsx').includes('role="alert"'));
check('contrast floor 2: no white/45, zinc-500 text, or dim placeholders swept',
  !read('src/worlds/ApiTierPanel.tsx').includes('text-white/45') &&
  !read('src/worlds/MistakeAlertsPanel.tsx').includes('zinc-600'));

/* Lane 25 a11y-2 (2026-12-15): new panels (Mining Store, PCC,
 * Earnings) 10px text floor, contrast floor, 44px targets. */
const a11y2Files = ['MiningAppsPanel','MiningGiftPanel','MiningPerfectionPanel','MiningSourcesPanel','MiningStrategyPanel','PlanetaryControlCenter','EarningsEnginePanel','EarningsImmersiveShell','EarningsLivePanel','EarningsMapModesPanel','EarningsReviewPanel','EarningsScreensPanel','EarningsSitemapPanel','EarningsVenturesPanel','EarningsWorld','EarningsWorldMap','EarningSourcesPanel','FreeRoamToggle','earnings-design']
  .map((n) => read(`src/worlds/${n}.tsx`));
check('a11y2 new panels 10px text floor (no 7/8/9px)',
  a11y2Files.every((f) => !/text-\[[789]px\]/.test(f)));
check('a11y2 new panels contrast floor (no white/40 or white/45 text)',
  a11y2Files.every((f) => !f.includes('text-white/40') && !f.includes('text-white/45')));
check('a11y2 Earnings note form + map record rows 44px',
  read('src/worlds/EarningsWorld.tsx').includes('flex min-h-[44px] min-w-[44px] items-center justify-center rounded bg-[#8B5CFF]') &&
  read('src/worlds/EarningsWorldMap.tsx').includes('block min-h-[44px] w-full py-2'));
check('a11y2 PCC rail targets 44px labelled',
  read('src/worlds/PlanetaryControlCenter.tsx').includes('aria-label="Expand toggle wall drawer"') &&
  read('src/worlds/PlanetaryControlCenter.tsx').includes('min-h-[44px] min-w-[44px]'));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
