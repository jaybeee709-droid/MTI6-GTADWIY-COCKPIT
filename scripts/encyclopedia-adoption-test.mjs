/* Encyclopedia adoption of universal controls: hierarchical
 * expandable nav, Standard/Advanced/All, per-level scrollable
 * selectors, search filter, favorites, zoom panel,
 * DISCOVERED_BUT_UNCLASSIFIED bucket, dead-end gaps, strict
 * DEX and CEX World vs Earnings taxonomy. Census independently
 * recounted from the frozen index bundle. */
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const A = await loadBundled('src/encyclopedia-adoption.ts', 'encyclopedia-adoption');
const D = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'encyclopedia-data-recount');
const { check, report } = makeChecks('Encyclopedia adoption');

check('validator clean, contract-ready not wired, execution disabled',
  A.encyclopediaAdoptionProblems().length === 0
  && A.ENCYCLOPEDIA_ADOPTION.adoption === 'CONTRACT_READY'
  && A.ENCYCLOPEDIA_ADOPTION.wired === false
  && A.ENCYCLOPEDIA_ADOPTION.affectsCanonical === false
  && A.ENCYCLOPEDIA_ADOPTION.execution === 'DISABLED'
  && A.ENCYCLOPEDIA_ADOPTION.canExecute === false
  && A.ENCYCLOPEDIA_ADOPTION.world === 'DEX and CEX World');

check('census 2784 = 28/60/334/404/1014/944, independently recounted', (() => {
  const levels = ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE', 'STRATEGY', 'ACTION', 'SUB_ACTION'];
  const expected = [28, 60, 334, 404, 1014, 944];
  return A.ENCYCLOPEDIA_CENSUS.total === 2784
    && A.ENCYCLOPEDIA_LEVEL_META.map((m) => m.label).join('>')
      === 'Family>Major>Type>Strategy>Action>Sub-action'
    && levels.every((l, i) =>
      D.ENCYCLOPEDIA_INDEX.filter((e) => e.level === l).length === expected[i]
      && A.ENCYCLOPEDIA_CENSUS.byLevel[l] === expected[i])
    && D.ENCYCLOPEDIA_INDEX.length === 2784;
})());

check('modes nest Standard<Advanced<All, census + gaps honest in all', (() => {
  const s = A.modeVisibility('Standard');
  const a = A.modeVisibility('Advanced');
  const all = A.modeVisibility('All');
  return s.visibleLevels.length === 3 && a.visibleLevels.length === 5
    && all.visibleLevels.length === 6 && all.hiddenLevels.length === 0
    && s.hiddenLevels.join() === 'STRATEGY,ACTION,SUB_ACTION'
    && [s, a, all].every((v) => v.censusTotal === 2784
      && v.showDeadEndGaps === true && v.showUnclassifiedBucket === true)
    && s.showProvenance === false && a.showProvenance && all.showProvenance
    && all.fields.includes('identityAnchor') && !s.fields.includes('id')
    && A.DEFAULT_ENCYCLOPEDIA_MODE === 'Standard';
})());

/* A real recorded deep path, built only from selector options. */
const deepPath = (() => {
  /* Backtracking DFS over selector options only: many branches
   * honestly dead-end before SUB_ACTION (638 gaps), so a greedy
   * first-pick walk is not guaranteed to reach depth 6. */
  const walk = (path) => {
    if (path.length === 6) return path;
    const sel = A.selectorLevels(path, 'All')[path.length];
    const ordered = [...sel.options].sort(
      (x, y) => Number(x.deadEnd) - Number(y.deadEnd));
    for (const opt of ordered) {
      const r = A.selectAtLevel(path, path.length, opt.id);
      if (!r.accepted) continue;
      const found = walk(r.path);
      if (found) return found;
    }
    return null;
  };
  return walk([]);
})();

