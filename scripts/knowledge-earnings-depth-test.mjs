// Knowledge + Earnings depth wave (2026-12-13): encyclopedia
// siblings/related, verification checklist + queue, facets,
// citation; earnings listing dedupe/filter/sort/census and the
// record-from-listing bridge. Read-only derivation over frozen
// data + fetched-listing fixtures; no network, no scraping, no
// pins, pay UNKNOWN never zero, nothing past UNVERIFIED.
// Run: node scripts/knowledge-earnings-depth-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ex = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts',
  'encyclopedia-depth',
);
const data = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts',
  'encyclopedia-data-depth',
);
const live = await loadBundled('src/earnings-live.ts', 'earnings-depth');
const { check, report } = makeChecks('Knowledge + Earnings depth');

check('encyclopedia depth honesty guard clean',
  ex.encyclopediaDepthHonestyViolations().length === 0,
  ex.encyclopediaDepthHonestyViolations().join(','));
check('earnings triage honesty guard clean',
  live.earningsTriageHonestyViolations().length === 0,
  live.earningsTriageHonestyViolations().join(','));

/* Siblings / related: same parent, self excluded, cousins share
   a grandparent and the level; roots have neither. */
const sub = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === 'SUB_ACTION');
const sibs = ex.siblingsOf(sub.id, 200);
check('sub-action siblings share its parent and exclude itself',
  sibs.every((s) => s.parent === sub.parent && s.id !== sub.id));
const related = ex.relatedOf(sub.id);
check('related totals are measured, shown lists are capped',
  related.siblingTotal >= related.siblings.length &&
  related.cousinTotal >= related.cousins.length &&
  related.cousins.every((c) => c.level === 'SUB_ACTION' && c.parent !== sub.parent));
const family = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === 'FAMILY');
check('root family has no siblings or cousins',
  ex.siblingsOf(family.id).length === 0 && ex.relatedOf(family.id).cousinTotal === 0);
check('unknown id: no siblings, no checklist, no citation (never guessed)',
  ex.siblingsOf('nope').length === 0 &&
  ex.verificationChecklist('nope').length === 0 &&
  ex.citationOf('nope') === null);

/* Checklist: recorded fields vs gaps, anchor UNKNOWN, external
   verification MISSING for every level sampled. */
for (const level of ex.ENCYCLOPEDIA_LEVELS) {
  const entry = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === level);
  const list = ex.verificationChecklist(entry.id);
  check(`${level} checklist: anchor UNKNOWN + external MISSING + provenance RECORDED`,
    list.find((i) => i.key === 'identity-anchor')?.state === 'UNKNOWN' &&
    list.find((i) => i.key === 'external-verification')?.state === 'MISSING' &&
    list.find((i) => i.key === 'provenance')?.state === 'RECORDED');
}
check('family checklist shows the recorded Batch A definition (Wave7 D)',
  ex.verificationChecklist(family.id)
    .find((i) => i.key === 'definition')?.state === 'RECORDED');

/* Queue: concrete gaps only, ordered by descendant count. */
const queue = ex.verificationQueue(25);
check('queue has no definition gaps (family definitions restored, Wave7 D)',
  (queue.byReason.NO_DEFINITION_RECORDED ?? 0) === 0);
check('queue ordered by descendant total descending',
  queue.items.every((it, i) => i === 0 || queue.items[i - 1].descendantTotal >= it.descendantTotal));
check('every queued record carries a reason',
  queue.items.every((it) => it.reasons.length > 0));

/* Facets agree with search totals; citation states UNVERIFIED. */
const facets = ex.searchFacets('staking');
check('facets match per-level search totals',
  ex.ENCYCLOPEDIA_LEVELS.every(
    (l) => facets[l] === ex.searchEncyclopedia('staking', { level: l, limit: 1 }).total));
check('empty-query facets sum to the 2,784 census',
  ex.ENCYCLOPEDIA_LEVELS.reduce((n, l) => n + ex.searchFacets('')[l], 0) === 2784);
const cite = ex.citationOf(sub.id);
check('citation carries ancestry, source and UNVERIFIED',
  /UNVERIFIED/.test(cite) && /SHA-256/.test(cite) && cite.includes(sub.title));

