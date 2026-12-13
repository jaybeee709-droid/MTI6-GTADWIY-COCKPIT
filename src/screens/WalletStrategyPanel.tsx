/* Wallet Strategy panel — Tracks A-D (owner direction 2026-12-13).
 * A Architecture+Registry · B Tap-to-Pay/Payments/prepare-only ·
 * C Secret Vault display + Vault District · D Owner-Controlled
 * Financial Authority (default LOCKED/OFF).
 * HARD BOUNDARY: no bot keys/seeds, no bot signing/broadcasting/
 * contract approval/money movement. Daniel tap-signs in his own
 * wallet. UNKNOWN never zero, no scores. Responsive: phone 1-col,
 * tablet 2-col, desktop 3-col; 44px touch targets throughout. */
import React, { useMemo, useState } from 'react';
import { Panel, StatusPill, TabBar } from './shared';
import {
  BOT_FORBIDDEN_ACTIONS, BOT_READERS, EVM_NETWORKS, GRANTABLE_ACTIONS,
  PAYMENTS_GLOBE, PRIVACY_NOTE, REVEAL_STATE, TAP_ROUTES, VISIBILITY_LEVELS,
  WALLET_LAYERS, authorityLabel, botMay, botVaultView, emergencyRevokeAll,
  grantAuthority, groupVaultCards, intentExpired, loadAudit, loadAuthority,
  loadRegistry, loadVaultCards, makeRegistryEntry, maskedCardLabel,
  preparePaymentIntent, qrRequestPayload, reorderVaultCards, revokeAuthority,
  saveAudit, saveAuthority, saveRegistry, saveVaultCards, tagVaultCard,
  toggleVaultPin, type AuditEntry, type AuthorityState, type BotAction,
  type PaymentIntent, type RegistryEntry, type VaultCard, type WalletLayerId,
} from '../wallet-strategy';

const TABS = ['A · Architecture', 'B · Tap-to-Pay', 'C · Vault District', 'D · Authority'] as const;
const inputCls = 'min-h-[44px] w-full rounded-xl border border-white/10 bg-[#151515] px-3 py-2 text-xs text-white placeholder-[#B8B8B8] outline-none';
const btnCls = 'flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-3 py-2 font-mono text-[11px] text-white hover:bg-[#202020]';
const micro = 'font-mono text-[10px] tracking-widest text-[#00B7FF]';

