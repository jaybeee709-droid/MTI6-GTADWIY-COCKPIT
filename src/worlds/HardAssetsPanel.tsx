import React, { useState } from 'react';
import { Coins } from 'lucide-react';
import {
  AUTHENTICITY_STATES, COINBASE_CARD_CHECKLIST, HARD_ASSET_EARNINGS_CATEGORIES,
  HARD_ASSET_FAMILIES, QUALITATIVE_BANDS, coinbasePrepSummary,
  dealerComparison, hardAssetDashboard, hardAssetPins,
} from '../hard-assets-core';
import {
  HARD_ASSET_BOT_FUNCTIONS, HARD_ASSET_EXCLUSIONS, HARD_ASSET_PROFITS_ONLY_NOTE,
  PHYSICAL_DESKS, SPOT_METALS, TOKENIZED_METALS, compareVenues,
  fetchAllMetalSpot, fetchMetalVenueQuotes, fetchTokenizedMetalPrices,
  premiumToSpot, type MetalSpot, type TokenMetalPrice, type VenueQuote,
} from '../hard-assets-tokenized';
import type { Observation } from '../live-data-core';

/* Hard Assets branch of Earnings World (2026-12-13).
 * Dashboard is honest UNKNOWN/NO_DATA: no seeded prices or
 * holdings. Spot/token/venue reads are on-demand only via
 * the governed lanes in hard-assets-tokenized.ts; a token is
 * a claim, never the metal. Dealers are UNVERIFIED structure
 * with UNKNOWN terms (never scraped), pins are NO_PINS until
 * a dealer location is sourced, and the Coinbase Card block
 * is a preparation checklist — no card data ever. Bots
 * prepare; Daniel signs/buys himself. */
