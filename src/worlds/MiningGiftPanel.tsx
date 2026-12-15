/* Mining + Gift Discovery catalogue (Lane B, Dec 14 2026):
 * bots searched first for real mining apps and gift-earning
 * apps; this is the classy gamified quest board in Earnings.
 * Catalogue ONLY — nothing installed, joined or connected;
 * entries link OUT to official sources and Daniel installs/
 * joins himself. All DISCOVERED, none VERIFIED, so green never
 * renders here; gold = value/gifts, amber = caution, violet =
 * bot pipeline, cyan = official link. Pop-up detail per entry.
 * 360px-safe: single column, wrapping chips, bounded modal. */
import React, { useEffect, useState } from 'react';
import { ExternalLink, Gift, Pickaxe, ShieldAlert, X } from 'lucide-react';
import {
  CLOUD_MINING_STANCE, MINING_DISCOVERY_PIPELINE, MINING_GIFT_ENTRIES,
  MINING_GIFT_LAWS, MINING_GIFT_TYPE_LABELS, miningGiftSummary,
  type MiningGiftEntry, type MiningGiftType,
} from '../mining-gift-discovery';

const GOLD = '#D9A441';
const AMBER = '#FFB020';

const typeBadge = (t: MiningGiftType): string =>
  t === 'REAL_MINING' ? '⛏ REAL MINING'
  : t === 'COMPUTE_RENTAL' ? '🖥 COMPUTE RENTAL'
  : t === 'BANDWIDTH_SHARE' ? '📶 BANDWIDTH'
  : t === 'SOCIAL_MINING_CLAIM' ? '👆 SOCIAL CLAIM'
  : t === 'BROWSER_REWARDS' ? '🌐 BROWSER'
  : t === 'GAME_MINING_SIM' ? '🎮 GAME SIM'
  : t === 'FAUCET' ? '💧 FAUCET'
  : t === 'GIFT_REWARDS' ? '🎁 GIFT REWARDS'
  : t === 'CLOSED_DO_NOT_JOIN' ? '⛔ CLOSED'
  : '☁ CLOUD CLAIM';

