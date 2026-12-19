import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import PersistenceCaption from './PersistenceCaption';
import { createSessionStore } from '../storage/adapter';
import { fetchPrices } from '../data/moneyRadar';
import {
  PAPER_BOTS, PAPER_RULES, PAPER_SYMBOLS, markPaperArena, paperCosts,
  paperLeaderboard, paperTrade, parsePaperArena,
  type PaperArena, type PaperPrice,
} from '../../../packages/knowledge-data/src/paper-dex-arena';
import { SCORECARD_RULES } from '../../../packages/knowledge-data/src/fair-scorecard';
import {
  INTEL_CAN_EXECUTE, intelOpportunities, rankIntel,
} from '../../../packages/knowledge-data/src/intel-fabric';

/** Mobile parity (2026-12-19): PAPER DEX Arena + fair scorecard,
 *  same single-home engine web runs (packages/knowledge-data
 *  paper-dex-arena / fair-scorecard) — no copy, no drift, no new
 *  section (25/25 preserved). PAPER ONLY: no real money, signing,
 *  orders or wallet; execution DISABLED. Prices are the existing
 *  gated proxy read (fetchPrices); only fresh LIVE marks fill or
 *  rank, stale/missing = NO_DATA unranked, never $0. Intelligence
 *  Fabric DEX ranking is shown before any paper tap as prepare-only
 *  context (CAN_EXECUTE=false, proposals not assignments). The
 *  server competition board stays web/proxy-read; this local ledger
 *  never claims server standings. */
const arenaStore = createSessionStore<string>('', {
  persistKey: 'paper-dex-arena-mobile-v1',
});
const money = (n: number | null) =>
  n === null ? 'NO_DATA' : `${n < 0 ? '-' : ''}$${Math.abs(n).toFixed(2)} PAPER`;

