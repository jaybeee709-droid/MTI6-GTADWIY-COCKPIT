// Crypto Globe 58 + categories + STAR routing + gamified progress
// honesty (package 2, 2026-12-12).
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
globalThis.sessionStorage = globalThis.localStorage;

const { CRYPTO_CATEGORIES, categoryForWorkspace, cryptoCategoryViolations } =
  await loadBundled('src/crypto-categories.ts', 'crypto-categories');
const { parseCryptoRoute } = await loadBundled('src/crypto-routing.ts', 'crypto-routing');
const { computeProgress, levelForXp, buildTradingCommandBrief, progressHonestyViolations, recordWorkspaceVisit, loadProgress } =
  await loadBundled('src/crypto-progress.ts', 'crypto-progress');
const { CRYPTO_WORKSPACES } = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data-3');

const { check, report } = makeChecks('Crypto Globe58 / routing / progress');

check('8 master categories', CRYPTO_CATEGORIES.length === 8);
check('58 mapped exactly once, guard clean', cryptoCategoryViolations().length === 0, cryptoCategoryViolations().join(','));
check('category sizes sum to 58', CRYPTO_CATEGORIES.reduce((n, c) => n + c.workspaceIds.length, 0) === 58,
  CRYPTO_CATEGORIES.map((c) => `${c.id}:${c.workspaceIds.length}`).join(' '));
check('staking in yield, perpetuals in derivatives, home in command',
  categoryForWorkspace('staking')?.id === 'yield' &&
  categoryForWorkspace('perpetuals')?.id === 'derivatives' &&
  categoryForWorkspace('home')?.id === 'command');
check('canonical titles untouched', CRYPTO_WORKSPACES.find((w) => w.id === 'staking')?.title === 'Staking Center');

check('route: show derivatives -> derivatives category',
  parseCryptoRoute('show derivatives')?.categoryId === 'derivatives' &&
  parseCryptoRoute('show derivatives')?.workspaceId === null);
check('route: open staking -> staking workspace in yield',
  parseCryptoRoute('open staking')?.workspaceId === 'staking' &&
  parseCryptoRoute('open staking')?.categoryId === 'yield');
check('route: go to yield -> yield category', parseCryptoRoute('go to yield')?.categoryId === 'yield');
check('route: show liquid staking beats staking',
  parseCryptoRoute('show liquid staking')?.workspaceId === 'liquid-staking');
check('route: show yield trading beats yield category',
  parseCryptoRoute('show yield trading')?.workspaceId === 'yield-trading');
check('route: no verb -> no route', parseCryptoRoute('derivatives are risky') === null);
check('route: unknown target -> null', parseCryptoRoute('show the moon') === null);
check('route reply claims no execution', /Nothing is executed/.test(parseCryptoRoute('show derivatives').reply));

const zero = computeProgress({ visits: {}, outcomes: [] });
check('zero recorded progress = level 1, 0 XP, 0 discovered',
  zero.level === 1 && zero.xp === 0 && zero.discovered === 0);
check('zero progress earns nothing', zero.missions.every((m) => !m.done) && zero.achievements.every((a) => !a.earned));
check('server ticks UNKNOWN when not measured', zero.serverTicks === null);

const visits = { staking: { count: 2, firstAt: 'x', lastAt: 'y' }, lending: { count: 1, firstAt: 'x', lastAt: 'y' } };
const outcomes = [
  { workspaceId: 'staking', kind: 'workspace-review' },
  { workspaceId: 'staking', kind: 'risk-profile' },
  { workspaceId: 'nope', kind: 'workspace-review' },
];
const p = computeProgress({ visits, outcomes, serverTickCount: 4 });
check('XP only from recorded: 2 discoveries + 2 outcomes + 4 ticks',
  p.xp === 2 * 10 + 2 * 15 + 4 * 5, `xp=${p.xp}`);
check('mastery: staking SEASONED (2 kinds), lending DISCOVERED, rest UNDISCOVERED',
  p.perWorkspace.staking.mastery === 'SEASONED' &&
  p.perWorkspace.lending.mastery === 'DISCOVERED' &&
  p.perWorkspace.mining.mastery === 'UNDISCOVERED');
check('level curve: 0xp L1, 100xp L2', levelForXp(0).level === 1 && levelForXp(100).level === 2);

