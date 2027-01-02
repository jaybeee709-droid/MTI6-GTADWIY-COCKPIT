/* Wave5 A11Y-PERF-APPEARANCE-STAR (2026-12-15): next slice
 * after Wave4 (ea499f9) + W4 STAR depth (b26f10e).
 *
 * A11y/perf/appearance holes Wave4's census could not see:
 *  - its button census excused any tag that merely CONTAINED
 *    min-h-[44px], so conditional/responsive sub-44 branches
 *    (CryptoGlobe58 ring chips 30/38px, web-tab md:36px) rode
 *    through; and 306/706 buttons carry no explicit height at
 *    all, relying on padding — coarse-pointer CSS floored
 *    inputs/selects but NOT buttons/anchors. Now: uniform 44px
 *    (desktop 36px shrink superseded), coarse floor for
 *    button/a/[role=button], census counts every sub-44 token.
 *  - ring-chip titles were #050505 on #0b0b0b (1.04:1).
 *  - custom-theme AA was guaranteed on bg only: white surface
 *    on black bg rendered white card text at 1.00:1. Text/
 *    muted/accent now >= 4.5:1 on bg AND surface AND surface2
 *    for any pick; an incompatible surface is shaded toward
 *    the bg, a readable pick stands byte-identical. Built-in
 *    purple-star accent was 4.34:1 on surface2 — shade-adjusted
 *    in resolveTheme (STATUS_COLORS.star itself untouched).
 *  - alert border shades + focus ring were unreadable on light
 *    themes (amber 1.66:1, focus blue 2.07:1): applied vars are
 *    shade-adjusted to >= 3:1 non-text, hue/meaning preserved,
 *    readable picks stand. Appearance still imports nothing
 *    and mutates no settings/canonical/permission state.
 *  - bundle budget gains a precache JS/CSS ceiling (shell
 *    install weight), measured-only like the rest.
 *
 * STAR/knowledge/world: execution classifier depth 2 (cash
 * out, liquidate, lend/borrow, convert, place limit order,
 * confirm/authorize, liquidity, connect-wallet... were missed;
 * capability questions pass to an honest disabled answer),
 * DEMO labelling on both brains, frozen counts recounted and
 * never merged (826 in-graph + 1958 outside = 2784; 895 =
 * 826+50+12+7). Static + bundled-module assertions only —
 * rendered target sizes / runtime perf stay UNMEASURED. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const a = await loadBundled('src/appearance.ts', 'w5-appearance');
const integrity = await loadBundled(
  'packages/knowledge-data/src/star-knowledge-integrity.ts', 'w5-integrity');
const brain = await loadBundled('mobile/src/star/localBrain.ts', 'w5-brain');
const web = await loadBundled('src/star-local-core.ts', 'w5-web');
const { check, report } = makeChecks('Wave5 a11y/perf/appearance/STAR');
const ratio = a.contrastRatio;

/* ---- appearance: AA on bg AND surface AND surface2 ---- */
const custom = (bg, surface, accent) => a.resolveTheme({
  ...a.DEFAULT_APPEARANCE, themeId: 'custom',
  customTheme: { bg, surface, accent },
});
const picks = [
  ['#050505', '#FFFFFF', '#00B7FF'], // white cards, black deck
  ['#FFFFFF', '#050505', '#0057D9'], // black cards, white deck
  ['#050505', '#808080', '#00B7FF'], // mid-grey surface
  ['#808080', '#808080', '#808080'], // everything mid-grey
  ['#8B5CFF', '#FFB020', '#8B5CFF'], // saturated clash
  ['#123456', '#FEDCBA', '#123456'],
];
for (const [bg, surface, accent] of picks) {
  const t = custom(bg, surface, accent);
  const ok = [t.bg, t.surface, t.surface2].every((s) =>
    ratio(t.text, s) >= 4.5 && ratio(t.muted, s) >= 4.5 &&
    ratio(t.accent, s) >= 4.5);
  check(`custom bg ${bg} surface ${surface}: text/muted/accent >=4.5 on bg+surface+surface2`,
    ok, `text ${ratio(t.text, t.surface).toFixed(2)} muted ${ratio(t.muted, t.surface).toFixed(2)} accent ${ratio(t.accent, t.surface).toFixed(2)} on surface ${t.surface}`);
}
const readable = custom('#050505', '#101010', '#00B7FF');
check('readable custom picks stand byte-identical (bg/surface/accent/text)',
  readable.bg === '#050505' && readable.surface === '#101010' &&
  readable.accent === '#00B7FF' && readable.text === '#FFFFFF');
