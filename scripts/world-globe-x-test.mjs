// World Globe X — Living World Engine contract integrity:
// unique ids, honest states, selector completeness, canonical
// companions, execution DISABLED, doctrine + mobile parity.
// Run from repo root: node scripts/world-globe-x-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('World Globe X');
const gx = await loadBundled('packages/knowledge-data/src/world-globe-x.ts', 'world-globe-x');
const doc = readFileSync('docs/WORLD-GLOBE-X.md', 'utf8');
const panel = readFileSync('mobile/src/components/WorldGlobeXPanel.tsx', 'utf8');
const globeScreen = readFileSync('mobile/src/screens/GlobeScreen.tsx', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
const shim = readFileSync('src/world-globe-x.ts', 'utf8');

check('contract integrity violations empty', gx.globeXViolations().length === 0,
  gx.globeXViolations().join(','));
check('eight operating verbs', gx.GLOBEX_VERBS.map((v) => v.label).join('/') ===
  'Understand/Monitor/Operate/Earn/Research/Build/Track/Command');
check('twelve layers in Daniel order', gx.GLOBEX_LAYERS.map((l) => l.id).join(',') ===
  'bot,delivery,real-estate,earnings,crypto,infrastructure,knowledge,government,security,personal,inside-buildings,digital-twin');
check('no layer/verb/mode self-declares LIVE',
  [...gx.GLOBEX_LAYERS, ...gx.GLOBEX_VERBS, ...gx.GLOBEX_MODES, ...gx.GLOBEX_SELECTOR]
    .every((r) => r.state !== 'LIVE'));
check('delivery + inside-buildings + live NOT_CONNECTED',
  gx.GLOBEX_LAYERS.find((l) => l.id === 'delivery').state === 'NOT_CONNECTED' &&
  gx.GLOBEX_LAYERS.find((l) => l.id === 'inside-buildings').state === 'NOT_CONNECTED' &&
  gx.GLOBEX_MODES.find((m) => m.id === 'mode-live').state === 'NOT_CONNECTED');
check('crypto sphere-only D6', gx.GLOBEX_LAYERS.find((l) => l.id === 'crypto').flatMapPins === 'never');
check('modes: explore/command/relationship/live/free-roam/story/time-travel/cinematic',
  gx.GLOBEX_MODES.map((m) => m.id).join(',') ===
  'mode-explore,mode-command,mode-relationship,mode-live,mode-free-roam,mode-story,mode-time-travel,mode-cinematic');
check('free roam + story labelled SIMULATION',
  gx.GLOBEX_MODES.filter((m) => ['mode-free-roam', 'mode-story'].includes(m.id))
    .every((m) => m.state === 'SIMULATION'));
check('selector complete: place + transport + media',
  ['TRAFFIC', 'BUSINESS', 'CITY', 'TOWN', 'Driving', 'Walking', 'Boat / Ferry',
   'Flight', 'Rail', 'Transit', 'Drone', 'LIVE CAM', 'PICS']
    .every((label) => gx.GLOBEX_SELECTOR.some((s) => s.label === label)));
check('selector routing/traffic/media honest NOT_CONNECTED',
  gx.GLOBEX_SELECTOR.filter((s) => s.group !== 'place' || s.label === 'TRAFFIC')
    .every((s) => s.state === 'NOT_CONNECTED'));
check('command actions: execute DISABLED, consequential need approval',
  gx.GLOBEX_COMMAND_ACTIONS.find((a) => a.id === 'cmd-execute').execution === 'DISABLED' &&
  gx.GLOBEX_EXECUTION_STATE === 'DISABLED' &&
  gx.GLOBEX_COMMAND_ACTIONS.every((a) => a.execution === 'READ_ONLY' || a.requiresOwnerApproval));
check('relationship kinds + provenance gate',
  gx.GLOBEX_RELATIONSHIP_KINDS.length === 12 &&
  gx.relationshipEdgeViolations({ fromKind: 'rel-place', toKind: 'rel-business', relation: 'hosts', provenance: '' })
    .includes('edge-without-provenance') &&
  gx.relationshipEdgeViolations({ fromKind: 'rel-place', toKind: 'rel-business', relation: 'hosts', provenance: 'recorded' })
    .length === 0);
check('GTADWIY spawn/checkpoint registries', gx.GLOBEX_SPAWN_KINDS.length === 5 &&
  gx.GLOBEX_CHECKPOINT_KINDS.length === 5 &&
  gx.GLOBEX_CHECKPOINT_KINDS.every((c) => /real|recorded|governed|demonstrated/i.test(c.earnedBy)));
check('companions canonical STAR + 12 Tribe, STAR he/him',
  gx.GLOBEX_COMPANIONS.length === 13 &&
  gx.GLOBEX_COMPANIONS[0].displayName === 'STAR' &&
  gx.GLOBEX_COMPANIONS[0].pronouns === 'he/him' &&
  gx.GLOBEX_COMPANIONS.slice(1).map((c) => c.displayName).join(',') ===
    'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN');
check('world engine tree ten nodes rooted at real',
  gx.GLOBEX_ENGINE_TREE.length === 10 &&
  gx.GLOBEX_ENGINE_TREE[0].id === 'engine-real' && gx.GLOBEX_ENGINE_TREE[0].parent === null &&
  gx.GLOBEX_ENGINE_TREE.map((n) => n.id).join(',') ===
    'engine-real,engine-digital-twin,engine-crypto,engine-bot,engine-security,engine-earnings,engine-opportunity,engine-real-estate,engine-free-roam,engine-story');
check('unique ids across registries', (() => {
  const ids = [gx.GLOBEX_VERBS, gx.GLOBEX_LAYERS, gx.GLOBEX_MODES, gx.GLOBEX_SELECTOR,
    gx.GLOBEX_COMMAND_ACTIONS, gx.GLOBEX_RELATIONSHIP_KINDS, gx.GLOBEX_SPAWN_KINDS,
    gx.GLOBEX_CHECKPOINT_KINDS, gx.GLOBEX_COMPANIONS, gx.GLOBEX_ENGINE_TREE,
    gx.GLOBEX_LIVE_CLASSES].flat().map((r) => r.id);
  return new Set(ids).size === ids.length;
})());
check('never-fake-work + UNKNOWN never zero', gx.GLOBEX_NEVER_FAKE_WORK.includes('Never fake work') &&
  gx.GLOBEX_NEVER_FAKE_WORK.includes('never zero'));
check('package export + web shim single home',
  pkg.exports['./world-globe-x'] === './src/world-globe-x.ts' &&
  shim.includes("export * from '../packages/knowledge-data/src/world-globe-x'"));
check('doctrine records distinction, layers, honesty table',
  doc.includes('places map') && doc.includes('World Operating System') &&
  doc.includes('Globe 2.0') && doc.includes('Living World Engine') &&
  doc.includes('Honesty table') && doc.includes('Never-fake-work') &&
  doc.includes('51/58') && doc.includes('IndexedDB stays v3'));
check('mobile panel consumes shared contract, 44px floors, mounted',
  panel.includes("packages/knowledge-data/src/world-globe-x") &&
  panel.includes('minHeight: 44') && panel.includes('NOT_CONNECTED') &&
  panel.includes('Execution DISABLED') &&
  globeScreen.includes('WorldGlobeXPanel') && globeScreen.includes("'globex'"));
check('no renamed role bots / no score', !panel.includes('Risk Bot') &&
  !JSON.stringify(gx.GLOBEX_LAYERS).includes('score'));
report();
