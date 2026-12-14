import React, { useState } from 'react';
import {
  Bot,
  Compass,
  DollarSign,
  Search,
  Send,
  Sparkles,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import {
  EARNINGS_CATEGORIES,
  EARNINGS_DETAILS,
  SIMPLE_RULE,
  MEMBERSHIP_RULE,
} from '../worlds-data';
import { SPACE_BG } from './CryptoWorld';
import { EarningsWorldMap } from './EarningsWorldMap';
import { EarningsImmersiveShell } from './EarningsImmersiveShell';
import {
  computeEarningsSummary, loadEarningsVisits, loadOpportunities,
  recordCategoryVisit, recordOpportunity, type EarningsOpportunity,
} from '../earnings-world';
import { earningsLocationFor } from '../world-data';
import { EarningsReviewPanel } from './EarningsReviewPanel';
import { EarningsLivePanel } from './EarningsLivePanel';
import { HardAssetsPanel } from './HardAssetsPanel';
import { EarningsScreensPanel } from './EarningsScreensPanel';
import { WorldEngineMapPanel } from './WorldEngineMapPanel';
import { UniversalDashboardPanel } from './UniversalDashboardPanel';
import { EarningsSitemapPanel } from './EarningsSitemapPanel';
import { EarningsEnginePanel } from './EarningsEnginePanel';
import { BotExpansionPanel } from './BotExpansionPanel';
import { BotVerificationPanel } from './BotVerificationPanel';
import { EarningsVenturesPanel } from './EarningsVenturesPanel';
import type { WorldId } from '../app-types';

const TABS: string[] = ['All 20', ...EARNINGS_CATEGORIES];

// No scanner feed is connected: no opportunity names, channels, or
// scores are shown. The scanner panel renders an honest empty state.
// No earnings feed is connected either: no trend bars are shown.

export const EarningsWorld: React.FC<{ onOpenWorld?: (id: WorldId) => void }> = ({ onOpenWorld }) => {
  // Package 3: clicking Earnings World opens the world map view
  // first (D4 honest pins); the operational hub stays below it.
  const [activeTab, setActiveTab] = useState<string>('All 20');
  const [records, setRecords] = useState<EarningsOpportunity[]>(() => loadOpportunities());
  const [visits, setVisits] = useState(() => loadEarningsVisits());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [form, setForm] = useState({ category: 'Gig Economy Opportunities', title: '', source: '', placeLabel: '', lat: '', lon: '' });
  const [formMsg, setFormMsg] = useState('');
  const summary = computeEarningsSummary(records, visits);
  const selectCategory = (category: string) => {
    setSelectedCategory(category);
    setActiveTab(category);
    setVisits(recordCategoryVisit(category));
  };
  const submitRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const res = recordOpportunity({
      category: form.category, title: form.title, source: form.source,
      placeLabel: form.placeLabel || undefined,
      lat: form.lat === '' ? undefined : Number(form.lat),
      lon: form.lon === '' ? undefined : Number(form.lon),
    });
    if (res.ok) {
      setRecords(res.records);
      setForm({ ...form, title: '', source: '', placeLabel: '', lat: '', lon: '' });
      setFormMsg('Recorded UNVERIFIED. It pins only if D4 allows the lane and a real location was recorded.');
    } else {
      setFormMsg(res.errors.join(' '));
    }
  };
  const [query, setQuery] = useState('');
  const [aiInput, setAiInput] = useState('');
  // Demo console only: no AI backend is connected. Entries are logged
  // locally and nothing is executed.
  const [aiLogs, setAiLogs] = useState<string[]>([
    '[DEMO] Earnings & Operational Hub ready (NON-CRYPTO ONLY)',
    '[STATUS] Payout & Stripe rails: NOT CONNECTED · READ-ONLY',
  ]);

  const visibleCategories = EARNINGS_CATEGORIES.filter((name) => {
    if (activeTab !== 'All 20' && name !== activeTab) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      name.toLowerCase().includes(q) ||
      (EARNINGS_DETAILS[name] ?? '').toLowerCase().includes(q)
    );
  });

  const handleAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = aiInput.trim();
    if (!cmd) return;
    setAiLogs((prev) => [
      `> ${cmd}`,
      `[DEMO] Logged "${cmd}" locally only — no AI backend, nothing executed.`,
      ...prev.slice(0, 6),
    ]);
    setAiInput('');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-6 space-y-5" style={SPACE_BG}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border border-[#00B7FF]/25 bg-[#101010] rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#050505] border border-[#00B7FF]/50 flex items-center justify-center text-[#00B7FF]">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold tracking-wide">EARNINGS WORLD · OPERATIONAL HUB</h1>
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#8B5CFF]">
                STRICT NON-CRYPTO
              </span>
            </div>
            <p className="text-xs text-[#B8B8B8]">{SIMPLE_RULE.earnings} · {MEMBERSHIP_RULE.earnings}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#151515] border border-[#00B7FF]/40 text-[#00B7FF]">
            READ-ONLY
          </span>
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#151515] border border-white/20 text-[#B8B8B8]">
            KEYLESS LISTINGS · ON-DEMAND
          </span>
        </div>
      </div>

      {/* Daniel Dec 13 9:21 PM: Earnings opens immersive like
          DEX58 — smaller master World Engine Map centre, screen
          stars around it, click pops large centre. Full D4 map
          detail stays below; hub panels unchanged. */}
      <EarningsImmersiveShell records={records} summary={summary}
        onOpenWorld={onOpenWorld} onSelectCategory={selectCategory} />

      <EarningsWorldMap records={records} summary={summary}
        selectedCategory={selectedCategory} onSelectCategory={selectCategory} />

      {/* Track E Earnings World Engine: worldwide opportunity
          discovery, zoom ladder, scanner/feed, Trust &
          Verification. Recorded records only — NO_PINS/NO_DATA
          until sourced discovery exists. */}
      <EarningsEnginePanel />

      <EarningsSitemapPanel onOpenWorld={onOpenWorld} onSelectCategory={selectCategory} />

      {/* Universal Dashboard: recorded opportunities adapted honestly;
          every unconnected registry reads UNKNOWN / NO_DATA. */}
      <UniversalDashboardPanel earningsRecords={records} />

      <EarningsLivePanel onRecordListing={(input) => {
        const res = recordOpportunity(input);
        if (res.ok) {
          setRecords(res.records);
          setFormMsg('Listing recorded UNVERIFIED with source provenance. No location was recorded, so it does not pin (D4).');
        } else {
          setFormMsg(res.errors.join(' '));
        }
        return res.ok;
      }} />

      <EarningsVenturesPanel />
      <HardAssetsPanel />
      {/* Earnings Screens (Track B): Shopify/Amazon/Temu, Gold/Gems/
          Diamonds, Mobiles, Rentals hub + every rentable sub-screen.
          STRUCTURED immersive screens; NO_DATA/NOT_CONNECTED data. */}
      <EarningsScreensPanel />
      <WorldEngineMapPanel surface="hard-assets" />
      <BotExpansionPanel surface="earnings" />
      <BotVerificationPanel />

      <EarningsReviewPanel records={records} />

      {/* Record a discovered opportunity — the only way a pin is born */}
      <form onSubmit={submitRecord} className="space-y-2 rounded-xl border border-white/10 bg-[#101010] p-4">
        <p className="font-mono text-xs text-[#00B7FF]">RECORD A DISCOVERED OPPORTUNITY — UNVERIFIED, SOURCE REQUIRED</p>
        <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          DISCOVERY RECORDS; IT NEVER INVENTS. NO AMOUNT FIELD EXISTS — EARNINGS ARE NEVER
          CLAIMED HERE. LOCATION IS STRIPPED FOR THE 12 NEVER LANES (D4).
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <label className="font-mono text-[10px] text-[#B8B8B8]">CATEGORY
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15">
              {EARNINGS_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c} — {earningsLocationFor(c)}</option>
              ))}
            </select>
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">TITLE (SPECIFIC OPPORTUNITY)
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What exactly was found?" className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">SOURCE (PROVENANCE)
            <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}
              placeholder="Where was it found?" className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">PLACE IT RESIDES (IF REAL)
            <input value={form.placeLabel} disabled={earningsLocationFor(form.category) === 'NEVER'}
              onChange={(e) => setForm({ ...form, placeLabel: e.target.value })}
              placeholder={earningsLocationFor(form.category) === 'NEVER' ? 'D4: NEVER carries location' : 'City, state / country'}
              className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15 disabled:opacity-40" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">LATITUDE
            <input value={form.lat} disabled={earningsLocationFor(form.category) === 'NEVER'} inputMode="decimal"
              onChange={(e) => setForm({ ...form, lat: e.target.value })} placeholder="-90 … 90"
              className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15 disabled:opacity-40" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">LONGITUDE
            <input value={form.lon} disabled={earningsLocationFor(form.category) === 'NEVER'} inputMode="decimal"
              onChange={(e) => setForm({ ...form, lon: e.target.value })} placeholder="-180 … 180"
              className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15 disabled:opacity-40" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="min-h-[44px] rounded-lg bg-[#00B7FF] px-4 font-mono text-[11px] font-bold text-black">
            RECORD OPPORTUNITY
          </button>
          {formMsg && <p className="font-mono text-[10px] text-[#FFB020]">{formMsg}</p>}
        </div>
      </form>

      {/* 3-Pane Operational Hub */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left Pane: Non-Crypto Opportunity Scanner + Operational Earnings Chart */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
              <Compass className="h-4 w-4" />
              <span>NON-CRYPTO OPPORTUNITY SCANNER</span>
            </div>
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#151515] border border-white/10 space-y-1">
                <p className="text-xs text-[#B8B8B8]">No recorded-opportunity scanner feed is connected — live keyless listings are in the panel above; they never pin.</p>
                <p className="text-[10px] font-mono text-white/40">OPPORTUNITIES: NO_DATA · FEED: NOT_CONNECTED</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-[#32D74B]">
                <TrendingUp className="h-4 w-4" />
                <span>OPERATIONAL EARNINGS</span>
              </div>
              <span className="text-[10px] font-mono text-[#B8B8B8]">NO_DATA</span>
            </div>
            <div className="rounded-lg bg-[#050505] border border-white/10 p-3 space-y-1">
              <p className="text-xs text-[#B8B8B8]">No earnings feed is connected — no trend is shown.</p>
              <p className="text-[11px] font-mono text-white/40">EARNINGS: NO_DATA · FEED: NOT_CONNECTED</p>
            </div>
          </div>
        </div>

        {/* Center Pane: Bot Operations Management + 20 Earnings Categories */}
        <div className="xl:col-span-5 rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
              <Bot className="h-4 w-4" />
              <span>BOT OPERATIONS & EARNINGS LANES</span>
            </div>
            <div className="relative w-44">
              <Search className="h-3 w-3 text-[#B8B8B8] absolute left-2.5 top-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter lanes..."
                className="w-full pl-7 pr-2 py-1 rounded bg-[#050505] border border-white/15 text-[11px] text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => (tab === 'All 20' ? (setActiveTab(tab), setSelectedCategory(null)) : selectCategory(tab))}
                className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  activeTab === tab
                    ? 'bg-[#00B7FF] text-[#050505] font-semibold'
                    : 'bg-[#151515] text-[#B8B8B8] border border-white/10'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
            {visibleCategories.map((name) => {
              const cs = summary.categories.find((c) => c.category === name);
              return (
                <button key={name} type="button" onClick={() => selectCategory(name)}
                  aria-pressed={selectedCategory === name}
                  className={`p-2.5 rounded-lg bg-[#151515] border text-left space-y-1 min-h-[44px] ${selectedCategory === name ? 'border-[#00B7FF]' : 'border-white/10'}`}>
                  <div className="text-xs font-semibold text-white">{name}</div>
                  <p className="text-[11px] text-[#B8B8B8] line-clamp-2">{EARNINGS_DETAILS[name]}</p>
                  <p className="font-mono text-[9px] text-white/50">
                    {cs?.rule} · {cs?.state} · {cs?.records ?? 0} RECORDED · {cs?.pins ?? 0} PINS
                    {cs && cs.visits > 0 ? ' · DISCOVERED ✓' : ''}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Pane: #8B5CFF Purple Command Console (Demo — no AI backend) */}
        <div className="xl:col-span-3 rounded-xl border border-[#8B5CFF]/50 bg-[#101010] p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#8B5CFF]/25 pb-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#8B5CFF]">
                <Sparkles className="h-4 w-4" />
                <span>COMMAND CONSOLE — DEMO</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#8B5CFF]">
                #8B5CFF
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto font-mono text-[11px]">
              {aiLogs.map((log, i) => (
                <div
                  key={i}
                  className={`p-2 rounded bg-[#151515] border-l-2 ${
                    log.startsWith('>') ? 'border-white text-white' : 'border-[#8B5CFF] text-[#B8B8B8]'
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAiSubmit} className="flex items-center gap-2 pt-2 border-t border-white/10">
            <Terminal className="h-3.5 w-3.5 text-[#8B5CFF] shrink-0" />
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Log a note — demo, local only..."
              className="w-full px-2.5 py-1.5 rounded bg-[#050505] border border-[#8B5CFF]/40 text-xs text-white focus:outline-none focus:border-[#8B5CFF]"
            />
            <button
              type="submit"
              className="p-1.5 rounded bg-[#8B5CFF] text-white hover:opacity-90 transition"
              aria-label="Log note (demo)"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
