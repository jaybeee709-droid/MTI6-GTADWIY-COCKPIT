import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import PersistenceCaption from '../components/PersistenceCaption';
import HardAssetsPanel from '../components/HardAssetsPanel';
import MiningAppsPanel from '../components/MiningAppsPanel';
import EarningsVenturesPanel from '../components/EarningsVenturesPanel';
import EarningsVenturesDepthPanel from '../components/EarningsVenturesDepthPanel';
import SwagbucksWalkthroughPanel from '../components/SwagbucksWalkthroughPanel';
import BraveRewardsWalkthroughPanel from '../components/BraveRewardsWalkthroughPanel';
import SurveysWalkthroughPanel from '../components/SurveysWalkthroughPanel';
import CointiplyWalkthroughPanel from '../components/CointiplyWalkthroughPanel';
import KryptexWalkthroughPanel from '../components/KryptexWalkthroughPanel';
import FreecashWalkthroughPanel from '../components/FreecashWalkthroughPanel';
import KashkickWalkthroughPanel from '../components/KashkickWalkthroughPanel';
import MistplayWalkthroughPanel from '../components/MistplayWalkthroughPanel';
import FetchWalkthroughPanel from '../components/FetchWalkthroughPanel';
import InboxDollarsWalkthroughPanel from '../components/InboxDollarsWalkthroughPanel';
import PawnsWalkthroughPanel from '../components/PawnsWalkthroughPanel';
import FireFaucetWalkthroughPanel from '../components/FireFaucetWalkthroughPanel';
import MicrosoftRewardsWalkthroughPanel from '../components/MicrosoftRewardsWalkthroughPanel';
import Gener8WalkthroughPanel from '../components/Gener8WalkthroughPanel';
import FaucetCryptoWalkthroughPanel from '../components/FaucetCryptoWalkthroughPanel';
import DutchyCorpWalkthroughPanel from '../components/DutchyCorpWalkthroughPanel';
import CoinGeckoCandyWalkthroughPanel from '../components/CoinGeckoCandyWalkthroughPanel';
import TopCashbackWalkthroughPanel from '../components/TopCashbackWalkthroughPanel';
import MiningGiftPanel from '../components/MiningGiftPanel';
import MiningSourcesPanel from '../components/MiningSourcesPanel';
import EarningSourcesPanel from '../components/EarningSourcesPanel';
import MiningPerfectionPanel from '../components/MiningPerfectionPanel';
import MiningStrategyPanel from '../components/MiningStrategyPanel';
import CityModePanel from '../components/CityModePanel';
import EarningsLedgerReconPanel from '../components/EarningsLedgerReconPanel';
import IntelFabricPanel from '../components/IntelFabricPanel';
import WorldEngineMapPanel from '../components/WorldEngineMapPanel';
import BotExpansionPanel from '../components/BotExpansionPanel';
import EarningsImmersivePanel from '../components/EarningsImmersivePanel';
import EarningsEnginePanel from '../components/EarningsEnginePanel';
import EarningsMapModesPanel from '../components/EarningsMapModesPanel';
import EarningsScreensPanel from '../components/EarningsScreensPanel';
import { sectionById } from '../data/sections';
import { createSessionStore } from '../storage/adapter';
import { colors } from '../theme/tokens';
import {
  computeEarningsSummary,
  earningsLocationFor,
  pinRefusalReason,
  validateOpportunityInput,
  type EarningsOpportunity,
  type EarningsVisit,
} from '../../../packages/knowledge-data/src/earnings-world';
import {
  earningsPinAllowed,
  earningsPinRule,
} from '../../../packages/knowledge-data/src/parity-surface';

