/* Privacy architecture (owner Dec 25 20:33 EST): "not have folk
 * in his business, build that way even if just take stocks out."
 * Local-first data, encrypted cloud memory ciphertext-only,
 * minimal data sharing, no data sale, per-connection sharing
 * rules, cash-out route chooser minimizing intermediaries
 * LAWFULLY, privacy dashboard: what leaves device, where.
 * Privacy is not reporting evasion: lawful tax/venue reporting
 * still happens; MTI6 simply shares nothing extra. */
export const PRIVACY_CAN_EXECUTE = false;
export interface DataFlow {
  id: string; data: string; stays: string; leavesTo: string;
  when: string; control: string;
}
export const DATA_FLOWS: DataFlow[] = [
  { id: 'portfolio', data: 'Paper portfolio, watchlist, alerts, arena trades', stays: 'This device (localStorage)', leavesTo: 'Nowhere by default', when: 'Never, unless you export/share', control: 'Export CSV / clear in Settings' },
  { id: 'tax-lots', data: 'Tax lots / cost basis records', stays: 'This device', leavesTo: 'Only where YOU send the export (tax pro)', when: 'Your tap only', control: 'Export or delete locally' },
  { id: 'cloud-memory', data: 'Cloud memory backup', stays: 'Encrypted on device first', leavesTo: 'Netlify Blobs as CIPHERTEXT ONLY — server cannot read it', when: 'Only after your passphrase SAVE tap', control: 'Passphrase is yours; no passphrase = no readable backup' },
  { id: 'quotes-crypto', data: 'Crypto symbol lookups (BTC, ETH…)', stays: '—', leavesTo: 'Keyless price providers / gateway (symbol only, no identity, no holdings)', when: 'When you tap a symbol', control: 'Tap-to-fetch only; nothing auto-sent' },
  { id: 'quotes-stock', data: 'Stock ticker lookups', stays: '—', leavesTo: 'Finnhub via MTI6 gateway (ticker only, key server-side, no holdings)', when: 'When you tap a ticker', control: 'Tap-to-fetch only; stocks can be taken out entirely (see below)' },
  { id: 'keys', data: 'API keys you paste', stays: 'Masked box → gateway/server env, never chat/memory/GitHub', leavesTo: 'That provider only, for its calls', when: 'TEST LIVE / quote taps', control: 'Revoke at provider anytime' },
  { id: 'wallet', data: 'Wallet address (if you connect, reserved gate)', stays: 'Public address only; seed/private keys NEVER enter MTI6', leavesTo: 'Chain is public by design — anyone can see address activity', when: 'Only on your connect ruling', control: 'Fresh address per purpose reduces linkage lawfully' },
  { id: 'cashout', data: 'Cash-out at licensed venue', stays: '—', leavesTo: 'Venue/bank + lawful reporting (1099-DA, AML) — exchanges can tell cash-out', when: 'When YOU cash out in official app', control: 'Choose fewest-intermediary lawful route below; records stay clean' },
  { id: 'cameras', data: 'Camera registry/event log', stays: 'This device; footage stays on camera/device', leavesTo: 'Officer-view package only on your tap, expiring', when: 'Your tap only', control: 'Retention + expiry in Camera Settings' },
  { id: 'location', data: 'GPS / place pins', stays: 'This device; one-shot MY LOCATION, no tracking', leavesTo: 'Map tile/OSM queries for the area you view (no identity)', when: 'When you open maps/tap location', control: 'Manual pins; never watchPosition' },
];
export const PRIVACY_RULES = [
  'Local-first: portfolio, watchlist, tax, arena, cameras live on this device by default.',
  'Encrypted cloud memory is ciphertext-only — MTI6 servers store what they cannot read.',
  'Minimal sharing: symbol/ticker lookups only, tap-to-fetch, no holdings or identity attached.',
  'No data sale. Ever. No ad trackers in MTI6.',
  'Per-connection sharing rules: each connection (venue, provider, person) gets only what that connection needs, set by you, revocable.',
  'Secrets wall: no seed phrases, private keys, passwords or card details in MTI6, chat, GitHub or memory.',
  'Privacy ≠ evasion: lawful tax/venue reporting still happens; we share nothing beyond what law + your taps require.',
  'Take-stocks-out option: if stock data sharing ever bothers you, CRYPTO filter hides stocks; removing Stocks World is your ruling, one tap to ask.',
];
/* Cash-out chooser minimizing intermediaries LAWFULLY: fewer hops
 * = fewer parties seeing the money trail. Ranked, honest KYC. */
export interface RouteRank { route: string; intermediaries: number; note: string }
export const CASHOUT_PRIVACY_RANK: RouteRank[] = [
  { route: 'Licensed exchange → your bank (ACH)', intermediaries: 2, note: 'Fewest hops: exchange + bank. Both KYC + lawful reporting.' },
  { route: 'Cash App BTC sell → Cash App balance → bank', intermediaries: 2, note: 'BTC only; Cash App + bank see it.' },
  { route: 'Licensed exchange → bank → PayPal', intermediaries: 3, note: 'Extra hop, extra party — only if you need PayPal balance.' },
  { route: 'Crypto debit card spends', intermediaries: 3, note: 'Issuer + network + merchant see each spend; every spend taxable.' },
  { route: 'DEX → wallet → exchange → bank', intermediaries: 3, note: 'Self-custody hop adds public chain trail; off-ramp still KYC.' },
];
export function privacyProblems(): string[] {
  const p: string[] = [];
  if (PRIVACY_CAN_EXECUTE !== false) p.push('CAN_EXECUTE');
  for (const f of DATA_FLOWS) if (!f.stays || !f.leavesTo || !f.control) p.push(`flow ${f.id}`);
  if (!PRIVACY_RULES.some((r) => r.includes('No data sale'))) p.push('no-sale rule');
  if (!PRIVACY_RULES.some((r) => r.includes('ciphertext-only'))) p.push('ciphertext rule');
  return p;
}
