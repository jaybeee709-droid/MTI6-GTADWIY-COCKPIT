// Property Discovery + Discovery/Roam World (2026-12-13).
// Run: node scripts/property-discovery-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/property-discovery.ts', 'property-discovery');
const { check, report } = makeChecks('Property Discovery + Discovery/Roam');

check('honesty guard clean', m.propertyDiscoveryHonestyViolations().length === 0,
  m.propertyDiscoveryHonestyViolations().join(','));
check('registries start empty honest', m.PROPERTY_CANDIDATES.length === 0 && m.PROPERTY_ANALYSES.length === 0);
check('statuses incl WATCHLIST', m.PROPERTY_STATUSES.includes('WATCHLIST') && m.PROPERTY_STATUSES.length === 8);

const shell = m.newCandidate({ id: 'c1', recordedBy: 'JUDAH', provenance: 'Daniel note 2026-12-13' });
check('shell UNKNOWN fields, no images, WATCHLIST',
  shell.ok && m.fieldLabel(shell.candidate.price) === 'UNKNOWN' &&
  m.fieldLabel(shell.candidate.address) === 'UNKNOWN' &&
  shell.candidate.images.length === 0 && shell.candidate.status === 'WATCHLIST');
check('non-canonical recorder refused', !m.newCandidate({ id: 'x', recordedBy: 'ResearchBot', provenance: 'p' }).ok);
check('no provenance refused', !m.newCandidate({ id: 'x', recordedBy: 'STAR', provenance: '' }).ok);
const filled = m.withSourcedField(shell.candidate, 'county', 'Recorded County', 'county parcel portal 2026-12-13');
check('sourced field fills, stays UNVERIFIED', filled.ok && filled.candidate.county.value === 'Recorded County' && filled.candidate.county.truthState === 'UNVERIFIED');
check('unsourced field refused stays UNKNOWN',
  !m.withSourcedField(shell.candidate, 'price', 1000, '').ok &&
  m.fieldLabel(m.withSourcedField(shell.candidate, 'price', 1000, '').candidate.price) === 'UNKNOWN');
check('negative price refused', !m.withSourcedField(shell.candidate, 'price', -5, 'src').ok);

check('11 suitability dims exact', m.SUITABILITY_DIMENSIONS.join('|') ===
  'Property|Water|Build|Agriculture|Fish|Warehouse|Manufacturing|Expansion|Security|Future Value|Overall');
check('sheet all UNKNOWN', m.emptySuitabilitySheet().every((s) => s.band === 'UNKNOWN'));
check('band without evidence refused',
  !m.assessSuitability({ dimension: 'Water', band: 'STRONG_FIT', evidence: [], provenance: null, assessedBy: 'STAR' }).ok);
check('band with evidence ok',
  m.assessSuitability({ dimension: 'Water', band: 'GOOD_FIT', evidence: ['well record ref'], provenance: 'state water db 2026-12-13', assessedBy: 'LEVI' }).ok);

check('phases 1-11 exact labels', m.ACQUISITION_PHASES.map((p) => p.label).join('>') ===
  'Research States>Research Counties>Research Towns>Research Properties>Top 100>Top 50>Top 25>Top 10>Top 5>Final>Purchase');
check('bots research 1-9, Final/Purchase Daniel only',
  [1,2,3,4,5,6,7,8,9].every((n) => m.botMayAdvanceTo(n)) && !m.botMayAdvanceTo(10) && !m.botMayAdvanceTo(11));

check('12 analysis kinds', m.ANALYSIS_KINDS.length === 12 &&
  ['candidate','watchlist','price','county','infrastructure','tax','internet','water','utility','development','growth','risk']
    .every((k) => m.ANALYSIS_KINDS.includes(k)));
check('analysis needs evidence+provenance+canonical',
  !m.recordAnalysis({ id:'a1', kind:'tax', subjectId:'c1', summary:'s', evidence:[], provenance:'', recordedBy:'STAR', truthState:'UNVERIFIED', recordedAt:'2026-12-13' }).ok &&
  m.recordAnalysis({ id:'a1', kind:'tax', subjectId:'c1', summary:'recorded', evidence:['county tax page'], provenance:'county 2026-12-13', recordedBy:'GAD', assignmentRole:'Research', truthState:'UNVERIFIED', recordedAt:'2026-12-13' }).ok);