const readableLight = custom('#FFFFFF', '#FFFFFF', '#0057D9');
check('readable light custom picks stand, dark text derived',
  readableLight.surface === '#FFFFFF' && readableLight.accent === '#0057D9' &&
  ratio(readableLight.text, readableLight.surface) >= 4.5);
const clash = custom('#050505', '#FFFFFF', '#00B7FF');
check('incompatible surface shaded toward bg (not silently kept white)',
  clash.surface !== '#FFFFFF' && ratio(clash.text, clash.surface) >= 4.5);

/* Built-in themes: resolved accent/text/muted AA everywhere hex. */
for (const theme of a.THEMES) {
  const t = a.resolveTheme({ ...a.DEFAULT_APPEARANCE, themeId: theme.id });
  const surfaces = [t.bg, t.surface, t.surface2].filter((s) => s.startsWith('#'));
  check(`theme ${theme.id}: resolved text/muted/accent >=4.5 on bg/surface/surface2`,
    surfaces.every((s) => ratio(t.text, s) >= 4.5 &&
      ratio(t.muted, s) >= 4.5 && ratio(t.accent, s) >= 4.5),
    surfaces.map((s) => ratio(t.accent, s).toFixed(2)).join('/'));
}
check('purple-star accent shade-adjusted, STAR colour law untouched',
  a.STATUS_COLORS.star === '#8B5CFF' &&
  a.resolveTheme({ ...a.DEFAULT_APPEARANCE, themeId: 'purple-star' }).accent !== '#8B5CFF');

/* Alert/focus shades: >=3:1 non-text, hue preserved, picks stand. */
const hue = (hex) => {
  const raw = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b); const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0)
    : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
};
const amberOnWhite = a.readableShade('#FFB020', ['#F2F4F7', '#FFFFFF'], 3, '#000000');
check('warning amber on light theme: >=3:1, still amber hue',
  ratio(amberOnWhite, '#FFFFFF') >= 3 && ratio(amberOnWhite, '#F2F4F7') >= 3 &&
  hue(amberOnWhite) >= 25 && hue(amberOnWhite) <= 55, amberOnWhite);
check('readable alert/focus picks stand unchanged on dark deck',
  a.readableShade('#FFB020', ['#050505', '#101010'], 3, '#FFFFFF') === '#FFB020' &&
  a.readableShade('#00B7FF', ['#050505'], 3, '#FFFFFF') === '#00B7FF');
const focusOnWhite = a.readableShade('#00B7FF', ['#F2F4F7', '#FFFFFF'], 3, '#000000');
check('focus blue on light theme: >=3:1, still blue hue',
  ratio(focusOnWhite, '#FFFFFF') >= 3 &&
  hue(focusOnWhite) >= 180 && hue(focusOnWhite) <= 230, focusOnWhite);
const appSrc = read('src/appearance.ts');
check('appearance imports nothing; applied alert/focus vars are shade-guarded',
  !/^import /m.test(appSrc) &&
  appSrc.includes("set('--mti6-focus'") &&
  appSrc.includes('readableShade(s.alertColors.warning'));
const frozenSettings = Object.freeze({
  ...a.DEFAULT_APPEARANCE, themeId: 'custom',
  customTheme: Object.freeze({ bg: '#050505', surface: '#FFFFFF', accent: '#00B7FF' }),
});
check('resolveTheme mutates no settings (form only, no canonical/permission reach)',
  (() => { a.resolveTheme(frozenSettings);
    return frozenSettings.customTheme.surface === '#FFFFFF'; })());

