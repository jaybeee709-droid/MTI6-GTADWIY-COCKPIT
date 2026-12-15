import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Map as MapIcon, Search } from 'lucide-react';
import {
  EARNINGS_SITEMAP, earningsSitemapCensus, searchEarningsSitemap,
  starEarningsSitemapLine, unmappedCanonicalCategories,
  type EarningsSitemapNode, type EarningsSitemapRoute, type EarningsSitemapState,
} from '../earnings-sitemap';
import type { WorldId } from '../app-types';

/* Earnings World visual sitemap (2026-12-13, track C).
 * Navigable honest tree over the shared contract: tap a node to
 * see its declared seams; tap "Open" only where a real screen
 * exists on head. PLANNED / NOT_CONNECTED nodes show a structured
 * placeholder — never fake content, prices, or activity.
 * Colour law: #00B7FF live surface, #8B5CFF bots, #FFB020
 * structured/planned caution, silver neutral, green reserved for
 * profits/verified (unused here), red unused (no confirmed
 * active alert). Qualitative state bands only. */

const STATE_STYLE: Record<EarningsSitemapState, string> = {
  LIVE: 'border-[#00B7FF]/60 text-[#00B7FF]',
  STRUCTURED: 'border-[#FFB020]/50 text-[#FFB020]',
  PLANNED: 'border-white/25 text-[#B8B8B8]',
  NOT_CONNECTED: 'border-[#FFB020]/50 text-[#FFB020]',
};
const FILTERS: Array<EarningsSitemapState | 'ALL'> =
  ['ALL', 'LIVE', 'STRUCTURED', 'PLANNED', 'NOT_CONNECTED'];

