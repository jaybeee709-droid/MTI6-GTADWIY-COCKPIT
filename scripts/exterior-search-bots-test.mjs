// Exterior/interior search-bot workflow per town (Lane B, 2026-12-30).
// Run: node scripts/exterior-search-bots-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/exterior-search-bots.ts', 'exterior-search-bots');
const { check, report } = makeChecks('Exterior/Interior Search Bots');
const TODAY = '2026-12-30';

/* ---- honesty + law of the search ---- */
check('honesty guard clean', m.exteriorSearchHonestyViolations().length === 0,
  m.exteriorSearchHonestyViolations().join(','));
check('CAN_EXECUTE false', m.EXTERIOR_SEARCH_CAN_EXECUTE === false);
check('fact allowlist exact', m.ALLOWED_FACT_FIELDS.join('|') === 'address|beds|baths|sqft|yearBuilt');
check('no scraping/bypass access modes',
  !m.ALLOWED_ACCESS_MODES.some((a) => /scrap|bypass|captcha/i.test(a)));
check('platform media link-out only in both plans',
  ['exterior', 'interior'].every((s) => m.SOURCE_PLAN[s]
    .filter((e) => e.sourceClass === 'property-platform')
    .every((e) => e.mediaUse === 'LINK_OUT_ONLY' && e.termsCheck === 'MUST_CHECK_BEFORE_USE')));
check('official open data searched first',
  m.SOURCE_PLAN.exterior[0].sourceClass === 'official-open-data'
  && m.SOURCE_PLAN.interior[0].sourceClass === 'official-open-data');
check('prohibitions name terms/login/paywall/captcha + private residence',
  /terms/.test(m.SEARCH_PROHIBITIONS.join(' '))
  && /login, paywall, or captcha/.test(m.SEARCH_PROHIBITIONS.join(' '))
  && /Private residence/.test(m.SEARCH_PROHIBITIONS.join(' ')));

/* ---- per-town assignment planning ---- */
const town = { id: 'town-a', name: 'Town A', region: 'Example County' };
const targets = [
  { id: 'hall', townId: 'town-a', label: 'Town Hall', kind: 'public-building' },
  { id: 'house-1', townId: 'town-a', label: 'House 1', kind: 'private-residence' },
  { id: 'shop', townId: 'town-a', label: 'Corner Shop', kind: 'commercial' },
];
const plan = m.planTownSearch(town, targets, ['BOT-1', 'BOT-2']);
check('plan ok: exterior+interior per target', plan.ok && plan.assignments.length === 6);
check('deterministic round-robin bots',
  plan.assignments.map((a) => a.botId).join(',') === 'BOT-1,BOT-2,BOT-1,BOT-2,BOT-1,BOT-2');
check('plan repeatable', JSON.stringify(m.planTownSearch(town, targets, ['BOT-1', 'BOT-2']))
  === JSON.stringify(plan));
check('private-residence caution flagged only on the house',
  plan.assignments.filter((a) => a.privateResidenceCaution).every((a) => a.targetId === 'house-1')
  && plan.assignments.filter((a) => a.privateResidenceCaution).length === 2);
check('assignments start QUEUED with full source plan',
  plan.assignments.every((a) => a.status === 'QUEUED' && a.remainingSources.length >= 3
    && a.attemptedSources.length === 0));
check('wrong-town target refused',
  !m.planTownSearch(town, [{ id: 'x', townId: 'elsewhere', label: 'X', kind: 'unknown' }], ['B']).ok);
check('no bots refused', !m.planTownSearch(town, targets, []).ok);
check('duplicate target refused', !m.planTownSearch(town, [targets[0], targets[0]], ['B']).ok);
check('empty town plans to zero assignments (honest, not invented)',
  m.planTownSearch(town, [], ['B']).assignments.length === 0);

const ext = (id) => plan.assignments.find((a) => a.targetId === id && a.surface === 'exterior');
const int = (id) => plan.assignments.find((a) => a.targetId === id && a.surface === 'interior');

/* ---- lawful facts: source + date or refused ---- */
const goodFact = {
  field: 'yearBuilt', value: 1928, sourceName: 'County assessor open data',
  sourceClass: 'official-open-data', retrievedAt: '2026-12-29',
  licenceNote: 'county open data licence',
};
check('valid official fact ok', m.validateFact(goodFact, { today: TODAY }).ok);
check('owner/occupant/price fields refused by allowlist',
  ['ownerName', 'occupant', 'price', 'phone'].every((field) =>
    !m.validateFact({ ...goodFact, field, value: 'x' }, { today: TODAY }).ok));
