/**
 * Terms/prep Dec 29, 2026 — Lane H (owner Dec 29).
 * Evidence-dated verification + prep-only queues. NOTHING wired, no
 * signup, no key, no wallet, no walkthrough, no ruling assumed.
 * DISCOVERED != VERIFIED != SUPPORTED. Reachable/keyless != licensed.
 * UNKNOWN is never zero. CAN_EXECUTE stays false.
 * Catalog edits are REPORTED for the integrator, not made here.
 */
export const TERMS_PREP_DATE = '2026-12-29' as const;
export const TERMS_PREP_CAN_EXECUTE = false as const;
export const TERMS_PREP_WIRED = false as const;

/** verified = terms verified for stated scope; catalog = keep faded/
 * inert record; avoid = do not use for MTI6 display/redistribution;
 * unverified = evidence does not establish the needed right. */
export type TermsVerdict = 'VERIFIED_LIMITED' | 'CATALOG' | 'AVOID' | 'UNVERIFIED';

export interface TermsEntry {
  id: string;
  name: string;
  verdict: TermsVerdict;
  /** What MTI6 may / may not do on this evidence. */
  mtI6Use: string;
  licence: string;
  commercialUse: string;
  attribution: string;
  keyOrCard: string;
  evidence: readonly string[];
  citations: readonly string[];
  /** Exact change integrator should make in research2928-catalog.ts. */
  catalogChangeForIntegrator: string;
  faded: true;
  inert: true;
  canExecute: false;
}

const base = { faded: true, inert: true, canExecute: false } as const;

