/* Full hookups (owner Dec 25 21:10 EST): GitHub CI verdict, MQTT
 * adapters, connector catalog, wallet watch-only. Keyless/read-only,
 * CAN_EXECUTE=false, email-only-or-nothing, UNKNOWN never zero. */

/* ---- GitHub CI verdict: exact-head only, never call stale green ---- */
export interface CiRun { name: string; runNumber: number; headSha: string;
  status: string; conclusion: string | null; at: string | null; url: string }
export type CiVerdict = 'GREEN'|'RED'|'PENDING'|'NO_RUN_FOR_HEAD'|'UNKNOWN';
export function ciVerdict(headSha: string | null, runs: CiRun[] | undefined,
  workflow = 'workforce-ci'): { verdict: CiVerdict; run: CiRun | null } {
  if (!headSha || !runs) return { verdict: 'UNKNOWN', run: null };
  const mine = runs.filter(r => r.name === workflow);
  const exact = mine.find(r => r.headSha === headSha);
  if (!exact) return { verdict: 'NO_RUN_FOR_HEAD', run: mine[0] ?? null };
  if (exact.status !== 'completed') return { verdict: 'PENDING', run: exact };
  return { verdict: exact.conclusion === 'success' ? 'GREEN' : 'RED', run: exact };
}

/* ---- MQTT over WebSocket: minimal MQTT 3.1.1 subscribe client ---- */
export interface MqttFeed { id: string; label: string; url: string; topic: string; note: string }
export const MQTT_FEEDS: MqttFeed[] = [
  { id:'digitraffic-ais', label:'🚢 Ships AIS MQTT (Finland/Baltic)', url:'wss://meri.digitraffic.fi:443/mqtt', topic:'vessels-v2/+/location', note:'Digitraffic CC BY, probe-verified Dec 25' },
  { id:'hsl', label:'🚇 Helsinki transit MQTT (HSL)', url:'wss://mqtt.hsl.fi:443/', topic:'/hfp/v2/journey/ongoing/vp/bus/#', note:'HSL vehicles, probe-verified Dec 25' },
  { id:'digitransit-rail', label:'🚆 Finland trains MQTT (Digitransit)', url:'wss://mqtt.digitransit.fi:443/', topic:'/gtfsrt/vp/digitraffic/#', note:'GTFS-RT protobuf, topic carries route/vehicle' },
  { id:'digitraffic-road', label:'🛣️ Road sensors MQTT (Digitraffic)', url:'wss://tie.digitraffic.fi:443/mqtt', topic:'tms-v2/+/+', note:'Traffic/weather sensors, minute cadence' },
  { id:'emqx-test', label:'🧪 EMQX sandbox (transport test only)', url:'wss://broker.emqx.io:8084/mqtt', topic:'mti6/selftest', note:'Public sandbox — never real data' },
];
const encStr = (s: string) => { const b = new TextEncoder().encode(s);
  return [b.length >> 8, b.length & 255, ...b]; };
const remLen = (n: number) => { const o: number[] = [];
  do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; };
