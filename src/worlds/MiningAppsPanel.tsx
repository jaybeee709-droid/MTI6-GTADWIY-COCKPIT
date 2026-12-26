import React, { useState } from 'react';
import { Pickaxe, Gift, ExternalLink, ShieldAlert } from 'lucide-react';
import {
  MINING_APP_CARDS, MINING_APP_TYPE_LABELS, MINING_APPS_LAWS,
  MINING_CATALOGUE_SOURCE, MINING_QUEST_LADDER, loadMiningEarnings,
  miningAppsSummary, recordMiningEarning, type MiningAppCard,
} from '../mining-apps';

/* Mining Store in DEX and CEX World + Earnings World (Lane AC,
 * owner Dec 14: Earnings mining surface is the "Mining Store" —
 * every mining platform/app of any kind shows up in that store;
 * all discovery catalogue entries + future candidates land there.
 * 2026-12-14, owner: "Put those mining apps on in crypto
 * World and Earnings World... let's start earning").
 * Catalogue cards from the discovery contract, quest ladder
 * Discover→Review→Owner joins himself→Record evidence,
 * owner action cards link OUT to official sources.
 * Bots never sign up, install, mine or connect wallets.
 * Earnings/gift records are owner-entered evidence only;
 * absence reads UNKNOWN, never $0. Green never renders for
 * unverified apps; amber = caution/eligibility; red only
 * the closed do-not-join warning. */