export const TERMS_VERDICTS: readonly TermsEntry[] = [
  {
    ...base, id: 'alltick', name: 'AllTick', verdict: 'AVOID',
    mtI6Use: 'AVOID for MTI6 display/redistribution and any LIVE label. Do not owner-tap a demo token for a display feed. Revisit only with a written display/redistribution licence naming the legal counterparty.',
    licence: 'No display/redistribution licence evidenced. Own pages: informational only, not for trading/investing, redistribution not permitted; FAQ: redistribution/resale generally restricted, display addressed in data licence, confirm before launching.',
    commercialUse: 'Not established for customer-facing display. Contradictory marketing claims exchange-approved/clear redistribution rights with no exchange or licence named — marketing does not override the disclaimer.',
    attribution: 'UNKNOWN — attribution does not cure a redistribution ban.',
    keyOrCard: 'Account/API key required; paid tiers reported USDT-denominated in catalog (not re-verified here). No tap proposed.',
    evidence: [
      'Identity PARTIAL only: About page gives a WeWork Beach Centre, 15 Beach Road, Singapore address, no legal entity name/registration on the page read Dec 29.',
      'Domain split alltick.co vs alltick.io FAQ; FAQ itself hedges (typically/usually, contact support) — not a licence.',
      'Terms transcription (APIs.io, read from AllTick page 2026-11-09, unverified by APIs.io): must not redistribute; no copy/disseminate/sell without written consent; governing law left as [Your Country] placeholder.',
    ],
    citations: [
      'https://alltick.co/about',
      'https://alltick.co/blog/alltick-partners-with-statusgator-to-strengthen-real-time-market-data-api-availability-monitoring',
      'https://alltick.io/faqs',
      'https://apis.io/api-terms/alltick-api/alltick-api-terms-of-service/',
    ],
    catalogChangeForIntegrator: 'alltick: VERIFY_FIRST -> AVOID_DISPLAY_REDISTRIBUTION, keep VERIFY_FIRST_NOT_CONNECTED/faded/inert; officialUrl stays https://alltick.co; add flags REDISTRIBUTION_NOT_PERMITTED, INFORMATIONAL_ONLY, LEGAL_ENTITY_UNNAMED, NEVER_LIVE_UNTESTED; nextStep = written licence + legal counterparty first, no demo tap for display.',
  },
  {
    ...base, id: 'agent-parts', name: 'Agent Parts API (agentparts.dev)', verdict: 'VERIFIED_LIMITED',
    mtI6Use: 'CATALOG in MTI6. Verified only for free lookup, private/internal analysis (incl. at a company) and brief quoted excerpts with credit. Displaying original copy in a commercial product, bulk copy, redistribution, mirroring or resale needs separate permission — MTI6 display is NOT cleared.',
    licence: 'Own reuse terms effective Dec 28, 2026 (read Dec 29). Not MIT: the MIT Agent Parts UI parts at agentsparts.com are a different product — do not transfer that licence.',
    commercialUse: 'Internal company analysis allowed; commercial-product display requires separate permission. Credit alone does not authorize it.',
    attribution: 'Brief quote: name Agent Parts, link relevant profile/study, include review/edition date, preserve scope/units.',
    keyOrCard: 'No account, key, card, subscription or trial for public REST/MCP reads; $0, 120/min/IP shared, 429 Retry-After 60, no overage fees. Listed tools charge separately.',
    evidence: [
      'Reuse terms Dec 28, 2026 state the allowed internal/quote scope and the ask-first commercial-display/bulk/redistribute/mirror/resell list verbatim in substance.',
      'Data page confirms free public access terms and points to reuse terms before displaying/redistributing.',
    ],
    citations: [
      'https://agentparts.dev/data/reuse/',
      'https://agentparts.dev/data/',
      'https://freeapilist.dev/api/agent-parts/',
    ],
    catalogChangeForIntegrator: 'agent-parts: officialUrl UNKNOWN -> https://agentparts.dev/data/ ; keep DIRECTORY_TERMS_UNVERIFIED category or rename state TERMS_VERIFIED_LIMITED_NOT_WIRED; flags add INTERNAL_ANALYSIS_OK, BRIEF_QUOTE_WITH_CREDIT, COMMERCIAL_DISPLAY_PERMISSION_REQUIRED, NOT_MIT_UI_PARTS; keep NOT_WIRED/faded/inert.',
  },
  {
    ...base, id: 'aihubinstead', name: 'AIHubInstead', verdict: 'UNVERIFIED',
    mtI6Use: 'Catalog only, NOT wired. No commercial/display/redistribution right established.',
    licence: 'No licence/terms granting API commercial rights found on official API page read Dec 29. Do NOT use aihub.com terms (MysticalTech, LLC) — different service.',
    commercialUse: 'UNVERIFIED: directory review Dec 28 says terms do not state explicit commercial API rights.',
    attribution: 'UNKNOWN — no attribution rule found; attribution would not create a right.',
    keyOrCard: 'No key/signup per directory; 60/min/IP, CORS, OpenAPI 3.1. Keyless != licensed.',
    evidence: ['Official developers/api page describes free read-only endpoints and is silent on licence, commercial use, attribution and redistribution.'],
    citations: ['https://aihubinstead.com/developers/api/', 'https://freeapilist.dev/api/aihubinstead/'],
    catalogChangeForIntegrator: 'aihubinstead: officialUrl UNKNOWN -> https://aihubinstead.com/developers/api/ ; keep TERMS_UNVERIFIED_NOT_WIRED/faded/inert; add flag NOT_AIHUB_COM.',
  },
  {
    ...base, id: 'framehush-pricing', name: 'FrameHush pricing feed', verdict: 'UNVERIFIED',
    mtI6Use: 'Catalog/reference only, NOT wired/redistributed. Generation is out of scope (funded account).',
    licence: 'No redistribution/commercial licence for pricing.json found Dec 29. A User Agreement is linked from model pages but no pricing-feed licence was evidenced in pages read.',
    commercialUse: 'UNVERIFIED for republishing rates. Output rights note: you retain rights you have, commercial clearance not guaranteed, check model terms.',
    attribution: 'UNKNOWN.',
    keyOrCard: 'Pricing feed unauthenticated, no numeric cap stated; generation/account quotes need funded API account + key (Bearer). No account proposed.',
    evidence: [
      'Official pricing page dated reference rates as of Dec 29, 2026; API guide updated 2026-12-29 says pricing.json lists published tiers, authenticated estimate for account price.',
      'Directory Dec 27: no commercial redistribution license stated.',
    ],
    citations: [
      'https://framehush.com/en/pricing',
      'https://framehush.com/docs/video-api',
      'https://framehush.com/models/hd-upscaling',
      'https://freeapilist.dev/api/framehush-pricing/',
    ],
    catalogChangeForIntegrator: 'framehush-pricing: officialUrl UNKNOWN -> https://framehush.com/en/pricing ; keep TERMS_UNVERIFIED_NOT_WIRED/faded/inert.',
  },
  {
    ...base, id: 'gpyou-inventory', name: 'GPYou inventory', verdict: 'UNVERIFIED',
    mtI6Use: 'Catalog only, NOT wired. Operator identity verified; public-inventory display/redistribution right is not.',
    licence: 'Terms v2026-12-28 (Scheduled BV, Utrecht, Netherlands; Dutch law) are accepted on account creation and contain no public GPU inventory/price redistribution licence in the text read. AUP same version.',
    commercialUse: 'UNVERIFIED for republishing stock/prices. Renting is prepaid commercial service, separate from public reads.',
    attribution: 'UNKNOWN — none stated for public data.',
    keyOrCard: 'Public reads/MCP no account/key/card; renting needs approved account + prepaid Stripe credit (card via Stripe; auto top-up only if set). No account proposed.',
    evidence: [
      'Terms name operator/address, prepaid per-second billing, third-party GPU providers; silent on public-data reuse.',
      'Directory/GitHub submission Dec 27: no separate commercial redistribution license found, no fixed numeric quota.',
    ],
    citations: [
      'https://app.gpyou.ai/terms',
      'https://app.gpyou.ai/acceptable-use',
      'https://www.gpyou.ai/mcp',
      'https://freeapilist.dev/api/gpyou/',
    ],
    catalogChangeForIntegrator: 'gpyou-inventory: officialUrl UNKNOWN -> https://www.gpyou.ai/mcp ; keep TERMS_UNVERIFIED_NOT_WIRED/faded/inert; add OPERATOR_SCHEDULED_BV_NL, TERMS_2026_12_28.',
  },
  {
    ...base, id: 'safecli-health', name: 'SafeCLI health API', verdict: 'UNVERIFIED',
    mtI6Use: 'Catalog only, NOT wired. Never point at hostnames MTI6 is not authorized to check.',
    licence: 'No commercial/redistribution licence found in official API docs/privacy/pricing read Dec 29.',
    commercialUse: 'UNVERIFIED. Free public checks exist; Resolve/monitoring are paid ($20/$50/$100 per pricing page) with DNS verification for private monitoring.',
    attribution: 'UNKNOWN.',
    keyOrCard: 'Public v1 no key/account, 12/min per client bucket, 2 concurrent, 40/min process-wide, 429 Retry-After; private monitoring OAuth/paid. No account proposed.',
    evidence: [
      'Official API reference defines public contract + limits, silent on reuse licence.',
      'Directory Dec 27: authorized hostnames only, commercial API redistribution terms not specified. Privacy updated 2026-12-26.',
    ],
    citations: [
      'https://safecli.org/docs/api-reference',
      'https://safecli.org/privacy',
      'https://safecli.org/pricing',
      'https://freeapilist.dev/api/safecli/',
    ],
    catalogChangeForIntegrator: 'safecli-health: officialUrl UNKNOWN -> https://safecli.org/docs/api-reference ; keep TERMS_UNVERIFIED_NOT_WIRED/faded/inert + AUTHORIZED_HOSTNAMES_ONLY.',
  },
];