/** Earnings World on mobile/tablet — same shared contract as
 *  web (packages/knowledge-data earnings-world): 20 canonical
 *  categories, D4 location law (3 PLACE_BOUND / 5
 *  PIN_FROM_RECORD / 12 NEVER), recorded visits + recorded
 *  opportunities on this device, XP/missions from recorded
 *  activity only. Earnings totals stay "—": no connected
 *  financial authority exists, unavailable is not zero, and no
 *  amount/rate figure exists in this contract. Records persist
 *  through the Lane B session store (measured state captioned
 *  by the store seam), never web localStorage. */
interface EarningsDeviceState {
  records: EarningsOpportunity[];
  visits: Record<string, EarningsVisit>;
}

const earningsStore = createSessionStore<EarningsDeviceState>(
  { records: [], visits: {} },
  { persistKey: 'earnings-world-mobile-v1' },
);

export default function EarningsScreen() {
  const section = sectionById('earnings');
  const [state, setState] = useState<EarningsDeviceState>(earningsStore.get());
  const [selected, setSelected] = useState<string>('Gig Economy Opportunities');
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [placeLabel, setPlaceLabel] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => earningsStore.subscribe(setState), []);

  const summary = useMemo(
    () => computeEarningsSummary(state.records, state.visits),
    [state],
  );
  const rule = earningsLocationFor(selected);

  const visitCategory = (category: string) => {
    setSelected(category);
    const cur = earningsStore.get();
    const prev = cur.visits[category];
    const now = new Date().toISOString();
    earningsStore.set({
      ...cur,
      visits: {
        ...cur.visits,
        [category]: prev
          ? { count: prev.count + 1, firstAt: prev.firstAt, lastAt: now }
          : { count: 1, firstAt: now, lastAt: now },
      },
    });
  };

  const record = () => {
    const v = validateOpportunityInput({
      category: selected,
      title,
      source,
      placeLabel: rule === 'NEVER' ? undefined : placeLabel || undefined,
    });
    if (!v.ok || !v.record) {
      setMessage(v.errors.join(' '));
      return;
    }
    const cur = earningsStore.get();
    earningsStore.set({ ...cur, records: [v.record, ...cur.records].slice(0, 500) });
    setTitle('');
    setSource('');
    setPlaceLabel('');
    setMessage(
      `Recorded UNVERIFIED. ${pinRefusalReason(v.record) ?? 'Pin eligible from its recorded location.'}`,
    );
  };

  return (
    <SectionShell
      glyph={section.glyph}
      title={section.title}
      subtitle={section.subtitle}
      state={section.state}
    >
      <TruthBlock
        state="UNAVAILABLE"
        note="No connected financial authority behind this screen, so earnings totals are unavailable — a dash, never zero. Categories, D4 rules, and recorded progress below are real recorded state on this device."
      />
      <PersistenceCaption subject="Recorded earnings progress on this device" state={earningsStore.state} />
      {/* Quest header (owner Dec 14 design pass, web parity):
          navy/gold classy card, tier + ring counts from RECORDED
          discovery only — never earnings, never fake XP. */}
      <View style={[shellStyles.card, {
        backgroundColor: '#0A1B3D', borderColor: '#2E7CF6', borderTopColor: colors.gold,
        borderTopWidth: 2, borderRadius: 16,
      }]}>
        <Text style={[shellStyles.heading, { color: colors.gold }]}>
          QUEST BOARD · LEVEL {summary.level}
        </Text>
        <Text style={shellStyles.caption}>
          Explored {summary.discovered}/{summary.total} categories · {summary.totalRecords}{' '}
          recorded opportunit{summary.totalRecords === 1 ? 'y' : 'ies'} · tier from recorded
          discovery only. Gold = value, violet = STAR, green only when verified profit exists.
          Empty lanes read NOT_CONNECTED — classy, never faked.
        </Text>
      </View>
      {/* Earnings Immersive: smaller World Engine Map centre, grouped
          stars around (rentals/platforms/rewards/ventures/metals),
          tap -> immersive detail, mission to-dos. Phone = tablet. */}
      <EarningsImmersivePanel
        categories={summary.categories}
        missions={summary.missions}
        selected={selected}
        onVisit={visitCategory}
      />
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Total earnings</Text>
          <Text style={shellStyles.rowValue}>—</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>This month</Text>
          <Text style={shellStyles.rowValue}>—</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Sources connected</Text>
          <Text style={shellStyles.rowValue}>—</Text>
        </View>
        <Text style={shellStyles.caption}>
          Level {summary.level} · {summary.xp} XP ({summary.xpIntoLevel}/{summary.xpForNextLevel}{' '}
          to next) · discovered {summary.discovered}/{summary.total} categories ·{' '}
          {summary.totalRecords} recorded opportunit{summary.totalRecords === 1 ? 'y' : 'ies'} ·{' '}
          {summary.totalPins} honest pin(s). XP is a progress marker, never earnings.
        </Text>
      </View>

      <WorldEngineMapPanel surface="earnings" />
      <BotExpansionPanel surface="earnings" />
      {/* Track E Earnings World Engine: same shared contract,
          phone = tablet, NO_PINS/NO_DATA until sourced. */}
      <EarningsEnginePanel />
      {/* Named earnings screens (platforms / gold-gems-diamonds /
          mobiles / rentals): same single-home contract as web,
          pop-up detail per screen, recorded-visit quest progress. */}
      <EarningsScreensPanel />
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Missions — recorded activity only</Text>
        {summary.missions.map((m) => (
          <View key={m.id} style={shellStyles.rowBetween}>
            <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
              {m.done ? '✓ ' : '○ '}{m.label}
            </Text>
            <Text style={shellStyles.caption}>{m.progress}</Text>
          </View>
        ))}
      </View>

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Earnings categories — tap to visit</Text>
        <Text style={shellStyles.caption}>
          D4: PLACE_BOUND and PIN_FROM_RECORD may pin only from a specific recorded opportunity
          with a real location; NEVER categories never carry location. Map engine NOT_CONNECTED
          on mobile — pins are counted from records, never drawn from invented places.
        </Text>
        {summary.categories.map((c) => (
          <Pressable
            key={c.category}
            accessibilityRole="button"
            accessibilityLabel={`Visit ${c.category}`}
            accessibilityState={{ selected: selected === c.category }}
            onPress={() => visitCategory(c.category)}
            style={[shellStyles.rowBetween, { minHeight: 44 }]}
          >
            <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
              {selected === c.category ? '▸ ' : ''}{c.category}
            </Text>
            <Text style={shellStyles.caption}>
              {c.rule} · {c.state} · {c.records} rec · {c.pins} pin · {c.visits} visit
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Record an opportunity — {selected}</Text>
        <Text style={shellStyles.caption}>
          Provenance required. Record stays UNVERIFIED. {rule === 'NEVER'
            ? 'D4: this category NEVER carries location — place is stripped.'
            : 'Place label alone does not pin; a pin needs recorded coordinates from discovery.'}
        </Text>
        <Text style={shellStyles.caption}>
          D4 category gate (shared parity contract): {earningsPinRule(selected)} · pin from a
          recorded location {earningsPinAllowed(selected, placeLabel || null) ? 'allowed by category, still needs recorded coordinates' : 'not allowed yet — no recorded location, or category never pins'}.
          Map engine NOT_CONNECTED — no pin is drawn from a label.
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title (required)"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Opportunity title"
          style={shellStyles.input}
        />
        <TextInput
          value={source}
          onChangeText={setSource}
          placeholder="Source / provenance (required)"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Opportunity source"
          style={shellStyles.input}
        />
        {rule !== 'NEVER' ? (
          <TextInput
            value={placeLabel}
            onChangeText={setPlaceLabel}
            placeholder="Place label (optional, does not pin by itself)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Opportunity place label"
            style={shellStyles.input}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Record opportunity"
          onPress={record}
          style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center' }]}
        >
          <Text style={shellStyles.chipText}>RECORD (UNVERIFIED)</Text>
        </Pressable>
        {message ? <Text style={shellStyles.caption}>{message}</Text> : null}
        {state.records.slice(0, 8).map((r) => (
          <Text key={r.id} style={shellStyles.caption}>
            • {r.title} — {r.category} · UNVERIFIED · source: {r.source}
            {pinRefusalReason(r) ? ` · ${pinRefusalReason(r)}` : ' · pin eligible'}
          </Text>
        ))}
        {state.records.length === 0 ? (
          <Text style={shellStyles.caption}>
            NO_DATA — no recorded opportunities on this device yet. Nothing is invented to fill
            the map.
          </Text>
        ) : null}
      </View>

      {/* Hard Assets branch of Earnings (docs/HARD-ASSETS.md):
          same setup phone/tablet, honest NO_DATA, owner-entered
          holdings only. No new section/tab/count. */}
      <EarningsVenturesPanel />
      {/* Mining + Gift Quest Board (Lane B): same shared
          catalogue, DISCOVERED only, links out, nothing joined. */}
      <MiningGiftPanel />
      <MiningSourcesPanel />
      <EarningSourcesPanel />
      <HardAssetsPanel />
      {/* Lane AA parity card: Earnings World map modes, same
          registry as web. No new section/tab/count. */}
      <EarningsMapModesPanel records={state.records} />
      <MiningAppsPanel surface="earnings" />
      <MiningPerfectionPanel />
      <MiningStrategyPanel />
      {/* Lane 18 parity: Honeygain-first playbook, same registry. */}
      <EarningsVenturesDepthPanel />
      {/* Walkthrough #2 parity: Swagbucks, same registry. */}
      <SwagbucksWalkthroughPanel />
      {/* Walkthrough #3 parity: Brave Rewards, same registry. */}
      <BraveRewardsWalkthroughPanel />
      {/* Walkthrough #4 parity: Surveys, same registry. */}
      <SurveysWalkthroughPanel />
      {/* Walkthrough #5 parity: Cointiply, same registry. */}
      <CointiplyWalkthroughPanel />
      {/* Walkthrough #6 parity: Kryptex experiment-last, same registry. */}
      <KryptexWalkthroughPanel />
      {/* Walkthrough #7 parity: Freecash, same registry. */}
      <FreecashWalkthroughPanel />
      {/* Walkthrough #8 parity: KashKick, same registry. */}
      <KashkickWalkthroughPanel />
      {/* Walkthrough #9 parity: Mistplay, same registry. */}
      <MistplayWalkthroughPanel />
      {/* Walkthrough #10 parity: Fetch, same registry. */}
      <FetchWalkthroughPanel />
      {/* Walkthrough #11 parity: InboxDollars, same registry. */}
      <InboxDollarsWalkthroughPanel />
      {/* Walkthrough #12 parity: Pawns.app, same registry. */}
      <PawnsWalkthroughPanel />
      {/* Walkthrough #13 parity: FireFaucet, same registry. */}
      <FireFaucetWalkthroughPanel />
      {/* Walkthrough #14 parity: Microsoft Rewards, same registry; #13 assumed Wave28. */}
      <MicrosoftRewardsWalkthroughPanel />
      {/* Walkthroughs #16/#17 parity (Wave49): FaucetCrypto + DutchyCorp, same registry; #15 assumed Wave42. */}
      {/* Walkthrough #15 parity (Wave70): Gener8, same registry. */}
      <Gener8WalkthroughPanel />
      <FaucetCryptoWalkthroughPanel />
      <DutchyCorpWalkthroughPanel />
      {/* Walkthrough #18 parity (Wave56): CoinGecko Candy, same registry. */}
      <CoinGeckoCandyWalkthroughPanel />
      {/* Walkthrough #19 parity (Wave71): TopCashback, same registry. */}
      <TopCashbackWalkthroughPanel />
      <CityModePanel />
      <EarningsLedgerReconPanel />
      <IntelFabricPanel />
    </SectionShell>
  );
}

