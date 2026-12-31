// World-reality sources: registry truth, tap queue, tracker
// categories, Angel coverage register counts/validation.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('world-reality-sources');
const m = await loadBundled('src/world-reality-sources.ts', 'world-reality-sources');
const src = readFileSync(path.join(WORKTREE, 'src/world-reality-sources.ts'), 'utf8');
const S = (id) => m.worldRealitySource(id);

check('8 named sources present, execution disabled, checked files cited',
  m.WORLD_REALITY_SOURCES.length === 8
  && ['mobility-database','mta','opensky','marinetraffic','vesselfinder',
      'google-places','uber-direct','doordash-drive']
    .every(id => S(id) && S(id).canExecute === false && S(id).signupByClaude === false)
  && m.WORLD_REALITY_CAN_EXECUTE === false
  && m.WORLD_REALITY_CHECKED_FILES.join() ===
    'src/global-databases.ts,src/miss-nothing-checklist.ts,src/transport-live-layers.ts');

check('repo-first status: Mobility catalog, MTA wired-predicted, OpenSky catalog/502',
  S('mobility-database').status === 'catalog'
  && S('mobility-database').authClass === 'catalog'
  && /CATALOG_ONLY/.test(S('mobility-database').repoEvidence)
  && S('mta').status === 'wired' && S('mta').authClass === 'keyless'
  && /PREDICTED/.test(S('mta').info) && /not live train positions/.test(S('mta').info)
  && /mta-bus FADED/.test(S('mta').repoEvidence)
  && S('opensky').status === 'catalog'
  && /502/.test(S('opensky').repoEvidence) && /OWED/.test(S('opensky').repoEvidence));

check('MarineTraffic faded paid tap #58; Google Places do-not-get (AVOID)',
  S('marinetraffic').status === 'faded-tap'
  && S('marinetraffic').authClass === 'paid'
  && /tap #58/.test(S('marinetraffic').repoEvidence)
  && S('google-places').status === 'do-not-get'
  && S('google-places').authClass === 'keyed'
  && S('google-places').ownerTapQueue === false
  && /AVOID/.test(S('google-places').repoEvidence));

check('new rows honest: VesselFinder/Uber Direct/DoorDash Drive absent-in-repo, faded, licence UNKNOWN',
  ['vesselfinder','uber-direct','doordash-drive'].every(id =>
    S(id).status === 'faded-tap' && S(id).ownerTapQueue === true
    && /^UNKNOWN/.test(S(id).licence)
    && /NO row in/.test(S(id).repoEvidence))
  && S('uber-direct').authClass === 'partner'
  && S('doordash-drive').authClass === 'partner'
  && /not a public courier/.test(S('uber-direct').info)
  && /not a public courier/.test(S('doordash-drive').info));

check('counts sum: wired1 catalog2 faded-tap4 do-not-get1 = 8; auth classes sum',
  (() => { const c = m.worldRealitySourceCounts();
    return c.total === 8
      && c.byStatus.wired === 1 && c.byStatus.catalog === 2
      && c.byStatus['faded-tap'] === 4 && c.byStatus['do-not-get'] === 1
      && Object.values(c.byStatus).reduce((a, b) => a + b, 0) === c.total
      && Object.values(c.byAuthClass).reduce((a, b) => a + b, 0) === c.total
      && c.ownerTapQueue === 4; })());

check('owner tap queue = exactly the 4 faded keyed/partner/paid rows, no signup',
  m.ownerTapQueueSources().map(s => s.id).join() ===
    'marinetraffic,vesselfinder,uber-direct,doordash-drive'
  && m.ownerTapQueueSources().every(s =>
    ['keyed','partner','paid'].includes(s.authClass)
    && s.signupByClaude === false && /owner/i.test(s.tapStep)));

check('every source has coverage/info/auth/licence/evidence; UNKNOWN never dressed up',
  m.WORLD_REALITY_SOURCES.every(s =>
    s.coverage && s.info && s.authNote && s.licence && s.repoEvidence)
  && ['marinetraffic','vesselfinder','google-places','uber-direct','doordash-drive']
    .every(id => /UNKNOWN/.test(S(id).licence)));

check('source validator: seed clean; keyed-as-wired and faded-not-queued refused',
  m.validateWorldRealitySources().length === 0
  && m.validateWorldRealitySources(
    [{ ...S('marinetraffic'), status: 'wired', ownerTapQueue: false }]).length >= 1
  && m.validateWorldRealitySources(
    [{ ...S('vesselfinder'), ownerTapQueue: false }]).length >= 1
  && m.validateWorldRealitySources(
    [S('mta'), S('mta')]).some(i => /duplicate/.test(i)));

