/* Wallet Depth 3 panel — watch-only preparation (Lane 8, 2026-12-15).
 * Address book prepare, portfolio history from recorded snapshots
 * only, allowance risk education, unsigned intent drafts. Ships
 * NOT_CONNECTED; CAN_EXECUTE = false; no wallet connection, signing,
 * or execution control exists here. UNKNOWN never renders as $0.
 * Colour law: gold value, violet STAR, amber caution, green verified
 * only (absent), red secret-refusal critical only. 44px, 360px-safe. */
import React, { useMemo, useState } from 'react';
import { Panel, StatusPill } from './shared';
import {
  ADDRESS_TAGS, ALLOWANCE_LINKS_OUT, ALLOWANCE_MODULES, WALLET_DEPTH3_LADDER,
  advanceDraft, checklistComplete, draftStateAt, findDuplicateAddress,
  historySeries, loadAddressBook, loadEducation, loadIntentDrafts, loadSnapshots,
  makeAddressBookEntry, makeIntentDraft, makeSnapshot, recordedChange,
  saveAddressBook, saveEducation, saveIntentDrafts, saveSnapshots, starDraftReview,
  truncateAddress, walletDepth3Summary,
  type AddressBookEntry, type DraftChecklist, type IntentType,
  type PortfolioSnapshot, type UnsignedIntentDraft,
} from '../wallet-depth3';

const GOLD = '#E3B341';
const btnCls = 'flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-3 py-2 font-mono text-[11px] text-white hover:bg-[#202020] disabled:opacity-50';
const micro = 'font-mono text-[10px] tracking-widest';
const cardCls = 'w-full min-w-0 rounded-xl bg-[#0A1428] p-3.5 [overflow-wrap:anywhere]';
const inputCls = 'min-h-[44px] w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 font-mono text-base text-white placeholder:text-[#8a8a8a] sm:text-xs';

const CHECKLIST_LABELS: [keyof DraftChecklist, string][] = [
  ['destinationChecked', 'Destination checked'],
  ['amountChecked', 'Amount checked'],
  ['networkChecked', 'Network checked'],
  ['notSavingsByMistake', 'Not a savings wallet by mistake'],
  ['understandsNoExecution', 'Understands: draft does not execute'],
];