export function mqttConnectPacket(clientId: string): Uint8Array {
  const body = [...encStr('MQTT'), 4, 2, 0, 60, ...encStr(clientId)];
  return new Uint8Array([0x10, ...remLen(body.length), ...body]);
}
export function mqttSubscribePacket(topic: string, id = 1): Uint8Array {
  const body = [id >> 8, id & 255, ...encStr(topic), 0];
  return new Uint8Array([0x82, ...remLen(body.length), ...body]);
}
export function parseMqttPublish(buf: Uint8Array): { topic: string; payload: string } | null {
  if ((buf[0] & 0xf0) !== 0x30) return null;
  let i = 1, mult = 1, len = 0;
  for (;;) { const d = buf[i++]; len += (d & 127) * mult; mult *= 128; if (!(d & 128)) break; if (i > 5) return null; }
  const tlen = (buf[i] << 8) | buf[i + 1]; i += 2;
  const topic = new TextDecoder().decode(buf.slice(i, i + tlen)); i += tlen;
  if (((buf[0] >> 1) & 3) > 0) i += 2; // packet id when QoS>0
  return { topic, payload: new TextDecoder().decode(buf.slice(i, 1 + (i - 1) + len)).slice(0, 200) };
}
export function tapMqtt(f: MqttFeed, timeoutMs = 15000): Promise<{ state: string; value: string; at: string | null }> {
  return new Promise(resolve => {
    let done = false;
    const finish = (state: string, value: string) => { if (done) return; done = true;
      try { ws.close(); } catch { /* closed */ }
      resolve({ state, value, at: state === 'LIVE' ? new Date().toISOString() : null }); };
    let ws: WebSocket;
    try { ws = new WebSocket(f.url, 'mqtt'); } catch { resolve({ state:'ERROR', value:'WebSocket blocked — NO_DATA', at:null }); return; }
    ws.binaryType = 'arraybuffer';
    const t = setTimeout(() => finish('NO_DATA', 'Connected window passed with no message — NO_DATA, not guessed'), timeoutMs);
    ws.onopen = () => ws.send(mqttConnectPacket(`mti6-${Math.random().toString(36).slice(2, 10)}`));
    ws.onmessage = (ev) => {
      const buf = new Uint8Array(ev.data as ArrayBuffer);
      if ((buf[0] & 0xf0) === 0x20) { // CONNACK
        if (buf[3] !== 0) { clearTimeout(t); finish('ERROR', `Broker refused (code ${buf[3]}) — NO_DATA`); return; }
        ws.send(mqttSubscribePacket(f.topic)); return;
      }
      const msg = parseMqttPublish(buf);
      if (msg) { clearTimeout(t); finish('LIVE', `${msg.topic} · ${msg.payload.slice(0, 120)}`); }
    };
    ws.onerror = () => { clearTimeout(t); finish('ERROR', 'MQTT connection failed — NO_DATA'); };
  });
}

/* ---- Connector catalog: one honest list, NOT_CONNECTED default ---- */
export type EmailGate = 'KEYLESS_NO_SIGNUP'|'EMAIL_ONLY_OK'|'EXISTING_ACCOUNT_OWNER_TAP'|'FAILS_EMAIL_ONLY_KYC'|'SKIP';
export interface Connector { id: string; name: string; cat: string; url: string;
  status: 'NOT_CONNECTED'|'KEYLESS_LIVE'; gate: EmailGate; note: string }
const C = (id: string, name: string, cat: string, url: string, gate: EmailGate, note: string,
  status: Connector['status'] = 'NOT_CONNECTED'): Connector => ({ id, name, cat, url, gate, note, status });
