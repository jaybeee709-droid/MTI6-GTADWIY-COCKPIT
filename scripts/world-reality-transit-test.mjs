// World Reality transit authorities worldwide: Mobility Database
// index leg + 55 named authorities, honest wired/catalog/faded/gap
// + auth counts, coverage register, keyed tap queue, MTI6 design
// law, normalization contract. Pattern: world-reality-vehicles-test.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('world-reality-transit');
const m = await loadBundled('src/world-reality-transit.ts', 'world-reality-transit');
const src = readFileSync(path.join(WORKTREE, 'src/world-reality-transit.ts'), 'utf8');
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const ids = m.TRANSIT_AUTHORITIES.map(a => a.id);

check('56 rows = 1 index + 55 authorities, unique, CAN_EXECUTE=false',
  m.TRANSIT_AUTHORITIES.length === 56
  && new Set(ids).size === 56
  && m.TRANSIT_AUTHORITIES.filter(a => a.kind === 'INDEX').length === 1
  && m.CAN_EXECUTE === false
  && m.WORLD_REALITY_TRANSIT_CAN_EXECUTE === false);

check('owner-named authorities all present, slash pairs split',
  ['mta-nyc', 'nj-transit', 'septa', 'mbta', 'cta', 'la-metro',
    'sfmta', 'bart', 'king-county-metro', 'ttc', 'translink-vancouver',
    'stm', 'mexico-city', 'tfl', 'ratp', 'idfm', 'bvg', 'vbb',
    'wiener-linien', 'tmb', 'atm-milan', 'gvb', 'sl-stockholm',
    'hsl-helsinki', 'dsb', 'sbb', 'ns', 'irish-rail', 'busconnects',
    'emt-madrid', 'tokyo-metro', 'toei', 'seoul-metro', 'hk-mtr',
    'singapore-lta', 'taipei-metro', 'delhi-metro', 'bmtc', 'best',
    'transjakarta', 'bangkok-bma', 'transport-for-nsw', 'ptv-melbourne',
    'translink-brisbane', 'at-auckland', 'sptrans', 'transmilenio',
    'metro-santiago', 'subte-buenos-aires', 'metropolitano-lima',
    'myciti', 'gautrain', 'lamata', 'nairobi-nms', 'cairo-metro',
    'mobility-database'].every(id => ids.includes(id))
  && m.transitAuthority('nope') === null);

check('counts sum: status 1/1/54/0, auth 2/0/54, regions 1/13/17/11/4/5/5',
  (() => { const c = m.transitCounts();
    return c.registryTotal === 56 && c.authorities === 55
      && c.indexLegs === 1
      && c.byStatus.wired === 1 && c.byStatus.catalog === 1
      && c.byStatus.faded === 54 && c.byStatus.gap === 0
      && sum(c.byStatus) === 56
      && c.byAuth.keyless === 2 && c.byAuth.keyed === 0
      && c.byAuth.UNKNOWN === 54 && sum(c.byAuth) === 56
      && c.byRegion.GLOBAL === 1 && c.byRegion.NORTH_AMERICA === 13
      && c.byRegion.EUROPE === 17 && c.byRegion.ASIA === 11
      && c.byRegion.OCEANIA === 4 && c.byRegion.SOUTH_AMERICA === 5
      && c.byRegion.AFRICA === 5 && sum(c.byRegion) === 56
      && c.canPaintObserved === 0; })());

check('repo-first reuse: transport-live-layers imported, feed ids resolve',
  src.includes("from './transport-live-layers'")
  && src.includes('agencyFeed')
  && ['mta-nyc', 'tfl', 'mobility-database'].every(id =>
    m.transitAuthority(id).repoFeedId !== null)
  && m.TRANSIT_AUTHORITIES.filter(a => a.repoFeedId).length === 3);

check('MTA wired predicted-arrival only; Mobility catalog-only; TfL faded',
  (() => { const mta = m.transitAuthority('mta-nyc');
    const idx = m.transitAuthority('mobility-database');
    const tfl = m.transitAuthority('tfl');
    return mta.status === 'wired' && mta.auth === 'keyless'
      && mta.positionTruth === 'PREDICTED_ARRIVAL'
      && mta.gatewayRef === 'mta.gtfsRt' && !mta.canPaintObserved
      && mta.verifiedFeedKinds.join() === 'GTFS,GTFS-RT'
      && idx.status === 'catalog' && idx.positionTruth === 'CATALOG_ONLY'
      && idx.licence.includes('CC0')
      && tfl.status === 'faded' && tfl.auth === 'UNKNOWN'
      && tfl.ownerTapQueue && tfl.positionTruth === 'NO_DATA'; })());