check('selector per level: 6 scrollable, roots 28, awaiting parent honest', (() => {
  const root = A.selectorLevels([], 'All');
  const std = A.selectorLevels([], 'Standard');
  return root.length === 6
    && root.every((s) => s.kind === 'selector' && s.scrollable === true)
    && root[0].state === 'READY' && root[0].optionCount === 28
    && root.slice(1).every((s) => s.state === 'AWAITING_PARENT' && s.optionCount === 0)
    && std[3].state === 'MODE_HIDDEN' && std[5].state === 'MODE_HIDDEN'
    && /does not show/.test(std[3].gapLabel);
})());

check('deep recorded path Family>...>Sub-action via selectors only',
  Array.isArray(deepPath) && deepPath.length === 6
  && A.selectorLevels(deepPath, 'All').every(
    (s, i) => s.state === 'READY' && s.selectedId === deepPath[i]));

check('selectAtLevel truncates below, refuses non-child + unknown', (() => {
  const sel = A.selectorLevels(deepPath.slice(0, 1), 'All')[1];
  const other = sel.options.find((o) => o.id !== deepPath[1]);
  const picked = A.selectAtLevel(deepPath, 1, other.id);
  const bogus = A.selectAtLevel(deepPath, 2, deepPath[5]);
  const unknown = A.selectAtLevel(deepPath, 0, 'no-such-id');
  return picked.accepted && picked.path.length === 2
    && picked.path[1] === other.id
    && !bogus.accepted && bogus.path.join() === deepPath.join()
    && !unknown.accepted && /unknown/.test(unknown.reason);
})());

check('expandable nav: 28 roots, expand reveals recorded children', (() => {
  const roots = A.rootNav({ mode: 'All' });
  const fam = roots.find((n) => n.id === deepPath[0]);
  const expanded = A.rootNav({ mode: 'All', expandedIds: [deepPath[0]] })
    .find((n) => n.id === deepPath[0]);
  return roots.length === 28
    && roots.every((n) => n.level === 'FAMILY' && n.truthState === 'UNVERIFIED'
      && n.world === 'DEX and CEX World')
    && fam.childrenState === 'COLLAPSED' && fam.expandable
    && fam.visibleChildren.length === 0
    && expanded.childrenState === 'EXPANDED'
    && expanded.visibleChildren.length === expanded.childCount
    && expanded.visibleChildren.some((c) => c.id === deepPath[1])
    && A.expandPathFor(deepPath[5]).join() === deepPath.slice(0, 5).join()
    && A.navNodeFor('no-such-id') === null;
})());

check('toggleExpanded pure, no input mutation', (() => {
  const before = [deepPath[0]];
  const after = A.toggleExpanded(before, deepPath[1]);
  return before.length === 1 && after.length === 2
    && A.toggleExpanded(after, deepPath[0]).join() === deepPath[1];
})());

check('MODE_HIDDEN vs DEAD_END_GAP vs TERMINAL never conflated', (() => {
  const typeStd = A.navNodeFor(deepPath[2], { mode: 'Standard' });
  const typeAll = A.navNodeFor(deepPath[2], { mode: 'All' });
  const gaps = A.deadEndGaps();
  const shellId = gaps.levels[0].sampleDeadEndIds[0];
  const shell = A.navNodeFor(shellId, { mode: 'All' });
  const shellStd = A.navNodeFor(shellId, { mode: 'Standard' });
  const terminal = A.navNodeFor(deepPath[5], { mode: 'All' });
  const shellSelector = A.selectorLevels([shellId], 'All')[1];
  return typeStd.childrenState === 'MODE_HIDDEN' && typeStd.childCount > 0
    && typeAll.childrenState === 'COLLAPSED'
    && shell.childrenState === 'DEAD_END_GAP' && shell.childCount === 0
    && shellStd.childrenState === 'DEAD_END_GAP'
    && /NO_DATA/.test(shell.gapLabel)
    && terminal.childrenState === 'TERMINAL' && A.isDeadEnd(deepPath[5]) === false
    && shellSelector.state === 'DEAD_END_GAP' && shellSelector.optionCount === 0;
})());