export interface OwnerTapPrep {
  id: string;
  name: string;
  registrationOpen: string;
  fields: readonly string[];
  captcha: string;
  cardPhoneId: string;
  freeTerms: string;
  ruleFit: string;
  ownerTapsOnly: readonly string[];
  stopConditions: readonly string[];
  citations: readonly string[];
  catalogChangeForIntegrator: string;
  canExecute: false;
}

export const OWNER_TAP_PREP: readonly OwnerTapPrep[] = [
  {
    id: 'geocodio', name: 'Geocodio',
    registrationOpen: 'YES evidenced Dec 29: dash.geocod.io signup page live, "Sign up in 30 seconds. No credit card required."',
    fields: ['email + password (letters/numbers/special character) per signup page text', 'geocoding-region choice (US/CA/MX/UK/AU/NZ; UK needs paid plan — choose US)', 'Terms of Use agree checkbox', 'optional new-features email opt-in (leave off)', 'name field reported Nov 2 secondary — confirm on live screen, UNKNOWN Dec 29'],
    captcha: 'UNKNOWN: no captcha evidenced in fetched signup text; invisible challenge possible. Live screen must be checked before owner tap; hard captcha = skip per owner rule.',
    cardPhoneId: 'No card to start, no payment info needed; no phone/ID evidenced. Card only if owner later adds one past free tier — do not add.',
    freeTerms: '2,500 lookups/day US/CA/MX/AU/NZ, resets midnight US Eastern, no time limit, commercial use of free tier unrestricted per official page, permanent storage most countries; no payment method = 403 at cap, never charged. Each append = +1 lookup.',
    ruleFit: 'FITS free-only/no-charge if no card added and hard-captcha check passes. One account per organization.',
    ownerTapsOnly: ['1 owner: open dash.geocod.io, enter his email/password (secure, never chat)', '2 owner: region US, tick Terms agree, submit Register', '3 owner: verify email if asked', '4 owner: create API key in dashboard', '5 owner: Copy key into secure vault box (Netlify-held only, never chat/GitHub/code)', 'then Muse: dated TEST LIVE probe, label stays NOT_CONNECTED until it passes'],
    stopConditions: ['hard captcha -> skip to next', 'any card/phone/ID demand beyond evidenced fields -> stop, report', 'UK plan upsell -> decline, US free only'],
    citations: ['https://www.geocod.io/free-geocoding', 'https://dash.geocod.io/'],
    catalogChangeForIntegrator: 'geocodio: keep OWNER_TAP_QUEUE/NOT_CONNECTED; add REGISTRATION_OPEN_2026_12_29, CAPTCHA_UNKNOWN_CHECK_LIVE_SCREEN, NO_CARD_NO_PHONE_ID_EVIDENCED.',
    canExecute: false,
  },
  {
    id: 'counterapi', name: 'CounterAPI',
    registrationOpen: 'YES evidenced Dec 29: official counterapi.dev + docs signup path live; /signup fetched as landing with Get started free -> app.counterapi.dev. Registration form itself not fetched — fields from official docs.',
    fields: ['email + password (docs)', 'email verification (docs)', 'workspace name (docs)', 'token name + permissions Read/Write/Admin — choose minimum (docs)'],
    captcha: 'UNKNOWN: not mentioned in docs/pages read. Live screen check before owner tap; hard captcha = skip.',
    cardPhoneId: 'Free plan no credit card required; no phone/ID evidenced. WARNING terms page mismatch: describes cron-job plans and a 7-day trial requiring card/auto-charge — never start trial/paid plan.',
    freeTerms: 'Free €0 forever: 1,000 counts/day, 5 workspaces, 5 public counters, 3 teams; V2 only (V1 deprecated Aug 7, 2026), Bearer token, token shown once, 600/min/path burst per directory.',
    ruleFit: 'FITS free-only/no-charge on Free plan only, subject to live captcha/card check. Terms/pricing inconsistency is a caution flag, not a charge if Free path is followed.',
    ownerTapsOnly: ['1 owner: counterapi.dev Get started free, enter his email/password (secure, never chat)', '2 owner: verify email', '3 owner: create workspace (name he picks)', '4 owner: API Tokens -> Create, minimum permissions, Generate', '5 owner: Copy token (shown once) into secure vault box', 'then Muse: dated V2 test, NOT_CONNECTED until passes'],
    stopConditions: ['hard captcha -> skip', 'card/trial/paid-plan demand on Free path -> stop, report', 'phone/ID demand -> stop, report'],
    citations: [
      'https://counterapi.dev/signup',
      'https://counterapi.dev/pricing/',
      'https://docs.counterapi.dev/api/authentication/',
      'https://docs.counterapi.dev/api/endpoints/v2/',
      'https://counterapi.dev/terms/',
      'https://freeapilist.dev/api/counterapi/',
    ],
    catalogChangeForIntegrator: 'counterapi: officialUrl UNKNOWN -> https://counterapi.dev/signup ; keep OWNER_TAP_QUEUE/NOT_CONNECTED; add REGISTRATION_OPEN_2026_12_29, CAPTCHA_UNKNOWN_CHECK_LIVE_SCREEN, TERMS_PRICING_MISMATCH_NO_TRIAL, TOKEN_SHOWN_ONCE.',
    canExecute: false,
  },
];

