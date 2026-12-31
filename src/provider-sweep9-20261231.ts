/* MTI6 provider sweep9 2026-12-31 (Daniel finish building): business/home/education/culture/health/community sections. 119 NEW providers, names grep ZERO hits in src at c31b292 incl sweeps1-8 (951 prior, sweep total 1070). Three parallel web-sweep workers, integrator dedupe dropped BigCommerce API duplicate of BigCommerce. Honest CATALOG/NOT_CONNECTED, exact cost, rateLimit UNKNOWN, fallback NO_DATA, execution DISABLED, no signup/key/probe/booking/purchase claimed; personal/health/financial rows owner-only prepare/link-out. */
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
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { PROVIDER_SWEEP8_20261231 } from './provider-sweep8-20261231.ts';
import { CONNECTOR_PROFILES_BATCH9 } from './connector-profiles-batch9.ts';
import { CONNECTOR_PROFILES_BATCH10 } from './connector-profiles-batch10.ts';
import { CONNECTOR_PROFILES_BATCH11 } from './connector-profiles-batch11.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP9_EXECUTION = 'DISABLED' as const;
export function providerSweep9CanExecute(): false { return false; }
export const PROVIDER_SWEEP9_SECTIONS = ["Construction/building permits", "Real estate records", "Utilities", "Insurance", "Banking/fintech tools", "Accounting/tax tools", "HR/payroll", "CRM/marketing", "Ecommerce/shipping tools", "Manufacturing/industrial", "Education/courses", "Research/academic", "Libraries/archives", "Museums/culture", "Music/audio tools", "Video/streaming tools", "Photography/design", "Writing/publishing", "News/media tools", "Social/community tools", "Health/wellness tools", "Fitness/sports tools", "Food/restaurants", "Retail/shopping tools", "Automotive", "Home services", "Childcare/eldercare", "Funeral/memorial", "Religion/community", "Charity/volunteering"] as const;
export type ProviderSweep9Section = typeof PROVIDER_SWEEP9_SECTIONS[number];
export type ProviderSweep9CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep9Row { id:string; name:string; section:ProviderSweep9Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep9CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep9Section,string,AuthClass,ProviderSweep9CostClass,string,string,string]> = [
 ["PermitFlow", "Construction/building permits", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.permitflow.com/", "Permit research/submission/tracking; TRAP no public API, quote-only, link-out"],
 ["Accela", "Construction/building permits", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer.accela.com/docs/api_reference/api-index.html", "Civic Platform records API OAuth2; TRAP agency customer context required"],
 ["Buildertrend", "Construction/building permits", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://buildertrend.com/frequently-asked-questions/", "Construction project management; TRAP no free trial/public API, custom pricing"],
 ["Fieldwire", "Construction/building permits", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://help.fieldwire.com/hc/en-us/articles/205097173-Introduction-to-the-Fieldwire-API", "Field tasks/plans API; TRAP Enterprise/paid add-on, approval required"],
 ["Reonomy", "Real estate records", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://api.reonomy.com/v2/docs/guides/getting-started/", "Commercial property/ownership/mortgage data; TRAP sales-gated annual quotas"],
 ["PropStream", "Real estate records", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.propstream.com/pricing", "Property lead data platform; TRAP paid plans, no public API, export caps"],
 ["ParcelQuest", "Real estate records", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.parcelquest.com/products/bulk-data/", "California parcel bulk data; TRAP CA only, sales-led bulk packages"],
 ["Crexi", "Real estate records", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.crexi.com/", "Commercial real estate marketplace; TRAP partner-only listing API"],
 ["Arcadia", "Utilities", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://docs.arcadia.com/docs/api-quick-start-guide", "Utility statement/interval data OAuth2; TRAP credentialed account data, owner consent only"],
 ["Urjanet", "Utilities", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://urjanet.com/utility-bill-capture-payments/", "Utility bill capture/payments; TRAP part of Arcadia, sales-led, credential aggregation"],
 ["Bidgely", "Utilities", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.bidgely.com/", "Appliance-level energy intelligence API; TRAP enterprise utility platform, quote pricing"],
 ["Voltus", "Utilities", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://volt.us/", "Demand response/virtual power plant; TRAP commercial sites, contract/hardware, earnings not guaranteed"],
 ["Lemonade", "Insurance", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.lemonade.com/api", "Renters/homeowners quote/policy API; TRAP partner review, bind owner-only"],
 ["Next Insurance", "Insurance", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.nextinsurance.com/become-a-partner/", "Embedded small-business insurance; TRAP partner-gated, bind owner-only"],
 ["Coterie", "Insurance", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.coterieinsurance.com/", "Commercial insurance quote/bind API; TRAP appointed agents/partners, bind owner-only"],
 ["Bold Penguin", "Insurance", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developers.boldpenguin.com/docs/terminal/terminal_overview/", "Commercial insurance Terminal API; TRAP Enterprise/Strategic paid agreement"],
 ["Brex", "Banking/fintech tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://developer.brex.com/", "Expenses/cards/payments APIs; TRAP Brex account required, money movement owner-only"],
 ["Bluevine", "Banking/fintech tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.bluevine.com/business-checking/plans-and-pricing", "Business checking plans; TRAP not a bank, US entities, no public API, account owner-only"],
 ["Lithic", "Banking/fintech tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.lithic.com/docs/revolving-credit", "Card issuing/credit infrastructure; TRAP sponsor-bank underwriting, production negotiated"],
 ["Marqeta", "Banking/fintech tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.marqeta.com/docs/developer-guides/core-api-quick-start", "Card program Core API sandbox; TRAP production compliance approval, PCI for PAN/CVV"],
 ["Vertex", "Accounting/tax tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer.vertexinc.com/oseries/docs/get-started-calculation", "Tax calculation/GIS APIs; TRAP licensed deployment, not filing/advice"],
 ["Sovos", "Accounting/tax tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.sovos.com/en/e-invoicing/indirect-tax-api/connect-to-sovos", "Indirect Tax API; TRAP product-licensed credentials, sandbox separate"],
 ["FreeTaxUSA", "Accounting/tax tools", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.freetaxusa.com/", "Consumer tax filing; TRAP no API, state/add-ons paid, filing owner-only"],
 ["Zoho Books", "Accounting/tax tools", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://www.zohohelp.com/books/pricing/pricing-comparison.html", "Accounting OAuth API; TRAP API caps by plan, webhooks higher tiers"],
 ["Paylocity", "HR/payroll", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer.paylocity.com/", "Core HR employee API; TRAP access approval, sensitive payroll data owner-only"],
 ["Justworks", "HR/payroll", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.justworks.com/", "PEO/payroll/EOR services; TRAP per-employee fees, partner API gated"],
 ["Culture Amp", "HR/payroll", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://support.cultureamp.com/en/articles/8675294-faq-culture-amp-api", "Employee/performance outbound API; TRAP subscription, no ingestion, partner programme"],
 ["Papaya Global", "HR/payroll", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.papayaglobal.com/api-reference/wallets-management", "Workforce payments APIs; TRAP payments only not full payroll, execution owner-only"],
 ["Pipedrive", "CRM/marketing", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://developers.pipedrive.com/tutorials/create-a-deal-pipedrive-api", "CRM deals/persons API; TRAP paid seats, daily token budget"],
 ["Insightly", "CRM/marketing", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.insightly.com/", "CRM platform; TRAP API tier evidence conflicts, annual billing no free plan"],
 ["SuiteCRM", "CRM/marketing", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://docs.suitecrm.com/admin/installation-guide/downloading-installing/", "Open-source self-hosted CRM REST API; TRAP hosting/security/patching operator responsibility"],
 ["Klaviyo", "CRM/marketing", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.klaviyo.com/pricing", "Email/SMS marketing API; TRAP active-profile billing, free plan caps"],
 ["BigCommerce", "Ecommerce/shipping tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://support.bigcommerce.com/articles/en_US/Knowledge/Pricing", "Ecommerce platform APIs; TRAP GMV auto-upgrade, no free plan"],
 ["PrestaShop", "Ecommerce/shipping tools", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://github.com/PrestaShop/PrestaShop", "Open-source ecommerce Webservice/Admin API; TRAP modules/hosting/support cost"],
 ["Sendcloud", "Ecommerce/shipping tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.sendcloud.com/pricing/", "Shipping platform API; TRAP per-label fees, postage separate, Europe-focused"],
 ["ShipBob", "Ecommerce/shipping tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://support.shipbob.com/s/article/United-States-Fulfillment-Center-B2C-Pricing", "3PL fulfillment API; TRAP custom fulfillment pricing plus storage/receiving fees"],
 ["Tulip", "Manufacturing/industrial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.tulip.co/plans/", "Frontline operations/MES platform; TRAP quoted per-interface, API higher tiers"],
 ["MachineMetrics", "Manufacturing/industrial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.machinemetrics.com/pricing", "Machine monitoring APIs; TRAP per-machine quote, edge hardware via sales"],
 ["MaintainX", "Manufacturing/industrial", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.getmaintainx.com/pricing", "CMMS platform; TRAP open API only from Premium plan"],
 ["MRPeasy", "Manufacturing/industrial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.mrpeasy.com/", "Manufacturing ERP; TRAP API only Unlimited plan minimum users"],
 ["Class Central", "Education/courses", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.classcentral.com/about", "Online course search/reviews; TRAP link-out, no public API, affiliate listings"],
 ["FutureLearn", "Education/courses", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.futurelearn.com/", "University short courses; TRAP free tier restricted, certificates paid, no API"],
 ["Moodle", "Education/courses", "D:api-keys", "F", "SELF_HOSTABLE", "UNKNOWN", "https://supportus.moodle.com/support/solutions/articles/80001016973", "Open-source LMS web services; TRAP per-site token, no global catalog"],
 ["Canvas LMS", "Education/courses", "D:oauth2", "C", "SELF_HOSTABLE", "UNKNOWN", "https://u46.instructure.com/doc/api/file.oauth.html", "LMS REST API OAuth2; TRAP per-institution keys, tokens expire 1h"],
 ["OpenAIRE", "Research/academic", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://connect.openaire.eu/support/apis.html", "Research graph API; TRAP rate-limited unauthenticated, CC-BY attribution"],
 ["bioRxiv", "Research/academic", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://api.biorxiv.org/", "Preprint metadata API; TRAP not peer-reviewed, metadata only"],
 ["Figshare", "Research/academic", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://docs.figshare.com/old_docs/oauth/", "Research outputs API; TRAP only all-access scope, token full access"],
 ["Zotero", "Research/academic", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://www.zotero.org/support/dev/web_api/v2/file_upload", "Reference library Web API; TRAP private libraries owner key, storage quotas"],
 ["Digital Public Library of America", "Libraries/archives", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://pro.dp.la/developers", "Library/archive/museum search API; TRAP key required, rights vary per item"],
 ["Gallica", "Libraries/archives", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://api.bnf.fr/fr/api-sru-catalogue-general", "BnF digital library SRU/IIIF; TRAP XML/CQL, reuse attribution"],
 ["Omeka", "Libraries/archives", "D:api-keys", "F", "SELF_HOSTABLE", "UNKNOWN", "https://omeka.org/classic/docs/Admin/Settings/API_Settings/", "Digital collections platform API; TRAP per-site enable, Classic vs S differ"],
 ["Koha", "Libraries/archives", "D:oauth2", "F", "SELF_HOSTABLE", "UNKNOWN", "https://kohasolutions.com/knowledge-base/koha-rest-api-key", "Library system REST API; TRAP per-library, patron data sensitive owner-only"],
 ["Statens Museum for Kunst", "Museums/culture", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://open.smk.dk/en/", "Danish gallery open collection API; TRAP rights vary, public-domain flag only cleared"],
 ["Walters Art Museum", "Museums/culture", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://api.thewalters.org/", "CC0 collection data; TRAP legacy API static/closed reports, verify endpoints"],
 ["Brooklyn Museum", "Museums/culture", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://techblog.brooklynmuseum.org/index.html@p=304.html", "Legacy collection API; TRAP status unconfirmed, non-commercial terms"],
 ["Ateneum", "Museums/culture", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://hack4.fi/hack4fi-2017/open-data-content/", "Finnish gallery CC0 metadata API; TRAP key signup, images one-by-one"],
 ["ListenBrainz", "Music/audio tools", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://listenbrainz.readthedocs.io/en/latest/users/api-usage.html", "Listening history/stats API; TRAP token password-equivalent, listens public CC0"],
 ["Last.fm", "Music/audio tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://support.last.fm/t/api-keys-will-require-pro-from-1st-december/121030", "Scrobbling/charts API; TRAP new keys require Pro, commercial licence separate"],
 ["Musixmatch", "Music/audio tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://musixmatch.mintlify.app/enterprises/distribution/overview", "Lyrics metadata API; TRAP full lyrics licensed paid, cost unknown"],
 ["Flat.io", "Music/audio tools", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://flat.io/developers/docs/api/authentication", "Music notation scores API; TRAP some scopes review, Embed/OMR paid"],
 ["Wistia", "Video/streaming tools", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://docs.wistia.com/docs/authenticating-with-oauth2", "Video hosting API; TRAP OAuth not all accounts, paid volume"],
 ["Brightcove", "Video/streaming tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://apis.support.brightcove.com/oauth/guides/getting-access-tokens.html", "Enterprise video APIs OAuth2; TRAP no free tier verified, scoped credentials"],
 ["JW Player", "Video/streaming tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.jwplayer.com/platform/reference/authentication", "Video platform Management API; TRAP no free tier, secret account-scoped"],
 ["Bunny Stream", "Video/streaming tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://bunny.net/docs/api-reference/stream", "Video encode/HLS API; TRAP metered billing trial only"],
 ["Noun Project", "Photography/design", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://api.thenounproject.com/getting_started.html", "Icon search/download API OAuth1; TRAP redistribution/AI training prohibited"],
 ["Font Awesome", "Photography/design", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://docs.fontawesome.com/web/dig-deeper/tokens", "Icon kits/metadata tokens; TRAP Pro icons paid licence"],
 ["Brandfetch", "Photography/design", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://docs.brandfetch.com/concepts/authentication", "Brand logos/search API; TRAP secret key server-only, paid access"],
 ["Datawrapper", "Photography/design", "D:api-keys", "B", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.datawrapper.de/docs/what-you-can-do-with-our-api-and-how-to-use-it", "Charts/maps API; TRAP free quota operation-capped"],
 ["Tumblr", "Writing/publishing", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://github.com/tumblr/docs/blob/HEAD/api.md", "Blog posts/media API; TRAP posting user authorization, rate limits"],
 ["Write.as", "Writing/publishing", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://developers.write.as/docs/api/", "Hosted blogging API; TRAP token via login, anonymous tokens must save"],
 ["Micro.blog", "Writing/publishing", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://help.micro.blog/t/oauth-in-micro-blog/1620", "Microblogging API IndieAuth; TRAP hosted account paid terms"],
 ["Neocities", "Writing/publishing", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://neocities.org/api", "Static hosting file API; TRAP key full site access, free restrictions"],
 ["TheNewsAPI", "News/media tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.thenewsapi.com/documentation", "News search API; TRAP free capped snippet-only"],
 ["Event Registry", "News/media tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://newsapi.ai/llms.txt", "News/event search analytics; TRAP token-metered, free finite"],
 ["Diffbot", "News/media tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.diffbot.com/docs/authentication", "Web extraction/knowledge graph API; TRAP token query leaks, paid volume"],
 ["Feedly", "News/media tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://docs.feedly.com/reference/authorization", "Feed streams API; TRAP Enterprise gated tokens, no CORS"],
 ["Friendica", "Social/community tools", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://wiki.friendi.ca/_export/xhtml/docs/api-authentication", "Federated social server APIs; TRAP per-instance, OAuth1 native"],
 ["Hubzilla", "Social/community tools", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://hubzilla.org/cloud/documentation_latest/en/print.html", "Decentralised identity server API; TRAP per-hub, addon-dependent"],
 ["Pleroma", "Social/community tools", "D:oauth2", "F", "SELF_HOSTABLE", "UNKNOWN", "https://docs.pleroma.social/backend/", "ActivityPub microblogging API; TRAP per-instance, partial Mastodon compat"],
 ["WriteFreely", "Social/community tools", "D:api-keys", "F", "SELF_HOSTABLE", "UNKNOWN", "https://developers.write.as/docs/api/", "Federated blogging software API; TRAP self-hosted instance required"],
 ["MyHealthfinder API", "Health/wellness tools", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://odphp.health.gov/our-work/national-health-initiatives/health-literacy/consumer-health-content/free-web-content/api-developers", "Preventive services content API; TRAP attribution/no alteration, not medical advice, personal owner-only"],
 ["NIH RePORTER API", "Health/wellness tools", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://api.reporter.nih.gov/", "NIH research projects search; TRAP POST-only unknown fields dropped, personal owner-only"],
 ["Infermedica API", "Health/wellness tools", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://developer.infermedica.com/documentation/overview/faq", "Symptom checker/triage API; TRAP approval-gated, not diagnosis, health owner-only"],
 ["Withings API", "Health/wellness tools", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://oauth.withings.com/developer-guide/v3/integration-guide/public-health-data-api/get-access/oauth-authorization-url/", "Device health data OAuth2; TRAP short-lived codes/tokens, health owner-only"],
 ["Google Health API", "Fitness/sports tools", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://developers.google.com/health/migration", "Fitness/health data OAuth2; TRAP legacy Fitbit shutdown, re-consent, health owner-only"],
 ["Intervals.icu API", "Fitness/sports tools", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://forum.intervals.icu/t/intervals-icu-oauth-support/2759", "Training/wellness data API key; TRAP Strava data excluded, health owner-only"],
 ["Concept2 Logbook API", "Fitness/sports tools", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://log.concept2.com/developers/documentation/", "Erg logbook OAuth2; TRAP request read-only scopes, fitness owner-only"],
 ["TrainingPeaks API", "Fitness/sports tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://help.trainingpeaks.com/hc/en-us/articles/234441128-TrainingPeaks-API", "Partner training API; TRAP commercial approved only not personal, health owner-only"],
 ["Tripadvisor Terra API", "Food/restaurants", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://reviewlake.io/blog/tripadvisor-api", "Travel/restaurant entities API; TRAP one-time free entities, strict display/no-cache"],
 ["Tandoor Recipes", "Food/restaurants", "D:api-keys", "B", "SELF_HOSTABLE", "UNKNOWN", "https://docs.tandoor.dev/install/docker/", "Self-hostable recipes API; TRAP no central feed, owner instance"],
 ["Toast API", "Food/restaurants", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://doc.toasttab.com/doc/devguide/authentication.html", "Restaurant POS API; TRAP partner credentials, granted locations only"],
 ["SinglePlatform", "Food/restaurants", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.singleplatform.com/spv3/", "Menu publisher API; TRAP partner-gated, 24h refresh/attribution"],
 ["Ecwid API", "Retail/shopping tools", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://www.zikkio.com/guides/ecwid-api", "Store API OAuth2; TRAP paid plan required, secret token server-only"],
 ["Allegro API", "Retail/shopping tools", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://developer.allegro.pl/docs/flexible-bundles-api", "Marketplace API OAuth2; TRAP app type fixed, sandbox/prod separate"],
 ["Barcode Spider", "Retail/shopping tools", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.barcodespider.com/api", "UPC/EAN product lookup; TRAP trial not permanent, data may stale"],
 ["FuelEconomy.gov", "Automotive", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.fueleconomy.gov/feg/ws/", "Vehicle fuel economy web services; TRAP US vehicles only"],
 ["Fleetio API", "Automotive", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://help.fleetio.com/en_US/telematicsgps/fleetlocate-integration", "Fleet management API; TRAP two-header auth, plan gated, fleet owner-only"],
 ["Alternative Fuels Data Center API", "Automotive", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/", "Alt fuel/EV station API; TRAP filter private/planned stations"],
 ["Smartcar API", "Automotive", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://smartcar.com/docs/getting-started/introduction", "Connected vehicle API; TRAP location/commands owner-only, v3 only"],
 ["Jobber API", "Home services", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer.getjobber.com/docs/building_your_app/app_authorization/", "GraphQL home-service API OAuth2; TRAP business account/admin approval"],
 ["Housecall Pro API", "Home services", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.housecallpro.com/docs/housecall-public-api/b87d37ae48a0d-authentication", "Home-service REST API; TRAP MAX plan only, full-access key"],
 ["CompanyCam API", "Home services", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developers.companycam.com/oauth", "Jobsite photos API OAuth2; TRAP paid plans, photos/location owner-only"],
 ["Workiz API", "Home services", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://help.workiz.com/hc/en-us/articles/50737427251473-Accessing-your-Workiz-API-credentials", "Field-service API; TRAP add-on, v1 token in URL leaks"],
 ["Brightwheel", "Childcare/eldercare", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://5lime.com/systems/brightwheel/", "Childcare platform; TRAP no public API, CSV/link-out, children records owner-only"],
 ["Procare Solutions", "Childcare/eldercare", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://supergood.ai/api-report-card/procare-solutions/llms.txt", "Childcare Connect API OAuth2; TRAP authorized integrations only, records owner-only"],
 ["AxisCare API", "Childcare/eldercare", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://rexautomaton.com/blog/axiscare-api-integration-automation", "Home-care agency API; TRAP per-agency token, health-adjacent owner-only"],
 ["PointClickCare API", "Childcare/eldercare", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://dlthub.com/context/source/pointclickcare", "Long-term care EHR/FHIR APIs; TRAP partner/facility approval, patient owner-only"],
 ["Passare", "Funeral/memorial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://support.passare.com/integrations", "Funeral case partner API; TRAP partner-gated, family data authorized only"],
 ["Veterans Legacy Memorial", "Funeral/memorial", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://catalog.data.gov/dataset/veterans-who-used-va-memorial-benefits-9e28e", "VA memorial link-out/dataset; TRAP no public API verified"],
 ["Tribute Technology", "Funeral/memorial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://support.tributetech.com/tributemanagementsoftware/integrations", "Obituary/memorial API; TRAP per-funeral-home credentials, family authorized"],
 ["FuneralOne", "Funeral/memorial", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://providers.apievangelist.com/providers/funeralone/", "Funeral case sync API; TRAP partner-gated narrow surface"],
 ["API.Bible", "Religion/community", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.api.bible/", "Scripture API; TRAP free non-commercial, translation licences extra"],
 ["Planning Center API", "Religion/community", "D:oauth2", "C", "UNKNOWN", "UNKNOWN", "https://developer.planning.center/docs/#/overview/authentication", "Church management APIs; TRAP PAT full permissions, giving/minors owner-only"],
 ["Hebcal API", "Religion/community", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.hebcal.com/home/developer-apis", "Jewish calendar API; TRAP attribution, location/timezone accuracy"],
 ["Aladhan API", "Religion/community", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://aladhan.com/calculation-methods", "Prayer times/Hijri API; TRAP calculation method shifts times, use coordinates"],
 ["GlobalGiving API", "Charity/volunteering", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://www.globalgiving.org/api/overview/", "Charity projects/donations API; TRAP donations money movement owner approves"],
 ["JustGiving API", "Charity/volunteering", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://developer.justgiving.com/apidocs/documentation", "Fundraising API; TRAP legacy platform EOL, build SKY API, donor owner-only"],
 ["Donorbox API", "Charity/volunteering", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://donorbox.zendesk.com/hc/en-us/articles/360061902812-How-to-set-up-your-Donorbox-API-for-the-API-Zapier-Integration", "Donations read API; TRAP paid add-on, donor PII owner-only"],
 ["Tiltify API", "Charity/volunteering", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://developers.tiltify.com/api-reference", "Fundraising campaigns API v5 OAuth2; TRAP donations owner-approved only"],
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP9_20261231: ProviderSweep9Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep9Problems(rows:ProviderSweep9Row[]=PROVIDER_SWEEP9_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH7.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH8.map(p=>norm(p.name)),...CONNECTOR_PROFILES_SEED_BATCH.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP4_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP5_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP6_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP7_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP8_20261231.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH9.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH10.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH11.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP9_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note||!r.note.includes('TRAP'))out.push('empty-or-no-trap:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP9_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep9Counts(rows:ProviderSweep9Row[]=PROVIDER_SWEEP9_20261231){
 const by=(k:(r:ProviderSweep9Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