check('dead-end gaps measured: 638 total, terminal 944 not gaps', (() => {
  const g = A.deadEndGaps();
  const byLevel = Object.fromEntries(g.levels.map((l) => [l.level, l.deadEnds]));
  return g.totalDeadEnds === 638 && g.terminalRecords === 944
    && byLevel.FAMILY === 8 && byLevel.MAJOR_ACTIVITY === 0
    && byLevel.TYPE === 88 && byLevel.STRATEGY === 0
    && byLevel.ACTION === 542 && byLevel.SUB_ACTION === 0
    && g.levels.every((l) => l.withChildren + l.deadEnds === l.total)
    && g.truthState === 'UNVERIFIED';
})());

check('breadcrumb full ancestry; mode only filters visible text', (() => {
  const all = A.breadcrumbFor(deepPath[5], 'All');
  const std = A.breadcrumbFor(deepPath[5], 'Standard');
  const unknown = A.breadcrumbFor('no-such-id');
  return all.state === 'READY' && all.crumbs.length === 6
    && all.crumbs.map((c) => c.label).join('>')
      === 'Family>Major>Type>Strategy>Action>Sub-action'
    && all.text.split(' › ').length === 6
    && std.crumbs.length === 6 && std.visibleText.split(' › ').length === 3
    && std.crumbs.filter((c) => c.visibleInMode).length === 3
    && all.unresolvedParent === null && all.cycle === false
    && unknown.state === 'UNKNOWN_ID' && unknown.crumbs.length === 0;
})());

check('search filter mode-scoped totals exact, hidden counted', (() => {
  const all = A.searchFilter('', { mode: 'All', limit: 5 });
  const std = A.searchFilter('', { mode: 'Standard', limit: 5 });
  const adv = A.searchFilter('', { mode: 'Advanced', limit: 5 });
  const liq = A.searchFilter('liquidity', { mode: 'All', limit: 10 });
  const none = A.searchFilter('zzqq-no-such-term', { mode: 'All' });
  return all.total === 2784 && all.state === 'BROWSE_ALL' && all.hiddenByMode === 0
    && std.total === 422 && std.hiddenByMode === 2784 - 422
    && adv.total === 1840 && adv.hiddenByMode === 944
    && liq.total > 0 && liq.results.every((r) => r.truthState === 'UNVERIFIED')
    && none.total === 0 && none.state === 'NO_MATCHES' && none.shown === 0;
})());

check('favorites: pure toggle, unknown refused, stale reported', (() => {
  const start = [];
  const added = A.toggleFavorite(start, deepPath[2]);
  const refused = A.toggleFavorite(added.favorites, 'no-such-id');
  const removed = A.toggleFavorite(added.favorites, deepPath[2]);
  const view = A.favoriteEntries([deepPath[2], 'stale-id']);
  const favSearch = A.searchFilter('', {
    mode: 'All', favoritesOnly: true, favorites: [deepPath[2], 'stale-id'],
  });
  return start.length === 0 && added.accepted && added.favorites.length === 1
    && !refused.accepted && refused.favorites.length === 1
    && removed.favorites.length === 0
    && view.entries.length === 1 && view.missingIds.join() === 'stale-id'
    && view.entries[0].breadcrumb.split(' › ').length === 3
    && favSearch.total === 1 && favSearch.results[0].favorite === true
    && A.FAVORITES_STORE_KEY === 'mti6_encyclopedia_favorites_v1';
})());

check('zoom panel: provenance UNVERIFIED, anchor UNKNOWN, parent return', (() => {
  const z = A.zoomPanelFor(deepPath[4], { mode: 'All' });
  const zStd = A.zoomPanelFor(deepPath[4], { mode: 'Standard' });
  const unknown = A.zoomPanelFor('no-such-id');
  const open = A.zoomTransition(null, { type: 'open', id: deepPath[4] });
  const refused = A.zoomTransition(open.zoomedId, { type: 'open', id: 'nope' });
  const close = A.zoomTransition(open.zoomedId, { type: 'close' });
  return z.state === 'READY' && z.level === 'ACTION'
    && z.provenance.truthState === 'UNVERIFIED'
    && z.provenance.identityAnchor === 'UNKNOWN'
    && z.provenance.importStatus === 'TAXONOMY_IMPORTED'
    && /UNVERIFIED/.test(z.citation) && zStd.citation === null
    && z.closeReturnsTo === deepPath[3]
    && z.breadcrumb.crumbs.length === 5
    && z.execution === 'DISABLED' && z.affectsCanonical === false
    && unknown.state === 'UNKNOWN_ID' && unknown.title === null
    && open.accepted && open.cue === 'zoom-in'
    && !refused.accepted && refused.zoomedId === deepPath[4]
    && close.accepted && close.zoomedId === null && close.cue === 'zoom-out';
})());

