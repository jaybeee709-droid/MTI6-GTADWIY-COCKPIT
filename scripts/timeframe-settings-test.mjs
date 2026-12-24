/* Timeframe Settings (manual + AUTO, observe gated):
 * static panel checks + real logic checks. The registry
 * (src/timeframe-selector.ts, lane A) is used when present;
 * until it lands, a stub registry with the assumed API
 * (TIMEFRAMES {id,label,group}, getTimeframe, isTimeframeId,
 * type TimeframeId) is bundled in its place so the settings
 * logic itself is still exercised, not just grepped. */
import assert from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

let n = 0; const ok = (c, l) => { assert(c, l); n++; };
const src = readFileSync('src/timeframe-settings.ts', 'utf8');
const panel = readFileSync(
  'src/components/settings/TimeframeSettingsPanel.tsx', 'utf8');

/* ---- static: model + panel shape ---- */
ok(src.includes("from './timeframe-selector'"), 'settings imports registry');
ok(panel.includes("from '../../timeframe-selector'"), 'panel imports registry');
ok(src.includes("'mti6.timeframe-settings.v1'"), 'storage key');
ok(src.includes("mode: 'AUTO' | 'MANUAL'") || src.includes("'AUTO' | 'MANUAL'"),
  'AUTO|MANUAL mode');
ok(src.includes("DEFAULT_MANUAL_TIMEFRAME_ID = '7d'"), 'manual default 7d');
ok(src.includes('affectsCanonical: false'), 'affectsCanonical false');
ok(src.includes("execution: 'DISABLED'"), 'execution DISABLED');
ok(src.includes('guaranteedProfit: false'), 'no guaranteed profit');
ok(src.includes('AUTO_MIN_SECONDS_WITHOUT_TICK_FEED = 60'), '1m AUTO floor');
for (const w of ['seconds scan', 'minutes confirm', 'hours trend',
  'days/months']) {
  ok(src.toLowerCase().includes(w), `auto rule: ${w}`);
}
ok(panel.includes('CHART TIMEFRAME'), 'plain heading');
ok(panel.includes('AUTO — BOTS PICK PER ASSET + DEVICE'), 'AUTO button');
ok(panel.includes('NOW:'), 'NOW line');
ok(panel.includes('min-h-[56px]'), '56px tap targets');
ok(panel.includes('groupedTimeframes()'), 'grouped manual buttons');
ok(panel.includes('aria-pressed'), 'pressed state for screen readers');
ok(panel.includes('NOT_CONNECTED'), 'sub-minute honest note');
ok(panel.includes('never buys or'), 'observe-only plain words');
ok(!panel.includes('canExecute'), 'panel cannot execute');