export const MiningGiftPanel: React.FC = () => {
  const summary = miningGiftSummary();
  const [filter, setFilter] = useState<MiningGiftType | 'ALL'>('ALL');
  const [selected, setSelected] = useState<MiningGiftEntry | null>(null);
  /* W3-5 a11y: modal sheet closes on Escape (backdrop tap and
   * the Close button already worked; keyboard had no exit). */
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const types = (Object.keys(MINING_GIFT_TYPE_LABELS) as MiningGiftType[])
    .filter((t) => summary.byType[t] > 0);
  const visible = MINING_GIFT_ENTRIES.filter((x) => filter === 'ALL' || x.type === filter);

  return (
    <section aria-label="Mining and gift discovery catalogue"
      className="space-y-4 rounded-2xl border border-[#D9A441]/30 bg-[#101010] p-4">
      <div className="space-y-1">
        <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
          <Pickaxe className="h-4 w-4" style={{ color: GOLD }} />
          Mining + Gift Quest Board — bots searched first
          <Gift className="h-4 w-4" style={{ color: GOLD }} />
        </h3>
        <p className="text-xs leading-relaxed text-[#B8B8B8]">
          {summary.display}. Real mining, compute rental, bandwidth, faucets and gift apps
          are labelled for what they actually are. Tap a quest card for the pop-up brief;
          official links open outside MTI6 — nothing is installed, joined or connected here.
        </p>
        <p className="font-mono text-[10px] leading-relaxed" style={{ color: AMBER }}>
          CLOUD-MINING CONTRACTS CATALOGUED: {CLOUD_MINING_STANCE.catalogued} — guaranteed
          returns are the documented scam shape. {summary.closedWarnings} closed-service
          warning on the board.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
        {(['ALL', ...types] as const).map((t) => (
          <button key={t} type="button" onClick={() => setFilter(t)}
            aria-pressed={filter === t}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${
              filter === t
                ? 'border-[#D9A441] bg-[#D9A441]/15 text-white'
                : 'border-white/15 bg-[#151515] text-[#B8B8B8]'}`}>
            {t === 'ALL' ? `ALL ${summary.total}` : `${typeBadge(t)} ${summary.byType[t]}`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((entry) => (
          <button key={entry.id} type="button" onClick={() => setSelected(entry)}
            className={`space-y-2 rounded-2xl border bg-[#151515] p-3 text-left ${
              entry.type === 'CLOSED_DO_NOT_JOIN' ? 'border-[#FFB020]/60' : 'border-white/10'}`}>
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-[#D9A441]/40 bg-[#D9A441]/10 px-2 py-0.5 font-mono text-[10px] text-white">
                {typeBadge(entry.type)}
              </span>
              <span className="rounded-full border border-[#8B5CFF]/40 bg-[#8B5CFF]/10 px-2 py-0.5 font-mono text-[10px] text-[#C9B3FF]">
                {entry.type === 'CLOSED_DO_NOT_JOIN' ? 'CLOSED · DO NOT JOIN' : 'PREPARED · DISCOVERED'}
              </span>
              {entry.ownerEligibility === 'REPORTED_EXCLUDED_US' && (
                <span className="rounded-full border border-[#FFB020]/60 bg-[#FFB020]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB020]">
                  ⚠ US EXCLUSION REPORTED
                </span>
              )}
            </span>
            <span className="block text-sm font-semibold text-white">{entry.name}</span>
            <span className="block text-[11px] leading-relaxed text-[#B8B8B8]">{entry.truth}</span>
            <span className="block font-mono text-[10px] leading-relaxed" style={{ color: GOLD }}>
              {[...entry.currencies, ...entry.gifts].slice(0, 4).join(' · ') || 'Gift cards / cash'}
            </span>
            <span className="block font-mono text-[10px] text-[#B8B8B8]">
              {entry.platforms.join(' · ')} · checked {entry.lastChecked}
            </span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#8B5CFF]/30 bg-[#151515] p-3">
        <p className="font-mono text-[10px] text-[#C9B3FF]">BOT SEARCH PIPELINE — PREPARE ONLY</p>
        <ol className="mt-1 space-y-1">
          {MINING_DISCOVERY_PIPELINE.map((s) => (
            <li key={s.stage} className="text-[11px] leading-relaxed text-[#B8B8B8]">
              <span className="font-mono text-[10px] text-white">{s.stage}</span>
              {' '}({s.actor}) — {s.rule}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[10px] leading-relaxed text-white/50">{MINING_GIFT_LAWS.join(' ')}</p>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
          role="dialog" aria-modal="true" aria-label={`${selected.name} brief`}
          onClick={() => setSelected(null)}>
          <div className="max-h-[88vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl border border-[#D9A441]/40 bg-[#101010] p-4"
            onClick={(ev) => ev.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[10px]" style={{ color: GOLD }}>{typeBadge(selected.type)}</p>
                <h4 className="text-base font-semibold text-white">{selected.name}</h4>
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  {MINING_GIFT_TYPE_LABELS[selected.type]}
                </p>
              </div>
              <button type="button" autoFocus aria-label="Close brief" onClick={() => setSelected(null)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#B8B8B8]">{selected.truth}</p>
            <dl className="space-y-2 text-[11px] leading-relaxed">
              <div><dt className="font-mono text-[10px] text-[#B8B8B8]">COLLECTS</dt>
                <dd style={{ color: GOLD }}>{[...selected.currencies, ...selected.gifts].join(' · ') || 'UNKNOWN'}</dd></div>
              <div><dt className="font-mono text-[10px] text-[#B8B8B8]">PLATFORMS</dt>
                <dd className="text-white">{selected.platforms.join(' · ')}</dd></div>
              <div><dt className="font-mono text-[10px] text-[#B8B8B8]">PAYOUT EVIDENCE — DISCOVERED, NOT VERIFIED</dt>
                <dd className="text-[#B8B8B8]">{selected.payoutNote}</dd></div>
              <div><dt className="font-mono text-[10px] text-[#B8B8B8]">REAL COST</dt>
                <dd className="text-[#B8B8B8]">{selected.costNote}</dd></div>
              <div><dt className="flex items-center gap-1 font-mono text-[10px]" style={{ color: AMBER }}>
                  <ShieldAlert className="h-3 w-3" /> RISK NOTES</dt>
                <dd><ul className="list-disc space-y-1 pl-4 text-[#B8B8B8]">
                  {selected.riskNotes.map((r) => <li key={r}>{r}</li>)}
                </ul></dd></div>
            </dl>
            <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              STATE {selected.state} · {selected.joinState} · CHECKED {selected.lastChecked}
            </p>
            {selected.officialUrl ? (
              <a href={selected.officialUrl} target="_blank" rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#00B7FF]/50 bg-[#00B7FF]/10 px-4 font-mono text-[11px] font-bold text-[#00B7FF]">
                OFFICIAL SOURCE — OPENS OUTSIDE MTI6 <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="rounded-xl border border-[#FFB020]/50 bg-[#FFB020]/10 p-3 text-center font-mono text-[11px] font-bold" style={{ color: AMBER }}>
                NO JOIN LINK — CLOSED SERVICE, DO NOT DEPOSIT
              </p>
            )}
            <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center break-all text-center font-mono text-[10px] text-[#B8B8B8] underline">
              evidence read: {selected.sourceUrl}
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
