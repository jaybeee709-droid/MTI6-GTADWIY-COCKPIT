import React, { Suspense, lazy, useState } from 'react';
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
import { SPACE_BG } from '../space-bg';
import { EarningsWorldMap } from './EarningsWorldMap';
import { UniversalMapEdgeBar } from './UniversalMapEdgeBar';
import { CesiumGlobe } from './CesiumGlobe';
import { CameraProximityPopups, TownCamerasPanel } from './TownCamerasPanel';
import { EarningsMapModesPanel } from './EarningsMapModesPanel';
import { EarningsImmersiveShell } from './EarningsImmersiveShell';
import {
  computeEarningsSummary, loadEarningsVisits, loadOpportunities,
  recordCategoryVisit, recordOpportunity, type EarningsOpportunity,
} from '../earnings-world';
import { earningsLocationFor } from '../world-data';
import { EarningsReviewPanel } from './EarningsReviewPanel';
import { EarningsLivePanel } from './EarningsLivePanel';
import { HardAssetsPanel } from './HardAssetsPanel';
import { MiningAppsPanel } from './MiningAppsPanel';
import { EarningsScreensPanel } from './EarningsScreensPanel';
import { WorldEngineMapPanel } from './WorldEngineMapPanel';
import { UniversalDashboardPanel } from './UniversalDashboardPanel';
import { EarningsSitemapPanel } from './EarningsSitemapPanel';
import { EarningsEnginePanel } from './EarningsEnginePanel';
import { BotExpansionPanel } from './BotExpansionPanel';
import { BotVerificationPanel } from './BotVerificationPanel';
import { EarningsVenturesPanel } from './EarningsVenturesPanel';
import { EarningsVenturesDepthPanel } from './EarningsVenturesDepthPanel';
import { SwagbucksWalkthroughPanel } from './SwagbucksWalkthroughPanel';
import { EarningQueuePanel } from './EarningQueuePanel';
import { BraveRewardsWalkthroughPanel } from './BraveRewardsWalkthroughPanel';
import { SurveysWalkthroughPanel } from './SurveysWalkthroughPanel';
import { CointiplyWalkthroughPanel } from './CointiplyWalkthroughPanel';
import { KryptexWalkthroughPanel } from './KryptexWalkthroughPanel';
import { FreecashWalkthroughPanel } from './FreecashWalkthroughPanel';
import { KashkickWalkthroughPanel } from './KashkickWalkthroughPanel';
import { MistplayWalkthroughPanel } from './MistplayWalkthroughPanel';
import { FetchWalkthroughPanel } from './FetchWalkthroughPanel';
import { InboxDollarsWalkthroughPanel } from './InboxDollarsWalkthroughPanel';
import { PawnsWalkthroughPanel } from './PawnsWalkthroughPanel';
import { FireFaucetWalkthroughPanel } from './FireFaucetWalkthroughPanel';
import { MicrosoftRewardsWalkthroughPanel } from './MicrosoftRewardsWalkthroughPanel';
import { FaucetCryptoWalkthroughPanel } from './FaucetCryptoWalkthroughPanel';
import { DutchyCorpWalkthroughPanel } from './DutchyCorpWalkthroughPanel';
import { CoinGeckoCandyWalkthroughPanel } from './CoinGeckoCandyWalkthroughPanel';
import { EarningsLedgerReconPanel } from './EarningsLedgerReconPanel';
import { EARN, EarnBadge, goldTrim, heroGradient } from './earnings-design';
import { MiningGiftPanel } from './MiningGiftPanel';
import { MiningSourcesPanel } from './MiningSourcesPanel';
import { EarningSourcesPanel } from './EarningSourcesPanel';
import { MiningPerfectionPanel } from './MiningPerfectionPanel';
import { MiningStrategyPanel } from './MiningStrategyPanel';
import { CityModePanel } from './CityModePanel';
import { IntelFabricPanel } from './IntelFabricPanel';
import type { WorldId } from '../app-types';

const TABS: string[] = ['All 20', ...EARNINGS_CATEGORIES];

// Waves70-71 bundle: Gener8/TopCashback panels lazy-load as
// their own chunks so the EarningsWorld world chunk stays
// within the 160 KB gz budget; fallback is a loading label,
// never fabricated panel content.
const Gener8WalkthroughPanel = lazy(() =>
  import('./Gener8WalkthroughPanel').then((m) => ({ default: m.Gener8WalkthroughPanel })));
