// Globe / Living World depth: bubbles, badges, focus, layers,
// themed rooms, auto-collapse — recorded state only, red only
// CONFIRMED + ACTIVE (with the CONFIRMED step in recorded history).
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';
const { check, report } = makeChecks('Globe living depth');
installLocalStorageShim();
// Bundle in-memory (esbuild to stdout, data: URL import) so the
// harness writes nothing into the repo or temp dirs.
const bundled = execFileSync(ESBUILD, [
  path.join(WORKTREE, 'src/globe-living-depth.ts'),
  '--bundle', '--format=esm', '--platform=node',
], { encoding: 'utf8' });
const depth = await import(`data:text/javascript;base64,${Buffer.from(bundled).toString('base64')}`);
const { alertTone, isRedAlert, countAlerts, edgeBadges, bubbleModel,
  focusSummary, layerRows, roomSummaries, shouldAutoCollapse, AUTO_COLLAPSE_MS } = depth;

// Colour law: red only confirmed+active.
const hist = (...tos) => tos.map((to) => ({ to }));
check('ACTIVE with CONFIRMED in history is red',
  isRedAlert({ state: 'ACTIVE', history: hist('VERIFYING', 'CONFIRMED', 'ACTIVE') }));
check('ACTIVE without history record is red (lifecycle implies confirmed)',
  isRedAlert({ state: 'ACTIVE' }));
check('ACTIVE with history missing CONFIRMED is NOT red, flagged inconsistent amber',
  (() => { const t = alertTone({ state: 'ACTIVE', history: hist('VERIFYING', 'ACTIVE') });
    return !t.red && t.inconsistent && t.tone === 'amber' && t.label.includes('INCONSISTENT_RECORD'); })());
check('CONFIRMED not active is amber, never red',
  (() => { const t = alertTone({ state: 'CONFIRMED', history: hist('CONFIRMED') });
    return !t.red && t.tone === 'amber' && t.label.includes('NOT ACTIVE'); })());
check('DETECTED/VERIFYING/RESOLVED never red',
  ['DETECTED', 'VERIFYING', 'MITIGATING', 'RESOLVED', 'POST_INCIDENT_REVIEW']
    .every((s) => !isRedAlert({ state: s, history: hist('CONFIRMED', s) })));
check('countAlerts separates red / confirmed / inconsistent',
  (() => { const c = countAlerts([
      { state: 'ACTIVE', history: hist('CONFIRMED', 'ACTIVE') },
      { state: 'CONFIRMED' },
      { state: 'ACTIVE', history: hist('ACTIVE') },
      { state: 'DETECTED' }]);
    return c.total === 4 && c.red === 1 && c.confirmedNotActive === 1 && c.inconsistent === 1; })());

// Edge badges: measured counts only, unmeasured = no badge.
const badges = edgeBadges({
  activeLayerCount: 3, activityCount: 0, provenanceCount: null,
  focusRecorded: false, alertCounts: countAlerts([]),
});
check('badges: layers measured, absence unbadged (no fake zero)',
  badges.layers.text === '3 ON' && badges.alerts === null && badges.bots === null
  && badges.sources === null && badges.earnings === null && badges.missions === null
  && badges.intelligence === null);
check('badges: red alert badge only for confirmed+active',
  edgeBadges({ activeLayerCount: 1, activityCount: 2, provenanceCount: 5, focusRecorded: true,
    alertCounts: countAlerts([{ state: 'ACTIVE', history: hist('CONFIRMED', 'ACTIVE') }]) })
    .alerts.tone === 'red'
  && edgeBadges({ activeLayerCount: 1, activityCount: 0, provenanceCount: null, focusRecorded: false,
    alertCounts: countAlerts([{ state: 'CONFIRMED' }]) }).alerts.tone === 'amber');

// Bubbles carry reality labels + recorded detail.
const bubbles = bubbleModel({
  level: 'City', zoom: 11.2, baseLabel: 'OSM RASTER', activeLayerCount: 2,
  focusedLayerLabel: 'Transit', focusLabel: null, nearbyStopCount: 0,
  nearbyPoiCount: 0, areaAlertCounts: countAlerts([]), starConfigured: null,
});
check('bubbles: five, execution disabled, reality labels honest',
  bubbles.length === 5
  && bubbles.find((b) => b.id === 'execution').text.includes('EXECUTION DISABLED')
  && bubbles.find((b) => b.id === 'star').reality === 'UNKNOWN'
  && bubbles.find((b) => b.id === 'focus').reality === 'NO_DATA'
  && bubbles.every((b) => b.detail.length > 0));