check('fact without source refused', !m.validateFact({ ...goodFact, sourceName: '' }).ok);
check('fact without date refused', !m.validateFact({ ...goodFact, retrievedAt: '' }).ok);
check('fact with fake date refused', !m.validateFact({ ...goodFact, retrievedAt: '2026-02-30' }).ok);
check('future-dated fact refused',
  !m.validateFact({ ...goodFact, retrievedAt: '2027-01-01' }, { today: TODAY }).ok);
check('fact without licence note refused', !m.validateFact({ ...goodFact, licenceNote: ' ' }).ok);
check('implausible values refused',
  !m.validateFact({ ...goodFact, field: 'beds', value: -1 }).ok
  && !m.validateFact({ ...goodFact, field: 'beds', value: 2.5 }).ok
  && !m.validateFact({ ...goodFact, field: 'sqft', value: 0 }).ok
  && !m.validateFact({ ...goodFact, field: 'yearBuilt', value: 1200 }).ok
  && m.validateFact({ ...goodFact, field: 'baths', value: 1.5 }).ok);
check('non-https source URL refused',
  !m.validateFact({ ...goodFact, sourceUrl: 'http://example.com/x' }).ok);
check('platform fact without licensed basis refused (link-out territory)',
  !m.validateFact({ ...goodFact, sourceClass: 'property-platform', licenceNote: 'saw it on the page' },
    { accessMode: 'public-page-manual' }).ok);
check('platform fact via licensed API ok',
  m.validateFact({ ...goodFact, sourceClass: 'property-platform', licenceNote: 'licensed API' },
    { accessMode: 'licensed-api' }).ok);

/* merge: conflicts kept, duplicates dropped, display prefers official */
const merged = m.mergeFacts([goodFact], [
  goodFact,
  { ...goodFact, value: 1931, sourceName: 'Listing platform', sourceClass: 'property-platform', licenceNote: 'licensed API' },
  { ...goodFact, field: 'ownerName', value: 'Someone' },
], { today: TODAY, accessMode: 'licensed-api' });
check('merge dedupes + rejects non-allowlist',
  merged.facts.length === 2 && merged.rejected.length === 1);
check('conflict flagged, neither value overwritten',
  merged.conflicts.length === 1 && merged.conflicts[0].values.join(',') === '1928,1931');
check('display prefers official over platform', m.displayFact(merged.facts, 'yearBuilt').value === 1928);
check('unrecorded field is UNKNOWN (null), never zero', m.displayFact(merged.facts, 'beds') === null);

/* ---- media: link out unless licensed ---- */
const listingPhoto = {
  kind: 'photo', url: 'https://example.com/listing/1', sourceName: 'Listing platform',
  licence: 'all-rights-reserved',
};
check('listing photo link-out only',
  m.decideMediaUse(listingPhoto, targets[2]).action === 'LINK_OUT_ONLY'
  && m.decideMediaUse(listingPhoto, targets[2]).linkOutUrl === listingPhoto.url);
check('unknown-licence floor plan link-out only',
  m.decideMediaUse({ ...listingPhoto, kind: 'floor-plan', licence: 'unknown' }, targets[0]).action === 'LINK_OUT_ONLY');
check('licensed photo copy ok when licence named',
  m.decideMediaUse({ ...listingPhoto, licence: 'licensed', licenceNote: 'platform media licence #1' },
    targets[2]).action === 'COPY_OK');
check('claimed-but-unnamed licence stays link-out',
  m.decideMediaUse({ ...listingPhoto, licence: 'open-licence' }, targets[0]).action === 'LINK_OUT_ONLY');
check('private home: even licensed listing photo is link-out only',
  m.decideMediaUse({ ...listingPhoto, licence: 'licensed', licenceNote: 'media licence' },
    targets[1]).action === 'LINK_OUT_ONLY');
check('private home: owner-provided photo copy ok',
  m.decideMediaUse({ ...listingPhoto, licence: 'owner-provided' }, targets[1]).action === 'COPY_OK');
check('media without https/source refused',
  m.decideMediaUse({ ...listingPhoto, url: 'http://x' }, targets[0]).action === 'REFUSED');

/* ---- exterior labels ---- */
check('VERIFIED needs named dated evidence',
  m.labelExterior({ hasVerifiedVisualOrFootprint: true, sourceName: 'OSM', retrievedAt: TODAY, hasFootprintOrFacts: true }) === 'VERIFIED'
  && m.labelExterior({ hasVerifiedVisualOrFootprint: true, hasFootprintOrFacts: false }) === 'RECONSTRUCTED');
check('footprint/facts only = RECONSTRUCTED',
  m.labelExterior({ hasVerifiedVisualOrFootprint: false, hasFootprintOrFacts: true }) === 'RECONSTRUCTED');
check('nothing = FICTIONAL',
  m.labelExterior({ hasVerifiedVisualOrFootprint: false, hasFootprintOrFacts: false }) === 'FICTIONAL');