check('every faded row: UNKNOWN auth+licence, NO_DATA endpoint, inert, tap queue',
  m.TRANSIT_AUTHORITIES.filter(a => a.status === 'faded').every(a =>
    a.auth === 'UNKNOWN' && a.licence.startsWith('UNKNOWN')
    && a.endpoint === 'NO_DATA' && a.gatewayRef === 'NO_DATA'
    && a.positionTruth === 'NO_DATA' && !a.canPaintObserved
    && a.verifiedFeedKinds.length === 0
    && a.candidateFeedKinds.join() === 'GTFS,GTFS-RT,API'
    && a.ownerTapQueue && a.signupByClaude === false
    && a.canExecute === false && a.tapStep.length > 0));

check('every row: country/city/modes/feed kinds, no invented endpoint',
  m.TRANSIT_AUTHORITIES.every(a => a.country && a.city
    && a.modes.length >= 1 && a.candidateFeedKinds.length >= 1
    && a.endpoint === 'NO_DATA' && a.evidence.length > 0)
  && !/https?:\/\//.test(src));

check('tap queue: 55 = 54 faded + MTA Bus leg, verify-first, no Muse signup',
  m.TRANSIT_TAP_QUEUE.length === 55
  && m.TRANSIT_TAP_QUEUE.filter(q => q.id === 'tap:mta-bus').length === 1
  && m.TRANSIT_TAP_QUEUE.every(q => q.signupByClaude === false
    && q.canExecute === false && q.steps.length === 4
    && q.steps[0].includes('Mobility Database')
    && q.steps[2].includes('secure box'))
  && new Set(m.TRANSIT_TAP_QUEUE.map(q => q.authorityId)).size === 55);

check('coverage register: places + 6 gap scopes, each authority once, sums',
  (() => { const rows = m.transitCoverageRegister();
    const c = m.transitCounts();
    const covered = rows.flatMap(r => r.authorityIds);
    return sum(c.coverageByStatus) === c.coverageTotal
      && c.coverageTotal === rows.length
      && c.coverageByStatus.gap === 6
      && c.coverageByStatus.wired === 1
      && covered.length === 55 && new Set(covered).size === 55
      && rows.find(r => r.place === 'San Francisco Bay Area')
        .authorityIds.join() === 'sfmta,bart'
      && rows.find(r => r.place === 'Paris')
        .authorityIds.join() === 'ratp,idfm'
      && rows.find(r => r.place === 'Tokyo')
        .authorityIds.join() === 'tokyo-metro,toei'
      && rows.filter(r => r.status === 'gap')
        .every(r => r.authorityIds.length === 0
          && r.truthNote.includes('NO_DATA')); })());

check('design law: MTI6 black/navy/electric-blue/cyan, no provider UI/branding',
  (() => { const d = m.MTI6_TRANSIT_DESIGN_LAW;
    return d.background === '#050505' && d.navySurface === '#081120'
      && d.accentElectricBlue === '#00B7FF' && d.highlightCyan === '#33CFFF'
      && d.detailSurface.includes('pop-up')
      && d.providerUiCopied === false
      && d.providerMapStyleCopied === false
      && d.providerBrandingBeyondAttribution === false
      && d.attributionShown === true
      && d.brightOnlyWhenWired === true
      && d.fadedReadableAndInert === true
      && d.tapExplainsWhatTurnsItOn === true
      && d.predictedArrivalNeverPaintedAsPosition === true; })());

check('panel: MTA bright, faded readable-inert, fields + tap explains',
  (() => { const mta = m.transitAuthorityPanel('mta-nyc');
    const tfl = m.transitAuthorityPanel('tfl');
    const field = (p, s, k) => p.sections.find(x => x.id === s)
      ?.fields.find(f => f.key === k)?.value;
    return mta.bright === true && tfl.bright === false
      && mta.sections.map(s => s.id).join() === 'identity,service,truth,source'
      && field(mta, 'truth', 'positionTruth') === 'PREDICTED_ARRIVAL'
      && field(tfl, 'source', 'auth') === 'UNKNOWN'
      && field(tfl, 'service', 'verifiedFeedKinds') === 'NO_DATA'
      && field(tfl, 'truth', 'endpoint') === 'NO_DATA'
      && tfl.tapExplains.includes('secure box')
      && tfl.selectable === true && tfl.canExecute === false
      && tfl.design.providerUiCopied === false
      && m.transitAuthorityPanel('nope') === null; })());

const NOW = 2_000_000;
check('normalize: MTA predicted arrival keeps truth, position stripped',
  (() => { const r = m.normalizeTransitRecord('mta-nyc', {
      kind: 'TRANSIT_ARRIVAL', tripId: 'T1', mode: 'metro',
      routeName: 'A', stopName: 'Example St',
      truth: 'PREDICTED_ARRIVAL', observedAtMs: NOW - 10_000,
      lat: 40.7, lon: -74, driverName: 'SECRET DRIVER',
    }, NOW);
    return r.truth === 'PREDICTED_ARRIVAL' && r.position === null
      && r.paintable === false
      && r.entityId === 'transit:mta-nyc:TRANSIT_ARRIVAL:T1'
      && r.routePublicName === 'A' && r.mode === 'metro'
      && r.attribution.includes('Metropolitan Transportation Authority')
      && !JSON.stringify(r).includes('SECRET DRIVER')
      && r.strippedFields.includes('driverName')
      && r.strippedFields.includes('position')
      && r.design.accentElectricBlue === '#00B7FF'
      && r.canExecute === false; })());

check('normalize downgrades: faded live claim, catalog claim, MTA observed claim',
  (() => { const faded = m.normalizeTransitRecord('seoul-metro', {
      kind: 'TRANSIT_VEHICLE', vehicleId: 'V1', mode: 'metro',
      truth: 'OBSERVED_POSITION', observedAtMs: NOW - 5_000,
      lat: 37.5, lon: 127, plate: 'SECRETPLATE',
    }, NOW);
    const catalog = m.normalizeTransitRecord('mobility-database', {
      kind: 'TRANSIT_ROUTE', routeId: 'R1',
      truth: 'OBSERVED_POSITION', observedAtMs: NOW - 5_000,
      lat: 1, lon: 2,
    }, NOW);
    const mtaObs = m.normalizeTransitRecord('mta-nyc', {
      kind: 'TRANSIT_VEHICLE', vehicleId: 'V2',
      truth: 'OBSERVED_POSITION', observedAtMs: NOW - 5_000,
      lat: 40.7, lon: -74,
    }, NOW);
    return faded.truth === 'NO_DATA' && faded.position === null
      && !faded.paintable
      && !JSON.stringify(faded).includes('SECRETPLATE')
      && catalog.truth === 'CATALOG_ONLY' && !catalog.paintable
      && mtaObs.truth === 'NO_DATA' && mtaObs.position === null
      && !mtaObs.paintable; })());

check('normalize refuses unknown authority/kind; contract strips private fields',
  m.normalizeTransitRecord('nope', { kind: 'TRANSIT_STOP' }, NOW) === null
  && m.normalizeTransitRecord('tfl', { kind: 'HOVERCRAFT' }, NOW) === null
  && m.normalizeTransitRecord('tfl', null, NOW) === null
  && m.TRANSIT_NORMALIZATION_CONTRACT.providerUiCrosses === false
  && m.TRANSIT_NORMALIZATION_CONTRACT.canExecute === false
  && ['driver', 'passenger', 'plate', 'payment'].every(k =>
    m.TRANSIT_NORMALIZATION_CONTRACT.strippedAlways.includes(k))
  && m.TRANSIT_ENTITY_KINDS.length === 6);

check('violations empty; no execution/signup surface in source',
  m.worldRealityTransitViolations().length === 0
  && !/CAN_EXECUTE\s*=\s*true/.test(src)
  && !/signupByClaude:\s*true/.test(src)
  && src.includes('MTA is the EXAMPLE CLASS'));
finish(report);