/* Earnings triage over parsed fixtures (shapes probed 2026-12-13). */
const rem = live.parseRemotive({ 'job-count': 2, jobs: [
  { id: '1', title: 'Support Specialist', company_name: 'Acme', url: 'https://remotive.com/x/1', candidate_required_location: 'Worldwide', salary: '$40k', publication_date: '2026-12-12' },
  { id: '2', title: 'Support Specialist', company_name: 'Acme', url: 'https://remotive.com/x/2', candidate_required_location: 'Worldwide', salary: '', publication_date: '2026-12-10' },
]});
const grants = live.parseGrantsGov({ data: { hitCount: 1, oppHits: [
  { id: '9', title: 'Community Grant', agency: 'Agency', oppStatus: 'posted', closeDate: '12/20/2026' },
]}});
const results = [
  { sourceId: 'remotive', state: 'LIVE', listings: rem.listings, reportedTotal: 2, fetchedAt: '2026-12-13T00:00:00Z' },
  { sourceId: 'grants-gov', state: 'LIVE', listings: grants.listings, reportedTotal: 1, fetchedAt: '2026-12-13T00:00:00Z' },
];
const census = live.listingCensus(results, new Date('2026-12-13T00:00:00Z'));
check('census dedupes the republished job (2 unique, 1 removed)',
  census.total === 2 && census.duplicatesRemoved === 1);
check('census pay stated/unknown counted, unknown never zero-pay',
  census.payStated === 1 && census.payUnknown === 1);
check('census jobs/grants split', census.jobs === 1 && census.grants === 1);
const deduped = live.dedupeListings(results.flatMap((r) => r.listings)).listings;
check('filter pay UNKNOWN keeps only the grant',
  live.filterListings(deduped, { pay: 'UNKNOWN' }).every((l) => l.kind === 'GRANT'));
check('filter query is multi-token AND',
  live.filterListings(deduped, { query: 'support acme' }).length === 1 &&
  live.filterListings(deduped, { query: 'support missing' }).length === 0);
check('closing-soon uses source dates only (grant in, undated job out)',
  live.filterListings(deduped, { closingWithinDays: 14, now: new Date('2026-12-13T00:00:00Z') })
    .map((l) => l.kind).join() === 'GRANT');
check('newest sort puts undated last',
  live.sortListings(deduped, 'NEWEST')[0].kind === 'JOB');

/* Record bridge: owner-chosen lane, provenance source, no
   location fields, so a recorded listing can never pin. */
const input = live.listingToRecordInput(deduped[0], 'Freelance Opportunities');
check('record input has no location fields (D4: cannot pin)',
  !('lat' in input) && !('lon' in input) && !('placeLabel' in input));
check('record input source carries URL + UNVERIFIED + pay state',
  input.source.includes('https://remotive.com/x/1') &&
  /UNVERIFIED/.test(input.source) && /\$40k/.test(input.source));
const grantInput = live.listingToRecordInput(
  deduped.find((l) => l.kind === 'GRANT'), 'Side Hustles');
check('grant record input states pay UNKNOWN, never an amount',
  /pay: UNKNOWN/.test(grantInput.source));

/* UI wiring is present in source (rendered by route smoke). */
const encUi = readFileSync('src/worlds/OtherWorlds-encyclopedia.tsx', 'utf8');
const earnUi = readFileSync('src/worlds/EarningsLivePanel.tsx', 'utf8');
const earnWorld = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
check('encyclopedia UI: queue + checklist + related + facets wired',
  /VERIFICATION QUEUE/.test(encUi) && /VERIFICATION CHECKLIST/.test(encUi) &&
  /RELATED — SIBLINGS/.test(encUi) && /MATCHES BY LEVEL/.test(encUi));
check('earnings UI: census + triage + record bridge wired, no pin claim',
  /LISTING CENSUS/.test(earnUi) && /CLOSING ≤14 DAYS/.test(earnUi) &&
  /onRecordListing/.test(earnWorld) && /does not pin \(D4\)/.test(earnWorld));

finish(report());