check('bubbles: STAR not-connected labelled, never claimed live',
  bubbleModel({ level: 'World', zoom: 1, baseLabel: 'VECTOR FLOOR', activeLayerCount: 1,
    focusedLayerLabel: 'Base', focusLabel: 'X', nearbyStopCount: 1, nearbyPoiCount: 2,
    areaAlertCounts: countAlerts([]), starConfigured: false })
    .find((b) => b.id === 'star').reality === 'NOT_CONNECTED');
check('bubbles: focus bubble red only with confirmed+active area alert',
  bubbleModel({ level: 'City', zoom: 11, baseLabel: 'OSM RASTER', activeLayerCount: 1,
    focusedLayerLabel: 'Base', focusLabel: 'X', nearbyStopCount: 0, nearbyPoiCount: 0,
    areaAlertCounts: countAlerts([{ state: 'CONFIRMED' }]), starConfigured: true })
    .find((b) => b.id === 'focus').tone !== 'red');

// Focus summary: NO_FOCUS_RECORDED vs recorded measured lines.
check('focus: none recorded is NO_DATA, no invented place',
  (() => { const f = focusSummary({ focusLabel: null, lat: null, lon: null,
      nearbyStopCount: 0, nearbyPoiCount: 0, areaAlertCounts: countAlerts([]) });
    return !f.recorded && f.headline === 'NO_FOCUS_RECORDED' && f.reality === 'NO_DATA'; })());
check('focus: recorded focus lists measured nearby + NO_DATA alerts',
  (() => { const f = focusSummary({ focusLabel: 'Stop A', lat: 40.1, lon: -73.9,
      nearbyStopCount: 3, nearbyPoiCount: 2, areaAlertCounts: countAlerts([]) });
    return f.recorded && f.lines.some((l) => l.includes('3 transit'))
      && f.lines.some((l) => l.includes('NO_DATA')) && f.tone === 'cyan'; })());

// Layer rows keep recorded status contracts.
check('layers: focused/on/off from recorded toggle state',
  (() => { const rows = layerRows(
      [{ id: 'base', label: 'Base', statusText: 'ALWAYS ON' },
       { id: 'crypto', label: 'Crypto', statusText: 'SPHERE-ONLY' },
       { id: 'transit', label: 'Transit', statusText: 'READY (Not Polled)' }],
      ['base', 'transit'], 'transit');
    return rows[0].state === 'ON' && rows[1].state === 'OFF' && rows[2].state === 'FOCUSED'
      && rows.every((r) => r.reality === 'RECORDED'); })());

// Themed rooms: unassigned is honest, never a renamed role bot.
const rooms = roomSummaries({});
check('rooms: five themed rooms, UNASSIGNED POOL + NO_TASK_RECORDED when unrecorded',
  rooms.length === 5 && rooms.every((r) => r.holder === 'UNASSIGNED POOL'
    && r.taskLabel === 'NO_TASK_RECORDED' && r.reality === 'NO_DATA'
    && r.presenceState === 'STATIONED'));
check('rooms: security room runs only on confirmed+active alert',
  roomSummaries({}, { confirmedActiveAlert: true })
    .find((r) => r.id === 'security').presenceState === 'RUNNING'
  && roomSummaries({}, { confirmedActiveAlert: false })
    .find((r) => r.id === 'security').presenceState === 'STATIONED');

// Auto-collapse: idle only, pinned never, interaction resets.
check('auto-collapse: idle panel collapses, pinned/interacted does not',
  AUTO_COLLAPSE_MS === 45000
  && shouldAutoCollapse({ open: true, pinned: false, openedAt: 0, lastInteractAt: 0, now: 45000 })
  && !shouldAutoCollapse({ open: true, pinned: true, openedAt: 0, lastInteractAt: 0, now: 999999 })
  && !shouldAutoCollapse({ open: true, pinned: false, openedAt: 0, lastInteractAt: 40000, now: 50000 })
  && !shouldAutoCollapse({ open: false, pinned: false, openedAt: 0, lastInteractAt: 0, now: 999999 }));

// Wiring in the Globe shell.
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const ui = readFileSync('src/worlds/GlobeLivingDepth.tsx', 'utf8');
check('wired: depth bubbles + panel + badges + pin in globe core',
  core.includes('GlobeDepthBubbles') && core.includes('GlobeDepthPanel')
  && core.includes('edgeBadges') && core.includes('PINNED')
  && core.includes('shouldAutoCollapse') && core.includes('redAlerts'));
check('wired: bubbles expandable with reality label, panel internal scroll only',
  ui.includes('aria-expanded') && ui.includes('REALITY:') && ui.includes('overflow-y-auto')
  && ui.includes('taskLabel'));
check('no fake activity / execution claims in depth UI',
  !ui.includes('EXECUTED') && ui.includes('never green'));
finish(report());
