/* MTI6 provider sweep10 2026-12-31 (Daniel keep building nonstop): legal/civic/energy/water/space/ocean/agriculture/forestry/logistics/aviation/transit/safety/cyber/identity/payments/lending/wealth/crypto-custody/gaming/creator/audio/stock/3d/robotics/iot/wearables/genomics/pharma/vet/garden sections. 120 NEW providers, names grep ZERO hits in src at 9dc89c7 incl sweeps1-9 (1070 prior, sweep total 1190). Three parallel web-sweep workers, integrator replaced ADS-B.lol duplicate of adsb.lol with Plane Finder. Honest CATALOG/NOT_CONNECTED, exact cost, rateLimit UNKNOWN, fallback NO_DATA, execution DISABLED, no signup/key/probe/booking/purchase claimed; personal/health/financial/legal rows owner-only prepare/link-out. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { CONNECTOR_PROFILES_BATCH7 } from './connector-profiles-batch7.ts';
import { CONNECTOR_PROFILES_BATCH8 } from './connector-profiles-batch8.ts';
import { CONNECTOR_PROFILES_BATCH9 } from './connector-profiles-batch9.ts';
import { CONNECTOR_PROFILES_BATCH10 } from './connector-profiles-batch10.ts';
import { CONNECTOR_PROFILES_BATCH11 } from './connector-profiles-batch11.ts';
import { CONNECTOR_PROFILES_BATCH12 } from './connector-profiles-batch12.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { PROVIDER_SWEEP8_20261231 } from './provider-sweep8-20261231.ts';
import { PROVIDER_SWEEP9_20261231 } from './provider-sweep9-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP10_EXECUTION = 'DISABLED' as const;
export function providerSweep10CanExecute(): false { return false; }
export const PROVIDER_SWEEP10_SECTIONS = ["Legal/courts tools", "Government/civic", "Energy/grid", "Water/waste", "Space/satellite", "Ocean/marine", "Agriculture/food production", "Forestry/mining", "Logistics/freight", "Aviation ops", "Rail/transit ops", "Emergency/public safety", "Cybersecurity tools", "Identity/verification", "Payments infrastructure", "Lending/credit", "Wealth/investing tools", "Crypto custody/compliance", "NFT/gaming infra", "Creator economy", "Podcast/audio production", "Photography/stock media", "3D/AR/VR tools", "Robotics/drones", "IoT/smart home", "Wearables/health devices", "Genomics/biotech", "Pharma/clinical", "Veterinary/pets", "Gardening/plants"] as const;
export type ProviderSweep10Section = typeof PROVIDER_SWEEP10_SECTIONS[number];
export type ProviderSweep10CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep10Row { id:string; name:string; section:ProviderSweep10Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep10CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep10Section,string,AuthClass,ProviderSweep10CostClass,string,string,string]> = [
 ["Indian Kanoon", "Legal/courts tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://api.indiankanoon.org/documentation/", "Indian judgments/laws API; TRAP prepaid per-request, attribution terms, owner-only legal use"],
 ["Open Legal Data", "Legal/courts tools", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://de.openlegaldata.io/", "German court decisions/laws API; TRAP Germany-focused, licence varies, owner-only legal reliance"],
 ["Oyez", "Legal/courts tools", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.oyez.org/", "US Supreme Court cases/audio JSON; TRAP undocumented API, CC BY-NC commercial needs permission"],
 ["Legal Information Institute", "Legal/courts tools", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.law.cornell.edu/", "Cornell LII codes/cases link-out; TRAP no general public API, do not scrape, not legal advice"],
 ["UK Parliament", "Government/civic", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://developer.parliament.uk/", "Bills/members/votes APIs; TRAP many versioned APIs, Open Parliament Licence attribution"],
 ["TheyWorkForYou", "Government/civic", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.theyworkforyou.com/help/", "UK representatives/debates API; TRAP free low-volume charitable only, key in query string"],
 ["Democracy Club", "Government/civic", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://democracyclub.org.uk/data_apis/voting_information_api/", "UK elections/candidates/polling data; TRAP tiered pricing, candidates API needs free key"],
 ["Vote Smart", "Government/civic", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://justfacts.votesmart.org/share/", "US candidates/votes/ratings; TRAP API key, attribution limits, pricing confirm first"],
 ["WattTime", "Energy/grid", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://legacy-docs.watttime.org/", "Marginal grid emissions; TRAP token expires fast, full data subscriber-only, owner-only financial"],
 ["GridStatus", "Energy/grid", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.gridstatus.io/platform/api", "North American ISO load/prices API; TRAP plan row/rate limits, owner-only trading use"],
 ["CAISO", "Energy/grid", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.caiso.com/documents/oasisapispecification.pdf", "California ISO OASIS reports; TRAP zipped XML, GMT windows, throttling, owner-only trading"],
 ["ERCOT", "Energy/grid", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://developer.ercot.com/applications/pubapi/user-guide/using-api/", "Texas grid reports API; TRAP subscription key plus bearer token, owner-only trading"],
 ["Flood Monitoring API", "Water/waste", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://environment.data.gov.uk/flood-monitoring/doc/reference", "UK flood warnings/levels API; TRAP beta no SLA, not safety-critical, attribution"],
 ["Hydrology API", "Water/waste", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://environment.data.gov.uk/hydrology/doc/reference", "UK flow/level/rainfall series; TRAP England-focused, huge row counts, per-call limits"],
 ["Envirofacts", "Water/waste", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.epa.gov/data/application-programming-interface-api", "EPA waste/water/toxics databases; TRAP table URL grammar, 10000-row paging"],
 ["RCRAInfo", "Water/waste", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://rcrapublic.epa.gov/rcra-hwip/data-access/public-apis", "EPA hazardous-waste data API; TRAP free x-api-key required, check refresh date"],
 ["Small-Body Database", "Space/satellite", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://ssd-api.jpl.nasa.gov/doc/sbdb.html", "NASA JPL asteroid/comet data; TRAP fair-use limits, server-side only per CORS policy"],
 ["RocketLaunch.live", "Space/satellite", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.rocketlaunch.live/api", "Launch/mission/pad data; TRAP most endpoints key/premium, schedules change"],
 ["ESASky", "Space/satellite", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.cosmos.esa.int/web/esdc/esasky-help", "ESA sky atlas portal; TRAP web portal, programmatic via Astroquery/TAP only"],
 ["Planetary Data System", "Space/satellite", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://pds.nasa.gov/datasearch/keyword-search/", "NASA planetary archive search; TRAP beta PDS4-focused, PDS3 separate handling"],
 ["World Ocean Database", "Ocean/marine", "D:rest-https", "G", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.ncei.noaa.gov/access/world-ocean-database-select/dbsearch.html", "NOAA ocean profiles; TRAP extraction/download email delivery, not live JSON"],
 ["Coral Reef Watch", "Ocean/marine", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://coralreefwatch.noaa.gov/product/index.php", "NOAA SST/bleaching products; TRAP NetCDF/THREDDS gridded, not uniform JSON"],
 ["Ocean Networks Canada", "Ocean/marine", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://data.oceannetworks.ca/OpenAPI", "Cabled observatory data API; TRAP account token, large orders asynchronous"],
 ["PSMSL", "Ocean/marine", "D:rest-https", "G", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://psmsl.org/", "Mean sea level tide-gauge records; TRAP delayed downloads, RLR vs Metric datums, cite PSMSL"],
 ["National Phenology Network", "Agriculture/food production", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.usanpn.org/data/code", "Phenology/degree-day forecasts; TRAP request_source required large downloads, uneven observer data"],
 ["AgriMet", "Agriculture/food production", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.usbr.gov/main/agrihydro.html", "Agricultural weather/crop water stations; TRAP regional coverage, form access"],
 ["VegScape", "Agriculture/food production", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.nass.usda.gov/developer", "USDA crop vegetation indices; TRAP geospatial map product, not farm-level JSON"],
 ["MyMarketNews", "Agriculture/food production", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://mymarketnews.ams.usda.gov/mars-api/getting-started/basic-instructions", "USDA market-news reports API; TRAP personal key, no browser calls, owner-only trading"],
 ["FIA DataMart", "Forestry/mining", "D:rest-https", "G", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://research.fs.usda.gov/products/dataandtools/fia-datamart", "Forest inventory downloads/API; TRAP bulk files, sampling error, perturbed plot locations"],
 ["Open Timber Portal", "Forestry/mining", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://opentimberportal.org/about", "Timber concessions/observations; TRAP regional coverage, allegations not adjudicated, owner-only legal"],
 ["Macrostrat", "Forestry/mining", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://Macrostrat.org/docs/data-services", "Geologic columns/maps API; TRAP CC BY, v3 unstable use v2"],
 ["British Geological Survey", "Forestry/mining", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.api.gov.uk/bgs/bgs-opengeoscience-ogcapi-server/", "BGS OGC geology/boreholes API; TRAP beta, per-dataset licence check"],
 ["AfterShip", "Logistics/freight", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.aftership.com/docs/tracking/2025-07/quickstart/api-quick-start", "Multi-carrier tracking API; TRAP plan-gated, tracking numbers personal data, owner-only"],
 ["17TRACK", "Logistics/freight", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://asset.17track.net/api/document/v1_en/index.html", "Parcel tracking API; TRAP small free quota then prepaid, personal data owner-only"],
 ["Open Supply Hub", "Logistics/freight", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://info.opensupplyhub.org/developer-resources", "Factory registry API; TRAP token/export caps, contributed records need verification"],
 ["UK Trade Tariff", "Logistics/freight", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://docs.trade-tariff.service.gov.uk/the-trade-tariff-api.html", "UK commodity/duty API; TRAP OAuth2 production, owner-only customs/legal/financial"],
 ["VATSIM", "Aviation ops", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://vatsim.dev/services/apis/", "Virtual ATC network data; TRAP simulated traffic only, never real operations"],
 ["IVAO", "Aviation ops", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://wiki.ivao.aero/en/home/devops/api/whazuup/file-format-v2", "Virtual aviation network data; TRAP simulated only, mixed key/OAuth endpoints"],
 ["HexDB", "Aviation ops", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://hexdb.io/", "Mode-S aircraft/route lookups; TRAP hobby rate limits, public apps paid plan"],
 ["Plane Finder", "Aviation ops", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://planefinder.net/", "Flight tracking link-out; TRAP no public API relied on, coverage gaps, never navigation"],
 ["Swiftly", "Rail/transit ops", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.goswift.ly/", "Real-time GTFS-RT predictions API; TRAP per-agency key, agency can restrict access"],
 ["Optibus", "Rail/transit ops", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://optibus.com/", "Transit planning/operations platform; TRAP sales-gated tenant, no self-serve price"],
 ["Passio Technologies", "Rail/transit ops", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.passiotech.com/", "CAD/AVL passenger info; TRAP no documented public API, partner link-out only"],
 ["Icomera", "Rail/transit ops", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://icomera.com/", "Onboard rail/bus connectivity; TRAP hardware/operator contract, not public data API"],
 ["RapidSOS", "Emergency/public safety", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://rapidsos.com/", "911 emergency data APIs; TRAP verified ECC/partner only, never trigger real workflows"],
 ["Everbridge", "Emergency/public safety", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.everbridge.com/", "Critical-event alerting APIs; TRAP enterprise contract, alerts owner approval only"],
 ["AlertMedia", "Emergency/public safety", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.alertmedia.com/", "Emergency communication/threat intel; TRAP customer-tenant API, no public incident feed"],
 ["Genasys", "Emergency/public safety", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://genasys.com/", "Protective communications/evacuation; TRAP government procurement, link-out only"],
 ["Huntress", "Cybersecurity tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.huntress.com/", "Managed EDR/SIEM REST API; TRAP entitlement-gated, keys inherit role, read-only first"],
 ["Arctic Wolf", "Cybersecurity tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://arcticwolf.com/", "MDR security operations APIs; TRAP customer portal keys, regional pods"],
 ["Dragos", "Cybersecurity tools", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.dragos.com/", "OT/ICS threat detection; TRAP enterprise deployment, never connect live industrial systems"],
 ["Corelight", "Cybersecurity tools", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://corelight.com/", "Network detection sensors; TRAP appliance product, tenant-scoped API not free feed"],
 ["Veriff", "Identity/verification", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.veriff.com/", "ID/selfie verification API; TRAP per-verification pricing, biometric law, owner-only consent"],
 ["Socure", "Identity/verification", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.socure.com/", "Identity/fraud risk APIs; TRAP enterprise contract, scores not proof of identity"],
 ["Trulioo", "Identity/verification", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.trulioo.com/", "Global identity verification; TRAP coverage varies, sales-gated, not truthState alone"],
 ["Ekata", "Identity/verification", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://ekata.com/", "Identity risk signals; TRAP enterprise per-call, false positives, never sole gate"],
 ["Rapyd", "Payments infrastructure", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.rapyd.net/", "Global payments/payouts API; TRAP regulated KYC/licensing, owner-only, execution DISABLED"],
 ["EBANX", "Payments infrastructure", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.ebanx.com/", "LatAm payment methods API; TRAP merchant contract/tax rules, owner-only, execution DISABLED"],
 ["Nuvei", "Payments infrastructure", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://nuvei.com/", "Payment processing API; TRAP merchant underwriting/PCI, owner-only, execution DISABLED"],
 ["Shift4", "Payments infrastructure", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.shift4.com/", "Hospitality payments/POS; TRAP merchant/hardware ecosystem, owner-only, execution DISABLED"],
 ["Nova Credit", "Lending/credit", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.novacredit.com/", "Cross-border credit data; TRAP FCRA permissible-purpose/consent, owner-only, no automated decisions"],
 ["Atomic Financial", "Lending/credit", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://www.atomicfi.com/", "Payroll/income verification; TRAP coverage gaps, consumer authorization, owner-only"],
 ["Argyle", "Lending/credit", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://argyle.com/", "Employment/income verification API; TRAP worker connects account, bots never handle credentials"],
 ["Salt Edge", "Lending/credit", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.saltedge.com/", "Open-banking aggregation; TRAP bank consent/PSD2/SCA expiry, owner-only, execution DISABLED"],
 ["DriveWealth", "Wealth/investing tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.drivewealth.com/", "Brokerage-as-a-service API; TRAP regulated partner onboarding, owner-only, execution DISABLED"],
 ["Tradier", "Wealth/investing tools", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://tradier.com/", "Brokerage/market-data APIs; TRAP funded account OAuth live, owner-only, execution DISABLED"],
 ["Freetrade", "Wealth/investing tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://freetrade.io/", "UK/EU investing app link-out; TRAP no public trading API, owner-only, execution DISABLED"],
 ["Syfe", "Wealth/investing tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.syfe.com/", "Robo-advisory link-out; TRAP residency/licensing, no public API, owner-only"],
 ["Komainu", "Crypto custody/compliance", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://komainu.com/", "Institutional crypto custody; TRAP onboarding/minimums, owner-only, bots never hold keys"],
 ["Hex Trust", "Crypto custody/compliance", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://hextrust.com/", "Licensed institutional custody; TRAP licence scope varies, owner-only, execution DISABLED"],
 ["Safeheron", "Crypto custody/compliance", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.safeheron.com/", "MPC wallet infrastructure API; TRAP co-signer security-critical, never export key material"],
 ["Notabene", "Crypto custody/compliance", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://notabene.id/", "Travel Rule compliance network; TRAP delivery not guaranteed, PII payloads owner-only"],
 ["Crossmint", "NFT/gaming infra", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.crossmint.com/", "NFT minting/wallets/payments APIs; TRAP gas/custodial terms, owner-only, execution DISABLED"],
 ["Particle Network", "NFT/gaming infra", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://particle.network/", "Wallet abstraction SDKs; TRAP embedded-wallet custody disclose, owner-only signing"],
 ["AccelByte", "NFT/gaming infra", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://accelbyte.io/", "Game backend identity/commerce; TRAP MAU pricing, not NFT marketplace"],
 ["LootLocker", "NFT/gaming infra", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://lootlocker.com/", "Game backend inventory/leaderboards; TRAP free MAU limits, items not on-chain by default"],
 ["FastSpring", "Creator economy", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://fastspring.com/", "Merchant-of-record checkout API; TRAP revenue-share, MoR seller of record, owner-only payouts"],
 ["Stan Store", "Creator economy", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://stan.store/", "Creator link-in-bio storefront; TRAP subscription/fees, no public API, owner-only payouts"],
 ["ConvertKit", "Creator economy", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://convertkit.com/", "Creator email automation API; TRAP rebranded Kit, subscriber pricing, anti-spam consent"],
 ["Substack", "Creator economy", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://substack.com/", "Newsletter publishing link-out; TRAP no official public API, revenue cut, owner-only payouts"],
 ["Auphonic", "Podcast/audio production", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://auphonic.com/developers", "Audio post-production API; TRAP free 2 hours/month jingle, paid credits useful use"],
 ["Cleanvoice", "Podcast/audio production", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://docs.cleanvoice.ai/docs/v2", "AI speech-cleanup API; TRAP 30 free minutes then per-minute, files retained 7 days"],
 ["Buzzsprout", "Podcast/audio production", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.buzzsprout.com/api", "Podcast hosting API; TRAP free 2 upload hours/month, 90-day hosting, polling only"],
 ["Transistor", "Podcast/audio production", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://developers.transistor.fm/", "Podcast hosting/analytics API; TRAP paid account, cannot create podcast via API"],
 ["Vecteezy", "Photography/stock media", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.vecteezy.com/developers", "Stock media search/download API; TRAP free 500 downloads/month, per-asset licence"],
 ["Rawpixel", "Photography/stock media", "D:rest-https", "G", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.rawpixel.com/", "Stock/public-domain images link-out; TRAP attribution/premium licences per asset"],
 ["Gratisography", "Photography/stock media", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://gratisography.com/", "Free stock photography link-out; TRAP no API/bulk harvest, no redistribution as collection"],
 ["Kaboompics", "Photography/stock media", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://kaboompics.com/", "Free lifestyle stock photos link-out; TRAP no public API, people/trademarks care"],
 ["Vectary", "3D/AR/VR tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.vectary.com/", "Browser 3D/AR design embeds; TRAP Viewer API Business plan, free embeds branded"],
 ["Spline", "3D/AR/VR tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://spline.design/pricing", "Interactive 3D embeds; TRAP free watermarked, APIs/code export Pro per seat"],
 ["echo3D", "3D/AR/VR tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.echo3d.com/pricing", "3D/AR asset delivery API; TRAP free ~10 credits/100 calls, watermarked WebAR"],
 ["Zappar", "3D/AR/VR tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.zap.works/workspaces/workspace-plans/", "WebAR SDKs licence check; TRAP no free commercial tier, Pro view-metered"],
 ["PX4", "Robotics/drones", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://px4.io/", "Open-source autopilot firmware self-hosted; TRAP safety-critical flight, lawful operation only"],
 ["ArduPilot", "Robotics/drones", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://ardupilot.org/", "Open-source autopilot self-hosted; TRAP no hosted API, vehicle-specific failsafes"],
 ["DroneDeploy", "Robotics/drones", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer-docs.dronedeploy.com/api/introduction", "Drone mapping GraphQL platform; TRAP Enterprise/Partner accounts via sales"],
 ["Skydio", "Robotics/drones", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://apidocs.skydio.com/docs/exploring-the-skydio-cloud-api", "Skydio Cloud fleet API; TRAP aircraft/licences required, write scopes owner approval"],
 ["Hubitat", "IoT/smart home", "D:api-keys", "F", "UNKNOWN", "UNKNOWN", "https://docs2.hubitat.com/en/apps/maker-api", "Local hub Maker API token; TRAP buy hub, token controls devices, never expose publicly"],
 ["Aqara", "IoT/smart home", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://opendoc.aqara.cn/en/docs/developmanual/authManagement/aqaraauthMode.html", "Device/scene OAuth2 API; TRAP developer approval, region domains, hub required"],
 ["SwitchBot", "IoT/smart home", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://github.com/OpenWonderLabs/SwitchBotAPI", "SwitchBot cloud OpenAPI; TRAP token+secret in app, HMAC signing, controls all devices"],
 ["Govee", "IoT/smart home", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://govee.readme.io/reference/authentication", "Govee developer API key; TRAP key via mobile app, one per account, Bluetooth-only unsupported"],
 ["Suunto", "Wearables/health devices", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://apizone.suunto.com/how-to-start", "Suunto Cloud workout OAuth2 API; TRAP partner companies only not personal, health owner-only"],
 ["COROS", "Wearables/health devices", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://support.coros.com/hc/en-us/articles/53181766856724-Partner-API-Access", "COROS Partner API OAuth2; TRAP established platform/company approval, health owner-only"],
 ["Whoop", "Wearables/health devices", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://developer.whoop.com/docs/developing/oauth/", "Whoop recovery/sleep OAuth2 API; TRAP membership/device required, wellness not diagnosis, owner-only"],
 ["Ultrahuman", "Wearables/health devices", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.ultrahuman.com/developers/api/?api=ppg", "Ring partner API token; TRAP ring/partner account, scoped authorization, health owner-only"],
 ["Benchling", "Genomics/biotech", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.benchling.com/docs/getting-started-1", "Life-science registry API; TRAP tenant Developer Platform, user key full UI powers, owner-only"],
 ["gnomAD", "Genomics/biotech", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://gnomad.broadinstitute.org/", "Allele-frequency GraphQL API; TRAP rate-limited not bulk, never identifiable genomes, owner-only"],
 ["ClinVar", "Genomics/biotech", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.ncbi.nlm.nih.gov/clinvar/docs/programmatic_access/", "Variant significance E-utilities; TRAP conflicting submissions, ~3 req/sec keyless, not diagnosis"],
 ["Seqera", "Genomics/biotech", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://docs.seqera.io/platform-api", "Nextflow Platform API token; TRAP pipeline launches incur cloud charges, owner-only"],
 ["DrugBank", "Pharma/clinical", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://go.drugbank.com/pricing/", "Drug/target/interaction API; TRAP commercial sales-licensed, academic non-commercial only"],
 ["PharmGKB", "Pharma/clinical", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://api.clinpgx.org/", "Pharmacogenomics keyless API; TRAP CC BY-SA share-alike, not prescribing advice, clinician-only"],
 ["VigiAccess", "Pharma/clinical", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.vigiaccess.org/", "WHO adverse-reaction portal link-out; TRAP aggregate reports, no API, cannot prove causality"],
 ["EudraVigilance", "Pharma/clinical", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.adrreports.eu/", "EMA adverse-reaction reports link-out; TRAP aggregated/privacy-limited, suspected not caused"],
 ["Chewy", "Veterinary/pets", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.chewy.com/", "Pet retail/pharmacy link-out; TRAP Rx needs vet prescription, Autoship recurring owner approval"],
 ["Vetster", "Veterinary/pets", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://vetster.com/", "Online vet telehealth link-out; TRAP paid appointments, licensing limits, not emergency care"],
 ["Pawp", "Veterinary/pets", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://pawp.com/", "Pet telehealth membership link-out; TRAP paid membership, triage not emergency vet"],
 ["Airvet", "Veterinary/pets", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.airvet.com/", "Virtual vet platform link-out; TRAP employer/clinic plans, VCPR state rules"],
 ["Plant.id", "Gardening/plants", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.kindwise.com/faq", "Plant ID/health API key; TRAP 100 trial credits then paid, photos licensed to provider"],
 ["PictureThis", "Gardening/plants", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.picturethisai.com/", "Plant ID app link-out; TRAP premium upsells, verify toxicity before eating/treating"],
 ["Gardenate", "Gardening/plants", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.gardenate.com/", "Planting calendars link-out; TRAP no public API, zone dates guidance only"],
 ["FarmBot", "Gardening/plants", "D:api-keys", "F", "SELF_HOSTABLE", "UNKNOWN", "https://developer.farm.bot/v8/Documentation/web-app/rest-api", "Garden robot REST API self-hostable; TRAP control via MQTT, token full robot control"],
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP10_20261231: ProviderSweep10Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep10Problems(rows:ProviderSweep10Row[]=PROVIDER_SWEEP10_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH7.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH8.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH9.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH10.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH11.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH12.map(p=>norm(p.name)),...CONNECTOR_PROFILES_SEED_BATCH.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP4_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP5_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP6_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP7_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP8_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP9_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);

 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP10_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note||!r.note.includes('TRAP'))out.push('empty-or-no-trap:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP10_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep10Counts(rows:ProviderSweep10Row[]=PROVIDER_SWEEP10_20261231){
 const by=(k:(r:ProviderSweep10Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