const TopCashbackWalkthroughPanel = lazy(() =>
  import('./TopCashbackWalkthroughPanel').then((m) => ({ default: m.TopCashbackWalkthroughPanel })));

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
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 overflow-hidden border border-[#2E7CF6]/40 rounded-2xl p-4 shadow-xl"
        style={{ background: heroGradient }}>
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: goldTrim }} />
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#050505] border border-[#00B7FF]/50 flex items-center justify-center text-[#00B7FF]">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold tracking-wide">EARNINGS WORLD · OPERATIONAL HUB</h1>
              <EarnBadge tone="gold">GOLD = VALUE · VIOLET = STAR</EarnBadge>
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#B79CFF]">
                STRICT NON-CRYPTO
              </span>
            </div>
            <p className="text-xs text-[#B8B8B8]">{SIMPLE_RULE.earnings} · {MEMBERSHIP_RULE.earnings}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#0E1834]/80 border border-[#00B7FF]/40 text-[#00B7FF]">
            READ-ONLY
          </span>
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#0E1834]/80 border border-white/20 text-[#B8B8B8]">
            KEYLESS LISTINGS · ON-DEMAND
          </span>
        </div>
      </div>

      {/* Daniel Dec 13 9:21 PM: Earnings opens immersive like
          DEX58 — smaller master World Engine Map centre, screen
          stars around it, click pops large centre. Full D4 map
          detail stays below; hub panels unchanged. */}
      {/* Owner Dec 26: Earnings flat map ENLARGED nearly
          full-screen, dominant element, edge-to-edge; shared
          universal edge toggles; panels below collapse. */}
      <div className="-mx-4 md:-mx-6 space-y-2 px-2">
        <UniversalMapEdgeBar surface="earnings-world" />
        <EarningsWorldMap records={records} summary={summary}
          selectedCategory={selectedCategory} onSelectCategory={selectCategory} />
      </div>

      <EarningsImmersiveShell records={records} summary={summary}
        onOpenWorld={onOpenWorld} onSelectCategory={selectCategory} />
      <section aria-label="Earnings GPS big map live feeds satellite" style={{display:'grid',gap:12}}>
        <h2 style={{fontSize:28,margin:0}}>🧭 Earnings GPS — Big Map</h2>
        <p style={{fontSize:17,opacity:.9,margin:0}}>All live feeds + satellite providers + live movements on the Earnings map: satellite Earth (NASA GIBS dated imagery, never claimed live), camera places pop up as you move, town cameras country → state → town. Same layers in Drone / Free Roam and every mode.</p>
        <UniversalMapEdgeBar surface="earnings-world" />
        <CesiumGlobe surface="EARNINGS WORLD" autoOpen height="min(82dvh,980px)"/>
        <CameraProximityPopups />
        <TownCamerasPanel />
      </section>

      {/* Lane AA: Earnings World lens — VIEW orb, map styles,
          filters, beacons, special modes, building panel.
          Recorded data only; unavailable named NOT_CONNECTED. */}
      <EarningsMapModesPanel records={records} summary={summary} />

      {/* Track E Earnings World Engine: worldwide opportunity
          discovery, zoom ladder, scanner/feed, Trust &
          Verification. Recorded records only — NO_PINS/NO_DATA
          until sourced discovery exists. */}
      {/* D7 (documented, not faked): engine discovery records stay
          unconnected — EarningsOpportunity carries no pinType or
          discoveredBy, so adapting it would invent both. Connect
          only when those fields are recorded on the record. */}
      <EarningsEnginePanel />

      <EarningsSitemapPanel onOpenWorld={onOpenWorld} onSelectCategory={selectCategory} />

      {/* Universal Dashboard: recorded opportunities adapted honestly;
          every unconnected registry reads UNKNOWN / NO_DATA. */}
      {/* Lane 8: earning queue — Honeygain joined, Swagbucks next one-by-one, Kryptex last. */}
      <EarningQueuePanel />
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
      {/* Mining + Gift Quest Board (Lane B): bot-searched
          catalogue of real mining / gift apps, DISCOVERED only,
          links out to official sources, nothing joined here. */}
      <MiningGiftPanel />
      <MiningSourcesPanel />
      {/* Every Earning Source (Lane AF): comprehensive catalogue,
          DISCOVERED only, owner joins himself. */}
      <EarningSourcesPanel />
      <HardAssetsPanel />
      {/* Mining + gift apps (Lane AC): catalogue, quest ladder,
          owner joins himself, earnings evidence recording. */}
      <MiningAppsPanel surface="earnings" />
      <MiningPerfectionPanel />
      <MiningStrategyPanel />
      {/* Ventures depth (Lane 18): Honeygain-first playbook,
          payout-mode picker prep, quest chain recorded-only,
          evidence recording. Owner joins himself, one by one. */}
      <EarningsVenturesDepthPanel />
      {/* Walkthrough #2 (lane earn-walk2): Swagbucks, payout
          mode before earning, owner joins himself. */}
      <SwagbucksWalkthroughPanel />
      {/* Walkthrough #3 (lane earn-walk3): Brave Rewards rank-3
          rider, payout route before earning, owner joins himself. */}
      <BraveRewardsWalkthroughPanel />
      {/* Walkthrough #4 (lane 03-earning4): Surveys rank-4
          dead-time filler, payout kind before earning, owner
          joins one panel and answers himself. */}
      <SurveysWalkthroughPanel />
      {/* Walkthrough #5 (wave2 B1): Cointiply rank-5 faucet
          game, capped minutes, observation-only, never
          deposit/gamble, owner joins himself. */}
      <CointiplyWalkthroughPanel />
      {/* Walkthrough #6 (wave3 W3-1): Kryptex rank-6 mobile
          mining EXPERIMENT LAST, RAM gate + payout route
          before earning, observation-only, never deposit,
          owner joins himself, bots never mine. */}
      <KryptexWalkthroughPanel />
      {/* Walkthrough #7 (wave4 EARNING7): Freecash, rank-2
          gift/offerwall next unbuilt member (no rank 7),
          payout route before earning, strict no-pay,
          observation-only, owner joins himself. */}
      <FreecashWalkthroughPanel />
      {/* Walkthrough #8 (wave5 EARNING-8): KashKick, rank-2
          gift/offerwall last unbuilt member (no rank 8;
          members 3/3), catalogue row added first, payout
          route before earning, strict no-pay/no-spend,
          observation-only, owner joins himself. */}
      <KashkickWalkthroughPanel />
      {/* Walkthrough #9 (wave6 EARNING-9): Mistplay,
          earliest unbuilt gift-rewards member (no rank 9;
          no playbook rank claimed), gift cards only,
          store picked before earning, strict no-pay,
          observation-only, owner joins himself. */}
      <MistplayWalkthroughPanel />
      {/* Walkthrough #10 (wave10 EARNING-10): Fetch, last
          unbuilt gift-rewards member (no rank 10; member
          set 5/5), gift cards only, store picked before
          earning, strict no-pay/no-buy-to-earn,
          observation-only, owner joins himself. */}
      <FetchWalkthroughPanel />
      {/* Walkthrough #11 (wave14 EARNING-11): InboxDollars,
          next prep-queue member after Fetch #10 (no rank
          11; no playbook rank claimed), PayPal/prepaid
          Visa/gift cards recorded, higher/conflicting
          minimums named as conflict with no figure,
          payout route before earning, strict
          no-pay/no-spend, observation-only, owner joins
          himself. */}
      <InboxDollarsWalkthroughPanel />
      {/* Walkthrough #12 (Wave18): Pawns.app, queue 2 after Fetch #10. */}
      <PawnsWalkthroughPanel />
      {/* Walkthrough #13 (Wave28): FireFaucet, queue 3 after Fetch #10. */}
      <FireFaucetWalkthroughPanel />
      {/* Walkthrough #14 (Wave35): Microsoft Rewards, queue 4 after Fetch #10; #13 FireFaucet assumed Wave28 parallel. */}
      <MicrosoftRewardsWalkthroughPanel />
      {/* Walkthroughs #16/#17 (Wave49): FaucetCrypto queue 6 + DutchyCorp queue 7 after Fetch #10; #15 Gener8 assumed Wave42 parallel. */}
      {/* Walkthrough #15 (Wave70): Gener8 queue 5, flagged gap filled; #16-#18 unchanged. */}
      <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING GENER8 WALKTHROUGH…</p>}><Gener8WalkthroughPanel /></Suspense>
      <FaucetCryptoWalkthroughPanel />
      <DutchyCorpWalkthroughPanel />
      {/* Walkthrough #18 (Wave56): CoinGecko Candy queue 8, next after #17; Gener8 #15 gap flagged. */}
      <CoinGeckoCandyWalkthroughPanel />
      {/* Walkthrough #19 (Wave71): TopCashback queue 9, first cashback; spend already planned only. */}
      <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING TOPCASHBACK WALKTHROUGH…</p>}><TopCashbackWalkthroughPanel /></Suspense>
      <CityModePanel />
      {/* Lane 31: venture evidence vs mining earnings ledger,
          reconciled by reference — one recorded-payout truth. */}
      <EarningsLedgerReconPanel />
      {/* Lane 40: intelligence fabric, earning+DEX ranking. */}
      <IntelFabricPanel />
      {/* Earnings Screens (Track B): Shopify/Amazon/Temu, Gold/Gems/
          Diamonds, Mobiles, Rentals hub + every rentable sub-screen.
          STRUCTURED immersive screens; NO_DATA/NOT_CONNECTED data. */}
      <EarningsScreensPanel />
      <WorldEngineMapPanel surface="hard-assets" />
      <BotExpansionPanel surface="earnings" />
      <BotVerificationPanel />

      <EarningsReviewPanel records={records} />

      {/* Record a discovered opportunity — the only way a pin is born */}
      <form onSubmit={submitRecord} className="space-y-2 rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4">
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
          <div className="rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
              <Compass className="h-4 w-4" />
              <span>NON-CRYPTO OPPORTUNITY SCANNER</span>
            </div>
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#0E1834]/80 border border-[#2E7CF6]/20 space-y-1">
                <p className="text-xs text-[#B8B8B8]">No recorded-opportunity scanner feed is connected — live keyless listings are in the panel above; they never pin.</p>
                <p className="text-[10px] font-mono text-white/60">OPPORTUNITIES: NO_DATA · FEED: NOT_CONNECTED</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
                <TrendingUp className="h-4 w-4" />
                <span>OPERATIONAL EARNINGS</span>
              </div>
              <span className="text-[10px] font-mono text-[#B8B8B8]">NO_DATA</span>
            </div>
            <div className="rounded-lg bg-[#050505] border border-[#2E7CF6]/20 p-3 space-y-1">
              <p className="text-xs text-[#B8B8B8]">No earnings feed is connected — no trend is shown.</p>
              <p className="text-[11px] font-mono text-white/60">EARNINGS: NO_DATA · FEED: NOT_CONNECTED</p>
            </div>
          </div>
        </div>

        {/* Center Pane: Bot Operations Management + 20 Earnings Categories */}
        <div className="xl:col-span-5 rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3">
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
                aria-label="Filter lanes..." placeholder="Filter lanes..."
                className="min-h-[44px] w-full pl-7 pr-2 py-1 rounded bg-[#050505] border border-white/15 text-[11px] text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => (tab === 'All 20' ? (setActiveTab(tab), setSelectedCategory(null)) : selectCategory(tab))}
                className={`min-h-[44px] px-2 py-0.5 rounded text-[10px] font-mono ${
                  activeTab === tab
                    ? 'bg-[#00B7FF] text-[#050505] font-semibold'
                    : 'bg-[#0E1834]/80 text-[#B8B8B8] border border-[#2E7CF6]/20'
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
                  className={`p-2.5 rounded-lg bg-[#0E1834]/80 border text-left space-y-1 min-h-[44px] ${selectedCategory === name ? 'border-[#00B7FF]' : 'border-[#2E7CF6]/20'}`}>
                  <div className="text-xs font-semibold text-white">{name}</div>
                  <p className="text-[11px] text-[#B8B8B8] line-clamp-2">{EARNINGS_DETAILS[name]}</p>
                  <p className="font-mono text-[10px] text-white/50">
                    {cs?.rule} · {cs?.state} · {cs?.records ?? 0} RECORDED · {cs?.pins ?? 0} PINS
                    {cs && cs.visits > 0 ? ' · DISCOVERED ✓' : ''}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Pane: #8B5CFF Purple Command Console (Demo — no AI backend) */}
        <div className="xl:col-span-3 rounded-xl border border-[#8B5CFF]/50 bg-[#0B1226] p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#8B5CFF]/25 pb-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#B79CFF]">
                <Sparkles className="h-4 w-4" />
                <span>COMMAND CONSOLE — DEMO</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#B79CFF]">
                #8B5CFF
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto font-mono text-[11px]">
              {aiLogs.map((log, i) => (
                <div
                  key={i}
                  className={`p-2 rounded bg-[#0E1834]/80 border-l-2 ${
                    log.startsWith('>') ? 'border-white text-white' : 'border-[#8B5CFF] text-[#B8B8B8]'
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAiSubmit} className="flex items-center gap-2 pt-2 border-t border-[#2E7CF6]/20">
            <Terminal className="h-3.5 w-3.5 text-[#B79CFF] shrink-0" />
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              aria-label="Log a note — demo, local only..." placeholder="Log a note — demo, local only..."
              className="min-h-[44px] w-full px-2.5 py-1.5 rounded bg-[#050505] border border-[#8B5CFF]/40 text-xs text-white focus:border-[#8B5CFF]"
            />
            <button
              type="submit"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded bg-[#8B5CFF] text-[#050505] hover:opacity-90 transition"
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
