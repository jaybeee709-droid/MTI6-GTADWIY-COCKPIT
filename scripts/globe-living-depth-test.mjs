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
const { alertTone, isRedAlert, isVerifiedActiveAlert, countAlerts, edgeBadges, bubbleModel,
  focusSummary, layerRows, roomSummaries, shouldAutoCollapse, AUTO_COLLAPSE_MS,
  exploreSelector, federationRows, TRANSPORT_ROUTES } = depth;

// Colour law: red only confirmed+active.
const hist = (...tos) => tos.map((to) => ({ to }));
const ev = [{ id: 'e1', kind: 'OWNER_OBSERVATION', summary: 'seen', source: 'provider page', recordedAt: '2026-12-15T00:00:00Z', recordedBy: 'owner' }];
check('verified ACTIVE (CONFIRMED history + evidence) is red',
  isVerifiedActiveAlert({ state: 'ACTIVE', history: hist('VERIFYING', 'CONFIRMED', 'ACTIVE'), evidence: ev }) &&
  isRedAlert({ state: 'ACTIVE', history: hist('VERIFYING', 'CONFIRMED', 'ACTIVE'), evidence: ev }));
check('ACTIVE without evidence is NOT red (canonical rule, Lane 14b)',
  !isVerifiedActiveAlert({ state: 'ACTIVE', history: hist('VERIFYING', 'CONFIRMED', 'ACTIVE') }) &&
  !isRedAlert({ state: 'ACTIVE' }));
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
      { state: 'ACTIVE', history: hist('CONFIRMED', 'ACTIVE'), evidence: ev },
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
    alertCounts: countAlerts([{ state: 'ACTIVE', history: hist('CONFIRMED', 'ACTIVE'), evidence: ev }]) })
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

// Explore selector: no focus = NO_FOCUS_RECORDED everywhere.
const noFocus = exploreSelector({ focusLabel: null, level: 'World', zoom: 1,
  nearbyStopCount: 0, nearbyPoiCount: 0, cameraCount: null });
check('explore: six modes, no focus recorded, routes all NOT_CONNECTED',
  noFocus.modes.length === 6 && !noFocus.focusRecorded
  && noFocus.modes.every((m) => m.state === 'NO_FOCUS_RECORDED')
  && noFocus.routes.length === 7 && TRANSPORT_ROUTES.length === 7
  && noFocus.routes.every((r) => r.state === 'NOT_CONNECTED'));
const deep = exploreSelector({ focusLabel: 'Stop A', level: 'City', zoom: 11,
  nearbyStopCount: 3, nearbyPoiCount: 0, cameraCount: null });
check('explore: recorded stops/business absence/city depth honest',
  deep.modes.find((m) => m.id === 'traffic').state === 'RECORDED'
  && deep.modes.find((m) => m.id === 'traffic').basis.includes('Live traffic flow: NOT_CONNECTED')
  && deep.modes.find((m) => m.id === 'business').state === 'NO_DATA'
  && deep.modes.find((m) => m.id === 'city').state === 'RECORDED'
  && deep.modes.find((m) => m.id === 'live-cam').state === 'NOT_CONNECTED'
  && deep.modes.find((m) => m.id === 'pics').state === 'NOT_CONNECTED'
  && deep.routes.find((r) => r.id === 'transit').state === 'RECORDED_STOPS_ONLY'
  && deep.routes.filter((r) => r.id !== 'transit').every((r) => r.state === 'NOT_CONNECTED'));
const shallow = exploreSelector({ focusLabel: 'X', level: 'Country', zoom: 5,
  nearbyStopCount: 0, nearbyPoiCount: 2, cameraCount: 0 });
check('explore: shallow zoom city/town NO_DATA, queried-empty cameras NO_DATA',
  shallow.modes.find((m) => m.id === 'city').state === 'NO_DATA'
  && shallow.modes.find((m) => m.id === 'town').state === 'NO_DATA'
  && shallow.modes.find((m) => m.id === 'business').state === 'RECORDED'
  && shallow.modes.find((m) => m.id === 'live-cam').state === 'NO_DATA');

// Federation rows: unmeasured stays UNMEASURED, never zero/score.
const fedNull = federationRows({ sovereign: null, acquisition: null, infraMeasured: null });
check('federation: unmeasured rows UNKNOWN/UNMEASURED, no fake zero',
  fedNull.length === 3 && fedNull.every((f) => f.state === 'UNMEASURED' && f.reality === 'UNKNOWN'));
const fed = federationRows({
  sovereign: { categories: 40, withWiredTry: 12, emergencyOnly: 28 },
  acquisition: { domains: 40, p0: 12, p1: 5, p2: 20, p3: 3,
    vaultConfigured: 4, vaultRejected: 1, vaultPlanned: 6, vaultUnknown: 2 },
  infraMeasured: { live: 3, unreachable: 1, mismatch: 0, measured: 4 },
});
check('federation: recorded catalog + measured probe, key names only',
  fed[0].state.includes('12/40') && fed[0].reality === 'RECORDED'
  && fed[1].basis.includes('key NAMES only') && fed[1].state.includes('P0 12')
  && fed[2].state === '3/4 LIVE' && fed[2].reality === 'VERIFIED_REAL'
  && federationRows({ sovereign: null, acquisition: null,
      infraMeasured: { live: 0, unreachable: 0, mismatch: 0, measured: 0 } })[2].state === 'NO_DATA');

// Wiring: explore/federation in depth panel + core, summon routing.
check('wired: explore + federation sections render recorded state',
  ui.includes('EXPLORE — RECORDED FOCUS ONLY') && ui.includes('TRANSPORTATION ROUTES')
  && ui.includes('FEDERATION') && ui.includes('aria-pressed={exploreMode === m.id}'));
check('wired: core passes explore/federation, Escape + focus return, 44px targets',
  core.includes('exploreFromRecordedFocus(') && core.includes('recordGlobeFocus(')
  && core.includes('federationRows(')
  && core.includes('sovereignSummary()') && core.includes('acquisitionSummary()')
  && core.includes("e.key !== 'Escape'") && core.includes('edgeTabRefs')
  && core.includes('mti6-globe-edge-panel') && !/h-[89]\b|h-10\b/.test(core));
const living = readFileSync('src/living-world.ts', 'utf8');
check('wired: STAR summon routes infrastructure + explore tabs',
  living.includes("'infrastructure', 'Monitoring'") && living.includes('explore|traffic'));
finish(report());
