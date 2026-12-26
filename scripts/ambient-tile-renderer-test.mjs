// Ambient tile renderer: procedural grass/bugs/birds, SIMULATED, capped.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('ambient-tile-renderer');
const m = await loadBundled('src/ambient-tile-renderer.ts', 'ambient-tile-renderer');
const src = readFileSync(path.join(WORKTREE, 'src/ambient-tile-renderer.ts'), 'utf8');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const at = (altitudeM, tier, mode = 'FREE_ROAM') =>
  m.planAmbientTiles({ lat: 40.7, lng: -74, altitudeM, tier, mode });

const ground = at(60, 'HIGH');
check('ground HIGH: grass+bugs+birds+animals+people instanced, all SIMULATED',
  ground.counts.grass === 8000 && ground.counts.bug === 40
  && ground.counts.bird === 24 && ground.counts.animal === 12
  && ground.counts.person === 60
  && ground.instances.every(x => x.truth === 'SIMULATED_AMBIENT' && x.label === 'SIM')
  && ground.label.includes('SIMULATED ambient') && ground.label.includes('not real live'));
const low = at(60, 'LOW');
check('LOW device: grass/bugs/flowers/birds/animals off, people capped at 8',
  low.counts.grass === 0 && low.counts.bug === 0 && low.counts.bird === 0
  && low.counts.animal === 0 && low.counts.person === 8 && low.total <= 16);
check('altitude bands: bugs gone >120m, grass gone >300m, all gone at globe height',
  at(121, 'HIGH').counts.bug === 0 && at(119, 'HIGH').counts.bug === 40
  && at(301, 'HIGH').counts.grass === 0 && at(299, 'HIGH').counts.grass === 8000
  && at(9000000, 'ULTRA').total === 0);
check('tier caps: MEDIUM < HIGH < ULTRA totals, never over whole-layer ceiling',
  at(60, 'MEDIUM').total < ground.total && ground.total < at(60, 'ULTRA').total
  && ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'].every(t => at(60, t).total <= m.AMBIENT_TOTAL_CAP[t]));
check('flowers never render without wired landcover, skip named honestly',
  ground.instances.every(x => x.sectionId !== 'flowers-crops')
  && ground.skipped.some(s => s.id === 'flowers-crops' && s.reason.includes('NOT_CONNECTED')));
check('MAP mode spawns no ground life (grass/bugs/birds/animals off)',
  (() => { const p = at(60, 'HIGH', 'MAP');
    return p.counts.grass === 0 && p.counts.bug === 0
      && p.counts.bird === 0 && p.counts.animal === 0; })());
check('deterministic seeded scatter: same tile same instances, other tile differs',
  JSON.stringify(at(60, 'MEDIUM').instances) === JSON.stringify(at(60, 'MEDIUM').instances)
  && JSON.stringify(m.planAmbientTiles({ lat: 41.7, lng: -73, altitudeM: 60, tier: 'MEDIUM', mode: 'FREE_ROAM' }).instances)
     !== JSON.stringify(at(60, 'MEDIUM').instances));
check('instances stay inside their tile span around the anchor',
  ground.instances.every(x => Math.abs(x.lat - 40.7) <= 0.0061
    && Math.abs(x.lng - -74) <= 0.0061 && x.altM >= 1));
check('violations empty, execution disabled, no fetch/key/credit in renderer',
  m.ambientViolations().length === 0 && m.AMBIENT_CAN_EXECUTE === false
  && !/fetch\(|https?:\/\/|api[_-]?key|token/i.test(src.replace(/NO fetch, NO key/g, '')));
// Fake Cesium: point collection + label entity, no real WebGL needed.
function fakeCesium() {
  const added = { points: [], labels: [], removed: 0 };
  class Coll { constructor() { this.show = true; }
    add(o) { added.points.push(o); return o; } }
  const C = { PointPrimitiveCollection: Coll,
    Cartesian3: { fromDegrees: (lng, lat, alt) => ({ lng, lat, alt }) },
    Cartesian2: class { constructor(x, y) { this.x = x; this.y = y; } },
    Color: class { constructor(...a) { this.a = a; } },
    LabelStyle: { FILL_AND_OUTLINE: 1 } };
  C.Color.BLACK = {}; C.Color.WHITE = {};
  const viewerStub = { scene: { primitives: {
      add: c => c, remove: () => { added.removed++; } } },
    entities: { add: e => { added.labels.push(e); return e; },
      remove: () => { added.removed++; } } };
  return { C, viewerStub, added };
}
const f = fakeCesium();
const h = m.paintAmbientTiles(f.C, f.viewerStub,
  { lat: 40.7, lng: -74, altitudeM: 60, tier: 'MEDIUM', mode: 'FREE_ROAM' });
check('adapter: instanced points + ONE on-screen SIMULATED label, counts match plan',
  f.added.points.length === h.total && h.total === at(60, 'MEDIUM').total
  && f.added.labels.length === 1
  && f.added.labels[0].label.text.includes('SIMULATED ambient')
  && f.added.labels[0].label.text.includes('not real live')
  && h.applied[0].includes('grass 2000'));
h.update(10); h.setShow(false); h.clear(); h.clear();
check('adapter: update/setShow safe, clear removes collection+label once',
  f.added.removed === 2);
const f2 = fakeCesium();
const h2 = m.paintAmbientTiles(f2.C, f2.viewerStub,
  { lat: 40.7, lng: -74, altitudeM: 9000000, tier: 'ULTRA', mode: 'FREE_ROAM' });
check('adapter at globe height: zero instances, no label, honest off text',
  h2.total === 0 && f2.added.points.length === 0 && f2.added.labels.length === 0
  && h2.label.includes('nothing simulated shown'));
const h3 = m.paintAmbientTiles({}, {}, { lat: 0, lng: 0, altitudeM: 60, tier: 'HIGH', mode: 'FREE_ROAM' });
check('adapter without Cesium primitives: empty applied, never fake success',
  h3.applied.length === 0 && h3.total === 0);
check('viewer wired: setAmbientTiles on handle, moveEnd band refresh, default MEDIUM',
  viewer.includes('setAmbientTiles') && viewer.includes("from './ambient-tile-renderer'")
  && viewer.includes("ambientCfg:{tier:GraphicsTier")
  && viewer.includes('if(ambientCfg)applyAmbient(); /* altitude bands')
  && !/eyJ[A-Za-z0-9_-]{20,}/.test(viewer));
finish(report);