export default function PaperArenaPanel() {
  const [raw, setRaw] = useState<string>(arenaStore.get());
  const [prices, setPrices] = useState<Record<string, PaperPrice>>({});
  const [priceNote, setPriceNote] = useState('Prices NO_DATA — tap Refresh prices.');
  const [bot, setBot] = useState<string>('STAR');
  const [symbol, setSymbol] = useState<string>('ETH');
  const [expected, setExpected] = useState('');
  const [msg, setMsg] = useState('PAPER only — refresh prices, then PAPER BUY/SELL.');
  const [busy, setBusy] = useState(false);
  useEffect(() => arenaStore.subscribe(setRaw), []);
  const arena: PaperArena = useMemo(() => parsePaperArena(raw || null), [raw]);
  const board = useMemo(() => paperLeaderboard(arena, prices), [arena, prices]);
  const costs = paperCosts(PAPER_RULES.maxTradeUsd);
  const intel = useMemo(
    () => rankIntel(intelOpportunities().filter((o) => o.lane === 'DEX')).slice(0, 3),
    [],
  );

  const save = (a: PaperArena) => arenaStore.set(JSON.stringify(a));

  const refresh = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const read = await fetchPrices({ forceRefresh: true });
      const out: Record<string, PaperPrice> = {};
      for (const p of read.prices) {
        out[p.symbol] = {
          symbol: p.symbol, price: p.priceUsd, source: read.source,
          status: read.freshness, fetchedAt: read.fetchedAt,
        };
      }
      setPrices(out);
      if (Object.keys(out).length) {
        const a = parsePaperArena(arenaStore.get() || null);
        markPaperArena(a, out); // equal-cadence: same snapshot, every bot
        save(a);
      }
      setPriceNote(
        `${read.freshness} · ${read.source ?? 'no source'} · ${read.note} ${read.attribution}`,
      );
    } catch {
      setPriceNote('NO_DATA — price read failed; nothing invented.');
    } finally {
      setBusy(false);
    }
  };

  const act = (side: 'PAPER_BUY' | 'PAPER_SELL') => {
    if (busy) return;
    setBusy(true);
    setTimeout(() => setBusy(false), 900); // anti repeat-click, as web
    const a = parsePaperArena(arenaStore.get() || null);
    const px = prices[symbol];
    const t = paperTrade(a, {
      bot, symbol, side, usd: PAPER_RULES.maxTradeUsd,
      reason: 'Owner tap in mobile Paper DEX Arena',
      expectedMovePct: side === 'PAPER_BUY' && expected !== ''
        ? Number(expected) : undefined,
      clientId: `${bot}|${symbol}|${side}|${PAPER_RULES.maxTradeUsd}|${px?.fetchedAt ?? 0}`,
    }, prices);
    save(a);
    setMsg(t.status === 'PAPER_FILLED'
      ? `${t.id} ${side} ${money(t.usd)} ${symbol} @ ${t.fillPrice} (${t.priceSource}) PAPER FILLED`
      : `${t.id} PAPER REJECTED: ${t.rejectReason}`);
  };

  const chip = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected }} onPress={onPress}
      style={[shellStyles.chip, { minHeight: touch.min },
        selected && { borderColor: colors.borderActive }]}>
      <Text style={shellStyles.chipText}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 16 }}>
        🏆 PAPER DEX ARENA — PAPER ONLY
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12, fontWeight: '600' }}>
        NO REAL MONEY · NO SIGNING · NO REAL ORDERS · execution DISABLED.
        Arena A $50 PAPER each (STAR + 12 Tribes). Arena B workers $0 unranked.
        Max ${PAPER_RULES.maxTradeUsd}/trade · stop {PAPER_RULES.stopLossPct}% ·
        daily cap ${PAPER_RULES.dailyLossCapUsd} · no leverage, no shorting.
      </Text>
      <PersistenceCaption subject="Mobile paper ledger" state={arenaStore.state} />
      <Text style={shellStyles.caption}>{priceNote}</Text>
      <Text style={shellStyles.caption}>
        Costs on ${PAPER_RULES.maxTradeUsd} PAPER: fee {money(costs.feeUsd)} ·
        slippage {money(costs.slippageUsd)} · gas {money(costs.gasUsd)} (PAPER estimates).
      </Text>

      <Text style={{ color: colors.purpleAi, fontWeight: '700', fontSize: 12 }}>
        🧠 Intel before paper — top DEX (prepare-only, CAN_EXECUTE={String(INTEL_CAN_EXECUTE)})
      </Text>
      {intel.map((o, i) => (
        <Text key={o.id} style={shellStyles.caption}>
          #{i + 1} {o.title} · {o.truth} · profit {o.components.profitability.state} ·
          risk {o.components.risk.state} · ⭐ {o.assignmentProposal.tribe} proposed
          (PROPOSED_NOT_ASSIGNED)
        </Text>
      ))}

      <View style={shellStyles.chipRow}>
        {PAPER_BOTS.map((b) => chip(b, bot === b, () => setBot(b)))}
      </View>
      <View style={shellStyles.chipRow}>
        {PAPER_SYMBOLS.map((s) => chip(s, symbol === s, () => setSymbol(s)))}
      </View>
      <TextInput
        accessibilityLabel="Expected move percent for paper buy, never invented"
        value={expected} onChangeText={setExpected} keyboardType="numeric"
        placeholder="Expected move % (BUY edge claim — yours, never invented)"
        placeholderTextColor={colors.textMuted} style={shellStyles.input}
      />
      <View style={shellStyles.chipRow}>
        {chip(busy ? 'Working…' : 'Refresh prices', false, () => void refresh())}
        {chip(`PAPER BUY $${PAPER_RULES.maxTradeUsd}`, false, () => act('PAPER_BUY'))}
        {chip(`PAPER SELL $${PAPER_RULES.maxTradeUsd}`, false, () => act('PAPER_SELL'))}
      </View>
      <Text style={shellStyles.caption}>{msg}</Text>

      <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 12 }}>
        PAPER LEADERBOARD — fair, NO_DATA unranked
      </Text>
      {board.map((r) => (
        <Text key={r.bot} style={shellStyles.caption}>
          {r.rank === null ? '—' : `=${r.rank}`} {r.bot} · {r.status} ·{' '}
          {money(r.equityUsd)} · PnL {r.pnlUsd === null ? 'NO_DATA' : money(r.pnlUsd)} ·
          trades {r.trades} · drawdown {money(r.maxDrawdownUsd)}
          {r.paused ? ` · PAUSED ${r.pauseReason}` : ''}
        </Text>
      ))}
      <Text style={shellStyles.caption}>
        Fair scorecard: {SCORECARD_RULES.join(' · ')}.
      </Text>
      <Text style={shellStyles.caption}>
        PAPER TRADES LOG: {arena.trades.length === 0
          ? 'none yet — nothing invented.'
          : arena.trades.slice(0, 8).map((t) =>
            `${t.id} ${t.bot} ${t.side} ${money(t.usd)} ${t.symbol} ${t.status}`).join(' · ')}
      </Text>
    </View>
  );
}