check('all three labels have plain text',
  ['VERIFIED', 'RECONSTRUCTED', 'FICTIONAL'].every((l) => m.EXTERIOR_LABEL_TEXT[l].includes(l)));

/* ---- attempt workflow ---- */
const attempt = (over) => ({
  sourceClass: 'official-open-data', sourceName: 'County open data',
  accessMode: 'official-open-data', barrier: 'none',
  searchedAt: TODAY, result: 'found', ...over,
});

let r = m.recordAttempt(ext('hall'), attempt({ facts: [goodFact] }), { today: TODAY });
check('found official fact -> FOUND, fact accepted with source+date',
  r.ok && r.assignment.status === 'FOUND' && r.acceptedFacts.length === 1
  && r.acceptedFacts[0].sourceName && r.acceptedFacts[0].retrievedAt);
check('input assignment not mutated', ext('hall').status === 'QUEUED');
check('terminal FOUND takes no further attempts',
  !m.recordAttempt(r.assignment, attempt({ sourceClass: 'open-map-data' })).ok);

check('scraping access mode refused outright',
  !m.recordAttempt(ext('hall'), attempt({ accessMode: 'scraping' })).ok
  && !m.recordAttempt(ext('hall'), attempt({ accessMode: 'captcha-solving' })).ok);
check('source outside the plan refused',
  !m.recordAttempt(int('hall'), attempt({ sourceClass: 'open-map-data' })).ok);

/* barrier: stop, take nothing, move to next lawful source */
r = m.recordAttempt(ext('shop'), attempt({
  sourceClass: 'property-platform', sourceName: 'Listing platform',
  accessMode: 'public-page-manual', barrier: 'captcha', result: 'blocked',
  facts: [goodFact], media: [listingPhoto],
}), { today: TODAY });
check('captcha barrier stops source, facts behind it refused',
  r.ok && r.assignment.status === 'BLOCKED_BY_BARRIER'
  && r.acceptedFacts.length === 0 && r.rejectedFacts.length === 1
  && /not bypassed/.test(r.reason));
check('blocked source removed from remaining, others remain',
  !r.assignment.remainingSources.includes('property-platform')
  && r.assignment.remainingSources.length > 0 && r.handoff === null);
for (const barrier of ['login', 'paywall', 'terms-prohibit']) {
  const b = m.recordAttempt(ext('shop'), attempt({ barrier, result: 'blocked' }));
  check(`${barrier} barrier also stops, never bypassed`,
    b.assignment.status === 'BLOCKED_BY_BARRIER' && /not bypassed/.test(b.reason));
}

/* not-found walks the plan, then BOT_BUILT handoff */
let a = int('shop');
let last;
for (const sourceClass of [...a.remainingSources]) {
  last = m.recordAttempt(a, attempt({
    sourceClass, sourceName: sourceClass, result: 'not-found',
    accessMode: sourceClass === 'owner-provided' ? 'owner-provided' : 'public-page-manual',
  }), { today: TODAY });
  a = last.assignment;
}
check('not-found on every lawful source -> HANDED_OFF_BOT_BUILT',
  a.status === 'HANDED_OFF_BOT_BUILT' && last.handoff?.kind === 'BOT_BUILT'
  && last.handoff.reason === 'NOT_FOUND_AFTER_LAWFUL_SEARCH');
check('handoff label says simulated, not real',
  /BOT_BUILT/.test(last.handoff.label) && /Not the real inside/.test(last.handoff.label)
  && last.handoff.interiorOutcome === 'BOT_BUILT');
check('handoff with no facts: exterior FICTIONAL, nothing carried over',
  last.handoff.exteriorLabel === 'FICTIONAL' && last.handoff.factsCarriedOver.length === 0
  && last.handoff.attemptedSources.length === 3);

/* not-found handoff carries validated prior facts -> RECONSTRUCTED */
a = ext('shop');
for (const sourceClass of [...a.remainingSources]) {
  last = m.recordAttempt(a, attempt({
    sourceClass, sourceName: sourceClass, result: 'not-found',
    accessMode: sourceClass === 'owner-provided' ? 'owner-provided' : 'public-page-manual',
  }), { today: TODAY, priorFacts: [goodFact] });
  a = last.assignment;
}
check('handoff carries validated facts, exterior RECONSTRUCTED',
  last.handoff.factsCarriedOver.length === 1 && last.handoff.exteriorLabel === 'RECONSTRUCTED'
  && last.handoff.mediaLinkOuts.length === 0);

