/* MTI6 provider sweep3 thin 2026-12-31 (Daniel keep sweeping):
 * thin sections Crypto/DEX, Bots/brains, Weather/earth + thin
 * profile categories Health, Sports-entertainment,
 * Communication-social, Code-dev. 77 NEW providers, names
 * grep ZERO hits in src at bf275ae incl sweep1/2, fallback,
 * profiles. Honest CATALOG/NOT_CONNECTED, exact cost, rate
 * sourced-or-UNKNOWN, fallback NO_DATA, execution DISABLED,
 * no signup/key/probe claimed; swap rows prepare-only never sign. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP3_THIN_EXECUTION = 'DISABLED' as const;
export function providerSweep3ThinCanExecute(): false { return false; }
export const PROVIDER_SWEEP3_THIN_SECTIONS = ["Crypto/DEX","Bots/brains","Weather/earth","Health","Sports-entertainment","Communication-social","Code-dev"] as const;
export type ProviderSweep3ThinSection = typeof PROVIDER_SWEEP3_THIN_SECTIONS[number];
export type ProviderSweep3ThinCostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep3ThinRow { id:string; name:string; section:ProviderSweep3ThinSection; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep3ThinCostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep3ThinSection,string,AuthClass,ProviderSweep3ThinCostClass,string,string,string]> = [
 [
  "Raptor",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN hosted shared",
  "https://docs.solanatracker.io/raptor/overview",
  "Solana DEX aggregator quote+unsigned tx prepare-only never sign; currently-free wording can end; self-host needs own RPC+Yellowstone"
 ],
 [
  "RugCheck",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "1 req/s keyless; 3 req/s free account",
  "https://fluxrpc.com/docs/rugcheck",
  "Solana token risk reports; free cached single reports only, fresh/bulk paid"
 ],
 [
  "Meteora",
  "Crypto/DEX",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "30 req/s DLMM Data API",
  "https://docs.meteora.ag/get-started",
  "7 public REST APIs no key; pool/OHLCV/PnL read-only"
 ],
 [
  "PumpPortal",
  "Crypto/DEX",
  "D:websocket",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN; one WS connection",
  "https://github.com/thetateman/Trading-API",
  "New-token streams free; trade streams metered 0.01 SOL/10k + funded wallet, local trade 0.5% fee prepare-only never sign"
 ],
 [
  "Solana Tracker",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "2500 req/mo, 3 req/s",
  "https://docs.solanatracker.io/pricing",
  "TRAP some accounts need EUR1 verification charge credited on upgrade; no Datastream free"
 ],
 [
  "Nodit",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "1M CU/day, 300 CU/s",
  "https://developer.nodit.io/en/guides/plans/",
  "TRAP free trial expires 30 days then paid; some chains/trace excluded"
 ],
 [
  "Goldsky",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://docs.goldsky.com/pricing/summary#feeds",
  "TRAP credits-not-tier one-time $100 starter credit no reset, pauses at zero; no card start"
 ],
 [
  "Envio",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "fair-use UNKNOWN",
  "https://Envio.dev/pricing/hypersync",
  "TRAP free HyperSync token 14 days max 5/org ever; dev deployments auto-delete"
 ],
 [
  "Subsquid",
  "Crypto/DEX",
  "A:GRAPHQL",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN rate-limited",
  "https://docs.sqd.dev/en/other/faq",
  "Public Portal dev/eval; TRAP noncommercial, commercial paid plan"
 ],
 [
  "Bitquery",
  "Crypto/DEX",
  "A:GRAPHQL",
  "B",
  "FREE_WITH_LIMITS",
  "trial UNKNOWN",
  "https://docs.bitquery.io/docs/plans/how-billing-works/",
  "TRAP credits-not-tier 7-day trial 1000 points real-time only no archive; no permanent free"
 ],
 [
  "Zerion",
  "Crypto/DEX",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "2000 req/day, 3 RPS",
  "https://developers.zerion.io/rate-limits",
  "Wallet/DeFi portfolio; TRAP conflicting docs RPS/card verification verify at signup; advanced endpoints 25% quota"
 ],
 [
  "TonAPI",
  "Crypto/DEX",
  "D:sse",
  "A",
  "FREE_KEYLESS",
  "1 req/4s keyless (docs conflict)",
  "https://docs.tonconsole.com/tonapi/",
  "TON indexed REST/SSE/WS; free key raises limit"
 ],
 [
  "SEA-LION",
  "Bots/brains",
  "D:oauth2",
  "C",
  "FREE_WITH_LIMITS",
  "10 req/min per user",
  "https://github.com/aisingapore/sealion/blob/main/overview/faq.md",
  "AI Singapore chat+embeddings Google sign-in trial key; TRAP POC/eval only not production keys may expire; weights free commercial self-host"
 ],
 [
  "Inpherio",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "25 calls + 20k tokens/day",
  "https://www.inpherio.co.uk/free-models",
  "Open models+embeddings email+2FA no card; TRAP past limit auto-bills if credit loaded, VPN/cloud signups no free models"
 ],
 [
  "FreeInference",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN unpublished",
  "https://freeinference.org/",
  "Harvard MadSys open models+bge-m3 no card; TRAP research/education only prompts logged, capacity can close"
 ],
 [
  "AnyAPI",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "100k anyTokens/day",
  "https://docs.anyapi.ai/get-started/faq",
  "400+ model gateway no card; TRAP anyTokens platform units expire daily eval only revocable"
 ],
 [
  "BlockRun",
  "Bots/brains",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN; 128KB body cap",
  "https://blockrun.ai/free-nemotron",
  "Free Nemotron no key/wallet; TRAP upstream may train on prompts no sensitive data; paid x402 never auto-pay"
 ],
 [
  "Mixedbread",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 queries/min Starter",
  "https://www.mixedbread.com/api-reference/rate-limits",
  "Search/embed/rerank; TRAP credits-not-tier $5 one-time then $20/mo; standalone embed API withdrawn"
 ],
 [
  "TwelveLabs",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Search 600 RPM/3k RPD; Analyze 60 RPM/1k RPD",
  "https://docs.twelvelabs.io/docs/get-started/plans-and-billing/rate-limits/new-billing",
  "Video embed/search/analyze; free 3GB storage hard cap no overage"
 ],
 [
  "Requesty",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "20 RPM, 200 RPD new orgs",
  "https://docs.requesty.ai/quickstart",
  "LLM router free models no card; TRAP free list rotates, some train on requests 30-day retention"
 ],
 [
  "Helicone",
  "Bots/brains",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own infra",
  "https://docs.helicone.ai/getting-started/self-host/overview",
  "LLM observability Apache-2.0; hosted Hobby 10k/mo but maintenance flux, self-host safe leg"
 ],
 [
  "Pinecone",
  "Bots/brains",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "5M embedding tokens/mo/model; 1M read+2M write units/mo",
  "https://docs.pinecone.io/reference/api/database-limits/rate-limits",
  "Vector DB+embeddings Starter $0; TRAP AWS us-east-1 only 5 indexes/2GB"
 ],
 [
  "LanceDB",
  "Bots/brains",
  "B:sql",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own hardware",
  "https://github.com/lancedb/lancedb",
  "Embedded vector library Apache-2.0 in-process; no built-in auth own access control"
 ],
 [
  "SGLang",
  "Bots/brains",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own hardware",
  "https://docs.sglang.io/docs/get-started/install",
  "Inference server embeddings/rerank; TRAP GPU+CUDA13, no auth by default set api-key before exposing"
 ],
 [
  "Pirate Weather",
  "Weather/earth",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10000 calls/month free",
  "https://docs.pirateweather.net/en/latest/API/air-quality/",
  "Dark Sky-shaped forecast/history; key defaults URL path use header; no SLA"
 ],
 [
  "WAQI (World Air Quality Index)",
  "Weather/earth",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "1000 requests/second default quota",
  "https://aqicn.org/api/",
  "Global AQI; TRAP no paid apps/resale/cached redistribution, attribution WAQI+originating EPA, unvalidated"
 ],
 [
  "Met Office DataHub",
  "Weather/earth",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "360 calls/day free",
  "https://datahub.metoffice.gov.uk/pricing/observations",
  "UK forecast+observations; per-subscription key, international paid Enterprise"
 ],
 [
  "Meteostat",
  "Weather/earth",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "500 requests/month free",
  "https://dev.meteostat.net/api/",
  "Station history/normals no forecast; JSON via RapidAPI, bulk files free alternative"
 ],
 [
  "NASA DONKI",
  "Weather/earth",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "1000 requests/hour per key",
  "https://api.nasa.gov/",
  "Space weather; DEMO_KEY 30/hr+50/day, route reported flaky verify endpoint"
 ],
 [
  "Sentinel Hub",
  "Weather/earth",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "10000 requests/month + 10000 PU/month Copernicus",
  "https://documentation.v1.dataspace.copernicus.eu/Quotas.html",
  "EO imagery; TRAP standalone paid/trial, free via Copernicus Data Space OAuth metered PU"
 ],
 [
  "EarthScope",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "1 GB/day anonymous; 1 TB/day account",
  "https://ngf.earthscope.org/news/update-to-user-authentication-requirement-and-download-quotas",
  "Seismic FDSN; metadata keyless, no polling dataselect realtime, cite owners+NSF"
 ],
 [
  "GEOFON",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://geofon.gfz.de/waveform/webservices/fdsnws.php",
  "GFZ seismic FDSN; only GFZ-archived networks, restricted need token"
 ],
 [
  "Global Wildfire Information System (GWIS)",
  "Weather/earth",
  "C:wms-wmts",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://gwis.jrc.ec.europa.eu/",
  "Fire danger/active/burned WMS/WFS; bulk ZIP lags, EU/JRC attribution"
 ],
 [
  "ThinkHazard!",
  "Weather/earth",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://gfdrr.github.io/thinkhazard/api/",
  "GFDRR hazard levels by admin division keyless; levels only, some underlying data not public"
 ],
 [
  "Fingertips",
  "Health",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://fingertips.phe.org.uk/api",
  "OHID England public-health indicators; England only licence per indicator cite OHID"
 ],
 [
  "NPPES NPI Registry",
  "Health",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN hourly cap unpublished",
  "https://npiregistry.cms.hhs.gov/api-page",
  "US provider directory public only; version 2.1 required max 200/request bulk via file"
 ],
 [
  "HRSA Data Warehouse",
  "Health",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://data.hrsa.gov/data/download",
  "Health centers/workforce downloads catalog not REST; SOAP needs registration token separate"
 ],
 [
  "Malaria Atlas Project",
  "Health",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://data.malariaatlas.org/",
  "Modelled malaria estimates not counted cases; pin release version cite sources"
 ],
 [
  "DHIS2",
  "Health",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://docs.dhis2.org/en/full/develop/dhis-core-version-240/developer-manual.html",
  "Health info platform per instance; no central dataset, demo not production"
 ],
 [
  "OpenPrescribing",
  "Health",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://openprescribing.net/api/",
  "England NHS prescribing aggregates; cite Bennett Institute Oxford OGL"
 ],
 [
  "Nextstrain",
  "Health",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://docs.nextstrain.org/projects/ncov/en/v14/reference/remote_inputs.html",
  "Pathogen phylogenies open data only GISAID excluded; subsampled builds attribute generators"
 ],
 [
  "Monarch Initiative",
  "Health",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://api.monarchinitiative.org/v3/api",
  "Disease/gene/phenotype graph; upstream licences inherit OMIM restricts, not clinical guidance"
 ],
 [
  "HAPI FHIR",
  "Health",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/hapifhir/hapi-fhir-jpaserver-starter",
  "FHIR server ships NO security and no data; own auth before real data"
 ],
 [
  "ECDC",
  "Health",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.ecdc.europa.eu/en/publications-data/access-eueea-surveillance-data-third-parties",
  "EU/EEA surveillance aggregates; some request-form only EpiPulse registration, credit ECDC+states"
 ],
 [
  "Baseball Savant (Statcast)",
  "Sports-entertainment",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://baseballsavant.mlb.com/statcast_search",
  "Pitch tracking CSV; undocumented export row cap, MLB individual non-commercial non-bulk"
 ],
 [
  "NHL API",
  "Sports-entertainment",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://api-web.nhle.com/v1",
  "Scores/rosters/play-by-play; undocumented unofficial no terms can change/block"
 ],
 [
  "The Odds API",
  "Sports-entertainment",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "500 credits/month free",
  "https://the-odds-api.com/liveapi/guides/v4/",
  "Odds display only no execution; credit cost markets x regions polling burns quota, historical paid"
 ],
 [
  "StatsBomb Open Data",
  "Sports-entertainment",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://github.com/hudl/open-data",
  "Soccer event/360 JSON; non-commercial research credit+logo, several GB"
 ],
 [
  "Cricsheet",
  "Sports-entertainment",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.cricsheet.org/licensing/",
  "Ball-by-ball cricket completed matches ~1-day lag; ODC-BY attribution"
 ],
 [
  "SeatGeek",
  "Sports-entertainment",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://seatgeek.com/api-terms",
  "Events discovery client_id; no universal free entitlement verified confirm terms, no booking"
 ],
 [
  "setlist.fm",
  "Sports-entertainment",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "2 requests/second, 1440/day",
  "https://api.setlist.fm/docs/1.0/index.html",
  "Concert setlists MusicBrainz IDs; non-commercial free commercial by arrangement"
 ],
 [
  "BoardGameGeek",
  "Sports-entertainment",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN ~5s spacing advised",
  "https://boardgamegeek.com/using_the_xml_api",
  "Board-game XML API2; registered app approval+Bearer since 2025 non-commercial free"
 ],
 [
  "FastF1",
  "Sports-entertainment",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/theoehrly/fast-f1",
  "F1 timing library local cache mandatory 50-100MB/session; unofficial wraps Jolpica already in src dedupe family"
 ],
 [
  "Akkoma",
  "Communication-social",
  "E:activitypub",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://docs.akkoma.dev/stable/",
  "ActivityPub fediverse AGPLv3; own domain+Postgres+moderation no hosted free"
 ],
 [
  "Apprise",
  "Communication-social",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/caronc/apprise",
  "Notification router BSD-2; delivers nothing itself downstream keys needed"
 ],
 [
  "EmailOctopus",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "2500 subscribers + 10000 emails/mo",
  "https://emailoctopus.com/the-facts",
  "Starter free no card no expiry; branding on emails 1 user"
 ],
 [
  "Gotify",
  "Communication-social",
  "D:websocket",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/gotify/server",
  "MIT push REST+WS; Android-first change default admin own HTTPS host"
 ],
 [
  "Misskey",
  "Communication-social",
  "E:activitypub",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://misskey-hub.net/",
  "AGPL ActivityPub Node+Postgres+Redis; software only no official hosted instance"
 ],
 [
  "Novu",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10000 workflow runs/mo",
  "https://www.novu.co/pricing/",
  "No card 5 workflows branding; orchestrator only still pay email/SMS provider"
 ],
 [
  "Plivo",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "$10 one-time credits",
  "https://www.plivo.com/pricing/",
  "TRAP credits time-boxed ~3 weeks; SMS/WhatsApp Enterprise-only free credit voice/SIP only"
 ],
 [
  "PubNub",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "200 MAU or 1M transactions/mo",
  "https://www.pubnub.com/pricing/",
  "No card free forever; 1GB/7-day history Functions stop after 7 days"
 ],
 [
  "SMTP2GO",
  "Communication-social",
  "E:smtp",
  "B",
  "FREE_WITH_LIMITS",
  "1000 emails/mo max 200/day",
  "https://www.smtp2go.com/blog/free-smtp-server-offered-smtp2go/",
  "No card no time limit; 25/hr until domain verified no overage"
 ],
 [
  "Telnyx",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "$5 testing credit; trial 100 outbound msgs/day",
  "https://developers.telnyx.com/docs/account-setup/levels-and-capabilities/trial",
  "Trial 1 verified number; card+top-up upgrade carrier fees extra"
 ],
 [
  "Vonage",
  "Communication-social",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN demo credit",
  "https://www.vonage.com/communications-apis/sms/pricing/",
  "TRAP demo trial whitelisted numbers only demo notice appended top-up to exit"
 ],
 [
  "XMTP",
  "Communication-social",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://xmtp.org/",
  "E2E DM protocol wallet/passkey identity no key; backend defaults 10 installations/inbox fee model evolving"
 ],
 [
  "Aiven",
  "Code-dev",
  "B:sql",
  "B",
  "FREE_WITH_LIMITS",
  "Postgres free 1 CPU/1GB RAM/1GB disk",
  "https://aiven.io/docs/products/postgresql/concepts/pg-free-tier",
  "No card indefinite; single node no VPC/SLA idle powered off no region choice"
 ],
 [
  "Axiom",
  "Code-dev",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "500GB loading/mo 25GB storage 30-day retention",
  "https://axiom.co/pricing",
  "Personal $0 no card hard cap; paid jumps $25/mo platform fee"
 ],
 [
  "Buildkite",
  "Code-dev",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "5 users 2000 Linux vCPU-min/mo",
  "https://buildkite.com/pricing/",
  "No card hosted Small Linux only; 30-day trial separate not free plan"
 ],
 [
  "CircleCI",
  "Code-dev",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "30000 credits/mo 5 users",
  "https://circleci.com/pricing/?utm_source=stackcompare&utm_medium=directory",
  "No card; TRAP credits expire monthly no rollover minutes by resource class"
 ],
 [
  "Codecov",
  "Code-dev",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "250 private uploads/mo 1 user; unlimited public",
  "https://about.codecov.io/pricing/",
  "Free Developer forever open source; Pro trial separate ownership Harness 2026"
 ],
 [
  "Honeycomb",
  "Code-dev",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "20M events/mo + 100M metrics points/mo",
  "https://www.honeycomb.io/pricing",
  "Free forever unlimited seats; only 2 triggers Pro $150/mo"
 ],
 [
  "Northflank",
  "Code-dev",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "Sandbox $20/mo resources 2 services",
  "https://northflank.com/pricing",
  "TRAP payment method required even free Sandbox verified not charged unless over; not production"
 ],
 [
  "PocketBase",
  "Code-dev",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://pocketbase.io/docs/authentication/",
  "MIT single-binary SQLite+auth+realtime; pre-1.0 breaking single-server own hosting"
 ],
 [
  "SigNoz",
  "Code-dev",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://signoz.io/blog/open-source-datadog-alternative/",
  "MIT observability OTel; heavy ClickHouse ~4GB min ee paid Cloud $49/mo"
 ],
 [
  "SonarQube Cloud",
  "Code-dev",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "50k private LoC 5 users; unlimited public",
  "https://www.sonarsource.com/products/sonarqube/cloud/new-pricing-plans-old/",
  "Formerly SonarCloud no card; main+PR-to-main analysis only free"
 ],
 [
  "Xata",
  "Code-dev",
  "B:sql",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://xata.io/blog/xata-is-now-open-source/",
  "TRAP no free cloud tier retired; Apache-2.0 self-host only cloud trial-then-card"
 ],
 [
  "ngrok",
  "Code-dev",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "3 endpoints 1GB transfer/mo 20k HTTP req/mo",
  "https://ngrok.com/pricing",
  "TRAP $5 credit one-time expires ~1yr; browser interstitial TCP needs verified card"
 ]
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP3_THIN_20261231: ProviderSweep3ThinRow[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep3ThinProblems(rows:ProviderSweep3ThinRow[]=PROVIDER_SWEEP3_THIN_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP3_THIN_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCF'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note)out.push('empty:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP3_THIN_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep3ThinCounts(rows:ProviderSweep3ThinRow[]=PROVIDER_SWEEP3_THIN_20261231){
 const by=(k:(r:ProviderSweep3ThinRow)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
