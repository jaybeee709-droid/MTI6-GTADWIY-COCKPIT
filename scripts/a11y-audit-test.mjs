/* Lane 09 (2026-12-15) accessibility audit — static, provable in
 * code only. Complements visual-a11y-test.mjs (chrome pins) with
 * whole-tree invariants:
 *  - every input/select/textarea has an accessible name source
 *    (aria-label, aria-labelledby, label htmlFor, or wrapping
 *    <label>); placeholder alone does NOT count.
 *  - every <img> carries alt (empty alt = decorative, allowed).
 *  - no positive tabIndex (breaks natural focus order).
 *  - index.html: lang set, viewport does not disable zoom
 *    (no user-scalable=no / maximum-scale).
 *  - design-token text colours meet WCAG AA 4.5:1 on the base
 *    background #050505 (computed, not eyeballed).
 *  - dim-text floor: no text-white/30..45 anywhere in src.
 *  - tiny-text ratchet: text-[7/8/9px] occurrences may only
 *    shrink from the 2026-12-15 baseline (352 occurrences after wave2-g removed 18); lower the
 *    baseline in the same commit that removes them.
 * Static source assertions — no live/rendered claim. Rendered
 * behaviour (focus order, screen readers) stays UNMEASURED here.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
  ok ? pass++ : fail++;
};
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(name)) out.push(p);
  }
  return out;
};
const files = walk(path.join(ROOT, 'src'));

/* Opening tags of <name ...>, brace-aware so JSX expressions
 * containing '>' do not truncate the tag. */
function* openingTags(src, name) {
  const re = new RegExp(`<${name}\\b`, 'g');
  let m;
  while ((m = re.exec(src))) {
    let depth = 0, j = m.index;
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

let controls = 0;
const unlabelled = [];
const imgNoAlt = [];
let positiveTab = 0;
let dimText = 0;
let tinyText = 0;
let violetWhite = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  const labelFor = new Set([...src.matchAll(/htmlFor=["']([^"']+)["']/g)].map((m) => m[1]));
  for (const name of ['input', 'select', 'textarea']) {
    for (const { pos, tag } of openingTags(src, name)) {
      if (/type=["']hidden["']/.test(tag)) continue;
      controls++;
      if (/aria-label(ledby)?\s*=/.test(tag)) continue;
      const id = tag.match(/\bid=["']([^"']+)["']/)?.[1];
      if (id && labelFor.has(id)) continue;
      const before = src.slice(0, pos);
      if (before.lastIndexOf('<label') > before.lastIndexOf('</label>')) continue;
      unlabelled.push(`${rel}:${src.slice(0, pos).split('\n').length} <${name}>`);
    }
  }
  for (const { pos, tag } of openingTags(src, 'img')) {
    if (!/\balt\s*=/.test(tag)) imgNoAlt.push(`${rel}:${src.slice(0, pos).split('\n').length}`);
  }
  positiveTab += (src.match(/tabIndex=\{[1-9]\d*\}/g) || []).length;
  dimText += (src.match(/text-white\/(30|35|40|45)\b/g) || []).length;
  tinyText += (src.match(/text-\[[789]px\]/g) || []).length;
  for (const m of src.matchAll(/['"`]([^'"`]*?)['"`]/g)) {
    if (/bg-\[#8B5CFF\](?![\w/])/.test(m[1]) && m[1].includes('text-white')) violetWhite++;
  }
}
check(`all ${controls} form controls have an accessible-name source`,
  controls > 200 && unlabelled.length === 0, unlabelled.slice(0, 10).join(' | '));
check('every <img> carries alt', imgNoAlt.length === 0, imgNoAlt.join(' | '));
check('no positive tabIndex', positiveTab === 0, `${positiveTab} found`);
check('dim-text floor: no text-white/30-45 in src', dimText === 0, `${dimText} found`);
const TINY_BASELINE = 352;
check(`tiny-text ratchet: text-[7/8/9px] <= ${TINY_BASELINE} (now ${tinyText})`,
  tinyText <= TINY_BASELINE, 'new sub-10px text added; use >=10px or lower baseline only when removing');

const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check('no white text on solid violet #8B5CFF (4.14:1; near-black is 5.07:1)', violetWhite === 0, `${violetWhite} found`);
check('index.html lang set', /<html lang="[A-Za-z-]+"/.test(html));
check('viewport does not disable zoom',
  !/user-scalable\s*=\s*no/.test(html) && !/maximum-scale/.test(html));

/* WCAG 2.x contrast, computed from the token values themselves. */
const luminance = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const tokens = readFileSync(path.join(ROOT, 'src/tokens.ts'), 'utf8');
const token = (name) => tokens.match(new RegExp(`${name}:\\s*'(#[0-9A-Fa-f]{6})'`))?.[1];
const bg = token('bgVoid');
for (const name of ['textPrimary', 'textSecondary', 'accentCyan', 'accentBlue',
  'accentViolet', 'statusDanger', 'statusSuccess', 'valueGold', 'metalSilver']) {
  const fg = token(name);
  check(`contrast ${name} ${fg} on bgVoid ${bg} >= 4.5:1`,
    !!fg && !!bg && ratio(fg, bg) >= 4.5,
    fg && bg ? `ratio ${ratio(fg, bg).toFixed(2)}` : 'token not found');
}
const watch = token('watch');
check(`contrast watch ${watch} on bgVoid >= 4.5:1`,
  !!watch && ratio(watch, bg) >= 4.5, watch ? `ratio ${ratio(watch, bg).toFixed(2)}` : 'not found');

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
