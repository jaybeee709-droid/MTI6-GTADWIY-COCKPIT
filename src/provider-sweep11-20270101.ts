/* MTI6 provider sweep11 2027-01-01 (Daniel keep building): education/jobs/travel/food/retail/real-estate/construction/manufacturing/news/music/video/social/messaging/email/productivity/devtools/cloud/databases/ai/maps/weather/finance/crypto/sports/games/books/translation/accessibility/home/automotive sections. 120 NEW providers, names grep ZERO hits in src at 852d290 incl sweeps1-10 (1190 prior, sweep total 1310). Three parallel web-sweep workers, integrator replaced duplicate Nextdoor with MyBuilder. Honest CATALOG/NOT_CONNECTED, exact cost, rateLimit UNKNOWN, fallback NO_DATA, execution DISABLED, no signup/key/probe/booking/purchase claimed; personal/health/financial/legal rows owner-only prepare/link-out. */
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
import { CONNECTOR_PROFILES_BATCH13 } from './connector-profiles-batch13.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { PROVIDER_SWEEP8_20261231 } from './provider-sweep8-20261231.ts';
import { PROVIDER_SWEEP9_20261231 } from './provider-sweep9-20261231.ts';
import { PROVIDER_SWEEP10_20261231 } from './provider-sweep10-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP11_EXECUTION = 'DISABLED' as const;
export function providerSweep11CanExecute(): false { return false; }
export const PROVIDER_SWEEP11_SECTIONS = ["Education/learning","Jobs/hiring","Travel/booking","Food/restaurants","Retail/ecommerce tools","Real estate/property","Construction/engineering","Manufacturing/supply","News/media","Music/audio","Video/streaming","Social/community","Messaging/comms","Email/marketing","Productivity/calendar","Developer tools","Cloud/hosting","Databases/data infra","AI/ML platforms","Maps/location","Weather/climate","Finance/market data","Crypto data/tools","Sports/fitness","Games/entertainment","Books/publishing","Translation/language","Accessibility/inclusion","Home/services","Automotive/transport"] as const;
export type ProviderSweep11Section = typeof PROVIDER_SWEEP11_SECTIONS[number];
export type ProviderSweep11CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep11Row { id:string; name:string; section:ProviderSweep11Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep11CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep11Section,string,AuthClass,ProviderSweep11CostClass,string,string,string]> = [
 ["LearnWorlds","Education/learning","D:oauth2","C","FREEMIUM","UNKNOWN","https://www.learnworlds.dev/docs/api/b6b6c2d4906e9-authentication","TRAP: API only on Learning Center+ paid plans; OAuth2 client-credentials + school header. Owner-only learner/payment records"],
 ["Schoology","Education/learning","D:oauth2","C","UNKNOWN","UNKNOWN","https://developers.schoology.com/api-documentation/rest-api-v1/search","TRAP: OAuth 1.0a signing; credentials issued only by district/school admin. Owner-only student/grade data"],
 ["PowerSchool","Education/learning","D:oauth2","C","UNKNOWN","UNKNOWN","https://ps.powerschool-docs.com/pssis-admin/25.1/view-oauth-client-credentials","TRAP: SIS credentials only after district installs/approves plugin. Owner-only student records"],
 ["Padlet","Education/learning","D:api-keys","B","FREEMIUM","UNKNOWN","https://docs.padlet.dev/reference/introduction","TRAP: paid subscription + board admin for key; group keys count personal quota. Owner-only board content"],
 ["ZipRecruiter","Jobs/hiring","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.ziprecruiter.com/partner/documentation/authentication/","TRAP: partner key via onboarding; posting can incur spend. Owner-only candidate data/spend approval"],
 ["Recruitee","Jobs/hiring","D:api-keys","B","FREEMIUM","UNKNOWN","https://docs.recruitee.com/reference/getting-started","TRAP: personal token full scope cannot down-scope. Owner-only candidate PII"],
 ["Teamtailor","Jobs/hiring","D:api-keys","B","FREEMIUM","UNKNOWN","https://docs.teamtailor.com/","TRAP: separate EU/NA hosts, admin key broad. Owner-only candidate PII"],
 ["Personio","Jobs/hiring","D:oauth2","C","FREEMIUM","UNKNOWN","https://developer.personio.de/docs/getting-started-with-the-personio-api","TRAP: employee and recruiting APIs different credentials, server-side only. Owner-only employee/candidate PII"],
 ["Expedia","Travel/booking","D:api-keys","B","UNKNOWN","UNKNOWN","https://developers.expediagroup.com/rapid","TRAP: Rapid partner application + launch review, no self-serve key, no persistent rate caching. Owner-only booking/payment"],
 ["Skyscanner","Travel/booking","D:api-keys","B","UNKNOWN","UNKNOWN","https://developers.skyscanner.net/docs/intro","TRAP: partner-only, no self-serve/free tier; fares not flight status. Owner-only booking/payment"],
 ["Viator","Travel/booking","D:api-keys","B","FREE_KEY_REQUIRED","UNKNOWN","https://docs.viator.com/partner-api/","TRAP: basic affiliate excludes booking endpoints; full tiers qualification. Owner-only booking/payment"],
 ["Travelport","Travel/booking","D:oauth2","C","UNKNOWN","UNKNOWN","https://support.travelport.com/webhelp/jsonapis/airv9/content/GeneralProject/Oauth.htm","TRAP: GDS commercial agreement/provisioning/certification. Owner-only ticketing/payment"],
 ["OpenTable","Food/restaurants","D:oauth2","C","UNKNOWN","UNKNOWN","https://docs.opentable.com/","TRAP: partner approval/contract/certification; sandbox curated not live. Owner-only guest data/reservations"],
 ["SevenRooms","Food/restaurants","D:rest-https","G","UNKNOWN","UNKNOWN","https://sevenrooms.com/search-integrations-api/","TRAP: Reservations API existing customers only, docs login-gated. Owner-only guest CRM"],
 ["ChowNow","Food/restaurants","D:oauth2","C","UNKNOWN","UNKNOWN","https://developer.chownow.com/docs/authentication","TRAP: Partner API reviewed case-by-case, sandbox != production. Owner-only order/payment"],
 ["Lightspeed","Food/restaurants","D:oauth2","C","FREEMIUM","UNKNOWN","https://developers.lightspeedhq.com/retail/introduction/authentication/","TRAP: Retail and Restaurant different APIs/clients; trial client not production. Owner-only merchant data"],
 ["commercetools","Retail/ecommerce tools","D:oauth2","C","UNKNOWN","UNKNOWN","https://docs.commercetools.com/api/authorization","TRAP: enterprise headless, project/region auth hosts, secret shown once. Owner-only store/order data"],
 ["Shopware","Retail/ecommerce tools","D:oauth2","F","SELF_HOSTABLE","UNKNOWN","https://developer.shopware.com/docs/guides/development/integrations-api/auth-api-requests.html","TRAP: self-hosted for full control; Admin OAuth vs Store access-key different. Owner-only store/order data"],
 ["Snipcart","Retail/ecommerce tools","D:api-keys","B","FREEMIUM","UNKNOWN","https://docs.snipcart.com/v3/api-reference/authentication","TRAP: secret key full account, test/live separate, transaction fees. Owner-only orders/payment"],
 ["Bagisto","Retail/ecommerce tools","D:api-keys","F","SELF_HOSTABLE","UNKNOWN","https://api-docs.bagisto.com/api/authentication","TRAP: self-hosted Laravel; storefront/customer/admin credentials separate. Owner-only store/order data"],
 ["CoStar","Real estate/property","D:rest-https","G","UNKNOWN","UNKNOWN","https://housingfeed.com/guides/does-costar-have-an-api","TRAP: no public developer API; licensed subscription, no automated collection. Owner-only licence/purchase"],
 ["HouseCanary","Real estate/property","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.housecanary.com/blog/real-estate-data-api-for-developers","TRAP: AVM model estimates not appraisals; enterprise pricing. Owner-only property/financial decisions"],
 ["PropMix","Real estate/property","D:api-keys","B","FREE_WITH_LIMITS","UNKNOWN","https://www.propmix.io/","TRAP: MLS APIs governed by MLS permissions; docs/pricing sales-gated. Owner-only mortgage/valuation"],
 ["Black Knight","Real estate/property","D:rest-https","G","UNKNOWN","UNKNOWN","https://providers.apievangelist.com/providers/black-knight/","TRAP: now ICE Mortgage Technology; no public self-serve program. Owner-only loan/property data"],
 ["Autodesk","Construction/engineering","D:oauth2","C","FREE_WITH_LIMITS","UNKNOWN","https://aps.autodesk.com/en/docs/oauth/v2/overview/basics","TRAP: rated APS metered beyond free allowance; consent for user content. Owner-only project files/spend"],
 ["Bluebeam","Construction/engineering","D:oauth2","C","UNKNOWN","UNKNOWN","https://support.bluebeam.com/developer/authentication-guide.html","TRAP: developer portal active customers/partners listed regions; region hosts. Owner-only project documents"],
 ["Bentley Systems","Construction/engineering","D:oauth2","C","FREE_WITH_LIMITS","UNKNOWN","https://developer.bentley.com/apis/overview/authorization/web-app/","TRAP: iTwin free non-commercial/non-production; production paid. Owner-only infrastructure data"],
 ["Trimble","Construction/engineering","D:oauth2","C","UNKNOWN","UNKNOWN","https://developer.trimble.com/docs/connect/guides/integrate/legacy","TRAP: Connect API signed-in user only, refresh every 9 days. Owner-only project files/models"],
 ["Katana MRP","Manufacturing/supply","D:api-keys","B","FREEMIUM","UNKNOWN","https://developer.katanamrp.com/llms.txt","TRAP: API tied paid account; key reaches inventory/orders. Owner-only inventory/purchase spend"],
 ["Cin7","Manufacturing/supply","D:api-keys","B","UNKNOWN","UNKNOWN","https://api.cin7.com/api","TRAP: Core vs Omni different APIs; Core API paid add-on, keys unscoped. Owner-only inventory/order data"],
 ["Xometry","Manufacturing/supply","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.xometry.com/how-xometry-works/","TRAP: quoting marketplace, no public self-serve API verified. Owner-only CAD/quote/payment"],
 ["Plex Systems","Manufacturing/supply","D:api-keys","B","UNKNOWN","UNKNOWN","https://developers.plex.com/getstarted","TRAP: manufacturing ERP not media; IAM activation, consumer+subscription keys. Owner-only plant/financial data"],
 ["Associated Press","News/media","D:api-keys","B","UNKNOWN","UNKNOWN","https://developer.ap.org/","TRAP: licensed wire/media, not free republication. Owner-only licence/purchase"],
 ["Inoreader","News/media","D:oauth2","C","FREEMIUM","UNKNOWN","https://www.inoreader.com/developers/index","TRAP: API Pro/Team plan, low daily zone limits. Owner-only subscriptions/reading data"],
 ["NewsBlur","News/media","D:oauth2","C","FREE_WITH_ATTRIBUTION","UNKNOWN","https://newsblur.com/api","TRAP: authentication required; OAuth app Premium Pro, cite source. Owner-only feeds/saved stories"],
 ["Euronews","News/media","D:rest-https","G","FREE_WITH_LIMITS","UNKNOWN","https://www.euronews.com","TRAP: link-out only, no public API verified; copyrighted, no scraping/republishing"],
 ["SoundCloud","Music/audio","D:oauth2","C","FREEMIUM","UNKNOWN","https://developers.soundcloud.com/docs/api/guide","TRAP: app registration Artist Pro subscribers; OAuth header not Bearer. Owner-only account/uploads/spend"],
 ["Bandcamp","Music/audio","D:oauth2","C","UNKNOWN","UNKNOWN","https://bandcamp.com/developer","TRAP: API labels/merch partners by approval only. Owner-only sales/merch/order data"],
 ["Qobuz","Music/audio","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.qobuz.com/","TRAP: partner-only API, no self-serve key; never reuse web-player credentials. Owner-only account/spend"],
 ["Mixcloud","Music/audio","D:oauth2","C","FREE_OAUTH","UNKNOWN","https://www.mixcloud.com/developers/","TRAP: OAuth for /me/follow/upload; uploads rights-sensitive. Owner-only account/uploads"],
 ["Gumlet","Video/streaming","D:api-keys","B","FREEMIUM","UNKNOWN","https://docs.gumlet.com/reference/getting-started","Video hosting API; TRAP free plan no API access, DRM paid add-on"],
 ["api.video","Video/streaming","D:api-keys","B","FREEMIUM","UNKNOWN","https://api.video/pricing","VOD/live API; TRAP per-minute billing, verify sales eligibility first"],
 ["Dacast","Video/streaming","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.dacast.com/video-api","Live/VOD API; TRAP trial only, paid plans plus bandwidth overage"],
 ["Kaltura","Video/streaming","D:api-keys","B","UNKNOWN","UNKNOWN","https://corp.kaltura.com/pricing/media-services/","Enterprise video APIs; TRAP usage rate-card, session-token auth"],
 ["Spoutible","Social/community","D:rest-https","G","FREE_WITH_LIMITS","UNKNOWN","https://spoutible.com/","Microblogging link-out; TRAP no public API, do not scrape/automate. Owner-only account"],
 ["Pinterest","Social/community","D:oauth2","C","FREE_OAUTH","UNKNOWN","https://developers.pinterest.com/docs/","Pins/boards/ads API; TRAP app review, strict storage terms. Owner-only account"],
 ["Nextdoor","Social/community","D:rest-https","G","UNKNOWN","UNKNOWN","https://nextdoor.com/","Neighborhood link-out; TRAP no general public read API, private data. Owner-only, do not scrape"],
 ["BeReal","Social/community","D:rest-https","G","FREE_WITH_LIMITS","UNKNOWN","https://bereal.com/","Photo social link-out; TRAP no documented public API, never private mobile API. Owner-only account"],
 ["Threema","Messaging/comms","D:api-keys","B","UNKNOWN","UNKNOWN","https://threema.ch/","Encrypted messenger Gateway APIs; TRAP private app paid, Gateway prepaid credits. Owner-only messages"],
 ["Viber","Messaging/comms","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.viber.com/","Bot/business messaging; TRAP commercial terms, subscribe first, out-of-session billed. Owner-only"],
 ["KakaoTalk","Messaging/comms","D:oauth2","C","FREE_OAUTH","UNKNOWN","https://developers.kakao.com/","Talk message/channel APIs; TRAP consent/permission, business review some APIs. Owner-only"],
 ["Zalo","Messaging/comms","D:oauth2","C","UNKNOWN","UNKNOWN","https://developers.zalo.me/","Official Account OpenAPI; TRAP verified OA + paid package, message windows. Owner-only"],
 ["Moosend","Email/marketing","D:api-keys","B","UNKNOWN","UNKNOWN","https://moosend.com/","Email automation API; TRAP no free plan, transactional not on Pro. Owner-only consented lists"],
 ["Mailjet","Email/marketing","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.mailjet.com/pricing/","Marketing/transactional API; TRAP free daily cap/branding, key+secret. Owner-only consented lists"],
 ["SparkPost","Email/marketing","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.sparkpost.com/pricing/","Transactional API under Bird; TRAP deposit paid plans, API generations differ. Owner-only consented sending"],
 ["Elastic Email","Email/marketing","D:api-keys","B","FREEMIUM","UNKNOWN","https://elasticemail.com/pricing/","Email API/marketing; TRAP free caps, API/marketing priced separately. Owner-only consented lists"],
 ["TickTick","Productivity/calendar","D:oauth2","C","FREEMIUM","UNKNOWN","https://developer.ticktick.com/","Tasks/calendar API; TRAP free caps, Premium full calendar. Owner-only personal tasks"],
 ["Fantastical","Productivity/calendar","D:rest-https","G","FREEMIUM","UNKNOWN","https://flexibits.com/fantastical","Apple calendar link-out; TRAP no general public API, Apple only. Owner-only calendar"],
 ["SavvyCal","Productivity/calendar","D:oauth2","C","FREEMIUM","UNKNOWN","https://docs.savvycal.com/plans-and-pricing","Scheduling API; TRAP free links cannot take bookings until paid. Owner-only calendar"],
 ["Sunsama","Productivity/calendar","D:oauth2","C","UNKNOWN","UNKNOWN","https://www.sunsama.com/pricing","Daily planner integrations; TRAP no free plan trial only. Owner-only calendar/tasks"],
 ["Sourcegraph","Developer tools","D:api-keys","B","FREEMIUM","UNKNOWN","https://sourcegraph.com/pricing","Code search platform; TRAP private-code token scopes, enterprise tiers. Owner approval repo access"],
 ["CodeRabbit","Developer tools","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.coderabbit.ai/pricing","AI PR review; TRAP per-review credits, repo access owner approval, never auto-merge"],
 ["Hoppscotch","Developer tools","D:rest-https","F","SELF_HOSTABLE","UNKNOWN","https://hoppscotch.io/","Open-source API client self-hostable; TRAP SSO/audit Enterprise, collections may hold secrets. Owner-only"],
 ["StackBlitz","Developer tools","D:oauth2","C","FREEMIUM","UNKNOWN","https://stackblitz.com/","Browser IDE; TRAP free compute/project limits, browser sandbox. Owner approval repo access"],
 ["Scaleway","Cloud/hosting","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.scaleway.com/en/pricing/","European cloud APIs; TRAP paid hourly, EUR ex-VAT, zone varies. Owner-only financial"],
 ["UpCloud","Cloud/hosting","D:api-keys","B","UNKNOWN","UNKNOWN","https://upcloud.com/pricing/","Cloud servers API; TRAP paid plans, trial/card check. Owner-only financial"],
 ["Kamatera","Cloud/hosting","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.kamatera.com/pricing/","Cloud servers API; TRAP paid presets, trial cap, traffic overage. Owner-only financial"],
 ["Contabo","Cloud/hosting","D:oauth2","C","UNKNOWN","UNKNOWN","https://contabo.com/en/","VPS/cloud API; TRAP term pricing/VAT, no free tier. Owner-only financial"],
 ["MotherDuck","Databases/data infra","D:api-keys","B","FREEMIUM","UNKNOWN","https://motherduck.com/pricing/","Hosted DuckDB; TRAP Lite caps, Business fee plus usage. Owner-only data/financial"],
 ["Tinybird","Databases/data infra","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.tinybird.co/pricing","Managed ClickHouse SQL APIs; TRAP free caps, usage overages. Owner-only data/financial"],
 ["SurrealDB","Databases/data infra","D:rest-https","F","SELF_HOSTABLE","UNKNOWN","https://surrealdb.com/pricing","Multi-model database self-host/cloud; TRAP cloud paid, licence/auth setup. Owner-only data"],
 ["Directus","Databases/data infra","D:rest-https","F","SELF_HOSTABLE","UNKNOWN","https://directus.io/pricing","Headless CMS/data self-host/cloud; TRAP cloud paid, self-host licence conditions. Owner-only data"],
 ["Granola","AI/ML platforms","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.granola.ai/pricing","AI meeting notepad; TRAP API Business plan, recording consent. Owner-only meetings"],
 ["Krisp","AI/ML platforms","D:api-keys","B","UNKNOWN","UNKNOWN","https://krisp.ai/pricing/","AI noise/meeting notes; TRAP trial no permanent free, audio personal. Owner-only consent"],
 ["Pictory","AI/ML platforms","D:api-keys","B","UNKNOWN","UNKNOWN","https://pictory.ai/pricing","Text-to-video AI; TRAP trial watermark, API separate, stock licence limits"],
 ["Fliki","AI/ML platforms","D:api-keys","B","FREEMIUM","UNKNOWN","https://fliki.ai/pricing","Text-to-video/voice; TRAP free watermark no commercial rights, API higher plan, voice consent"],
 ["Jawg","Maps/location","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.jawg.io/en/pricing","OSM tiles/geocoding/routing; TRAP free Basic non-commercial, OSM attribution"],
 ["OpenCage","Maps/location","D:api-keys","B","UNKNOWN","UNKNOWN","https://opencagedata.com/pricing","Geocoding API; TRAP free trial testing-only, paid volume, attribution. Owner-only personal addresses"],
 ["MapQuest","Maps/location","D:api-keys","B","UNKNOWN","UNKNOWN","https://developer.mapquest.com/","Maps/geocoding/directions; TRAP pricing quote/pay-as-you-go, check terms"],
 ["what3words","Maps/location","D:api-keys","B","FREEMIUM","UNKNOWN","https://accounts.what3words.com/select-plan","Location conversion API; TRAP proprietary system, conversion caps. Owner-only precise locations"],
 ["Ogimet","Weather/climate","D:rest-https","A","FREE_WITH_LIMITS","UNKNOWN","https://www.ogimet.com/getsynop_help.phtml.en","Raw SYNOP CSV/JSON; TRAP undecoded, informative-only, documented HTTP, not critical use"],
 ["Visual Crossing","Weather/climate","D:api-keys","B","FREE_WITH_ATTRIBUTION","UNKNOWN","https://www.visualcrossing.com/weather-data-pricing/","Forecast/history API; TRAP quota records not calls, key in query, attribution lower tiers"],
 ["Netatmo","Weather/climate","D:oauth2","C","FREE_OAUTH","UNKNOWN","https://dev.netatmo.com/apidocumentation/oauth","Weather-station OAuth2; TRAP owner-only authorization, home location/device data"],
 ["AccuWeather","Weather/climate","D:api-keys","B","FREEMIUM","UNKNOWN","https://developer.accuweather.com/pricing","Weather APIs; TRAP free tier retired, trial then paid, attribution. Owner-only purchase"],
 ["SimFin","Finance/market data","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.simfin.com","US fundamentals; TRAP owner-only financial, free delayed/non-commercial, no redistribution, not live"],
 ["Intrinio","Finance/market data","D:api-keys","B","UNKNOWN","UNKNOWN","https://intrinio.com/pricing","Market/fundamentals API; TRAP owner-only financial, trial only, display rights/exchange fees"],
 ["TraderMade","Finance/market data","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.tradermade.com/pricing","FX/crypto data; TRAP owner-only financial, paid-only, display licence, key-in-URL leak risk"],
 ["Fixer","Finance/market data","D:api-keys","B","FREEMIUM","UNKNOWN","https://fixer.io/pricing","Currency rates; TRAP owner-only financial, free quota tiny, EUR-base, hourly, not execution"],
 ["Messari","Crypto data/tools","D:api-keys","B","UNKNOWN","UNKNOWN","https://docs.messari.io/api-reference/x402-payments","Crypto data API; TRAP owner-only financial, legacy maintenance, x402 would spend crypto never pay/sign"],
 ["Glassnode","Crypto data/tools","D:api-keys","B","UNKNOWN","UNKNOWN","https://docs.glassnode.com/","On-chain metrics; TRAP owner-only financial, dashboard not API entitlement, credits per asset"],
 ["LunarCrush","Crypto data/tools","D:api-keys","B","UNKNOWN","UNKNOWN","https://lunarcrush.com/pricing","Crypto social sentiment; TRAP owner-only financial, pricing conflict, sentiment not proof, shared quota"],
 ["Moralis","Crypto data/tools","D:api-keys","B","UNKNOWN","UNKNOWN","https://moralis.com/pricing/","Web3 data/RPC; TRAP owner-only financial, no self-serve free, compute-unit billing, wallet data personal"],
 ["Sportradar","Sports/fitness","D:api-keys","B","FREEMIUM","UNKNOWN","https://developer.sportradar.com/getting-started/docs/make-your-first-call","Sports data trial; TRAP trial not production, live-odds sales-gated, odds owner/legal review"],
 ["SportsDataIO","Sports/fitness","D:api-keys","B","FREEMIUM","UNKNOWN","https://sportsdata.io/developers","Sports data APIs; TRAP free trial scrambled/fake label demo never live, odds owner/legal review"],
 ["Runalyze","Sports/fitness","D:oauth2","C","FREEMIUM","UNKNOWN","https://runalyze.com/doc-api","Training OAuth2; TRAP owner-only health/training data, limited third-party access, paid gates"],
 ["Smashrun","Sports/fitness","D:oauth2","C","FREE_OAUTH","UNKNOWN","https://api.smashrun.com/v1/documentation","Running OAuth2; TRAP owner-only fitness/weight/history, secret server-side, token expiry"],
 ["Giant Bomb","Games/entertainment","D:api-keys","B","FREE_KEY_REQUIRED","UNKNOWN","https://www.giantbomb.com/api/documentation","Game database API; TRAP key in query, non-commercial without permission, docs stale"],
 ["OpenCritic","Games/entertainment","D:rest-https","G","UNKNOWN","UNKNOWN","https://opencritic.com/","Review aggregator; TRAP no official public API, scrapers not lawful hookup, link-out only"],
 ["HowLongToBeat","Games/entertainment","D:rest-https","G","UNKNOWN","UNKNOWN","https://howlongtobeat.com/","Completion times; TRAP no official public API, do not scrape/cookie wrappers, link-out only"],
 ["MobyGames","Games/entertainment","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.mobygames.com/api/subscribe/","Game database API; TRAP free ended paid tiers, hobbyist non-commercial, credit, key in query"],
 ["ISBNdb","Books/publishing","D:api-keys","B","FREEMIUM","UNKNOWN","https://isbndb.com/isbn-database","ISBN metadata API; TRAP quota results not calls, free no API, cache deletion on cancel"],
 ["LibraryThing","Books/publishing","D:api-keys","B","FREE_WITH_LIMITS","UNKNOWN","https://www.librarything.com/developer/documentation/talpa","Book APIs small quotas; TRAP owner-only personal library, legacy may disable, commercial terms check"],
 ["The StoryGraph","Books/publishing","D:rest-https","G","UNKNOWN","UNKNOWN","https://app.thestorygraph.com/privacy","Reading tracker; TRAP owner-only shelves/reviews, no public API, no cookies/scraping, CSV only"],
 ["BookBrainz","Books/publishing","D:rest-https","A","FREE_KEYLESS","UNKNOWN","https://bookbrainz.org/about","Open book metadata CC0; TRAP community-edited incomplete, identity resolution, provenance needed"],
 ["Papago","Translation/language","D:api-keys","B","UNKNOWN","UNKNOWN","https://api.ncloud-docs.com/docs/en/ai-naver-papagonmt","NAVER Papago translation; TRAP old free discontinued, paid billing, narrower pairs, attribution"],
 ["SYSTRAN","Translation/language","D:api-keys","B","FREEMIUM","UNKNOWN","https://www.systransoft.com/pricing/developers/","Machine translation API; TRAP trial then per-character, automation restrictions, avoid key-in-URL"],
 ["ModernMT","Translation/language","D:api-keys","B","UNKNOWN","UNKNOWN","https://www.modernmt.com/","Adaptive MT API; TRAP sunset end 2026 registrations closed, successor Lara, not durable"],
 ["Weblate","Translation/language","D:api-keys","F","SELF_HOSTABLE","UNKNOWN","https://docs.weblate.org/en/latest/api.html","Translation management REST self-hostable; TRAP operate/secure instance, hosted pricing separate"],
 ["accessiBe","Accessibility/inclusion","D:rest-https","G","UNKNOWN","UNKNOWN","https://accessibe.com/pricing/accesswidget","Accessibility widget; TRAP overlay not WCAG/ADA conformance, no public API, subdomains separate"],
 ["UserWay","Accessibility/inclusion","D:rest-https","G","FREEMIUM","UNKNOWN","https://userway.org/pricing/","Accessibility widget; TRAP free lacks AI remediation, overlay no conformance guarantee, audits extra"],
 ["EqualWeb","Accessibility/inclusion","D:rest-https","G","FREEMIUM","UNKNOWN","https://www.equalweb.com/platform/accessibility_widget/pricing.html","Accessibility widget; TRAP auto plan not conformance, human review needed, managed quote only"],
 ["AudioEye","Accessibility/inclusion","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.audioeye.com/","Accessibility platform; TRAP quote-only pricing conflict, automation not conformance"],
 ["MyBuilder","Home/services","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.mybuilder.com/","Tradespeople marketplace link-out; TRAP no public API verified, owner-only job/address/payment approval"],
 ["Lutron","Home/services","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.lutroncaseta.com/lutron-caseta-products","Smart lighting/shades; TRAP owner-only home control, no official public cloud API, never expose bridge"],
 ["Josh.ai","Home/services","D:rest-https","G","UNKNOWN","UNKNOWN","https://josh.ai/faq/","Luxury home control; TRAP owner-only home/voice, no open API, dealer-installed, link-out only"],
 ["Wyze","Home/services","D:api-keys","B","UNKNOWN","UNKNOWN","https://developer-api-console.wyze.com/","Cameras/home devices API portal; TRAP owner-only cameras, docs lacking, community endpoints break"],
 ["ChargeHub","Automotive/transport","D:api-keys","B","UNKNOWN","UNKNOWN","https://developer.chargehub.com/","EV charging POI/status API; TRAP commercial sales-gated, status coverage varies timestamp, read-only"],
 ["IONITY","Automotive/transport","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.ionity.eu/network","European HPC charging; TRAP owner-only charging payment, no public API, prices vary, do not scrape"],
 ["Fastned","Automotive/transport","D:rest-https","G","UNKNOWN","UNKNOWN","https://www.fastnedcharging.com/","European fast charging; TRAP owner-only charging payment, no official public API, scrapers not hookup"],
 ["Moovit","Automotive/transport","D:api-keys","B","UNKNOWN","UNKNOWN","https://api-docs.moovit.com/","Transit trip/real-time APIs; TRAP paid sales-only, no caching terms, credit required, deeplink free"],
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP11_20270101: ProviderSweep11Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep11Problems(rows:ProviderSweep11Row[]=PROVIDER_SWEEP11_20270101):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH7.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH8.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH9.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH10.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH11.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH12.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH13.map(p=>norm(p.name)),...CONNECTOR_PROFILES_SEED_BATCH.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP4_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP5_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP6_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP7_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP8_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP9_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP10_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP11_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note||!r.note.includes('TRAP'))out.push('empty-or-no-trap:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP11_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep11Counts(rows:ProviderSweep11Row[]=PROVIDER_SWEEP11_20270101){
 const by=(k:(r:ProviderSweep11Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