export const WalletDepth3Panel: React.FC = () => {
  const [addresses, setAddresses] = useState<AddressBookEntry[]>(() => loadAddressBook());
  const [snapshots, setSnapshots] = useState<PortfolioSnapshot[]>(() => loadSnapshots());
  const [drafts, setDrafts] = useState<UnsignedIntentDraft[]>(() => loadIntentDrafts());
  const [education, setEducation] = useState(() => loadEducation());
  const [notice, setNotice] = useState<string | null>(null);
  const [secretNotice, setSecretNotice] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [addr, setAddr] = useState('');
  const [chainLabel, setChainLabel] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const [snapSymbol, setSnapSymbol] = useState('');
  const [snapAmount, setSnapAmount] = useState('');
  const [snapValue, setSnapValue] = useState('');

  const [intentType, setIntentType] = useState<IntentType>('SEND');
  const [toLabel, setToLabel] = useState('');
  const [toAddr, setToAddr] = useState('');
  const [asset, setAsset] = useState('');
  const [amount, setAmount] = useState('');
  const [openModule, setOpenModule] = useState<string | null>(null);
  const [openDraft, setOpenDraft] = useState<string | null>(null);

  const summary = useMemo(
    () => walletDepth3Summary({ addresses, snapshots, drafts, education }),
    [addresses, snapshots, drafts, education],
  );
  const series = useMemo(() => historySeries(snapshots), [snapshots]);
  const change = useMemo(() => recordedChange(snapshots), [snapshots]);
  const activeAddresses = addresses.filter((e) => !e.archivedAt);

  const fail = (error: string, secret?: true) => {
    if (secret) { setSecretNotice(error); setNotice(null); }
    else { setNotice(error); setSecretNotice(null); }
  };

  const addAddress = () => {
    const dup = findDuplicateAddress(addresses, addr);
    if (dup) { fail(`Already prepared as “${dup.label}” — edit that label instead of duplicating.`); return; }
    const r = makeAddressBookEntry({ label, publicAddress: addr, chainLabel, tags });
    if ('error' in r) { fail(r.error, r.secret); return; }
    setAddresses(saveAddressBook([...addresses, r.entry]));
    setLabel(''); setAddr(''); setChainLabel(''); setTags([]);
    setSecretNotice(null);
    setNotice('Saved. Public address only — format checked, ownership not verified, no wallet connected.');
  };

  const archiveAddress = (id: string) => {
    setAddresses(saveAddressBook(addresses.map((e) =>
      e.id === id ? { ...e, archivedAt: Date.now(), updatedAt: Date.now() } : e)));
  };

  const recordSnapshot = () => {
    const amt = snapAmount.trim() === '' ? null : Number(snapAmount);
    const val = snapValue.trim() === '' ? null : Number(snapValue);
    const r = makeSnapshot({ assets: [{ symbol: snapSymbol, amount: amt, valueUsd: val }] });
    if ('error' in r) { fail(r.error); return; }
    setSnapshots(saveSnapshots([...snapshots, r.snapshot]));
    setSnapSymbol(''); setSnapAmount(''); setSnapValue('');
    setNotice(r.snapshot.completeness === 'COMPLETE'
      ? 'Snapshot recorded. History uses recorded points only.'
      : 'Partial snapshot recorded — total UNKNOWN, not charted as complete.');
  };

  const toggleModule = (id: string) => {
    const done = education.modulesCompleted.includes(id)
      ? education.modulesCompleted.filter((m) => m !== id)
      : [...education.modulesCompleted, id];
    setEducation(saveEducation({ ...education, modulesCompleted: done }));
  };

  const addDraft = () => {
    const r = makeIntentDraft({
      intentType, toLabel, toPublicAddress: toAddr, assetSymbol: asset,
      amount: amount.trim() === '' ? null : Number(amount),
    });
    if ('error' in r) { fail(r.error, r.secret); return; }
    setDrafts(saveIntentDrafts([...drafts, r.draft]));
    setToLabel(''); setToAddr(''); setAsset(''); setAmount('');
    setSecretNotice(null);
    setNotice('Unsigned draft saved. It moves nothing — EXECUTE is disabled in MTI6.');
  };

  const updateDraft = (d: UnsignedIntentDraft) =>
    setDrafts(saveIntentDrafts(drafts.map((x) => (x.id === d.id ? d : x))));

  const moveDraft = (d: UnsignedIntentDraft, next: UnsignedIntentDraft['status']) => {
    const r = advanceDraft(d, next);
    if ('error' in r) { fail(r.error); return; }
    updateDraft(r.draft);
    setNotice(null);
  };

  // Chart geometry from recorded points only; gaps break the line.
  const W = 320; const H = 96; const PAD = 8;
  const pts = series.points;
  const minV = pts.length ? Math.min(...pts.map((p) => p.totalValueUsd)) : 0;
  const maxV = pts.length ? Math.max(...pts.map((p) => p.totalValueUsd)) : 1;
  const minT = pts.length ? pts[0].recordedAt : 0;
  const maxT = pts.length ? pts[pts.length - 1].recordedAt : 1;
  const xy = (p: { recordedAt: number; totalValueUsd: number }) => ({
    x: PAD + (maxT === minT ? 0.5 : (p.recordedAt - minT) / (maxT - minT)) * (W - PAD * 2),
    y: H - PAD - (maxV === minV ? 0.5 : (p.totalValueUsd - minV) / (maxV - minV)) * (H - PAD * 2),
  });
  const segments: string[] = [];
  let current: string[] = [];
  pts.forEach((p, i) => {
    const gapBefore = i > 0 && series.gaps.some((g) => g.to === p.recordedAt);
    if (gapBefore && current.length) { segments.push(current.join(' ')); current = []; }
    const { x, y } = xy(p);
    current.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  });
  if (current.length) segments.push(current.join(' '));

  return (
    <Panel title="Wallet Depth 3 — Watch Only">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status="NOT_CONNECTED" tone="warn" />
          <StatusPill status="EXECUTE DISABLED" />
          <StatusPill status="OWNER CONTROLS MONEY LEAVING" />
        </div>
        <p className="text-xs text-[#B8B8B8]">
          Prepare and learn. MTI6 cannot move funds. {WALLET_DEPTH3_LADDER}
        </p>
        <p className={`${micro} text-[#8a8a8a]`}>
          ADDRESSES {summary.addressesPrepared} · SNAPSHOTS {summary.snapshotsRecorded} ·
          CHARTABLE {summary.chartablePoints} · DRAFTS {summary.draftsPrepared} ·
          EDUCATION {summary.educationCompleted}/{summary.educationModules} · VALUE {summary.valueState}
        </p>
        {secretNotice && (
          <p role="alert" className="rounded-xl border border-[#FF3B30]/50 bg-[#FF3B30]/10 p-3 text-xs text-[#FF8A80]">
            {secretNotice}
          </p>
        )}
        {notice && <p className="text-xs text-[#C9D4DE]">{notice}</p>}

        {/* A. Address book prepare */}
        <section aria-label="Address book prepare" className={cardCls}>
          <h3 className="text-sm font-semibold text-white">📒 Address Book — Prepare</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Save public addresses you enter yourself, with labels. This does not connect a wallet
            and does not prove ownership. Never enter a seed phrase or private key.
          </p>
          <div className="mt-3 grid gap-2">
            <input className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)}
              placeholder="Label, e.g. Main Base wallet" aria-label="Address label" />
            <input className={inputCls} value={addr} onChange={(e) => setAddr(e.target.value)}
              placeholder="Public address (0x… / Solana / bc1…)" aria-label="Public address" autoComplete="off" />
            <input className={inputCls} value={chainLabel} onChange={(e) => setChainLabel(e.target.value)}
              placeholder="Chain name (owner-entered, unverified)" aria-label="Chain name" />
            <div className="flex flex-wrap gap-2">
              {ADDRESS_TAGS.map((t) => (
                <button key={t} type="button" aria-pressed={tags.includes(t)}
                  onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}
                  className={`${btnCls} ${tags.includes(t) ? 'border-[#E3B341] text-[#E3B341]' : ''}`}>
                  {t}
                </button>
              ))}
            </div>
            <button type="button" className={btnCls} onClick={addAddress}>Save Public Address</button>
          </div>
          {activeAddresses.length === 0 ? (
            <p className="mt-3 text-xs text-[#8a8a8a]">No addresses prepared yet. Value: UNKNOWN — no recorded snapshot.</p>
          ) : activeAddresses.map((e) => (
            <div key={e.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#101010] p-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">{e.label}
                  <span className="ml-2 font-mono text-[10px] text-[#FFB020]">{e.formatStatus}</span>
                </p>
                <p className="font-mono text-[11px] text-[#B8B8B8]">
                  {e.chainFamily}{e.chainLabel ? ` · ${e.chainLabel} (owner-entered)` : ''} · {truncateAddress(e.publicAddress)}
                  {e.tags.length ? ` · ${e.tags.join(', ')}` : ''}
                </p>
                <p className={`${micro} text-[#8a8a8a]`}>OWNER-ENTERED · OWNERSHIP NOT VERIFIED · NOT CONNECTED · VALUE UNKNOWN</p>
              </div>
              <button type="button" className={btnCls} onClick={() => archiveAddress(e.id)}
                aria-label={`Archive ${e.label}`}>Archive</button>
            </div>
          ))}
        </section>

        {/* B. Portfolio history — recorded snapshots only */}
        <section aria-label="Portfolio history" className={cardCls}>
          <h3 className="text-sm font-semibold text-white">📈 Portfolio History — Recorded Only</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            History is built only from snapshots actually recorded. Gaps stay gaps. UNKNOWN is never $0.
          </p>
          {series.verdict === 'NO_RECORDED_SNAPSHOTS' && (
            <p className="mt-2 text-xs text-[#FFB020]">No recorded snapshots yet. History: UNKNOWN. MTI6 will not invent a chart.</p>
          )}
          {series.verdict === 'ONE_POINT_NOT_A_TREND' && (
            <p className="mt-2 text-xs text-[#FFB020]">One recorded snapshot is not a trend.</p>
          )}
          {pts.length > 0 && (
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img"
              aria-label={`Recorded portfolio history, ${pts.length} complete points, ${series.gaps.length} gaps`}>
              {segments.filter((s) => s.includes(' ')).map((s, i) => (
                <polyline key={i} points={s} fill="none" stroke={GOLD} strokeWidth="2" />
              ))}
              {pts.map((p) => {
                const { x, y } = xy(p);
                return <circle key={p.snapshotId} cx={x} cy={y} r="3.5" fill={GOLD} />;
              })}
            </svg>
          )}
          <p className="mt-2 font-mono text-[11px] text-[#B8B8B8]">
            {change.state === 'RECORDED'
              ? <>Change between recorded snapshots: <span style={{ color: GOLD }}>
                  {change.deltaUsd >= 0 ? '+' : '−'}${Math.abs(change.deltaUsd).toFixed(2)}</span> — not live performance.</>
              : change.reason}
            {series.partialCount > 0 && <> · {series.partialCount} partial (total UNKNOWN, not charted as complete)</>}
            {series.gaps.length > 0 && <> · {series.gaps.length} gap(s) preserved</>}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <input className={inputCls} value={snapSymbol} onChange={(e) => setSnapSymbol(e.target.value)}
              placeholder="Symbol, e.g. ETH" aria-label="Snapshot asset symbol" />
            <input className={inputCls} value={snapAmount} onChange={(e) => setSnapAmount(e.target.value)}
              placeholder="Amount (blank = UNKNOWN)" aria-label="Snapshot amount" inputMode="decimal" />
            <input className={inputCls} value={snapValue} onChange={(e) => setSnapValue(e.target.value)}
              placeholder="Value USD (blank = UNKNOWN)" aria-label="Snapshot value USD" inputMode="decimal" />
          </div>
          <button type="button" className={`${btnCls} mt-2 w-full`} onClick={recordSnapshot}>
            Record Snapshot (owner-recorded)
          </button>
          {[...snapshots].slice(-5).reverse().map((s) => (
            <p key={s.id} className="mt-2 font-mono text-[11px] text-[#B8B8B8]">
              {new Date(s.recordedAt).toLocaleString()} · {s.source} · {s.completeness} ·{' '}
              {s.totalValueUsd !== null
                ? <span style={{ color: GOLD }}>${s.totalValueUsd.toFixed(2)}</span>
                : <span className="text-[#FFB020]">UNKNOWN</span>}
              {' '}· {s.assets.map((a) => a.symbol).join(', ')}
            </p>
          ))}
        </section>

        {/* C. Allowance risk education */}
        <section aria-label="Allowance risk education" className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">🛡 Allowance Risk Education</h3>
            <StatusPill status="EDUCATION ONLY — NO EXECUTION" tone="warn" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Learn what token approvals are and how they can put funds at risk. Completing this
            does not make any wallet safe or verified.
          </p>
          {ALLOWANCE_MODULES.map((m) => {
            const done = education.modulesCompleted.includes(m.id);
            const open = openModule === m.id;
            return (
              <div key={m.id} className="mt-2 rounded-xl bg-[#101010] p-3">
                <button type="button" className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left"
                  aria-expanded={open} onClick={() => setOpenModule(open ? null : m.id)}>
                  <span className="text-xs font-semibold text-white">{m.title}</span>
                  <span className="font-mono text-[10px] text-[#B8B8B8]">{done ? 'READ ✓' : 'QUEST OPEN'} {open ? '▲' : '▼'}</span>
                </button>
                {open && (
                  <>
                    {m.lines.map((line, i) => (
                      <p key={i} className="mt-1 text-xs leading-relaxed text-[#C9D4DE]">{line}</p>
                    ))}
                    <button type="button" className={`${btnCls} mt-2`} onClick={() => toggleModule(m.id)}>
                      {done ? 'Mark unread' : 'Mark read'}
                    </button>
                  </>
                )}
              </div>
            );
          })}
          <div className="mt-3 flex flex-wrap gap-2">
            {ALLOWANCE_LINKS_OUT.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={btnCls}>
                {l.label}
              </a>
            ))}
          </div>
          <p className={`${micro} mt-2 text-[#8a8a8a]`}>
            LINKS OUT ONLY — YOU LEAVE MTI6. MTI6 CANNOT REVOKE FOR YOU AND WILL NEVER ASK FOR YOUR SEED PHRASE.
          </p>
        </section>

        {/* D. Unsigned intent drafts */}
        <section aria-label="Prepare drafts" className={cardCls}>
          <h3 className="text-sm font-semibold text-white">📝 Prepare Drafts — Unsigned Intents</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Draft what you might do later, review it calmly, decide outside MTI6. Drafts are
            unsigned and not sent. EXECUTE is disabled.
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Intent type">
            {(['SEND', 'SWAP', 'STAKE', 'BRIDGE', 'OTHER'] as IntentType[]).map((t) => (
              <button key={t} type="button" aria-pressed={intentType === t}
                onClick={() => setIntentType(t)}
                className={`${btnCls} ${intentType === t ? 'border-[#E3B341] text-[#E3B341]' : ''}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="mt-2 grid gap-2">
            <input className={inputCls} value={toLabel} onChange={(e) => setToLabel(e.target.value)}
              placeholder="Destination label" aria-label="Draft destination label" />
            <input className={inputCls} value={toAddr} onChange={(e) => setToAddr(e.target.value)}
              placeholder="Destination public address (optional)" aria-label="Draft destination public address" autoComplete="off" />
            <div className="grid gap-2 sm:grid-cols-2">
              <input className={inputCls} value={asset} onChange={(e) => setAsset(e.target.value)}
                placeholder="Asset, e.g. ETH" aria-label="Draft asset" />
              <input className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (blank = UNKNOWN)" aria-label="Draft amount" inputMode="decimal" />
            </div>
            <button type="button" className={btnCls} onClick={addDraft}>Save Unsigned Draft</button>
          </div>

          {drafts.length === 0 && (
            <p className="mt-3 text-xs text-[#8a8a8a]">No drafts prepared. A draft is a plan on paper — it moves nothing.</p>
          )}
          {drafts.map((d) => {
            const state = draftStateAt(d);
            const open = openDraft === d.id;
            return (
              <div key={d.id} className="mt-3 rounded-xl bg-[#101010] p-3">
                <button type="button" className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 text-left"
                  aria-expanded={open} onClick={() => setOpenDraft(open ? null : d.id)}>
                  <span className="text-xs font-semibold text-white">
                    {d.intentType} · {d.amount !== null
                      ? <span style={{ color: GOLD }}>{d.amount} {d.assetSymbol ?? ''}</span>
                      : <span className="text-[#FFB020]">AMOUNT UNKNOWN</span>}
                    {d.toLabel ? ` → ${d.toLabel}` : ''}
                  </span>
                  <StatusPill status={state} tone={state === 'DRAFT' || state === 'IN_REVIEW' || state === 'EXPIRED' ? 'warn' : 'neutral'} />
                </button>
                <p className={`${micro} text-[#8a8a8a]`}>
                  UNSIGNED — NOT SENT · EXPIRES {new Date(d.expiresAt).toLocaleDateString()}
                </p>
                {open && (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs leading-relaxed text-[#C9D4DE]">
                      <span className="font-semibold text-[#8B5CFF]">⭐ STAR:</span> {starDraftReview(d)}
                    </p>
                    {CHECKLIST_LABELS.map(([key, text]) => (
                      <label key={key} className="flex min-h-[44px] items-center gap-3 text-xs text-[#C9D4DE]">
                        <input type="checkbox" className="h-5 w-5 shrink-0"
                          checked={d.checklist[key]}
                          onChange={(e) => updateDraft({
                            ...d, updatedAt: Date.now(),
                            checklist: { ...d.checklist, [key]: e.target.checked },
                          })} />
                        {text}
                      </label>
                    ))}
                    <div className="flex flex-wrap gap-2">
                      {state === 'DRAFT' && (
                        <button type="button" className={btnCls} onClick={() => moveDraft(d, 'IN_REVIEW')}>Start review</button>
                      )}
                      {(state === 'DRAFT' || state === 'IN_REVIEW') && (
                        <button type="button" className={btnCls} disabled={!checklistComplete(d.checklist)}
                          onClick={() => moveDraft(d, 'OWNER_REVIEWED')}>Owner reviewed</button>
                      )}
                      {state === 'OWNER_REVIEWED' && (
                        <button type="button" className={btnCls}
                          onClick={() => moveDraft(d, 'READY_FOR_EXTERNAL_DECISION')}>
                          Ready for my decision outside MTI6
                        </button>
                      )}
                      {!['ARCHIVED', 'REJECTED_BY_OWNER'].includes(state) && (
                        <>
                          <button type="button" className={btnCls} onClick={() => moveDraft(d, 'ARCHIVED')}>Archive</button>
                          <button type="button" className={btnCls} onClick={() => moveDraft(d, 'REJECTED_BY_OWNER')}>Reject</button>
                        </>
                      )}
                    </div>
                    <button type="button" disabled aria-disabled="true"
                      className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/10 bg-[#151515] px-3 py-2 font-mono text-[11px] text-[#8a8a8a] opacity-70">
                      🔒 EXECUTE — DISABLED IN MTI6
                    </button>
                    <p className="text-[11px] text-[#8a8a8a]">
                      MTI6 prepares only. If you proceed, you do so in your own wallet, under your own control.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <p className={`${micro} text-[#8a8a8a]`}>
          WATCH-ONLY · NOT_CONNECTED · NO KEYS, SEEDS, SIGNING, OR WALLET CONNECTION · UNKNOWN NEVER $0
        </p>
      </div>
    </Panel>
  );
};