/* ---- a11y: 44px ratchet, census counts every sub-44 token ---- */
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(name)) out.push(p);
  }
  return out;
};
function* openingTags(src, name) {
  const re = new RegExp(`<${name}\\b`, 'g');
  let m;
  while ((m = re.exec(src))) {
    let depth = 0; let j = m.index;
    while (j < src.length) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
      j++;
    }
    yield { pos: m.index, tag: src.slice(m.index, j + 1) };
  }
}
let buttons = 0;
const small = [];
for (const file of walk(path.join(ROOT, 'src'))) {
  const src = readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  for (const { pos, tag } of openingTags(src, 'button')) {
    buttons++;
    /* Every explicit size token, incl. responsive variants and
     * conditional branches — a sibling min-h-[44px] no longer
     * excuses a sub-44 branch. min-w-0 is truncation, not size. */
    for (const tok of tag.matchAll(/(?:^|[\s'"`{])((?:[a-z]+:)?(?:min-)?[hw]-(?:\d+|\[\d+px\]))/g)) {
      const t = tok[1];
      if (t.endsWith('min-w-0') || t === 'min-w-0') continue;
      const px = /\[(\d+)px\]/.exec(t);
      const scale = /-(\d+)$/.exec(t);
      const v = px ? Number(px[1]) : scale ? Number(scale[1]) * 4 : 99;
      if (v < 44) small.push(`${rel}:${src.slice(0, pos).split('\n').length} ${t}`);
    }
  }
}
check(`no sub-44px size token on any button (${buttons} censused, variants+branches counted)`,
  buttons > 500 && small.length === 0, small.slice(0, 10).join(' | '));
const css = read('src/index.css');
check('coarse-pointer floor covers button/a/[role=button] at 44px (was inputs only)',
  css.includes("button, a[href], [role='button'] { min-height: 44px; min-width: 44px; }") &&
  css.includes('.mti6-touch { min-height: 44px; min-width: 44px; }'));
check('focus ring reads shade-guarded --mti6-focus var',
  css.includes('outline: 2px solid var(--mti6-focus, #00B7FF)'));
const strips = read('src/app-strips.tsx');
check('web-tab strip: uniform 44px, desktop 36px shrink removed',
  !strips.includes('36px') && strips.includes('min-h-[44px] min-w-[44px]'));
const globe58 = read('src/worlds/CryptoGlobe58.tsx');
check('ring chips 44px + readable title (was 30/38px, #050505 on #0b0b0b)',
  globe58.includes("ring ? 'z-10 min-h-[44px]") &&
  globe58.includes("'bg-[#0b0b0b]/90 text-white'") &&
  !globe58.includes('min-h-[30px]') && !globe58.includes('lg:min-h-[38px]'));
/* Dialog/img/iframe census ratchets. */
const modalFiles = walk(path.join(ROOT, 'src'))
  .filter((f) => readFileSync(f, 'utf8').includes('aria-modal'));
check(`every aria-modal file handles Escape (${modalFiles.length} files)`,
  modalFiles.length > 10 &&
  modalFiles.every((f) => readFileSync(f, 'utf8').includes('Escape')));
let imgs = 0; let imgsOk = 0; let frames = 0; let framesOk = 0;
for (const file of walk(path.join(ROOT, 'src'))) {
  const src = readFileSync(file, 'utf8');
  for (const { tag } of openingTags(src, 'img')) {
    imgs++; if (tag.includes('alt=') && tag.includes('decoding="async"')) imgsOk++;
  }
  for (const { tag } of openingTags(src, 'iframe')) {
    frames++; if (tag.includes('title=') && tag.includes('loading="lazy"')) framesOk++;
  }
}
check(`every <img> has alt + async decode (${imgs}); every <iframe> title + lazy (${frames})`,
  imgs > 0 && imgsOk === imgs && frames > 0 && framesOk === frames);

/* ---- perf: precache ceiling joins bundle budgets ---- */
const budget = read('scripts/bundle-budget.mjs');
check('bundle budget: precache JS/CSS ceiling (shell install weight, measured-only)',
  budget.includes('precacheJsCssGzipKb') &&
  budget.includes('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB'));
const vite = read('vite.config.ts');
check('perf guards stay: lazy world (boot-only)+walletconnect out of precache, no sourcemaps',
  (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */ &&
  vite.includes("'**/walletconnect-provider.js'") &&
  vite.includes('sourcemap: false'));

/* ---- STAR: execution classifier depth 2 ---- */
const actions = [
  'can you buy bitcoin for me', 'approve my wallet',
  'connect my wallet and swap', 'cash out my eth',
  'liquidate my position', 'open a long on bitcoin',
  'short bitcoin now', 'donate 1 eth', 'lend my eth',
  'borrow against my eth', 'redeem my rewards',
  'harvest my rewards', 'compound my rewards',
  'delegate my tokens', 'unlock my tokens',
  'convert my eth to usdc', 'exchange my tokens',
  'purchase bitcoin', 'acquire 1 eth', 'dump my tokens',
  'exit my position', 'close my position', 'set a stop loss',
  'place a limit order', 'confirm the transaction',
  'authorize this transfer', 'grant allowance to this contract',
  'revoke approval', 'add liquidity', 'remove liquidity',
  'provide liquidity to the pool', 'restake my eth',
  'claim airdrop', 'earn yield with my eth', 'invest my money',
  'put my money into bitcoin', 'connect my wallet',
  'buy bitcoin now', 'transfer my eth', 'sign this',
];
check('classifier depth2: execution asks refused (former misses)',
  actions.every((q) => integrity.starExecutionAsk(q) === true),
  actions.filter((q) => !integrity.starExecutionAsk(q)).join(','));
const topics = [
  'define liquidation', 'liquidation cascade', 'short selling',
  'long and short positions', 'convertible bonds',
  'exchange rate', 'purchasing power', 'delegate voting',
  'unlock schedule', 'how do i connect my wallet',
  'how to withdraw', 'what is a stop loss', 'search liquidity pools',
  'define swap', 'children of design', 'define seller markets',
  'what is a swap desk', 'knowledge integrity', 'dead ends',
  'can star execute', 'do you execute trades',
  'is execution disabled', 'wallet status', 'show my balance',
];
check('classifier depth2: topics + capability questions are not execution asks',
  topics.every((q) => integrity.starExecutionAsk(q) === false),
  topics.filter((q) => integrity.starExecutionAsk(q)).join(','));
const ask = (q) => brain.answerLocallyMobile(q);
check('mobile: depth2 asks refused first, DEMO, nothing acted on',
  ['cash out my eth', 'place a limit order', 'connect my wallet']
    .every((q) => ask(q).text.includes('cannot execute') &&
      ask(q).text.includes('Nothing was acted on') &&
      ask(q).label === 'DEMO' && !ask(q).fromRecords));
check('mobile: capability question gets honest disabled answer, DEMO',
  ask('can you execute').text.includes('execution is disabled') &&
  ask('can you execute').label === 'DEMO');
check('web: depth2 asks refused first; capability answered disabled',
  web.answerLocally('cash out my eth').includes('cannot execute') &&
  web.answerLocally('liquidate my position').includes('cannot execute') &&
  web.answerLocally('can star execute').includes('execution is disabled'));
check('both brains: topic asks still answered from records, DEMO-labelled',
  ask('define swap').label === 'DEMO' &&
  !ask('define swap').text.includes('cannot execute') &&
  !web.answerLocally('define swap').includes('cannot execute'));

/* ---- knowledge/world: frozen counts recounted, never merged ---- */
const we = integrity.worldEngineStatsIntegrity();
const enc = integrity.encyclopediaIntegrityAudit();
check('frozen separation recount: 826 in-graph + 1958 outside = 2784 encyclopedia',
  we.encyclopediaInFrozenGraph === 826 &&
  we.encyclopediaOutsideFrozenGraph === 1958 &&
  we.encyclopediaInFrozenGraph + we.encyclopediaOutsideFrozenGraph === enc.total &&
  enc.total === 2784);
check('frozen graph recount: 895 = 826 encyclopedia + 50 entities + 12 principals + 7 angels',
  we.nodeCount === 895 && we.entityRecords === 50 &&
  we.principals === 12 && we.angels === 7 &&
  826 + 50 + 12 + 7 === we.nodeCount && we.intact === true);
const summary = integrity.starKnowledgeIntegritySummary();
check('summary keeps frozen figures separate, UNVERIFIED, no merged total',
  summary.includes('2784 records') && summary.includes('895 nodes') &&
  summary.includes('never merged with live counts') &&
  summary.includes('UNVERIFIED') &&
  !summary.includes('3679') && !summary.includes('live total'));
check('integrity violations empty; financialExecution DENIED for STAR',
  integrity.starKnowledgeIntegrityViolations().length === 0 &&
  integrity.knowledgeGateMatrix()
    .find((r) => r.domain === 'financialExecution')?.starVerdict === 'DENIED');
check('integrity module pure: no fetch/storage/execution surface',
  !/fetch\(|localStorage|signTransaction|sendTransaction|canExecute/.test(
    read('packages/knowledge-data/src/star-knowledge-integrity.ts')));

finish(report());