export interface RulingPrep {
  id: string;
  name: string;
  facts: readonly string[];
  payout: string;
  idTax: string;
  ipTraffic: string;
  optionsForOwner: readonly string[];
  citations: readonly string[];
  catalogChangeForIntegrator: string;
  canExecute: false;
}

/** Options are neutral. No option is a ruling or a recommendation. */
export const RULING_PREP: readonly RulingPrep[] = [
  {
    id: 'trees-app', name: 'Trees App',
    facts: ['Operator Trees Research Inc., Delaware corporation; terms updated Aug 3, 2026.', 'Catalog rate $0.10/GB, $5 minimum via Tremendous (PayPal/Cash App/Venmo/bank per catalog); terms leave thresholds/methods/fees/verification to in-app display, changeable.', 'Rewards may be withheld/reversed/forfeited; may be below electricity/data/tax costs; no income guarantee.'],
    payout: 'Fiat rails evidenced in catalog (no wallet needed); exact current in-app method/fee UNKNOWN until account — not joined, balance UNKNOWN never $0.',
    idTax: 'Terms: must provide any identity/tax information reasonably requested for verification/reporting/payout; withholding/reporting where law requires. When/what document: UNKNOWN.',
    ipTraffic: 'Device is a proxy node: third-party business traffic exits via owner public IP, on-sold to affiliate Proxidize Ltd (market research/price comparison/SERP monitoring); ISP/landlord/employer rules are owner responsibility; abuse notices may initially point at owner connection. Name/identity not sold to routing customers per terms; IP + hashed email sharing per catalog/privacy summary.',
    optionsForOwner: ['A rule YES to ID/tax-at-payout + third-party traffic via IP -> only then prepare one-by-one walkthrough', 'B HOLD pending in-app payout/ID specifics from provider in writing', 'C rule NO -> keep faded catalog, no walkthrough/signup/install'],
    citations: ['https://www.trees.app/terms-of-service', 'https://cashpilot.club/earners/trees-app/'],
    catalogChangeForIntegrator: 'trees-app: keep RULING_PENDING_NOT_JOINED; officialUrl -> https://www.trees.app/terms-of-service (llms.txt is marketing); add OPERATOR_TREES_RESEARCH_INC_DE.',
    canExecute: false,
  },
  {
    id: 'proxybase-peer', name: 'ProxyBase Peer',
    facts: ['Official: $0.50/GB residential, $0.10/GB datacenter, $0.20 minimum, paid within 24h claim, no card, one device per public IP, Belgium governing law, rates/policies set solely by ProxyBase, fraud forfeiture.', 'Independent review Dec 4, 2026: no proven payout (no own/independent receipt); old backend shut in 2026 stranding old-image containers. Testimonials on official page are not payout proof.'],
    payout: 'Crypto-only per catalog/review: USDC-Polygon/POL/LTC to a typed address, network fee covered; official homepage read Dec 29 does not name the payout currency. Wallet required — reserved gate, none connected.',
    idTax: 'No ID/tax requirement evidenced in terms read; UNKNOWN at withdrawal. 18+, ISP/local-law compliance owner duty.',
    ipTraffic: 'Businesses route traffic through residential connection; VPN/proxy flagged invalid; owner IP carries third-party traffic (screening detail UNKNOWN).',
    optionsForOwner: ['A rule YES to crypto-only payout + wallet step, accepting no-proven-payout risk -> only then prep walkthrough', 'B HOLD for independent payout proof + written ID/tax position', 'C rule NO -> keep faded catalog, no signup/wallet'],
    citations: ['https://peer.proxybase.org/', 'https://peer.proxybase.org/terms.html', 'https://cashpilot.club/earners/proxybase/'],
    catalogChangeForIntegrator: 'proxybase-peer: keep RULING_PENDING_NOT_JOINED + NO_PROVEN_PAYOUT/CRYPTO_PAYOUT_BLOCKER; add BELGIUM_LAW, ONE_DEVICE_PER_IP.',
    canExecute: false,
  },
  {
    id: 'proxies-sx-peer', name: 'Proxies.sx Peer',
    facts: ['55% of what customers pay (since Dec 26, 2026), per-GB rate only returned at registration (earningsPerGB) so effective rate UNKNOWN; registration guarantees no listing/traffic/earnings; manual agreement approval + device test (126 KiB/s floor Oct 12, 2026).', 'Independent-partner status: owner bears device/data/tax costs and lawful-network duty; source declaration required.'],
    payout: 'SOL on Solana only, 3rd monthly, $10 minimum (rolls over), only to Solana wallet on file; wallet change 1/24h + 7-day cooling. Wallet required — reserved gate.',
    idTax: 'Sign Partner Agreement 2.0 in own legal name (individual/company) + supply-source declaration; declarations are not KYC today, identity/business verification being prepared — future ID demand UNKNOWN, do not email ID documents.',
    ipTraffic: 'Customer TCP tunnels exit via owner device/IP (HTTPS stays encrypted, plain HTTP not end-to-end); one customer session at a time; informed consent required for device owners.',
    optionsForOwner: ['A rule YES to legal-name agreement + Solana wallet + coming ID verification -> only then prep walkthrough', 'B HOLD until ID-verification terms + per-GB rate are published pre-registration', 'C rule NO -> keep faded catalog, no signup/agreement/wallet'],
    citations: ['https://www.proxies.sx/earn', 'https://agents.proxies.sx/peer/'],
    catalogChangeForIntegrator: 'proxies-sx-peer: keep RULING_PENDING_NOT_JOINED + blockers; add RATE_UNKNOWN_UNTIL_REGISTRATION already present, MANUAL_APPROVAL, TAX_COSTS_OWNER.',
    canExecute: false,
  },
];