/* ---- logic: bundle settings (+ panel syntax) and run it ---- */
const tmp = mkdtempSync(join(tmpdir(), 'mti6-tf-settings-'));
try {
  const registryExists = existsSync('src/timeframe-selector.ts');
  const stub = join(tmp, 'timeframe-selector-stub.ts');
  writeFileSync(stub, `
    export type TimeframeId = string;
    export const TIMEFRAMES = [
      ['1s','1 sec','Seconds'],['5s','5 sec','Seconds'],
      ['15s','15 sec','Seconds'],['30s','30 sec','Seconds'],
      ['1m','1 min','Minutes'],['5m','5 min','Minutes'],
      ['15m','15 min','Minutes'],['1h','1 hour','Hours'],
      ['4h','4 hours','Hours'],['1d','1 day','Days'],
      ['7d','7 days','Days'],['30d','30 days','Days'],
      ['1M','1 month','Months'],
    ].map(([id, label, group]) => ({ id, label, group }));
    export const getTimeframe = (id) =>
      TIMEFRAMES.find((t) => t.id === id) ?? null;
    export const isTimeframeId = (id) =>
      TIMEFRAMES.some((t) => t.id === id);
  `);
  const stubPlugin = {
    name: 'timeframe-selector-stub',
    setup(b) {
      if (!registryExists) {
        b.onResolve({ filter: /timeframe-selector$/ }, () => ({ path: stub }));
      }
    },
  };
  const outfile = join(tmp, 'timeframe-settings.mjs');
  await build({
    entryPoints: ['src/timeframe-settings.ts'], bundle: true,
    format: 'esm', platform: 'node', outfile, plugins: [stubPlugin],
    logLevel: 'silent',
  });
  // Panel must at least bundle (syntax + imports resolve).
  await build({
    entryPoints: ['src/components/settings/TimeframeSettingsPanel.tsx'],
    bundle: true, format: 'esm', platform: 'browser',
    external: ['react'], outfile: join(tmp, 'panel.mjs'),
    plugins: [stubPlugin], logLevel: 'silent',
  });
  ok(true, 'panel bundles');

  const m = await import(outfile);
  const d = m.defaultTimeframeSettings();
  ok(d.mode === 'AUTO' && d.manualId === '7d', 'default AUTO + 7d manual');
  ok(d.affectsCanonical === false && d.execution === 'DISABLED' &&
     d.guaranteedProfit === false, 'default truth fields');
  ok(['SCAN', 'CONFIRM', 'TREND', 'CONTEXT']
    .every((r) => d.autoRules[r]), 'auto rules record complete');

  // Junk -> default; partly valid keeps valid fields only.
  for (const junk of [null, 42, 'x', [], { mode: 'FAST', manualId: 'nope' }]) {
    const p = m.parseTimeframeSettings(junk);
    ok(p.mode === 'AUTO' && p.manualId === '7d', `junk -> default ${JSON.stringify(junk)}`);
  }
  const partial = m.parseTimeframeSettings(
    { mode: 'MANUAL', manualId: 'nope', execution: 'ENABLED' });
  ok(partial.mode === 'MANUAL' && partial.manualId === '7d' &&
     partial.execution === 'DISABLED', 'partial junk sanitized, truth forced');

  // Load/save roundtrip through fake storage; corrupt JSON -> default.
  const store = new Map();
  const fake = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  };
  const allIds = m.groupedTimeframes().flatMap((g) => g.items.map((t) => t.id));
  const manualPick = allIds.includes('15m') ? '15m'
    : allIds.find((id) => id !== '7d');
  const otherPick = allIds.includes('4h') ? '4h'
    : allIds.find((id) => id !== '7d' && id !== manualPick);
  m.saveTimeframeSettings(m.withManualTimeframe(d, manualPick), fake);
  ok(store.has('mti6.timeframe-settings.v1'), 'saved under v1 key');
  const loaded = m.loadTimeframeSettings(fake);
  ok(loaded.mode === 'MANUAL' && loaded.manualId === manualPick, 'roundtrip');
  store.set('mti6.timeframe-settings.v1', '{broken');
  ok(m.loadTimeframeSettings(fake).manualId === '7d', 'corrupt -> default');
  ok(m.loadTimeframeSettings(null).mode === 'AUTO', 'no storage -> default');

  // AUTO floor: never below 1m without a tick feed, any role.
  for (const role of ['SCAN', 'CONFIRM', 'TREND', 'CONTEXT']) {
    const pick = m.autoPickTimeframe(
      { role, device: 'STRONG', liquidity: 'HIGH' });
    ok(!m.isSubMinuteTimeframe(pick.id), `AUTO ${role} >= 1m without tick feed`);
    ok(pick.execution === 'DISABLED' && pick.guaranteedProfit === false,
      `AUTO ${role} gated`);
  }
  const scanNoTick = m.autoPickTimeframe(
    { role: 'SCAN', device: 'STRONG', liquidity: 'HIGH' });
  ok(scanNoTick.floorApplied === true &&
     scanNoTick.reason.includes('never goes below 1 minute'),
    'scan floor explained');
  // With a tick feed the scan layer may go sub-minute (if the
  // registry offers sub-minute ids at all).
  const scanTick = m.autoPickTimeframe(
    { role: 'SCAN', device: 'STRONG', liquidity: 'HIGH', tickFeedConnected: true });
  ok(m.timeframeIdSeconds(scanTick.id) <=
     m.timeframeIdSeconds(scanNoTick.id), 'tick feed never slows scan');

  // Weak device / low liquidity / UNKNOWN only ever slow AUTO.
  const secs = (ctx) => m.timeframeIdSeconds(m.autoPickTimeframe(ctx).id);
  const base = { role: 'CONFIRM', device: 'STRONG', liquidity: 'HIGH' };
  ok(secs({ ...base, device: 'WEAK' }) >= secs(base), 'weak device slows');
  ok(secs({ ...base, liquidity: 'LOW' }) >= secs(base), 'low liquidity slows');
  ok(secs({ role: 'CONFIRM' }) >= secs(base), 'UNKNOWN stays careful');
  ok(m.autoPickTimeframe({ ...base, device: 'WEAK' })
    .slowedBy.includes('weak device'), 'slowing named in reason');

  // Effective: manual sticks; AUTO delegates to the picker.
  const man = m.effectiveTimeframe(m.withManualTimeframe(d, otherPick));
  ok(man.mode === 'MANUAL' && man.id === otherPick, 'manual effective');
  const auto = m.effectiveTimeframe(d, base);
  ok(auto.mode === 'AUTO' && auto.id ===
     m.autoPickTimeframe(base).id, 'auto effective');
  ok(m.withAutoTimeframe(m.withManualTimeframe(d, otherPick)).manualId === otherPick,
    'manual pick kept under AUTO');

  // Grouping keeps registry order, no empty groups.
  const groups = m.groupedTimeframes();
  ok(groups.length > 0 && groups.every((g) => g.items.length > 0),
    'grouped buttons non-empty');
  ok(m.validateTimeframeSettings(d).length === 0, 'defaults validate clean');
  ok(m.timeframeIdSeconds('15m') === 900 &&
     m.timeframeIdSeconds('junk') === null, 'id seconds / UNKNOWN null');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`timeframe-settings ${n} checks passed`);