export const CONNECTORS: Connector[] = [
  C('github','GitHub','Code','https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT','KEYLESS_NO_SIGNUP','Repo/PR/CI read keyless via gateway','KEYLESS_LIVE'),
  C('gitlab','GitLab','Code','https://gitlab.com/','EMAIL_ONLY_OK','Code hosting catalog'),
  C('replit','Replit','Code','https://replit.com/','EXISTING_ACCOUNT_OWNER_TAP','Account evidence in mail'),
  C('huggingface','Hugging Face','AI','https://huggingface.co/','EMAIL_ONLY_OK','Models/datasets'),
  C('groq','Groq console','AI','https://console.groq.com/','EMAIL_ONLY_OK','Key seam, owner-placed'),
  C('openrouter','OpenRouter','AI','https://openrouter.ai/','EXISTING_ACCOUNT_OWNER_TAP','STAR key placed by owner'),
  C('gmail','Gmail','Mail','https://mail.google.com/','EXISTING_ACCOUNT_OWNER_TAP','Official site only, bots prepare'),
  C('outlook','Outlook Mail','Mail','https://outlook.live.com/','EXISTING_ACCOUNT_OWNER_TAP','Official site only'),
  C('proton','Proton Mail','Mail','https://proton.me/mail','EMAIL_ONLY_OK','Private mail catalog'),
  C('drive','Google Drive','Drive','https://drive.google.com/','EXISTING_ACCOUNT_OWNER_TAP','Save archive, owner tap'),
  C('onedrive','OneDrive','Drive','https://onedrive.live.com/','EXISTING_ACCOUNT_OWNER_TAP','Save archive, owner tap'),
  C('dropbox','Dropbox','Drive','https://www.dropbox.com/','EMAIL_ONLY_OK','Files catalog'),
  C('gcal','Google Calendar','Productivity','https://calendar.google.com/','EXISTING_ACCOUNT_OWNER_TAP','Draft events, owner approves'),
  C('gdocs','Google Docs','Productivity','https://docs.google.com/','EXISTING_ACCOUNT_OWNER_TAP','No silent edits'),
  C('gsheets','Google Sheets','Productivity','https://sheets.google.com/','EXISTING_ACCOUNT_OWNER_TAP','No silent edits'),
  C('gphotos','Google Photos','Productivity','https://photos.google.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('gmeet','Google Meet','Productivity','https://meet.google.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('m365','Microsoft 365','Productivity','https://www.office.com/','EXISTING_ACCOUNT_OWNER_TAP','Word/Excel/PowerPoint web'),
  C('teams','Microsoft Teams','Productivity','https://teams.microsoft.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('zoom','Zoom','Productivity','https://zoom.us/','EMAIL_ONLY_OK','Meetings catalog'),
  C('notion','Notion','Productivity','https://www.notion.so/','EMAIL_ONLY_OK','Notes catalog'),
  C('slack','Slack','Productivity','https://slack.com/','EMAIL_ONLY_OK','Chat catalog'),
  C('facebook','Facebook','Social','https://www.facebook.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('messenger','Messenger','Social','https://www.messenger.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('instagram','Instagram','Social','https://www.instagram.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('threads','Threads','Social','https://www.threads.net/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('whatsapp','WhatsApp Web','Social','https://web.whatsapp.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('youtube','YouTube','Social','https://www.youtube.com/','EXISTING_ACCOUNT_OWNER_TAP','Data API in signup queue'),
  C('spotify','Spotify','Social','https://open.spotify.com/','EXISTING_ACCOUNT_OWNER_TAP','Owner tap only'),
  C('cashapp','Cash App','Finance','https://cash.app/','FAILS_EMAIL_ONLY_KYC','Pinned, NOT_CONNECTED, balance NO_DATA'),
  C('paypal','PayPal','Finance','https://www.paypal.com/','FAILS_EMAIL_ONLY_KYC','Pinned, NOT_CONNECTED, balance NO_DATA'),
  C('chime','Chime','Finance','https://www.chime.com/','FAILS_EMAIL_ONLY_KYC','Pinned, NOT_CONNECTED, balance NO_DATA'),
  C('venmo','Venmo','Finance','https://venmo.com/','FAILS_EMAIL_ONLY_KYC','Catalog only'),
  C('coinbase','Coinbase','Finance','https://www.coinbase.com/','FAILS_EMAIL_ONLY_KYC','Account check owner-led; keyless prices LIVE'),
  C('robinhood','Robinhood','Finance','https://robinhood.com/','FAILS_EMAIL_ONLY_KYC','Catalog only'),
  C('shopify','Shopify','Selling','https://www.shopify.com/','FAILS_EMAIL_ONLY_KYC','Seller payout KYC'),
  C('ebay','eBay','Selling','https://www.ebay.com/','FAILS_EMAIL_ONLY_KYC','Seller payout KYC'),
  C('etsy','Etsy','Selling','https://www.etsy.com/','FAILS_EMAIL_ONLY_KYC','Seller payout KYC'),
  C('amazon-seller','Amazon Seller','Selling','https://sellercentral.amazon.com/','FAILS_EMAIL_ONLY_KYC','Seller payout KYC'),
  C('honeygain','Honeygain','Earning','https://honeygain.com/','EXISTING_ACCOUNT_OWNER_TAP','Joined Dec 19, payout unconfirmed'),
  C('swagbucks','Swagbucks','Earning','https://www.swagbucks.com/','EMAIL_ONLY_OK','Owner joins one by one'),
  C('brave','Brave Rewards','Earning','https://brave.com/rewards/','EMAIL_ONLY_OK','Payout mode first'),
  C('nycgov','NYC.gov / NYC.ID','Gov NYC','https://www.nyc.gov/','EXISTING_ACCOUNT_OWNER_TAP','Official site only, never emailed links'),
  C('511ny','511NY','Gov NYC','https://511ny.org/','EXISTING_ACCOUNT_OWNER_TAP','Submitted — do not re-apply'),
  C('mta','MTA','Gov NYC','https://www.mta.info/','KEYLESS_NO_SIGNUP','Transit feeds keyless seams'),
  C('netlify','Netlify','Hosting','https://app.netlify.com/','EXISTING_ACCOUNT_OWNER_TAP','Deploy Preview host'),
  C('cloudflare','Cloudflare','Hosting','https://dash.cloudflare.com/','EMAIL_ONLY_OK','DNS/workers catalog'),
];

/* ---- Wallet watch-only: public address in, secrets refused ---- */
export type WalletKind = 'EVM'|'BTC'|'SOLANA'|'UNKNOWN';
export function classifyWatchAddress(raw: string):
  { ok: true; kind: WalletKind; address: string } | { ok: false; reason: string } {
  const a = raw.trim();
  if (!a) return { ok: false, reason: 'Paste a public address only.' };
  if (/\s/.test(a) || a.length > 120)
    return { ok: false, reason: 'Refused: looks like a seed phrase or secret — never paste those anywhere.' };
  if (/^(0x)?[0-9a-fA-F]{64}$/.test(a) || /^(xprv|tprv|sk-|-----)/.test(a))
    return { ok: false, reason: 'Refused: that is secret-shaped (private key). Public address only.' };
  if (/^0x[0-9a-fA-F]{40}$/.test(a)) return { ok: true, kind: 'EVM', address: a };
  if (/^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(a)) return { ok: true, kind: 'BTC', address: a };
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a)) return { ok: true, kind: 'SOLANA', address: a };
  return { ok: false, reason: 'Not a recognized public address (EVM 0x…, BTC bc1…, Solana). Nothing stored.' };
}
export const WALLET_WATCH_KEY = 'mti6_wallet_watch_v1';
export function loadWatchList(): Array<{ kind: WalletKind; address: string }> {
  try { const v = JSON.parse(localStorage.getItem(WALLET_WATCH_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(x => x && typeof x.address === 'string') : []; }
  catch { return []; }
}
export function saveWatchList(list: Array<{ kind: WalletKind; address: string }>) {
  try { localStorage.setItem(WALLET_WATCH_KEY, JSON.stringify(list.slice(0, 20))); } catch { /* storage full */ }
}

export const hookupsCounts = () => ({
  mqtt: MQTT_FEEDS.length,
  connectors: CONNECTORS.length,
  connectorsKeylessLive: CONNECTORS.filter(c => c.status === 'KEYLESS_LIVE').length,
  connectorsNotConnected: CONNECTORS.filter(c => c.status === 'NOT_CONNECTED').length,
});
export function validateHookups(): string[] {
  const e: string[] = [];
  if (!MQTT_FEEDS.every(f => f.url.startsWith('wss://'))) e.push('mqtt-wss-only');
  if (!CONNECTORS.every(c => c.url.startsWith('https://'))) e.push('connector-https-only');
  if (new Set(CONNECTORS.map(c => c.id)).size !== CONNECTORS.length) e.push('connector-dupe-id');
  if (ciVerdict('abc', [{ name:'workforce-ci', runNumber:1, headSha:'xyz', status:'completed', conclusion:'success', at:null, url:'' }]).verdict !== 'NO_RUN_FOR_HEAD') e.push('ci-stale-green');
  if (classifyWatchAddress('word '.repeat(12).trim()).ok) e.push('seed-refusal');
  return e;
}