/* all sources blocked -> BOT_BUILT with barrier reason, still no bypass */
a = int('hall');
for (const sourceClass of [...a.remainingSources]) {
  last = m.recordAttempt(a, attempt({
    sourceClass, sourceName: sourceClass, result: 'blocked', barrier: 'login',
    accessMode: 'public-page-manual',
  }));
  a = last.assignment;
}
check('all blocked -> BOT_BUILT handoff naming barriers',
  a.status === 'HANDED_OFF_BOT_BUILT'
  && last.handoff.reason === 'ALL_SOURCES_BLOCKED_BY_BARRIERS');

/* platform interior: link-out only outcome */
r = m.recordAttempt(int('shop'), attempt({
  sourceClass: 'property-platform', sourceName: 'Listing platform',
  accessMode: 'public-page-manual', media: [{ ...listingPhoto, kind: 'floor-plan' }],
}), { today: TODAY });
check('listing floor plan -> FOUND_LINKOUT_ONLY + LINK_OUT_ONLY interior',
  r.assignment.status === 'FOUND_LINKOUT_ONLY' && r.interiorOutcome === 'LINK_OUT_ONLY'
  && r.mediaDecisions[0].action === 'LINK_OUT_ONLY');

/* private residence caution in the workflow */
r = m.recordAttempt(ext('house-1'), attempt({
  sourceClass: 'property-platform', sourceName: 'Listing platform',
  accessMode: 'licensed-api',
  facts: [{ ...goodFact, sourceClass: 'property-platform', licenceNote: 'licensed API' }],
}), { today: TODAY });
check('private home facts from platform refused without publicly-listed basis', !r.ok);
r = m.recordAttempt(ext('house-1'), attempt({
  sourceClass: 'property-platform', sourceName: 'Listing platform',
  accessMode: 'licensed-api', publiclyListedOrOfficial: true,
  facts: [{ ...goodFact, sourceClass: 'property-platform', licenceNote: 'licensed API' }],
}), { today: TODAY });
check('publicly listed private home: allowed facts recorded', r.ok && r.acceptedFacts.length === 1);
r = m.recordAttempt(int('house-1'), attempt({
  sourceClass: 'property-platform', sourceName: 'Listing platform',
  accessMode: 'public-page-manual', publiclyListedOrOfficial: true,
  media: [{ ...listingPhoto, licence: 'licensed', licenceNote: 'media licence' }],
}), { today: TODAY });
check('private home interior never claimed real from a listing',
  r.interiorOutcome === 'LINK_OUT_ONLY' && r.assignment.status === 'FOUND_LINKOUT_ONLY');
r = m.recordAttempt(int('house-1'), attempt({
  sourceClass: 'owner-provided', sourceName: 'Owner', accessMode: 'owner-provided',
  media: [{ ...listingPhoto, licence: 'owner-provided', sourceName: 'Owner' }],
}), { today: TODAY });
check('owner-provided private interior is the real one',
  r.interiorOutcome === 'VERIFIED_PUBLIC' && r.assignment.status === 'FOUND');

/* "found" with nothing valid is an honest not-found */
r = m.recordAttempt(ext('hall'), attempt({
  facts: [{ ...goodFact, field: 'ownerName', value: 'Someone' }],
}), { today: TODAY });
check('found-with-nothing-valid -> NOT_FOUND, fact rejected',
  r.assignment.status === 'NOT_FOUND' && r.rejectedFacts.length === 1 && r.handoff === null);

/* verified exterior evidence */
r = m.recordAttempt(ext('hall'), attempt({
  sourceClass: 'open-map-data', sourceName: 'Open map data', accessMode: 'official-open-data',
  exteriorEvidence: {
    hasVerifiedVisualOrFootprint: true, sourceName: 'Open map data',
    retrievedAt: TODAY, hasFootprintOrFacts: true,
  },
}), { today: TODAY });
check('dated footprint evidence -> VERIFIED exterior + FOUND',
  r.exteriorLabel === 'VERIFIED' && r.assignment.status === 'FOUND');

/* ---- town coverage: per-category counts ---- */
const cov = m.townCoverage('town-a', plan.assignments, ['VERIFIED', 'FICTIONAL', 'FICTIONAL']);
check('coverage counts assignments + labels per category',
  cov.assignments === 6 && cov.byStatus.QUEUED === 6 && cov.stillOwed === 6
  && cov.exteriorLabels.VERIFIED === 1 && cov.exteriorLabels.FICTIONAL === 2);
check('coverage ignores other towns',
  m.townCoverage('elsewhere', plan.assignments).assignments === 0);

/* ---- source hygiene: pure logic, no fetch/key/storage ---- */
const src = readFileSync(new URL('../src/exterior-search-bots.ts', import.meta.url), 'utf8');
check('no fetch/storage/secrets in module',
  !/\bfetch\s*\(|localStorage|indexedDB|api[_-]?key|CAN_EXECUTE = true/i.test(src));

finish(report());