export const HardAssetsPanel: React.FC = () => {
  const [spot, setSpot] = useState<Observation<MetalSpot>[] | null>(null);
  const [tokens, setTokens] = useState<Observation<TokenMetalPrice[]> | null>(null);
  const [venues, setVenues] = useState<Observation<VenueQuote[]> | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [s, t, v] = await Promise.all([
        fetchAllMetalSpot(), fetchTokenizedMetalPrices(), fetchMetalVenueQuotes(),
      ]);
      setSpot(s); setTokens(t); setVenues(v);
    } finally { setLoading(false); }
  };

  const dash = hardAssetDashboard();
  const pins = hardAssetPins();
  const dealers = dealerComparison();
  const coinbase = coinbasePrepSummary();
  const spotBySymbol = new Map(
    (spot ?? []).flatMap((o) => (o.value ? [[o.value.symbol, o] as const] : [])),
  );
  const tokenPrice = new Map(
    (tokens?.value ?? []).map((r) => [r.tokenId, r] as const),
  );
  const venueCmp = venues?.value ? compareVenues(venues.value) : null;
  const money = (v: number | null) =>
    v === null ? 'UNKNOWN' : `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

  return (
    <section className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-4"
      aria-label="Hard Assets — metals, gems, collectibles, tokenized claims">
      <div className="flex flex-wrap items-center gap-2">
        <Coins className="h-4 w-4 text-[#D9A441]" />
        <h2 className="font-mono text-xs text-[#D9A441]">HARD ASSETS — EARNINGS BRANCH</h2>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          PHYSICAL IN HAND IS THE END STATE · A TOKEN IS A CLAIM · BOTS PREPARE, DANIEL SIGNS
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        ADDITIVE LANES BESIDE THE CANONICAL 20 (UNTOUCHED): {HARD_ASSET_EARNINGS_CATEGORIES.join(' · ')}.
        {' '}{HARD_ASSET_PROFITS_ONLY_NOTE}
      </p>

      {/* Dashboard: honest empty state */}
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['HOLDINGS', `${dash.holdingsState} · ${dash.holdingsCount} RECORDED`],
          ['TOTAL COST', money(dash.totalCostUsd)],
          ['TOTAL VALUE', money(dash.totalValueUsd)],
          ['PROFIT', `${dash.profit.state}${dash.profit.profitUsd !== null ? ` · ${money(dash.profit.profitUsd)}` : ''}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-[#151515] border border-white/10 p-3">
            <p className="font-mono text-[9px] text-white/50">{k}</p>
            <p className="font-mono text-[11px] text-white">{v}</p>
          </div>
        ))}
      </div>
      <p className="font-mono text-[10px] text-white/50">{dash.note} {dash.profit.reason}</p>

      {/* Families + qualitative bands */}
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {HARD_ASSET_FAMILIES.map((f) => (
          <div key={f.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
            <p className="text-xs font-semibold text-white">{f.label}</p>
            <p className="text-[11px] text-[#B8B8B8]">{f.covers}</p>
            <p className="font-mono text-[9px] text-white/50">IN HAND: {f.inHand}</p>
          </div>
        ))}
        <div className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
          <p className="text-xs font-semibold text-white">Evidence bands — no scores</p>
          {QUALITATIVE_BANDS.map((b) => (
            <p key={b.band} className="font-mono text-[9px] text-white/50">{b.band}: {b.meaning}</p>
          ))}
        </div>
      </div>

      {/* On-demand spot / token / venue reads */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={load} disabled={loading}
          className="min-h-[44px] rounded-lg bg-[#FFB020] px-4 font-mono text-[11px] font-bold text-black disabled:opacity-50">
          {loading ? 'FETCHING…' : spot ? 'REFRESH SPOT + TOKENS' : 'FETCH SPOT + TOKEN PRICES'}
        </button>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          ON-DEMAND ONLY · GOLD API SPOT (FREE_WITH_LIMITS) · COINGECKO GATEWAY → DEFILLAMA COINS
        </span>
      </div>
      {!spot && !loading && (
        <p className="font-mono text-[11px] text-white/50">
          NOT FETCHED YET — NO PRICES SHOWN UNTIL A LIVE FETCH RETURNS THEM.
        </p>
      )}
      {spot && (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {SPOT_METALS.map((m) => {
            const obs = spotBySymbol.get(m.symbol);
            return (
              <div key={m.symbol} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
                <p className="font-mono text-[9px] text-[#FFB020]">{m.symbol} · {m.metal.toUpperCase()}</p>
                <p className="font-mono text-[11px] text-white">
                  {obs?.value ? money(obs.value.priceUsd) : 'NO_DATA'}
                </p>
                <p className="font-mono text-[9px] text-white/50">
                  {obs ? `${obs.status} · ${obs.source ?? 'NO SOURCE'}` : 'NO_DATA'} · {m.unitNote}
                </p>
              </div>
            );
          })}
        </div>
      )}
      {tokens && (
        <div className="space-y-2">
          <p className="font-mono text-[10px] text-white/50">
            TOKENIZED CLAIMS: {tokens.status} · {tokens.source ?? 'NO SOURCE'} · {tokens.note}
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {TOKENIZED_METALS.map((t) => {
              const price = tokenPrice.get(t.id)?.priceUsd ?? null;
              const spotPrice = t.spotSymbol
                ? spotBySymbol.get(t.spotSymbol)?.value?.priceUsd ?? null : null;
              const premium = premiumToSpot(price, spotPrice, t.backingTroyOzPerToken);
              return (
                <li key={t.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
                  <p className="font-mono text-[9px] text-[#FFB020]">
                    {t.symbol} · {t.status} · UNVERIFIED · A CLAIM, NOT THE METAL
                  </p>
                  <p className="text-xs font-semibold text-white">{t.name} — {t.issuer}</p>
                  <p className="font-mono text-[10px] text-white/60">
                    PRICE: {money(price)} · PREMIUM TO SPOT:{' '}
                    {premium ? `${premium.label} ${premium.premiumPct.toFixed(3)}%` : 'UNKNOWN (a sourced input is missing)'}
                  </p>
                  <p className="break-all font-mono text-[9px] text-white/60">
                    {t.backingNote ?? 'Backing UNKNOWN.'}{' '}
                    {t.anchors.map((a) => `${a.network}: ${a.address ?? 'IDENTITY ANCHOR UNKNOWN'}`).join(' · ')}
                  </p>
                  {t.redemptionNote && (
                    <p className="font-mono text-[9px] text-white/60">REDEMPTION: {t.redemptionNote}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {venues?.value && (
        <p className="font-mono text-[10px] text-white/50">
          VENUE QUOTES (PUBLIC, READ-ONLY): {venues.value.map((v) =>
            `${v.venue} ${v.pair} last ${money(v.last)} bid ${money(v.bid)} ask ${money(v.ask)}` +
            `${v.spreadPct !== null ? ` spread ${v.spreadPct.toFixed(3)}%` : ' spread UNKNOWN'}`).join(' · ')}
          {venueCmp ? ` — ${venueCmp.note}` : ''}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {PHYSICAL_DESKS.map((d) => (
          <div key={d.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
            <p className="text-xs font-semibold text-white">{d.metal} desk</p>
            <p className="font-mono text-[9px] text-white/50">DEALERS: {d.dealerState} · {d.note}</p>
          </div>
        ))}
      </div>

      {/* Dealers + authenticity + pins */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] text-[#FFB020]">
          DEALER COMPARISON — UNVERIFIED, TERMS UNKNOWN UNTIL SOURCED, NEVER SCRAPED · MAP: {pins.state}
        </p>
        <p className="font-mono text-[10px] text-white/50">{pins.note}</p>
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {dealers.map(({ dealer: d, termsState }) => (
            <li key={d.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
              <p className="text-xs font-semibold text-white">{d.name}</p>
              <p className="font-mono text-[9px] text-white/50">
                {d.kind} · UNVERIFIED · TERMS {termsState} · PREMIUM {d.premiumOverSpot ?? 'UNKNOWN'} ·
                SHIPPING {d.shippingNote ?? 'UNKNOWN'} · BUYBACK {d.buybackNote ?? 'UNKNOWN'} ·
                PIN {d.pin ? d.pin.placeLabel : 'NO_PIN (location not sourced)'}
              </p>
            </li>
          ))}
        </ul>
        <p className="font-mono text-[10px] text-white/50">
          AUTHENTICITY STATES: {AUTHENTICITY_STATES.map((a) => `${a.state} — ${a.meaning}`).join(' · ')}
        </p>
      </div>

      {/* Bot functions: assignment roles, prepare-only */}
      <p className="font-mono text-[10px] text-white/50">
        BOT FUNCTIONS (ASSIGNMENT ROLES ON CANONICAL TRIBE PRINCIPALS; UNASSIGNED UNTIL RECORDED):{' '}
        {HARD_ASSET_BOT_FUNCTIONS.map((f) => `${f.label} [${f.roleLabel} · ${f.state}]`).join(' · ')}
      </p>
      <p className="font-mono text-[10px] text-[#FFB020]">
        NOT_CONNECTED / EXCLUDED: {HARD_ASSET_EXCLUSIONS.map((x) => `${x.name} (${x.state}) — ${x.reason}`).join(' · ')}
      </p>

      {/* Coinbase Card prep checklist */}
      <div className="space-y-2 border-t border-white/10 pt-3">
        <p className="font-mono text-[10px] text-[#00B7FF]">
          COINBASE CARD PREP — {coinbase.state} · {coinbase.done}/{coinbase.total} DONE · NO CARD DATA EVER
        </p>
        <p className="font-mono text-[10px] text-white/50">{coinbase.note}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {COINBASE_CARD_CHECKLIST.map((item) => (
            <li key={item.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
              <p className="font-mono text-[9px] text-[#00B7FF]">{item.state} · {item.actor === 'DANIEL' ? 'DANIEL DOES THIS' : 'MTI6 PREPARES'}</p>
              <p className="text-xs font-semibold text-white">{item.label}</p>
              <p className="text-[11px] text-[#B8B8B8]">{item.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
