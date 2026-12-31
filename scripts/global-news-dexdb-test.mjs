/* Lane H Global News + DEX/CEX database test (2026-12-30).
 * Bundles src/global-news-dexdb.ts with esbuild and exercises the
 * real functions: news record normalization/filter/claim/licence
 * law, 20-entity schema under canonical 28/60 + Lane D 35 areas,
 * relations graph connectivity, no-false-location law.
 * No fetch, no key, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'ok' : 'FAIL'} - ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/global-news-dexdb.ts`, 'utf8');
const bundle = buildSync({
  entryPoints: [`${root}src/global-news-dexdb.ts`],
  bundle: true, format: 'esm', write: false,
}).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);

// --- Honesty constants / no execution surface ---
check('CAN_EXECUTE false, WIRED false, date pinned',
  m.GLOBAL_NEWS_DEXDB_CAN_EXECUTE === false
  && m.GLOBAL_NEWS_DEXDB_WIRED === false
  && m.GLOBAL_NEWS_DEXDB_DATE === '2026-12-30');
check('no fetch/signing/key code in module',
  !/\bfetch\(|XMLHttpRequest|sendTransaction|signTransaction|privateKey|mnemonic|api[_-]?key/i.test(src));
check('imports canonical core + Lane D areas (not index)',
  src.includes("from './encyclopedia-core'")
  && src.includes("from './dex-cex-operational-areas'")
  && !src.includes('encyclopedia-index'));
check('schema validator clean', m.globalNewsDexDbProblems().length === 0,
  m.globalNewsDexDbProblems().join('; '));

// --- News audit: already-in cited, statuses honest ---
const audit = Object.fromEntries(m.NEWS_MODULE_AUDIT.map((a) => [a.id, a]));
check('news audit 8 rows', m.NEWS_MODULE_AUDIT.length === 8,
  String(m.NEWS_MODULE_AUDIT.length));
check('Guardian KEY_STORED_UNTESTED (stored != connected)',
  audit.guardian.status === 'KEY_STORED_UNTESTED'
  && audit.guardian.note.includes('not connected'));
check('GNews + MediaStack tap queue NOT_CONNECTED',
  audit.gnews.status === 'TAP_QUEUE_NOT_CONNECTED'
  && audit.mediastack.status === 'TAP_QUEUE_NOT_CONNECTED');
check('local-news + town-media already-in keyless; NewsAPI SKIP',
  audit['local-news-chain'].status === 'ALREADY_IN_KEYLESS'
  && audit['town-media'].status === 'ALREADY_IN_KEYLESS'
  && audit.newsapi.status === 'SKIP');
check('news seed empty (NO_DATA, nothing invented)',
  m.GLOBAL_NEWS_RECORDS.length === 0);
check('subjects taxonomy 16', m.NEWS_SUBJECTS.length === 16);

// --- News record model: defaults are the safe ones ---
const bare = m.normalizeNewsRecord({
  id: 'n1', headline: 'Example headline', url: 'https://example.com/a',
  sourceId: 'gdelt', sourceName: 'Example Wire',
  fullText: 'should be dropped: no licence',
});
check('normalize defaults UNVERIFIED + UNKNOWN licence + geo NONE',
  bare.claimStatus === 'UNVERIFIED'
  && bare.licence.mode === 'UNKNOWN_LINK_OUT_ONLY'
  && bare.geo.precision === 'NONE' && bare.geo.countryCode === null
  && bare.language === null && bare.publishedAt === null
  && bare.canExecute === false);
check('full text dropped without licence', bare.fullText === null);
check('bare record validates clean', m.newsRecordProblems(bare).length === 0,
  m.newsRecordProblems(bare).join('; '));

const licensed = m.normalizeNewsRecord({
  id: 'n2', headline: 'Licensed piece', url: 'https://example.com/b',
  sourceId: 'guardian', sourceName: 'The Guardian', language: 'en',
  publishedAt: '2026-12-30T12:00:00Z', subjects: ['politics'],
  geo: { countryCode: 'GB', countryName: 'United Kingdom', city: 'London',
    precision: 'CITY', basis: 'ABOUT_PLACE', evidence: 'feed section tag' },
  licence: { mode: 'LICENSED_FULL_TEXT', licenceName: 'Guardian Open Licence' },
  fullText: 'licensed body',
  claimStatus: 'CORROBORATED',
  corroboration: { independentSourceCount: 3,
    corroboratingUrls: ['https://example.org/c'], assessedAt: '2026-12-30T13:00:00Z',
    assessor: 'owner' },
});
check('licensed full text kept + corroborated validates clean',
  licensed.fullText === 'licensed body'
  && m.newsRecordProblems(licensed).length === 0,
  m.newsRecordProblems(licensed).join('; '));

// --- Claim-status law: corroboration/dispute need evidence ---
const fakeCorr = { ...bare, id: 'n3', claimStatus: 'CORROBORATED' };
check('CORROBORATED without >=2 independent sources rejected',
  m.newsRecordProblems(fakeCorr).some((p) => p.includes('CORROBORATED')));
const fakeDispute = { ...bare, id: 'n4', claimStatus: 'DISPUTED' };
check('DISPUTED without disputing urls rejected',
  m.newsRecordProblems(fakeDispute).some((p) => p.includes('DISPUTED')));
const noSource = { ...bare, id: 'n5',
  source: { ...bare.source, sourceName: '' } };
check('missing source attribution rejected',
  m.newsRecordProblems(noSource).some((p) => p.includes('attribution')));
const smuggled = { ...bare, id: 'n6', fullText: 'unlicensed body' };
check('smuggled full text rejected',
  m.newsRecordProblems(smuggled).some((p) => p.includes('full text')));
check('claim labels never say verified fact',
  ['UNVERIFIED', 'CORROBORATED', 'DISPUTED']
    .every((s) => !/verified fact/i.test(m.newsClaimLabel(s)))
  && m.NEWS_IS_NOT_VERIFIED_FACT.includes('not a verified fact'));

// --- Filter model: country/city/subject/source/language/time ---
const bronx = m.normalizeNewsRecord({
  id: 'n7', headline: 'Bronx story', url: 'https://example.com/bronx',
  sourceId: 'rss:bxtimes', sourceName: 'Bronx Times', language: 'en',
  publishedAt: '2026-12-29T09:00:00Z', subjects: ['local-government'],
  geo: { countryCode: 'US', countryName: 'United States', admin1: 'New York',
    city: 'Bronx', precision: 'CITY', basis: 'ABOUT_PLACE', evidence: 'local feed' },
});
const set = [bare, licensed, bronx];
check('filter by country', m.filterNews(set, { countryCode: 'us' }).length === 1
  && m.filterNews(set, { countryCode: 'GB' })[0].id === 'n2');
check('filter by city (case-insensitive)',
  m.filterNews(set, { city: 'bronx' }).length === 1);
check('filter by subject + source + language',
  m.filterNews(set, { subject: 'politics' }).length === 1
  && m.filterNews(set, { sourceId: 'gdelt' }).length === 1
  && m.filterNews(set, { language: 'en' }).length === 2);
check('filter by claim status',
  m.filterNews(set, { claimStatus: 'UNVERIFIED' }).length === 2);
check('time filter excludes UNKNOWN time (never wildcard)',
  m.filterNews(set, { publishedFrom: '2026-12-30T00:00:00Z' }).length === 1
  && m.filterNews(set, { publishedTo: '2026-12-29T23:59:59Z' }).length === 1);
check('unknown geo never matches country filter',
  m.filterNews([bare], { countryCode: 'US' }).length === 0);
const counts = m.newsCounts(set);
check('derived news counts sum + unknowns named',
  counts.total === 3 && counts.unknownGeo === 1 && counts.unknownTime === 1
  && counts.fullTextStored === 1
  && Object.values(counts.byClaimStatus).reduce((a, b) => a + b, 0) === 3);

// --- DEX/CEX database: 20 entity types, graph, location law ---
const EXPECTED = ['network', 'token', 'exchange', 'dex-venue', 'pool', 'pair',
  'strategy', 'bot', 'risk', 'incident', 'oracle', 'bridge', 'validator',
  'miner', 'governance', 'insurance', 'rwa', 'nft', 'identity', 'portfolio'];
check('exactly the 20 entity types, in order',
  m.DEXDB_ENTITY_TYPES.join(',') === EXPECTED.join(',')
  && m.DEXDB_ENTITY_SPECS.map((s) => s.type).join(',') === EXPECTED.join(','));
check('every type faded/inert/NOT_CONNECTED/canExecute false',
  m.DEXDB_ENTITY_SPECS.every((s) => s.state === 'NOT_CONNECTED'
    && s.faded && s.inert && s.canExecute === false));
check('every type cites already-in + identity fields + >=2 relations',
  m.DEXDB_ENTITY_SPECS.every((s) => s.alreadyIn && s.identityFields.length > 0
    && s.relations.length >= 2));
const summary = m.globalNewsDexDbSummary();
check('summary: 20 types, relation edges derived',
  summary.dexdb.entityTypes === 20
  && summary.dexdb.relationEdges
    === m.DEXDB_ENTITY_SPECS.reduce((n, s) => n + s.relations.length, 0)
  && summary.dexdb.relationEdges >= 60,
  String(summary.dexdb.relationEdges));
check('location policies partition the 20 types',
  summary.dexdb.noLocationTypes + summary.dexdb.hqOnlyIfEvidenced
    + summary.dexdb.physicalAssetOnlyIfEvidenced
    + summary.dexdb.operatorDeclaredOnly === 20,
  JSON.stringify(summary.dexdb));
check('decentralized majority has NO location; HQ only exchange+insurance',
  summary.dexdb.noLocationTypes === 15
  && m.DEXDB_ENTITY_SPECS.filter((s) => s.locationPolicy === 'HQ_ONLY_IF_EVIDENCED')
    .map((s) => s.type).join(',') === 'exchange,insurance'
  && m.DEXDB_ENTITY_SPECS.find((s) => s.type === 'rwa').locationPolicy
    === 'PHYSICAL_ASSET_ONLY_IF_EVIDENCED'
  && m.DEXDB_ENTITY_SPECS.filter((s) => s.locationPolicy === 'OPERATOR_DECLARED_ONLY')
    .map((s) => s.type).join(',') === 'validator,miner');
check('taxonomy gaps honest (no-major types named DISCOVERED)',
  summary.dexdb.typesWithCanonicalMajor + summary.dexdb.typesWithTaxonomyGap === 20
  && m.DEXDB_ENTITY_SPECS.filter((s) => s.majorIds.length === 0)
    .every((s) => s.gap.startsWith('DISCOVERED gap')),
  JSON.stringify(summary.dexdb));
check('relations graph connected (all 20 reachable from network)',
  (() => {
    const seen = new Set(['network']); const queue = ['network'];
    while (queue.length) for (const n of m.dexDbNeighbours(queue.pop()))
      if (!seen.has(n)) { seen.add(n); queue.push(n); }
    return seen.size === 20;
  })());
check('entity seed empty (schema only, NO_DATA)',
  m.DEXDB_ENTITY_RECORDS.length === 0 && summary.dexdb.seededRecords === 0
  && summary.wired === 0 && summary.canExecute === false);

// --- Entity record law on fixtures ---
const ent = (over) => ({
  id: 'e1', type: 'dex-venue', name: 'Example DEX', truthState: 'DISCOVERED',
  location: null, relations: [], state: 'NOT_CONNECTED',
  faded: true, inert: true, canExecute: false, ...over,
});
check('decentralized entity with null location validates clean',
  m.dexDbEntityProblems(ent({})).length === 0);
check('false physical location for DEX rejected',
  m.dexDbEntityProblems(ent({ location: { kind: 'HQ', countryCode: 'US',
    city: 'New York', evidenceUrl: 'https://example.com/hq',
    evidenceDate: '2026-12-30' } }))
    .some((p) => p.includes('decentralized')));
check('CEX HQ without evidence rejected; with evidence clean',
  m.dexDbEntityProblems(ent({ type: 'exchange', location: { kind: 'HQ',
    countryCode: 'US', city: null, evidenceUrl: 'http://insecure.example',
    evidenceDate: '' } })).some((p) => p.includes('evidence'))
  && m.dexDbEntityProblems(ent({ type: 'exchange', location: { kind: 'HQ',
    countryCode: 'US', city: null, evidenceUrl: 'https://example.com/hq',
    evidenceDate: '2026-12-30' } })).length === 0);
check('validator location must be operator-declared kind',
  m.dexDbEntityProblems(ent({ type: 'validator', location: { kind: 'HQ',
    countryCode: 'DE', city: null, evidenceUrl: 'https://example.com/v',
    evidenceDate: '2026-12-30' } })).some((p) => p.includes('OPERATOR_DECLARED')));
const graph = [
  ent({ id: 'net1', type: 'network', name: 'Example Chain' }),
  ent({ id: 'tok1', type: 'token', name: 'Example Token',
    relations: [{ relation: 'issued_on', toType: 'network', toId: 'net1',
      evidence: 'contract deployment record' }] }),
];
check('well-formed graph validates clean',
  m.dexDbGraphProblems(graph).length === 0,
  m.dexDbGraphProblems(graph).join('; '));
check('dangling relation target rejected',
  m.dexDbGraphProblems([graph[1]]).some((p) => p.includes('dangling')));
check('off-schema relation rejected',
  m.dexDbEntityProblems(ent({ relations: [{ relation: 'issued_on',
    toType: 'network', toId: 'net1', evidence: 'x' }] }))
    .some((p) => p.includes('not in schema')));

// --- Doc exists and states the laws ---
const doc = readFileSync(`${root}docs/GLOBAL-NEWS-DEXDB-2026-12-30.md`, 'utf8');
check('doc states news!=verified fact + no-false-location + NOT_CONNECTED',
  /not a verified fact/i.test(doc) && /no.false.location/i.test(doc)
  && doc.includes('NOT_CONNECTED') && doc.includes('KEY_STORED_UNTESTED')
  && doc.includes('canExecute'));

console.log(`\nglobal-news-dexdb: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