export function termsPrepProblems(): string[] {
  const p: string[] = [];
  const all = [...TERMS_VERDICTS, ...OWNER_TAP_PREP, ...RULING_PREP];
  if (new Set(all.map((e) => e.id)).size !== all.length) p.push('duplicate id');
  for (const e of TERMS_VERDICTS) {
    if (!e.citations.length || e.citations.some((c) => !c.startsWith('https://'))) p.push(`${e.id}: citations`);
    if (!e.faded || !e.inert || e.canExecute !== false) p.push(`${e.id}: faded/inert/canExecute`);
    if (!e.catalogChangeForIntegrator) p.push(`${e.id}: integrator change missing`);
  }
  for (const e of [...OWNER_TAP_PREP, ...RULING_PREP]) {
    if (!e.citations.length || e.canExecute !== false) p.push(`${e.id}: citations/canExecute`);
  }
  if (TERMS_PREP_WIRED !== false || TERMS_PREP_CAN_EXECUTE !== false) p.push('wired/canExecute must be false');
  return p;
}

export function termsPrepSummary() {
  const byVerdict: Record<TermsVerdict, number> = { VERIFIED_LIMITED: 0, CATALOG: 0, AVOID: 0, UNVERIFIED: 0 };
  for (const e of TERMS_VERDICTS) byVerdict[e.verdict] += 1;
  return {
    date: TERMS_PREP_DATE, verdicts: TERMS_VERDICTS.length, byVerdict,
    ownerTapPrep: OWNER_TAP_PREP.length, rulingPrep: RULING_PREP.length,
    wired: 0, canExecute: false as const,
  };
}
