/* Vertical world layers test — plain node, no deps.
 * Run: node scripts/vertical-world-layers-test.mjs
 * Imports the TS module directly (Node >= 22.18 type stripping). */
import assert from 'node:assert/strict';
import * as M from '../src/vertical-world-layers.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

check('bands stack sky/ground/underground/underwater in order', () => {
  assert.deepEqual(M.VERTICAL_BANDS.map((b) => b.id), ['sky', 'ground', 'underground', 'underwater']);
  assert.equal(M.VERTICAL_CAN_EXECUTE, false);
});

check('census parts sum to layer total (status and band)', () => {
  const c = M.verticalCensus();
  assert.equal(c.wired + c.catalog + c.fadedTap + c.gap + c.avoid, c.layers);
  assert.equal(c.sky + c.ground + c.underground + c.underwater, c.layers);
  assert.ok(c.underground >= 8 && c.underwater >= 7, 'vertical depth present');
  console.log('   census', JSON.stringify(c));
});

check('no honesty violations', () => {
  assert.deepEqual(M.verticalViolations(), []);
});

check('every layer licence-flagged, gaps named, inert law holds', () => {
  for (const l of M.VERTICAL_LAYERS) {
    assert.ok(l.licence && l.licenceFlag && l.sensitivity && l.gaps.length > 0, l.id);
    assert.equal(l.inert, ['FADED_TAP', 'GAP', 'AVOID'].includes(l.status), l.id);
    if (l.status === 'WIRED') assert.match(l.seam, /src\/|packages\//, l.id);
  }
});

check('underground covers subway/tunnels/caves/mines/utilities, sensitive AVOID', () => {
  const ug = M.VERTICAL_LAYERS.filter((l) => l.band === 'underground').map((l) => l.id);
  for (const id of ['ug-subway-geometry', 'ug-tunnels', 'ug-caves-osm', 'ug-mines', 'ug-utilities-public']) {
    assert.ok(ug.includes(id), id);
  }
  assert.equal(M.VERTICAL_LAYERS.find((l) => l.id === 'ug-pipelines-precise').status, 'AVOID');
  assert.equal(M.VERTICAL_LAYERS.find((l) => l.id === 'ug-bunkers-private').status, 'AVOID');
});

check('underwater covers bathymetry/reefs/wrecks; keyed layer faded', () => {
  const uw = M.VERTICAL_LAYERS.filter((l) => l.band === 'underwater').map((l) => l.id);
  for (const id of ['uw-bathymetry-gebco', 'uw-reefs', 'uw-wrecks']) assert.ok(uw.includes(id), id);
  const mpa = M.VERTICAL_LAYERS.find((l) => l.id === 'uw-marine-protected');
  assert.equal(mpa.status, 'FADED_TAP'); assert.equal(mpa.inert, true);
});

check('selectable: wired/catalog toggle, inert refuses with explanation', () => {
  let sel = M.defaultSelection();
  assert.ok(sel.on.includes('sky-weather') && sel.on.includes('ground-base-map'));
  assert.ok(!sel.on.some((id) => id.startsWith('ug-')), 'underground off by default');
  let r = M.toggleLayer(sel, 'ug-caves-osm');
  assert.equal(r.ok, true); sel = r.selection;
  r = M.toggleLayer(sel, 'ug-caves-osm');
  assert.equal(r.ok, true); assert.ok(!r.selection.on.includes('ug-caves-osm'));
  r = M.toggleLayer(sel, 'uw-marine-protected');
  assert.equal(r.ok, false); assert.match(r.reason, /sign-up\/key tap/);
  r = M.toggleLayer(sel, 'ug-pipelines-precise');
  assert.equal(r.ok, false); assert.match(r.reason, /never connected/);
  r = M.toggleLayer(sel, 'nope');
  assert.equal(r.ok, false);
});

check('cave sources licence-checked; restricted AVOID; unknown never wired', () => {
  const byId = Object.fromEntries(M.CAVE_SOURCES.map((s) => [s.id, s]));
  assert.equal(byId['osm-cave-entrances'].licenceFlag, 'OK_ATTRIBUTION');
  assert.equal(byId['nss-cave-files'].status, 'AVOID');
  assert.equal(byId['nss-cave-files'].licenceFlag, 'DO_NOT_INGEST');
  assert.equal(byId['grottocenter'].licenceFlag, 'UNKNOWN');
  assert.notEqual(byId['grottocenter'].status, 'WIRED');
  assert.equal(byId['showcaves-com'].access, 'LINK_OUT_ONLY');
  assert.match(M.CAVE_POLICY, /Public published only/);
  assert.match(M.CAVE_POLICY, /bat hibernacula/);
});

check('show-cave registry: published names only, coords UNKNOWN, source joins', () => {
  assert.ok(M.SHOW_CAVES.length >= 10);
  for (const cave of M.SHOW_CAVES) {
    assert.equal(cave.coords, null, cave.id);
    assert.equal(cave.visitor, 'VERIFY_BEFORE_DISPLAY', cave.id);
    assert.ok(M.CAVE_SOURCES.some((s) => s.id === cave.sourceId), cave.id);
  }
  assert.ok(M.SHOW_CAVES.some((c) => c.id === 'mammoth-cave'));
});

check('swim entry path land→wade→swim→snorkel→free-dive, no teleports', () => {
  let c = M.initialSwim('FREE_ROAM');
  assert.equal(M.swimTransition(c, 'FREE_DIVE').ok, false);
  for (const to of ['WADING', 'SURFACE_SWIM', 'SNORKEL', 'FREE_DIVE']) {
    const r = M.swimTransition(c, to);
    assert.equal(r.ok, true, to); c = r.character;
  }
  assert.equal(c.state, 'FREE_DIVE'); assert.equal(c.breathMeter, true);
});

check('scuba gated on game gear; low oxygen blocks diving', () => {
  let c = M.initialSwim('STORY');
  c = M.swimTransition(c, 'WADING').character;
  c = M.swimTransition(c, 'SURFACE_SWIM').character;
  assert.equal(M.swimTransition(c, 'SCUBA').ok, false);
  c = { ...c, scubaGear: true };
  assert.equal(M.swimTransition(c, 'SCUBA').ok, true);
  const tired = { ...c, oxygen: 10 };
  assert.equal(M.swimTransition(tired, 'FREE_DIVE').ok, false);
});

check('oxygen drains underwater, warns, exhausts with drown-risk event', () => {
  let c = { ...M.initialSwim(), state: 'FREE_DIVE', depth: 10, oxygen: 30, breathMeter: true };
  let sawWarning = false; let event = null;
  for (let i = 0; i < 60 && c.state !== 'EXHAUSTED'; i += 1) {
    const t = M.swimTick(c);
    c = t.character; if (t.warning) sawWarning = true; if (t.healthEvent) event = t.healthEvent;
  }
  assert.equal(c.state, 'EXHAUSTED');
  assert.equal(event, 'drown-risk');
  assert.ok(sawWarning);
});

check('surfacing refills oxygen; surface breathing restores to full', () => {
  let c = { ...M.initialSwim(), state: 'FREE_DIVE', depth: 6, oxygen: 50, breathMeter: true };
  c = M.swimTransition(c, 'SURFACING').character;
  for (let i = 0; i < 10 && c.state === 'SURFACING'; i += 1) c = M.swimTick(c).character;
  assert.equal(c.state, 'SURFACE_SWIM'); assert.equal(c.depth, 0);
  const before = c.oxygen;
  for (let i = 0; i < 5; i += 1) c = M.swimTick(c).character;
  assert.ok(c.oxygen > before && c.oxygen <= 100);
});

check('depth clamps to mode game cap; scuba drains slower than free dive', () => {
  let c = { ...M.initialSwim(), state: 'FREE_DIVE', depth: 0, oxygen: 100, breathMeter: true };
  for (let i = 0; i < 30; i += 1) c = M.swimTick(c, { targetDepth: 999 }).character;
  assert.ok(c.depth <= 20, `free-dive cap, got ${c.depth}`);
  const free = M.swimTick({ ...M.initialSwim(), state: 'FREE_DIVE', depth: 10, oxygen: 100 }).character.oxygen;
  const scuba = M.swimTick({ ...M.initialSwim(), state: 'SCUBA', depth: 10, oxygen: 100, scubaGear: true }).character.oxygen;
  assert.ok(scuba > free, 'scuba tank lasts longer');
});

check('game honesty: not a dive computer; health ids match freeroam-health', () => {
  assert.match(M.SWIM_HONESTY, /not a dive computer/);
  const events = new Set(M.SWIM_MODES.map((m) => m.healthEvent).filter(Boolean));
  assert.deepEqual([...events].sort(), ['dive', 'drown-risk']);
});

console.log(`\n${n}/${n} vertical-world-layers checks passed`);