const crit = Array.from({length:15},(_,i)=>({ id:`r${i}`, label:`req ${i}`,
  state: i<11?'MATCH':(i<13?'NO_MATCH':'UNKNOWN'),
  evidence: i<13?['recorded ref']:[], provenance: i<13?'owner criteria 2026-12-13':null }));
const cm = m.criteriaMatch(crit);
check('11 of 15 only when recorded', cm.matched === 11 && cm.recorded === 13 && cm.label.includes('11 of 15'));
check('unrecorded criteria UNKNOWN label', m.criteriaMatch(crit.map((c)=>({...c,state:'UNKNOWN',evidence:[],provenance:null}))).label.startsWith('UNKNOWN'));
check('match without evidence not counted',
  m.criteriaMatch([{id:'a',label:'x',state:'MATCH',evidence:[],provenance:null}]).matched === 0);
check('ranking by recorded match', m.rankByRecordedMatch([{criteria:crit.slice(0,2)},{criteria:crit}])[0].criteria.length === 15);

let r = m.applyRoamCommand(m.initialRoamState(), { kind:'show-place', target:'Crystal River' });
check('show Crystal River simulation+NOT_CONNECTED+STAR',
  r.state.placeLabel === 'Crystal River' && r.state.reality === 'SIMULATION' &&
  r.state.provider === 'NOT_CONNECTED' && r.narration.includes('STAR'));
r = m.applyRoamCommand(r.state, { kind:'spawn-vehicle', vehicle:'ATV' });
check('spawn ATV', r.state.vehicle === 'ATV');
r = m.applyRoamCommand(r.state, { kind:'switch-mode', mode:'flying' });
check('switch flying, STAR continuous', r.state.mode === 'flying' && r.state.starConversation === 'CONTINUOUS');
for (const kind of ['walk-road','turn-left','turn-right','continue-mile','explore-area','show-candidate-land','show-nearby'])
  check(`roam ${kind} narrates simulation`, m.applyRoamCommand(r.state,{kind}).narration.includes('SIMULATION'));
check('nearby NO_DATA when unrecorded', m.applyRoamCommand(r.state,{kind:'nearby-businesses'}).nearby.state === 'NO_DATA');
check('nearby recorded only', m.applyRoamCommand(r.state,{kind:'nearby-farms'},{farms:['Recorded Farm']}).nearby.farms.length === 1);
check('vehicles exact 7', m.VEHICLES.join(',') === 'bicycle,motorcycle,truck,car,ATV,drone,helicopter');
check('modes exact 5', m.ROAM_MODES.join(',') === 'flying,driving,riding,walking,roam');

check('no coords no pin / NO_PINS', m.propertyPin(shell.candidate) === null && m.propertyMapSummary([]).state === 'NO_PINS');
check('recorded coords+provenance pins',
  m.propertyPin({ ...shell.candidate, lat: 28, lon: -82, coordinateProvenance: 'county parcel 2026-12-13' })?.lat === 28);
check('coords without provenance no pin', m.propertyPin({ ...shell.candidate, lat: 28, lon: -82 }) === null);
const map = m.propertyMapSummary([]);
check('map seam master/earnings-filter/crypto-separate',
  map.mapKind === 'master-world-map' && map.earningsIsFilter && map.cryptoGlobeSeparate);

const src = readFileSync('packages/knowledge-data/src/property-discovery.ts','utf8');
check('no numeric score field', !/score\s*[:=]\s*number|0-100 score(?! anywhere)/.test(src.replace('never a 0-100 numeric score','').replace('No 0–100','')));
check('shim + export wired',
  readFileSync('src/property-discovery.ts','utf8').includes('packages/knowledge-data/src/property-discovery') &&
  JSON.parse(readFileSync('packages/knowledge-data/package.json','utf8')).exports['./property-discovery'] === './src/property-discovery.ts');
check('doc present', readFileSync('docs/PROPERTY-DISCOVERY.md','utf8').includes('Purchase (Daniel only)'));

finish(report);