recordWorkspaceVisit('staking');
recordWorkspaceVisit('not-a-workspace');
check('visit recording persists + ignores unknown ids',
  loadProgress().visits.staking?.count === 1 && !loadProgress().visits['not-a-workspace']);

const brief = buildTradingCommandBrief([], []);
check('trading brief empty evidence = NO_DATA, qualitative only',
  /NO_DATA/.test(brief.evidence[0]) &&
  !/confidence|win ?rate|risk grade|bullish|bearish|%/i.test(JSON.stringify(brief)));
check('progress honesty guard clean', progressHonestyViolations().length === 0, progressHonestyViolations().join(','));

// --- logo / Crypto Globe pins (2026-12-13, Daniel screenshot) ---
import { readFileSync } from 'node:fs';
const cg = readFileSync('src/worlds/CryptoGlobe58.tsx', 'utf8');
const mark = readFileSync('src/Mti6GlobeMark.tsx', 'utf8');
const icon = readFileSync('icons/icon.svg', 'utf8');
const favicon = readFileSync('favicon.svg', 'utf8');
const topbar = readFileSync('src/app-topbar.tsx', 'utf8');
for (const [name, svg] of [['icon.svg', icon], ['favicon.svg', favicon]]) {
  check(`${name}: electric-blue wireframe globe, land mask, swivel rings, nodes`,
    svg.includes('#00CFFF') && svg.includes('#0B4F8A') &&
    /rotate\(-18/.test(svg) && /rotate\(28/.test(svg) &&
    svg.includes('land mask') && svg.includes('glowing nodes') &&
    (svg.match(/<ellipse/g) || []).length >= 9);
  check(`${name}: big globe, dark interior, multicolour star specks, glowing rim`,
    svg.includes('r="205"') && svg.includes('#01040D') &&
    svg.includes('star / light specks') && svg.includes('glowing rim') &&
    ['#8B5CFF', '#32D74B', '#00F0FF', '#2E7CFF'].every((c) => svg.includes(c)));
  check(`${name}: smaller bright MTI6 GTADWIY centre text, no red needle / big M6`,
    />MTI6 GTADWIY<\/text>/.test(svg) && /font-size="25"[^>]*fill="#B8F6FF"/.test(svg) &&
    !/ff5050/i.test(svg) && !/>M6</.test(svg));
}
// Installed-app PNGs must be the new mark at manifest sizes (root cause
// of the old installed icon: PNGs lagged the SVG). PNG IHDR w/h at 16/20.
const pngSize = (p) => { const b = readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
check('installed icon PNGs regenerated at 192 / 512 / 512-maskable',
  JSON.stringify(pngSize('icons/icon-192.png')) === '[192,192]' &&
  JSON.stringify(pngSize('icons/icon-512.png')) === '[512,512]' &&
  JSON.stringify(pngSize('icons/icon-512-maskable.png')) === '[512,512]' &&
  readFileSync('manifest.json', 'utf8').includes('icon-512-maskable.png'));
const geometry = readFileSync('src/mti6-globe-geometry.ts', 'utf8');
check('shared globe mark: same colours/geometry, label only when asked',
  mark.includes("MTI6_GLOBE_OUTLINE = '#00CFFF'") &&
  mark.includes("MTI6_GLOBE_LAND = '#0B4F8A'") &&
  mark.includes("MTI6_GLOBE_TEXT = '#B8F6FF'") &&
  mark.includes('fontSize="25"') && mark.includes('star / light specks') &&
  ['#8B5CFF', '#32D74B', '#00F0FF', '#2E7CFF'].every((c) => geometry.includes(c)) &&
  /showLabel &&/.test(mark) && mark.includes('MTI6 GTADWIY') &&
  !/ff5050/i.test(mark));
// Realistic land (2026-12-13): Natural Earth orthographic outlines,
// one generated geometry shared by icon SVG/PNGs and the top-bar mark.
check('logo land: realistic Natural Earth orthographic continent outlines',
  icon.includes('Natural Earth') && icon.includes('orthographic') &&
  (icon.match(/<path d="M/g) || []).length > 100 &&
  (geometry.match(/^  'M/gm) || []).length > 100 &&
  mark.includes("from './mti6-globe-geometry'") &&
  mark.includes('MTI6_GLOBE_LAND_PATHS') && mark.includes('MTI6_GLOBE_SPECKS'));
check('top bar uses the shared globe logo mark',
  topbar.includes("from './Mti6GlobeMark'") && /<Mti6GlobeMark/.test(topbar));
check('crypto globe is the logo globe: centre MTI6 GTADWIY small bright as outline',
  (cg.match(/<Mti6GlobeMark showLabel /g) || []).length === 2 &&
  !cg.includes('showLabel={false}') &&
  (cg.match(/data-cg58-centre-label="MTI6 GTADWIY"/g) || []).length === 2 &&
  mark.includes('MTI6 GTADWIY') && mark.includes('fontSize="25"') &&
  mark.includes("MTI6_GLOBE_TEXT = '#B8F6FF'") &&
  !cg.includes('CRYPTO GLOBE') && !cg.includes('STAR COMMANDS'));
check('58 named pins individually around outside, evenly spaced, selectable chips',
  CRYPTO_WORKSPACES.length === 58 &&
  /CRYPTO_WORKSPACES\.map\(\(w, i\)/.test(cg) &&
  /i \/ CRYPTO_WORKSPACES\.length\) \* 360 - 90/.test(cg) &&
  /data-cg58-pin=\{w\.id\}/.test(cg) &&
  cg.includes('w.title.replace') && /onClick=\{\(\) => open\(id\)\}/.test(cg) &&
  /borderColor: categoryForWorkspace\(w\.id\)\?\.accent/.test(cg) &&
  /aspect-square w-full max-w-\[760px\] md:block lg:max-w-\[980px\]/.test(cg));
check('thin light electric-blue connector line straight to twinkling colourful star at edge',
  /data-cg58-connector=\{w\.id\}/.test(cg) &&
  /stroke="#7DEFFF" strokeWidth="1\.4"/.test(cg) &&
  /500 \+ 344 \* cos/.test(cg) && /500 \+ 398 \* cos/.test(cg) &&
  /data-cg58-star=\{w\.id\} className="cg58-twinkle"/.test(cg) &&
  /twinkleStar\(starX, starY, 11\)/.test(cg) && /fill=\{accent\}/.test(cg) &&
  /@keyframes cg58-twinkle/.test(cg) &&
  /@media \(prefers-reduced-motion: reduce\) \{ \.cg58-twinkle \{ animation: none; \} \}/.test(cg));
check('realistic land outline + smaller multicolour twinkling interior lights',
  /LAND_OUTLINE_PATHS/.test(cg) && (cg.match(/M\d+ \d+ L/g) || []).length >= 6 &&
  /INTERIOR_SPECKS/.test(cg) &&
  ['#8B5CFF', '#32D74B', '#00F0FF', '#2E7CFF'].every((c) => cg.includes(c)) &&
  /className="cg58-twinkle" cx=\{sp\.x\}/.test(cg));
check('pin dimming / pin / mastery preserved',
  /opacity=\{dim \? 0\.15 : 0\.95\}/.test(cg) && /opacity-30/.test(cg) &&
  cg.includes('📌') && cg.includes("' ★'") && cg.includes("' ◆'") && cg.includes("' ✓'"));
check('phone grouped all-58 named list under compact centre-label sphere, dimmed not hidden',
  /md:hidden/.test(cg) && /ALL 58 SHOWN/.test(cg) &&
  /w-\[220px\][\s\S]{0,160}data-cg58-centre-label="MTI6 GTADWIY"[\s\S]{0,120}showLabel/.test(cg) &&
  !/visible\.map/.test(cg));
check('phone chips + pop controls 44px',
  /min-h-\[44px\] max-w-\[150px\]/.test(cg) &&
  (cg.match(/min-h-\[44px\]/g) || []).length >= 6 &&
  !/min-h-\[36px\] rounded border/.test(cg));
const talk = readFileSync('src/worlds/BotTalkFullScreen.tsx', 'utf8');
check('talk figure clamped on phone',
  /w-\[min\(72vw,300px\)\]/.test(talk) && /\[!h-auto\]|!h-auto/.test(talk));
check('talk settings collapse toggle, phone-default collapsed',
  /settingsOpen/.test(talk) && /aria-expanded=\{settingsOpen\}/.test(talk) &&
  /window\.innerWidth >= 768/.test(talk));
report();