export const MiningAppsPanel: React.FC<{ surface: 'crypto' | 'earnings' }> = ({ surface }) => {
  const [records, setRecords] = useState(loadMiningEarnings);
  const [openId, setOpenId] = useState<string | null>(null);
  const [appId, setAppId] = useState('nicehash');
  const [kind, setKind] = useState<'EARNING' | 'GIFT'>('EARNING');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('BTC');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const summary = miningAppsSummary(records);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const res = recordMiningEarning({ appId, kind, amount: Number(amount), unit, note });
    if (res.ok) {
      setRecords(res.records);
      setMsg('Recorded as owner evidence. DISCOVERED apps stay unverified until payout evidence accumulates.');
      setAmount(''); setNote('');
    } else setMsg(res.errors.join(' '));
  };

  const card = (entry: MiningAppCard) => {
    const closed = entry.joinState === 'DO_NOT_JOIN';
    const flagged = entry.ownerEligibility === 'REPORTED_EXCLUDED_US';
    const open = openId === entry.id;
    return (
      <div key={entry.id}
        className={`rounded-lg border p-3 space-y-2 ${closed ? 'border-[#FFB020]/40 bg-[#FFB020]/10' : 'border-white/10 bg-black/30'}`}>
        <button type="button" aria-expanded={open}
          onClick={() => setOpenId(open ? null : entry.id)}
          className="flex min-h-[44px] w-full flex-wrap items-center gap-2 text-left">
          {entry.type === 'GIFT_REWARDS'
            ? <Gift className="h-4 w-4 shrink-0 text-[#D9A441]" />
            : <Pickaxe className="h-4 w-4 shrink-0 text-[#00B7FF]" />}
          <span className="font-mono text-xs text-white">{entry.name}</span>
          <span className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
            {entry.type.replace(/_/g, ' ')}
          </span>
          <span className="rounded border border-[#FFB020]/40 px-1.5 py-0.5 font-mono text-[10px] text-[#FFB020]">
            DISCOVERED · NOT VERIFIED
          </span>
          {flagged && (
            <span className="rounded border border-[#FFB020]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#FFB020]">
              US EXCLUSION REPORTED
            </span>
          )}
          {closed && (
            <span className="rounded border border-[#FFB020]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#FFB020]">
              DO NOT JOIN
            </span>
          )}
        </button>
        <p className="text-xs leading-relaxed text-[#B8B8B8]">{entry.truth}</p>
        <p className="font-mono text-[10px] text-[#D9A441]">
          {[...entry.currencies, ...entry.gifts].join(' · ') || 'NO PAYOUT ROUTE RECORDED'}
        </p>
        {open && (
          <div className="space-y-2 border-t border-white/10 pt-2">
            <p className="font-mono text-[10px] text-[#8B5CFF]">{MINING_APP_TYPE_LABELS[entry.type]}</p>
            <p className="text-xs text-[#B8B8B8]">Platforms: {entry.platforms.join(' · ')}</p>
            <p className="text-xs text-[#B8B8B8]">Payout: {entry.payoutNote}</p>
            <p className="flex gap-1.5 text-xs text-[#FFB020]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />{entry.riskHeadline}
            </p>
            {entry.officialUrl && !closed ? (
              <a href={entry.officialUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-xs text-[#00B7FF]">
                <ExternalLink className="h-3.5 w-3.5" />
                OWNER ACTION — OPEN OFFICIAL SITE, JOIN YOURSELF
              </a>
            ) : (
              <p className="font-mono text-[10px] text-[#FFB020]">NO JOIN LINK — CLOSED WARNING ONLY</p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-4"
      aria-label={`Mining Store — ${surface} world`}>
      <div className="flex flex-wrap items-center gap-2">
        <Pickaxe className="h-4 w-4 text-[#D9A441]" />
        <h2 className="font-mono text-xs text-[#D9A441]">
          MINING STORE — {surface === 'crypto' ? 'DEX AND CEX WORLD' : 'EARNINGS WORLD'}
        </h2>
        <span className="rounded border border-[#8B5CFF]/50 px-1.5 py-0.5 font-mono text-[10px] text-[#8B5CFF]">
          BOTS PREPARE · OWNER JOINS HIMSELF
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {summary.display}. {MINING_CATALOGUE_SOURCE}
      </p>

      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {MINING_QUEST_LADDER.map((step, i) => (
          <li key={step.stage} className="rounded-lg border border-white/10 bg-black/30 p-2.5">
            <p className="font-mono text-[10px] text-[#00B7FF]">QUEST {i + 1} · {step.stage.replace(/_/g, ' ')}</p>
            <p className="font-mono text-[10px] text-[#8B5CFF]">{step.actor} · {step.state.replace(/_/g, ' ')}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{step.rule}</p>
          </li>
        ))}
      </ol>

      <div className="grid gap-2 md:grid-cols-2">
        {MINING_APP_CARDS.map(card)}
      </div>

      <form onSubmit={submit} className="space-y-2 rounded-lg border border-[#D9A441]/30 bg-black/30 p-3">
        <p className="font-mono text-xs text-[#D9A441]">RECORD EARNING / GIFT EVIDENCE — OWNER-ENTERED ONLY</p>
        <div className="flex flex-wrap gap-2">
          <label className="font-mono text-[10px] text-[#B8B8B8]">APP
            <select value={appId} onChange={(e) => setAppId(e.target.value)}
              className="ml-1 min-h-[44px] rounded border border-white/15 bg-black px-2 text-xs text-white">
              {MINING_APP_CARDS.filter((x) => x.joinState !== 'DO_NOT_JOIN')
                .map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">KIND
            <select value={kind} onChange={(e) => setKind(e.target.value as 'EARNING' | 'GIFT')}
              className="ml-1 min-h-[44px] rounded border border-white/15 bg-black px-2 text-xs text-white">
              <option value="EARNING">EARNING</option>
              <option value="GIFT">GIFT</option>
            </select>
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">AMOUNT
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal"
              className="ml-1 min-h-[44px] w-24 rounded border border-white/15 bg-black px-2 text-base text-white" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">UNIT
            <input value={unit} onChange={(e) => setUnit(e.target.value)}
              className="ml-1 min-h-[44px] w-24 rounded border border-white/15 bg-black px-2 text-base text-white" />
          </label>
          <label className="font-mono text-[10px] text-[#B8B8B8]">NOTE
            <input value={note} onChange={(e) => setNote(e.target.value)}
              className="ml-1 min-h-[44px] w-40 rounded border border-white/15 bg-black px-2 text-base text-white" />
          </label>
          <button type="submit"
            className="min-h-[44px] rounded-lg border border-[#D9A441]/60 px-3 font-mono text-xs text-[#D9A441]">
            RECORD EVIDENCE
          </button>
        </div>
        {msg && <p role="status" className="text-xs text-[#B8B8B8]">{msg}</p>}
        {records.length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            RECORDED EARNINGS: UNKNOWN — none recorded yet. Absence is never $0.
          </p>
        ) : (
          <ul className="space-y-1">
            {summary.recordedByUnit.map((r) => (
              <li key={r.unit} className="font-mono text-[11px] text-[#D9A441]">
                RECORDED {r.total} {r.unit} (owner evidence)
              </li>
            ))}
            {records.slice(0, 5).map((r) => (
              <li key={r.id} className="text-[11px] text-[#B8B8B8]">
                {r.recordedAt.slice(0, 10)} · {r.appId} · {r.kind} {r.amount} {r.unit}
                {r.note ? ` · ${r.note}` : ''}
              </li>
            ))}
          </ul>
        )}
      </form>

      <ul className="space-y-1">
        {MINING_APPS_LAWS.map((law) => (
          <li key={law} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">· {law}</li>
        ))}
      </ul>
    </section>
  );
};