export const WalletStrategyPanel: React.FC = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  const [registry, setRegistry] = useState<RegistryEntry[]>(() => loadRegistry());
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [layer, setLayer] = useState<WalletLayerId>('OPERATIONS');
  const [regMsg, setRegMsg] = useState<string | null>(null);

  const [payTo, setPayTo] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payAsset, setPayAsset] = useState('USDC');
  const [payUsd, setPayUsd] = useState('');
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [payMsg, setPayMsg] = useState<string | null>(null);

  const [cards, setCards] = useState<VaultCard[]>(() => loadVaultCards());
  const [dragId, setDragId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState<Record<string, string>>({});

  const [authority, setAuthority] = useState<AuthorityState>(() => loadAuthority());
  const [audit, setAudit] = useState<AuditEntry[]>(() => loadAudit());
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const groups = useMemo(() => groupVaultCards(cards), [cards]);

  const addRegistry = () => {
    const result = makeRegistryEntry(label, address, layer);
    if ('error' in result) { setRegMsg(result.error); return; }
    const next = saveRegistry([...registry, result.entry]);
    setRegistry(next);
    setAddress('');
    setRegMsg(`Registered ${result.entry.label} as WATCH_ONLY public address. Balance UNKNOWN until measured — never $0. STAR + all 12 Tribe principals read this same address; no wallet per bot.`);
  };

  const prepare = () => {
    const usd = payUsd.trim() === '' ? null : Number(payUsd);
    const result = preparePaymentIntent({
      toPublicAddress: payTo, amount: payAmount, asset: payAsset,
      amountUsd: usd !== null && Number.isFinite(usd) ? usd : null,
    });
    if ('error' in result) { setPayMsg(result.error); setIntent(null); return; }
    setIntent(result.intent);
    setPayMsg('Unsigned intent PREPARED. Nothing moved. Daniel taps Pay → wallet pops up → Daniel tap-signs in his own wallet.');
  };

  const applyCards = (next: VaultCard[]) => setCards(saveVaultCards(next));

  const recordAudit = (entry: AuditEntry) => setAudit(saveAudit([...audit, entry]));
  const applyAuthority = (next: AuthorityState, entry: AuditEntry, msg: string) => {
    setAuthority(saveAuthority(next));
    recordAudit(entry);
    setAuthMsg(msg);
  };

  const toggleGrant = (bot: string, action: BotAction) => {
    if (botMay(authority, bot, action)) {
      const r = revokeAuthority(authority, bot, action);
      applyAuthority(r.state, r.audit, `${bot} / ${action} revoked.`);
    } else {
      const r = grantAuthority(authority, bot, action);
      applyAuthority(r.state, r.audit, r.denied ?? `${bot} may ${action} — preparation ceiling only; signing stays Daniel-only.`);
    }
  };

  return (
    <Panel title="Wallet Strategy — Vault · Operations · Tracking · Tap-to-Pay · Authority">
      <p className="text-xs leading-relaxed text-[#B8B8B8]">
        Bots watch, analyze, simulate, recommend and <span className="text-white">prepare</span> —
        Daniel tap-signs in his own wallet. No bot ever holds a private key or recovery phrase
        (masked or not), signs, broadcasts, approves a contract, or moves money.
      </p>
      <TabBar tabs={TABS} active={tab} onSelect={(t) => setTab(t as (typeof TABS)[number])} />

      {tab === TABS[0] && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {WALLET_LAYERS.map((l) => (
              <div key={l.id} className="min-w-0 rounded-xl bg-[#151515] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{l.title}</span>
                  <StatusPill status={l.status} />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">{l.purpose}</p>
                <p className="mt-2 font-mono text-[11px] text-white">{l.examples.join(' · ')}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">Custody: {l.custody}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">Bot access: {l.botAccess}</p>
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[#B8B8B8]">
            One EVM Operations wallet covers {EVM_NETWORKS.join(', ')}; one Solana wallet
            (Phantom or Backpack) covers Solana. No wallet is chosen or connected yet — registry
            entries below are public watch addresses only. {PRIVACY_NOTE}
          </p>
          <div>
            <div className={micro}>PUBLIC-ADDRESS REGISTRY — NO-KYC SELF-CUSTODY, WATCH-ONLY</div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <input aria-label="Wallet label" value={label} onChange={(e) => setLabel(e.target.value)}
                placeholder="Label, e.g. Rabby main" className={inputCls} />
              <input aria-label="Public address only" value={address} onChange={(e) => setAddress(e.target.value)}
                placeholder="PUBLIC address only — never a key/seed" className={inputCls} />
              <select aria-label="Wallet layer" value={layer} onChange={(e) => setLayer(e.target.value as WalletLayerId)} className={inputCls}>
                <option value="VAULT">Vault (hardware)</option>
                <option value="OPERATIONS">Operations</option>
                <option value="TRACKING">Tracking</option>
              </select>
              <button type="button" onClick={addRegistry} className={btnCls}>REGISTER WATCH ADDRESS</button>
            </div>
            {regMsg && <p className="mt-2 text-xs leading-relaxed text-[#FFB020]">{regMsg}</p>}
            {registry.length === 0 ? (
              <p className="mt-3 rounded-xl bg-[#151515] p-3 text-xs text-[#B8B8B8]">
                Registry empty — NOT_CONNECTED. Add only a public address; secret-shaped input is refused.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                {registry.map((e) => (
                  <div key={e.id} className="min-w-0 rounded-xl bg-[#151515] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{e.label} · {e.layer}</span>
                      <StatusPill status={e.status} />
                    </div>
                    <p className="mt-1 break-all font-mono text-[11px] text-[#B8B8B8]">{e.publicAddress}</p>
                    <p className="mt-1 text-[11px] text-[#B8B8B8]">
                      Networks: {e.networks.join(', ')} · Balance: UNKNOWN (unmeasured, never $0) ·
                      {' '}{e.kyc} · Readers: STAR + 12 Tribe (same address, no wallet per bot)
                    </p>
                    <button type="button" className={`${btnCls} mt-2`}
                      onClick={() => setRegistry(saveRegistry(registry.filter((r) => r.id !== e.id)))}>
                      REMOVE FROM REGISTRY
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === TABS[1] && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {TAP_ROUTES.map((r) => (
              <div key={r.id} className="min-w-0 rounded-xl bg-[#151515] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{r.title}</span>
                  <StatusPill status={r.status} />
                </div>
                <p className="mt-1 font-mono text-[11px] leading-relaxed text-white">{r.flow}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{r.note}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-[#151515] p-3.5">
            <div className={micro}>{PAYMENTS_GLOBE.title.toUpperCase()} — {PAYMENTS_GLOBE.status}</div>
            <p className="mt-1 text-xs text-white">{PAYMENTS_GLOBE.actions.join(' · ')}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{PAYMENTS_GLOBE.note}</p>
          </div>
          <div>
            <div className={micro}>PREPARE AN UNSIGNED PAYMENT INTENT — MTI6 → PAY → WALLET POPUP → DANIEL TAP-SIGNS</div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <input aria-label="Destination public address" value={payTo} onChange={(e) => setPayTo(e.target.value)}
                placeholder="Destination PUBLIC address" className={inputCls} />
              <input aria-label="Amount" inputMode="decimal" value={payAmount} onChange={(e) => setPayAmount(e.target.value)}
                placeholder="Amount" className={inputCls} />
              <input aria-label="Asset symbol" value={payAsset} onChange={(e) => setPayAsset(e.target.value.toUpperCase())}
                placeholder="USDC" className={inputCls} />
              <input aria-label="USD equivalent if known" inputMode="decimal" value={payUsd} onChange={(e) => setPayUsd(e.target.value)}
                placeholder="USD equiv. (blank = UNKNOWN)" className={inputCls} />
              <button type="button" onClick={prepare} className={btnCls}>PREPARE (UNSIGNED)</button>
            </div>
            {payMsg && <p className="mt-2 text-xs leading-relaxed text-[#FFB020]">{payMsg}</p>}
            {intent && (
              <div className="mt-3 rounded-xl border border-white/15 bg-[#151515] p-3.5 text-xs leading-relaxed text-[#B8B8B8]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white">
                    {intent.amount} {intent.asset} → <span className="break-all font-mono text-[11px]">{intent.toPublicAddress}</span>
                  </span>
                  <StatusPill status={intentExpired(intent) ? 'EXPIRED — RE-PREPARE' : intent.state} />
                </div>
                <p className="mt-1">Quote: {intent.quote}</p>
                <p>Gas: {intent.gasEstimate}</p>
                <p>Safeguards: {intent.safeguards.label}</p>
                <p>Expires: {new Date(intent.expiresAt).toLocaleTimeString()} · Bot can sign: NO — never.</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {intent.riskNotes.map((n) => <li key={n}>{n}</li>)}
                </ul>
                <p className="mt-1 text-white">{intent.nextStep}</p>
                <p className="mt-1 break-all font-mono text-[11px]">QR REQUEST PAYLOAD: {qrRequestPayload(intent)}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === TABS[2] && (
        <div className="mt-4 space-y-4">
          <p className="text-xs leading-relaxed text-[#B8B8B8]">
            Vault District shows key <span className="text-white">NAMES only</span> as masked cards
            (ABCD ••• WXYZ, from the name). Values never enter MTI6. Drag cards to sort (or use
            pin/tag on touch), group and pin what matters. Bots see only exists / status / permission.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {VISIBILITY_LEVELS.map((v) => (
              <div key={v.level} className="rounded-xl bg-[#151515] p-3">
                <div className="font-mono text-[11px] text-white">VISIBILITY {v.level} · {v.title.toUpperCase()}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{v.meaning}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#FFB020]">Reveal: {REVEAL_STATE}</p>
          {groups.map(({ group, cards: groupCards }) => (
            <div key={group}>
              <div className={micro}>{group.toUpperCase()}</div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {groupCards.map((card) => {
                  const bot = botVaultView(card);
                  return (
                    <div key={card.id} draggable
                      onDragStart={() => setDragId(card.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => { if (dragId) applyCards(reorderVaultCards(cards, dragId, card.id)); setDragId(null); }}
                      className="min-w-0 rounded-xl border border-white/10 bg-[#151515] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-white">{maskedCardLabel(card.keyName)}</span>
                        <StatusPill status={card.status} />
                      </div>
                      <p className="mt-1 break-all font-mono text-[11px] text-[#B8B8B8]">{card.keyName} · visibility {card.visibility}/4</p>
                      <p className="mt-1 text-[11px] text-[#B8B8B8]">
                        Bot view: exists {String(bot.exists)} · status {bot.status} · permission {bot.permission}
                      </p>
                      {card.tags.length > 0 && (
                        <p className="mt-1 font-mono text-[10px] text-[#00B7FF]">{card.tags.map((t) => `#${t}`).join(' ')}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" className={btnCls} aria-pressed={card.pinned}
                          onClick={() => applyCards(toggleVaultPin(cards, card.id))}>
                          {card.pinned ? 'PINNED' : 'PIN'}
                        </button>
                        <input aria-label={`Tag for ${card.keyName}`} value={tagInput[card.id] ?? ''}
                          onChange={(e) => setTagInput({ ...tagInput, [card.id]: e.target.value })}
                          placeholder="tag" className="min-h-[44px] w-24 rounded-xl border border-white/10 bg-[#101010] px-2 text-xs text-white outline-none" />
                        <button type="button" className={btnCls}
                          onClick={() => { applyCards(tagVaultCard(cards, card.id, tagInput[card.id] ?? '')); setTagInput({ ...tagInput, [card.id]: '' }); }}>
                          TAG
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === TABS[3] && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#151515] p-3.5">
            <div>
              <div className="text-sm font-semibold text-white">{authorityLabel(authority)}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">
                Default LOCKED/OFF. Daniel alone grants, per Tribe principal / per bot / per action,
                up to PREPARE. {BOT_FORBIDDEN_ACTIONS.join(' / ')} are permanently bot-forbidden —
                no grant can enable them. Every change is audited below.
              </p>
            </div>
            <button type="button" className="flex min-h-[44px] items-center rounded-xl border border-[#FFB020]/50 px-3 py-2 font-mono text-[11px] text-[#FFB020] hover:bg-[#202020]"
              onClick={() => { const r = emergencyRevokeAll(); applyAuthority(r.state, r.audit, 'EMERGENCY REVOKE ALL done — LOCKED / OFF, No Authority Granted.'); }}>
              EMERGENCY REVOKE ALL
            </button>
          </div>
          {authMsg && <p className="text-xs leading-relaxed text-[#FFB020]">{authMsg}</p>}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            {BOT_READERS.map((bot) => (
              <div key={bot} className="min-w-0 rounded-xl bg-[#151515] p-3">
                <div className="font-mono text-xs font-semibold text-white">{bot}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GRANTABLE_ACTIONS.map((action) => {
                    const on = botMay(authority, bot, action);
                    return (
                      <button key={action} type="button" aria-pressed={on}
                        onClick={() => toggleGrant(bot, action)}
                        className={`flex min-h-[44px] items-center rounded-lg border px-2 py-1 font-mono text-[10px] hover:bg-[#202020] ${on ? 'border-[#00B7FF] text-[#00B7FF]' : 'border-white/15 text-[#B8B8B8]'}`}>
                        {action} {on ? 'ON' : 'OFF'}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
                  SIGN / BROADCAST / APPROVE_CONTRACT / MOVE_MONEY: FORBIDDEN — Daniel only
                </p>
              </div>
            ))}
          </div>
          <div>
            <div className={micro}>AUTHORITY AUDIT LOG</div>
            {audit.length === 0 ? (
              <p className="mt-2 rounded-xl bg-[#151515] p-3 text-xs text-[#B8B8B8]">
                No authority events recorded. Default stands: LOCKED / OFF — No Authority Granted.
              </p>
            ) : (
              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
                {[...audit].reverse().map((a) => (
                  <p key={a.id} className="rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                    {new Date(a.at).toLocaleString()} · {a.actor} · {a.event} · {a.detail}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
};