check('zoom on dead end shows gap, invents no children', (() => {
  const shellId = A.deadEndGaps().levels[0].sampleDeadEndIds[0];
  const z = A.zoomPanelFor(shellId, { mode: 'All' });
  return z.childrenState === 'DEAD_END_GAP' && z.childCount === 0
    && z.childrenPreview.length === 0 && /NO_DATA/.test(z.gapLabel);
})());

check('taxonomy strict: crypto=DEX and CEX World, non-crypto=Earnings', (() => {
  const crypto = A.classifyDiscoveredItem(
    { id: 'a', label: 'a', kind: 'crypto', pathIds: deepPath });
  const partial = A.classifyDiscoveredItem(
    { id: 'b', label: 'b', kind: 'crypto', pathIds: deepPath.slice(0, 2) });
  const earn = A.classifyDiscoveredItem(
    { id: 'c', label: 'c', kind: 'non-crypto-money', pathIds: deepPath });
  const other = A.classifyDiscoveredItem({ id: 'd', label: 'd', kind: 'other' });
  return crypto.placement === 'DEX and CEX World' && crypto.encyclopediaEligible
    && crypto.complete && crypto.classifiedDepth === 6 && crypto.bucket === null
    && partial.placement === 'DEX and CEX World' && !partial.complete
    && partial.classifiedDepth === 2
    && earn.placement === 'Earnings' && !earn.encyclopediaEligible
    && other.placement === 'NOT_APPLICABLE' && !other.encyclopediaEligible;
})());

check('DISCOVERED_BUT_UNCLASSIFIED: unknown, pathless, invalid path', (() => {
  const unknown = A.classifyDiscoveredItem({ id: 'a', label: 'a', kind: 'unknown' });
  const pathless = A.classifyDiscoveredItem({ id: 'b', label: 'b', kind: 'crypto' });
  const invalid = A.classifyDiscoveredItem({
    id: 'c', label: 'c', kind: 'crypto',
    pathIds: [deepPath[0], deepPath[5]],
  });
  const view = A.unclassifiedBucketView([
    { id: 'a', label: 'a', kind: 'unknown' },
    { id: 'b', label: 'b', kind: 'crypto', pathIds: deepPath },
    { id: 'c', label: 'c', kind: 'non-crypto-money' },
  ]);
  const empty = A.unclassifiedBucketView([]);
  return [unknown, pathless, invalid].every(
    (p) => p.bucket === 'DISCOVERED_BUT_UNCLASSIFIED'
      && p.placement === 'DISCOVERED_BUT_UNCLASSIFIED'
      && !p.encyclopediaEligible)
    && view.state === 'HAS_UNCLASSIFIED' && view.bucketed.length === 1
    && view.placed.length === 2 && view.supplied === 3
    && empty.state === 'EMPTY_SUPPLY' && empty.bucketed.length === 0
    && A.UNCLASSIFIED_BUCKET.world === null;
})());

check('universal controls: deck 6 + core.view-mode, all mapped unwired', (() => {
  const ids = A.ENCYCLOPEDIA_UNIVERSAL_CONTROLS.map((c) => c.controlId);
  return A.ENCYCLOPEDIA_UNIVERSAL_CONTROLS.length === 7
    && ids.includes('encyclopedia.family-filter')
    && ids.includes('encyclopedia.bookmarks')
    && ids.includes('encyclopedia.dead-end-gaps-shown')
    && ids.includes('core.view-mode')
    && A.ENCYCLOPEDIA_UNIVERSAL_CONTROLS.every(
      (c) => c.adoption === 'CONTRACT_READY' && c.wired === false
        && c.affectsCanonical === false && c.capability !== 'UNMAPPED');
})());

finish(report());
