/* ExteriorSearchPanel source assertions (Lane D, Dec 30 2026).
 * Source-only: reads the panel text, imports/renders nothing. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'src/ExteriorSearchPanel.tsx'), 'utf8');

let checks = 0;
let failures = 0;
const ok = (cond, label) => {
  checks += 1;
  if (!cond) {
    failures += 1;
    console.error(`FAIL: ${label}`);
  }
};
const has = (needle, label) => ok(src.includes(needle), label ?? `contains ${needle}`);
const lacks = (needle, label) => ok(!src.includes(needle), label ?? `lacks ${needle}`);

/* Lazy World Map Engine panel: named + default export for React.lazy. */
has('export function ExteriorSearchPanel');
has('export default ExteriorSearchPanel');
has('World Map Engine');
has('LAZY');

/* Town selector: select + town buttons, selection callback. */
has('aria-label="Select town for exterior search"');
has('<select');
has('aria-pressed={t.id === townId}');
has('onSelectTown');
has('initialTownId');

/* Platform list with official links only, https-guarded, safe rel. */
has('ExteriorPlatform');
has('officialUrl');
has("startsWith('https://')");
has('rel="noopener noreferrer"');
has('target="_blank"');
has('Official site');
has('Official link NO_DATA');
lacks('javascript:', 'no javascript: URLs');
lacks('dangerouslySetInnerHTML', 'no raw HTML injection');

/* Exterior label, plainly not interior / not live. */
has('EXTERIOR ONLY');
has('not the interior and not live video');
has('exteriorLabel');

/* Floor-plan status: found-link vs BOT_BUILT vs NO_DATA + confidence. */
has("'FOUND_LINK' | 'BOT_BUILT' | 'NO_DATA'");
has('BOT_BUILT — SIMULATED by the bots, not the real inside');
has('FOUND_LINK — official plan page found');
has('Official floor plan');
has('confidence UNKNOWN');
has('never 0');
ok(/Math\.max\(0, Math\.min\(100/.test(src), 'confidence clamped 0-100');

/* Counts wired/catalog/gap, derived when not supplied. */
has('wired: number');
has('catalog: number');
has('gap: number');
has('deriveCounts');
has('wired \\u00B7');
has('catalog \\u00B7');
has('gap`');

/* Area-streamed by town note; whole world not loaded/claimed. */
has('Area-streamed by town');
has('only the selected town');
has('Neighbouring towns stay unloaded');
has('whole world is not loaded');

/* Honest empty states: NO_DATA gap, nothing invented. */
has('NO_DATA — no towns catalogued yet');
has('NO_DATA — no exterior platforms catalogued');
has('nothing is invented');

/* MTI6 black/navy/electric-blue pop-up style, reused classes. */
has('mti6-popout-window');
has('mti6-clean-card');
has('mti6-scroll-selector');
has('mti6-touch');
has('#050B16');
has('#000000');
has('#00B7FF');
has('minHeight: 48');
has('minHeight: 56');
has("maxWidth: '100%'");
has("overflowWrap: 'anywhere'");

/* Panel itself fetches/embeds nothing; no execution authority. */
lacks('fetch(', 'panel fetches nothing');
lacks('<iframe', 'panel embeds nothing');
lacks('CAN_EXECUTE = true', 'no execution authority');
has('fetches, scrapes and embeds NOTHING');

/* Local minimal types stand in for lanes A-C; integrator reconciles. */
has('Lanes A–C exterior files were not present');
has('integrator');
has('reconciles');

if (failures > 0) {
  console.error(`exterior-search-panel-test: ${failures}/${checks} checks FAILED`);
  process.exit(1);
}
console.log(`exterior-search-panel-test: ${checks}/${checks} checks passed`);