export const EarningsSitemapPanel: React.FC<{
  onOpenWorld?: (id: WorldId) => void;
  onSelectCategory?: (category: string) => void;
}> = ({ onOpenWorld, onSelectCategory }) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<EarningsSitemapState | 'ALL'>('ALL');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['employment']));
  const [selectedId, setSelectedId] = useState<string>('dashboard');
  const census = useMemo(() => earningsSitemapCensus(), []);
  const matches = useMemo(() => searchEarningsSitemap(query, filter), [query, filter]);
  const matchIds = useMemo(() => new Set(matches.map((n) => n.id)), [matches]);
  const searching = query.trim() !== '' || filter !== 'ALL';
  const selected = useMemo(
    () => matches.find((n) => n.id === selectedId)
      ?? EARNINGS_SITEMAP.find((n) => n.id === selectedId)
      ?? matches[0] ?? null,
    [matches, selectedId],
  );

  const toggle = (id: string) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const openNode = (node: EarningsSitemapNode) => {
    if (node.route === 'earnings' && node.canonicalRefs.length > 0 && onSelectCategory) {
      onSelectCategory(node.canonicalRefs[0]);
      return;
    }
    if (node.route && node.route !== 'earnings' && onOpenWorld) {
      onOpenWorld(node.route as WorldId);
    }
  };
  const canOpen = (node: EarningsSitemapNode) =>
    !!node.route && node.seams.screen.state !== 'PLANNED'
    && (node.route !== 'earnings' || node.canonicalRefs.length > 0);

  const row = (node: EarningsSitemapNode, depth: number): React.ReactNode => {
    if (searching && !matchIds.has(node.id)
      && !node.children.some((c) => matchIds.has(c.id))) return null;
    const isOpen = searching || expanded.has(node.id);
    const kids = searching ? node.children.filter((c) => matchIds.has(c.id)) : node.children;
    return (
      <div key={node.id}>
        <div className="flex items-stretch gap-1" style={{ marginLeft: depth * 14 }}>
          {node.children.length > 0 ? (
            <button type="button" onClick={() => toggle(node.id)}
              aria-expanded={isOpen} aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${node.label}`}
              className="min-h-[44px] min-w-[44px] shrink-0 rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 text-[#B8B8B8] flex items-center justify-center">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : <span className="min-w-[44px] shrink-0" aria-hidden="true" />}
          <button type="button" onClick={() => setSelectedId(node.id)}
            aria-pressed={selected?.id === node.id}
            className={`min-h-[44px] flex-1 rounded-lg border bg-[#0E1834]/80 px-3 py-2 text-left flex items-center justify-between gap-2 ${
              selected?.id === node.id ? 'border-[#00B7FF]' : 'border-[#2E7CF6]/20'}`}>
            <span className="text-xs font-semibold text-white">{node.label}</span>
            <span className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] ${STATE_STYLE[node.state]}`}>
              {node.state}
            </span>
          </button>
        </div>
        {isOpen && kids.map((child) => row(child, depth + 1))}
      </div>
    );
  };

  return (
    <section aria-label="Earnings World sitemap"
      className="rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-xs text-[#00B7FF]">
          <MapIcon className="h-4 w-4" />
          <span>EARNINGS WORLD SITEMAP — CATEGORY ARCHITECTURE</span>
        </div>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          {census.topLevel} LANES · {census.total} NODES · {census.byState.LIVE} LIVE ·{' '}
          {census.byState.STRUCTURED} STRUCTURED · {census.byState.PLANNED} PLANNED ·{' '}
          {census.byState.NOT_CONNECTED} NOT_CONNECTED
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{starEarningsSitemapLine()}</p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search sitemap</span>
          <Search className="h-4 w-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lanes, e.g. gold, cashback, staking…"
            className="min-h-[44px] w-full rounded-lg bg-[#050505] border border-white/15 pl-9 pr-3 text-xs text-white" />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by state">
          {FILTERS.map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`min-h-[44px] rounded-lg px-3 font-mono text-[10px] ${
                filter === f ? 'bg-[#00B7FF] text-[#050505] font-bold'
                  : 'bg-[#0E1834]/80 text-[#B8B8B8] border border-[#2E7CF6]/20'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="space-y-1 max-h-[32rem] overflow-y-auto pr-1">
          {EARNINGS_SITEMAP.map((node) => row(node, 0))}
          {matches.length === 0 && (
            <p className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3 font-mono text-[11px] text-[#B8B8B8]">
              NO_MATCH — no sitemap lane matches this search. Nothing is invented to fill the gap.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-[#2E7CF6]/20 bg-[#050505] p-3 space-y-2 self-start">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{selected.label}</h3>
                <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${STATE_STYLE[selected.state]}`}>
                  {selected.state}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#B8B8B8]">{selected.summary}</p>
              <p className="font-mono text-[10px] leading-relaxed text-white/50">EVIDENCE: {selected.evidence}</p>
              <p className="font-mono text-[10px] text-white/50">
                CANONICAL: {selected.canonicalRefs.length > 0
                  ? selected.canonicalRefs.join(' · ')
                  : 'EXPANSION LANE — no canonical Earnings category (canonical 20 untouched)'}
                {' '}· PIN RULE: {selected.pinRule}
                {selected.pinRule !== 'NEVER' ? ' · NO_PINS until a recorded location exists' : ' · NEVER PINS (D4)'}
              </p>
              <dl className="space-y-1 font-mono text-[10px] leading-relaxed">
                {(['screen', 'dashboard', 'bots', 'opportunities', 'mapFilter'] as const).map((key) => (
                  <div key={key} className="rounded bg-[#0E1834]/80 border border-[#2E7CF6]/20 px-2 py-1.5">
                    <dt className={key === 'bots' ? 'text-[#B79CFF]' : 'text-[#00B7FF]'}>
                      {key.toUpperCase()} · {selected.seams[key].state} · {selected.seams[key].ref}
                    </dt>
                    <dd className="text-[#B8B8B8]">{selected.seams[key].note}</dd>
                  </div>
                ))}
                <div className="rounded bg-[#0E1834]/80 border border-[#2E7CF6]/20 px-2 py-1.5">
                  <dt className="text-[#00B7FF]">
                    IMMERSIVE STORE · {selected.immersiveStore.state} · {selected.immersiveStore.templateId}
                  </dt>
                  <dd className="text-[#B8B8B8]">{selected.immersiveStore.note}</dd>
                </div>
              </dl>
              {canOpen(selected) ? (
                <button type="button" onClick={() => openNode(selected)}
                  className="min-h-[44px] w-full rounded-lg bg-[#00B7FF] px-4 font-mono text-[11px] font-bold text-[#050505]">
                  {selected.route === 'earnings'
                    ? `OPEN CANONICAL LANE: ${selected.canonicalRefs[0]}`
                    : `OPEN SCREEN: ${(selected.route as EarningsSitemapRoute).toUpperCase()}`}
                </button>
              ) : (
                <p className="rounded-lg border border-[#FFB020]/40 bg-[#0E1834]/80 p-3 font-mono text-[10px] leading-relaxed text-[#FFB020]">
                  STRUCTURED PLACEHOLDER — this lane is declared architecture. No screen, feed, price,
                  listing, or activity exists for it yet, so none is shown. Discovery records real,
                  sourced entries first; Daniel approves before anything executes.
                </p>
              )}
            </>
          ) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">Select a lane to see its honest seams.</p>
          )}
        </div>
      </div>

      <p className="font-mono text-[10px] leading-relaxed text-white/60">
        CANONICAL LANES WITHOUT A SITEMAP NODE (still in the hub 20, never removed):{' '}
        {unmappedCanonicalCategories().join(' · ') || 'none'}
      </p>
    </section>
  );
};