check('10 tracker categories, exact ids, commute/private refused in all',
  m.TRACKER_DISCOVERY_CATEGORIES.length === 10
  && ['trucking','postal','food-grocery','taxi-rideshare','bus-rail',
      'airlines','shipping-fishing','construction-agriculture','utility',
      'emergency-municipal']
    .every(id => m.trackerCategory(id))
  && m.TRACKER_DISCOVERY_CATEGORIES.every(c =>
    c.forbiddenFields.some(f => /commute/i.test(f))
    && (c.publicFeedKinds.length > 0 || c.authorizedFeedKinds.length > 0)
    && /only|never|refused|faded/i.test(c.privacyRule))
  && m.validateTrackerCategories().length === 0);

check('tracker source links resolve; delivery partner-only; transit/air public-known',
  m.TRACKER_DISCOVERY_CATEGORIES.every(c =>
    c.sourceIds.every(id => S(id)))
  && m.trackerCategory('food-grocery').discoveryState === 'AUTHORIZED_ONLY'
  && m.trackerCategory('food-grocery').sourceIds.join() ===
    'uber-direct,doordash-drive,google-places'
  && m.trackerCategory('bus-rail').sourceIds.join() === 'mobility-database,mta'
  && m.trackerCategory('shipping-fishing').sourceIds.join() ===
    'marinetraffic,vesselfinder');

check('Angel seed: all 6 states + 4 geo levels present, counts sum to total',
  (() => { const s = m.angelCoverageSummary();
    return s.total === m.ANGEL_COVERAGE_SEED.length
      && Object.values(s.byState).reduce((a, b) => a + b, 0) === s.total
      && Object.values(s.byLevel).reduce((a, b) => a + b, 0) === s.total
      && ['CONNECTED_LIVE','DISCOVERED','SCHEDULE_ONLY','NO_VERIFIED_FEED',
          'FAILED_OUTDATED','RESTRICTED'].every(k => s.byState[k] >= 1)
      && ['country','state','city','town'].every(k => s.byLevel[k] >= 1)
      && s.connectedLive === s.byState.CONNECTED_LIVE
      && s.gaps === s.byState.NO_VERIFIED_FEED; })());

check('Angel records carry operator/coverage/licence/auth/update/lastVerified',
  m.ANGEL_COVERAGE_SEED.every(r =>
    r.operator && r.coverage && r.licence && r.authClass
    && r.updateCadence && 'lastVerified' in r && r.evidence && r.nextStep)
  && m.coverageForLevel('town').length >= 1
  && m.coverageForLevel('city')[0].state_ === 'CONNECTED_LIVE');

check('Angel honesty: only NYC MTA CONNECTED_LIVE; Digitraffic not overclaimed; gaps UNKNOWN',
  m.ANGEL_COVERAGE_SEED.filter(r => r.state_ === 'CONNECTED_LIVE')
    .map(r => r.id).join() === 'us-ny-nyc-mta-bus-rail'
  && m.ANGEL_COVERAGE_SEED.find(r => r.id === 'fi-country-digitraffic-ais')
    .state_ === 'DISCOVERED'
  && m.ANGEL_COVERAGE_SEED.filter(r => r.state_ === 'NO_VERIFIED_FEED')
    .every(r => r.operator === 'UNKNOWN' && r.lastVerified === null
      && r.sourceId === null));

check('Angel validator: seed clean; undated CONNECTED_LIVE / bad hierarchy / future date refused',
  m.validateAngelCoverage().length === 0
  && m.validateWorldReality().length === 0
  && (() => { const live = m.ANGEL_COVERAGE_SEED
      .find(r => r.state_ === 'CONNECTED_LIVE');
    return m.validateAngelCoverage([{ ...live, lastVerified: null }]).length >= 1
      && m.validateAngelCoverage([{ ...live, level: 'town', town: null }]).length >= 1
      && m.validateAngelCoverage([{ ...live, lastVerified: '2027-01-01' }]).length >= 1
      && m.validateAngelCoverage([{ ...live, operator: 'UNKNOWN' }]).length >= 1; })());

check('empty register summary is honest zero, parts still sum',
  (() => { const s = m.angelCoverageSummary([]);
    return s.total === 0 && s.connectedLive === 0 && s.gaps === 0
      && Object.values(s.byState).reduce((a, b) => a + b, 0) === 0; })());

check('no execution/signup/fetch machinery in module source',
  !/fetch\(|XMLHttpRequest|CAN_EXECUTE = true|signupByClaude: true/.test(src)
  && /CAN_EXECUTE=false/.test(src));

finish(report());
