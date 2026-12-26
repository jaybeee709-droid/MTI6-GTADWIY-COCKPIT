// Universal World Connection: unified record, 7 engines, Guardian, provenance.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('universal-world-connection');
const m = await loadBundled('src/universal-world-connection.ts', 'universal-world-connection');

const c = m.uwcCounts();
check('counts sum across states, 7 engines, hookup types present',
  c.wiredFree + c.keyStored + c.notConnected + c.skipPaid + c.park + c.dead + c.approval === c.total
  && c.total >= 70 && c.engines === 7 && c.hookupTypes >= 30);
check('violations empty, execution disabled',
  m.uwcViolations().length === 0 && m.UWC_CAN_EXECUTE === false);
const byId = (id) => m.UNIVERSAL_WORLD_PROVIDERS.find(p => p.id === id);
check('cesium key stored not connected -> step down',
  byId('sat:cesium-ion').state === 'KEY_STORED_NOT_CONNECTED'
  && m.guardianDecision(byId('sat:cesium-ion'), { purpose: 'scenery' }).verdict === 'STEP_DOWN_FALLBACK');
check('aisstream dead refused, paid refused, execute always refused',
  m.guardianDecision(byId('sat:aisstream'), { purpose: 'live-overlay' }).verdict === 'REFUSE'
  && m.UNIVERSAL_WORLD_PROVIDERS.filter(p => p.state === 'SKIP_PAID')
    .every(p => m.guardianDecision(p, { purpose: 'data' }).verdict === 'REFUSE')
  && m.UNIVERSAL_WORLD_PROVIDERS
    .every(p => m.guardianDecision(p, { purpose: 'execute' }).verdict === 'REFUSE'));
check('429 hard stop steps down, dated never labelled live',
  m.guardianDecision(byId('sat:gibs'), { purpose: 'scenery', httpStatus: 429 }).label.includes('HARD STOP')
  && m.guardianDecision(byId('earth:esri-world-imagery'), { purpose: 'scenery' }).label.includes('NOT LIVE'));
check('provenance labels simulated people/bugs, no fake live',
  m.TILE_PROVENANCE.filter(t => /pedestrians|grass/.test(t.element))
    .every(t => t.truth.includes('SIMULATED'))
  && m.TILE_PROVENANCE.length >= 10);
check('every record carries coverage licence fallback guardian',
  m.UNIVERSAL_WORLD_PROVIDERS.every(p => p.coverage && p.licence && p.fallback && p.guardian));
finish(report);
