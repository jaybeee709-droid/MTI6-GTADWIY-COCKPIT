/* MTI6 earning source sweep 2026-12-31 (Daniel: keep sweeping what
 * we need). 94 NEW lawful earning-opportunity sources across all
 * 20 canonical Earnings categories (js/worlds.js EARNINGS_CATEGORIES,
 * never retyped elsewhere as truth) + venture-adjacent rental/ops
 * tools. Every name grep-verified ZERO hits in src/packages/js at
 * development 66ea6d5 before listing (existing earning-sources ~100
 * rows and provider-sweep Earnings/commerce rows excluded, no
 * duplicates). Official API/feed/link-out only: no scraping, no
 * signups, no bot bidding/applying/survey automation, no fake
 * listings/pins/income. D4 pin law: Gig/Local/Rental place-bound;
 * Freelance/Side/AI/Content/Commerce pin ONLY a recorded
 * opportunity's real location; all other categories never pin.
 * Opportunity pipeline ceiling PREPARED: bots discover/rank/
 * explain/prepare, Daniel approves, joins, signs. Profits-only:
 * money to Daniel only from verified profits, UNKNOWN cost =
 * UNKNOWN profit. Honest CATALOG/NOT_CONNECTED, fallback NO_DATA,
 * 429/402 hard stop, execution DISABLED, no secrets. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import type { AuthClass } from './universal-connector-registry.ts';

export const EARNING_SWEEP_20261231_EXECUTION = 'DISABLED' as const;
export function earningSweep20261231CanExecute(): false { return false; }
export const EARNING_SWEEP_PIPELINE_CEILING = 'PREPARED' as const;
export const EARNING_SWEEP_PROFITS_RULE =
  'Profits only: money/metals to Daniel only from verified profits; UNKNOWN cost means UNKNOWN profit; no distribution from projected/simulated/unverified gains.';

export const EARNING_CANONICAL_20 = [
  'Cashback','Reward Programs','Loyalty Points','Gift Cards','Rebates',
  'Coupons','Referral Programs','Affiliate Programs','Survey Opportunities',
  'Freelance Opportunities','AI Service Opportunities',
  'Content Creation Earnings','Gig Economy Opportunities',
  'Local Money-Making Opportunities','Banking Bonuses','Savings Rewards',
  'Promotional Offers','Commerce Opportunities','Rental Opportunities',
  'Side Hustles',
] as const;
export type EarningCanonicalCategory = typeof EARNING_CANONICAL_20[number];
export type EarningSweepCostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_OAUTH'
  | 'FREE_WITH_LIMITS' | 'FREEMIUM' | 'UNKNOWN';
export type EarningPinRule =
  | 'PLACE_BOUND' | 'RECORDED_OPPORTUNITY_ONLY' | 'NEVER_PIN';
const PIN: Record<string, EarningPinRule> = {
  'Gig Economy Opportunities': 'PLACE_BOUND',
  'Local Money-Making Opportunities': 'PLACE_BOUND',
  'Rental Opportunities': 'PLACE_BOUND',
  'Freelance Opportunities': 'RECORDED_OPPORTUNITY_ONLY',
  'Side Hustles': 'RECORDED_OPPORTUNITY_ONLY',
  'AI Service Opportunities': 'RECORDED_OPPORTUNITY_ONLY',
  'Content Creation Earnings': 'RECORDED_OPPORTUNITY_ONLY',
  'Commerce Opportunities': 'RECORDED_OPPORTUNITY_ONLY',
};
export interface EarningSweepRow {
  id: string; name: string; category: EarningCanonicalCategory;
  hookupMethod: string; authClass: AuthClass;
  costClass: EarningSweepCostClass; rateLimit: string;
  sourceUrl: string; note: string; pinRule: EarningPinRule;
  pipelineCeiling: 'PREPARED'; profitsOnly: true;
  state: 'CATALOG' | 'NOT_CONNECTED';
  fallbacks: string[]; canExecute: false;
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
/* [name, category, hookup, auth, cost, rateLimit, sourceUrl, trap] */
const ROWS: Array<[string, EarningCanonicalCategory, string, AuthClass,
  EarningSweepCostClass, string, string, string]> = [
 ["Ashby Public Job Posting API", "Freelance Opportunities", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://developers.ashbyhq.com/docs/public-job-posting-api", "Per-company board name only; aggregator use reportedly unsupported, verify terms; link out to apply"],
 ["Outlier AI", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://outlier.ai/faq", "Link-out only, no worker API; ID verification, screening, geo gates; headline rates are ceilings"],
 ["DataAnnotation", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://origin.dataannotation.tech/job-board/mathematician", "Link-out only; starter assessment gate, Persona ID, PayPal payout, geo varies"],
 ["Toloka Platform", "AI Service Opportunities", "D:api-keys", "B", "UNKNOWN", "60/min per endpoint+user", "https://platform.toloka.ai/docs/api-reference", "Client-side labeling API beta, funded balance; earning side is separate link-out, do not conflate"],
 ["Scale AI API", "AI Service Opportunities", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://scale.com/docs/api-reference/tasks", "Client pays for labeling, not contributor feed; contributor earning via Outlier"],
 ["Amazon Mechanical Turk", "Gig Economy Opportunities", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/mturk/", "Requester API + fees/prepaid; workers earn via website, geo/tax gates"],
 ["clickworker", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.clickworker.com/clickworker-job/", "18+, country saturation switches, US SSN/W-9, payout minimums, UHRS delayed pay"],
 ["Mercor", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://talent.docs.mercor.com/policies/time-tracking-pay", "AI interview screening, contractor, weekly Stripe/Wise; never pay to apply, scam impersonators"],
 ["Alignerr", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://alignerr.com/", "Labelbox expert network; resume+Persona ID, pay range per role, Stripe/PayPal"],
 ["micro1", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://micro1.ai/", "AI interview then roles/invites; rate on listing, twice-monthly pay; official domains only"],
 ["Surge AI", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://surgehq.ai/", "Application link-out only; screening/geo gates, never pay to apply"],
 ["eBay Partner Network", "Affiliate Programs", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://partnerhelp.ebay.com/helpcenter/s/article/feed-api-quick-start?language=en_US", "Feed API rigorous business-case review; commission/attribution/tax rules"],
 ["Sovrn Commerce API", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "Reports 1/60s; Merchants 1/10s; PriceComp 100/s", "https://developer.sovrn.com/reference/sovrn-commerce-product-affiliate-api", "Site quality approval per site/app; revenue share varies, payout/tax rules"],
 ["FlexOffers", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://www.flexoffers.com/publishers/", "Sub-affiliate broker cut vs direct; publisher approval, product/promotional feeds API/FTP"],
 ["Skimlinks", "Affiliate Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://support.skimlinks.com/hc/en-us/articles/360024600634-What-is-the-Merchant-API", "Merchant API Managed tier only, Growth tier excluded; commission share cut"],
 ["PartnerStack", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://partnerstack.com/", "B2B SaaS partner programs, vendor review; recurring commission terms vary"],
 ["Rewardful", "Affiliate Programs", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.rewardful.com/", "Merchant-side affiliate program tool for Stripe; subscription tiers, you recruit affiliates"],
 ["FirstPromoter", "Affiliate Programs", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://firstpromoter.com/", "Merchant-side referral/affiliate tracking; paid tiers, payout via own processor"],
 ["Printful API", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "120/min; catalog unauth 30/min", "https://developers.printful.com/docs/", "Pay product+shipping per order, margin yours; tax/VAT/returns/geo costs"],
 ["Printify API", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "600/min global; catalog 100/min", "https://developers.printify.com/", "Provider product+shipping costs, quality/geo variance, Premium upsell"],
 ["Gelato API", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://dashboard.gelato.com/docs/ecommerce/products/create/", "Product+shipping per order; Gelato+ discounts, tax/customs variance"],
 ["Gumroad API", "Commerce Opportunities", "D:oauth2", "C", "FREE_OAUTH", "1500/min per token", "https://gumroad.com/api", "Platform+processing fee per sale verify current; payout/tax/KYC, discovery not guaranteed"],
 ["Paddle Billing API", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "240/min/IP; pricing-preview 1000/min/IP", "https://developer.paddle.com/api-reference/about/rate-limiting/", "Merchant-of-record 5%+$0.50; business verification, restricted countries"],
 ["itch.io Server-side API", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://itch.io/docs/api/serverside", "Open revenue share default 10% + processor; payout review, tax withholding"],
 ["Stripe Connect", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "100/s live; most endpoints 25/s", "https://docs.stripe.com/rate-limits", "Not discovery, bring own buyers; fees, full KYC/tax/geo, chargeback liability"],
 ["Redbubble", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.redbubble.com/", "Standard 50%/Premium 20% platform fee on earnings capped, excess markup fee; payout threshold"],
 ["TeePublic", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.teepublic.com/", "Fixed per-item payout, sale price halves tee royalty; Apprentice tier earns less/no search"],
 ["Spreadshirt", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.spreadshirt.com/", "Marketplace commission or shop margin; payout minimum by region, discounts trim payout"],
 ["Fourthwall", "Content Creation Earnings", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://fourthwall.com/", "Free shop, 5% digital/memberships + card processing; Pro upsell; bring own audience"],
 ["beehiiv API v2", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://developers.beehiiv.com/welcome/create-an-api-key", "Monetization/API features plan-gated; Stripe identity/tax, subscriber pricing"],
 ["Ko-fi Webhook API", "Content Creation Earnings", "B:webhooks", "B", "FREE_WITH_LIMITS", "UNKNOWN webhook-only", "https://help.ko-fi.com/hc/en-us/articles/360004162298-Does-Ko-fi-have-an-API-or-webhook", "0-5% service fee + processor; no REST query/manage members or orders"],
 ["NewsBreak Creator", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.newsbreak.com/", "Creator program approval/geo; monetization terms change, verify current"],
 ["Dailymotion Partner", "Content Creation Earnings", "D:oauth2", "C", "FREE_OAUTH", "UNKNOWN", "https://www.dailymotion.com/", "Partner monetization approval, copyright/revenue-share rules, tax/payout gates"],
 ["Draft2Digital", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://draft2digital.com/", "Book distribution royalty split per retailer; tax/payment setup, retailer policies"],
 ["IngramSpark", "Content Creation Earnings", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.ingramspark.com/", "Print/distribution fees per title/order; wholesale discount math decides margin"],
 ["Canva Creators", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.canva.com/", "Template/element creator approval; royalty terms, IP review gates"],
 ["Adobe Stock Contributor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://contributor.stock.adobe.com/", "Royalty per license, review/rejection gates, tax forms, AI-content disclosure rules"],
 ["Envato Author", "Content Creation Earnings", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://envato.com/", "Marketplace author commission tiers, exclusivity terms, review gates"],
 ["Boatsetter", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.boatsetter.com/legal/fee_policy", "Owner keeps 65-88.5% by plan; deposit, charter insurance/captain rules, no-show fee"],
 ["Outdoorsy", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.outdoorsy.com/blog/first-time-owner", "Host fee 25% new tiered down; title/registration, trip-only protection, tax info"],
 ["Peerspace", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.peerspace.com/host", "20% host fee reported; supplemental liability, zoning/permits/HOA consent on host"],
 ["Swimply", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://swimply.com/hostblog/post/can-i-rent-out-my-swimming-pool", "Host keeps 70-85% inconsistent pages verify per booking; pool ordinances/insurance"],
 ["Sniffspot", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://help.sniffspot.com/article/32-how-much-does-sniffspot-charge", "22% + processing; extra-dog/half-hour discounts, monthly payout, licence rules"],
 ["Hygglo", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://hygglo.com/us/tos", "20% lender commission reported verify US terms; guarantee caps low vs gear value, ID checks"],
 ["RVshare", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://rvshare.com/", "Commission starts 25% reported, delivery/post-trip cuts; Stripe identity/bank, damage forms deadline"],
 ["GetMyBoat", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.getmyboat.com/", "US booking fee 11.5% reported; insurance/captain/geo rules verify per listing"],
 ["SpareFoot", "Rental Opportunities", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.sparefoot.com/", "Storage facility marketplace, contract pricing; facility/operator side, not spare-room storage"],
 ["KitSplit", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://kitsplit.com/", "Camera gear rental commission/insurance terms verify; ID checks, damage risk above cover"],
 ["ShareGrid", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://sharegrid.com/", "15% owner fee reported; guarantee unreturned-gear caps, identity checks, report window"],
 ["Thumbtack Pro", "Local Money-Making Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.thumbtack.com/pro?coBrand=servicetitan", "Pay per lead win or lose, budget overshoot; trade licences/insurance on pro"],
 ["Bark.com Pro", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.bark.com/", "Pay for lead credits, competition per lead; verify credit cost/refund rules per trade"],
 ["Airtasker", "Local Money-Making Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.airtasker.com/", "Service fee % by tier/geo verify; ID/payment gates, tasker insurance limits"],
 ["Checkatrade", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.checkatrade.com/", "Membership subscription for trades, vetting checks; UK geo, lead volume not guaranteed"],
 ["Urban Company Partner", "Local Money-Making Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.urbancompany.com/", "Partner commission/geo city gates, training/kit costs possible, ratings discipline"],
 ["Roadie Driver", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.roadie.com/", "Delivery gig link-out; vehicle/insurance/background gates, pay per gig varies"],
 ["Amazon Flex", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://flex.amazon.com/", "Block-based delivery; vehicle/insurance/background, region waitlists, expenses on driver"],
 ["Spark Driver", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.sparkdriverapp.com/", "Walmart delivery gig; vehicle/insurance/background, zone availability, expenses on driver"],
 ["Feedico Partner API", "Coupons", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://feedico.io/rewards-program-api", "Keep 65% commission, $50 Payoneer payout; manual site review, spend-required earning"],
 ["Slickdeals Frontpage RSS", "Promotional Offers", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://slickdeals.net/newsearch.php?mode=frontpage&searcharea=deals&searchin=first&rss=1", "Community deals expire fast, affiliate links; no JSON API verified, link-out only"],
 ["DealNews RSS", "Promotional Offers", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.dealnews.com/ns/rss/1.0.htm", "Check expiry field; US/USD deals, link-out only"],
 ["Groupon Partner Storefront API", "Coupons", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.groupon.com/hubs/partner-storefront-api", "Partner approval; voucher expiry/redemption terms, scraping prohibited"],
 ["CamelCamelCamel Top Drops", "Rebates", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://izer.camelcamelcamel.com/top_drops?p=69&t=daily", "Amazon only price drops, affiliate-supported; price/availability changes, not a rebate payout"],
 ["Giftbit API", "Gift Cards", "D:api-keys", "B", "FREE_KEY_REQUIRED", "UNKNOWN", "https://www.giftbit.com/developers", "Business KYB, face-value funding + card fee; breakage terms, established business criteria"],
 ["Bitrefill API", "Gift Cards", "D:api-keys", "B", "FREE_KEY_REQUIRED", "Products/search 1000/hour", "https://docs.bitrefill.com/docs/quickstart-2", "Prepaid balance/crypto payment, geo/product limits; codes are bearer secrets"],
 ["Doctor of Credit Bank Bonuses Feed", "Banking Bonuses", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.doctorofcredit.com/category/bank-account-bonuses/feed", "Offers expire, direct-deposit/deposit-hold/geo traps per post; verify at bank, affiliate disclosure"],
 ["BankBonus.com", "Banking Bonuses", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://bankbonus.com/", "Browse free; direct-deposit/min-balance/expiry/state eligibility per offer, verify at bank"],
 ["Hustler Money Blog", "Savings Rewards", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.hustlermoneyblog.com/", "Advertiser-compensated listings; spend/deposit requirements, verify at bank"],
 ["YouGov Panel", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://yougov.com/", "Points for surveys, redemption thresholds/geo panels; screen-outs, slow accrual"],
 ["LifePoints Panel", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.lifepoints.net/", "Points surveys, geo panels, redemption minimums; screen-outs/low hourly"],
 ["Toluna Influencers", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.toluna.com/", "Points surveys/community; geo, expiry and redemption thresholds verify"],
 ["Attapoll", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://attapoll.com/", "Mobile survey app, geo availability; screen-outs, payout minimums by method"],
 ["Prime Opinion", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://primeopinion.com/", "Survey points, geo/profile gates; screen-outs, redemption thresholds"],
 ["Wellfound Talent", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://wellfound.com/", "Startup jobs link-out, no public earning API; profile/geo/visa gates per role"],
 ["Braintrust Talent", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.usebraintrust.com/", "Talent fee-free claim, screening gate; client fees, payment transfer fees possible"],
 ["Arc.dev Talent", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://arc.dev/", "Developer vetting gate; contract/geo/tax rules, work not guaranteed"],
 ["Lemon.io Talent", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://lemon.io/", "Developer matching screening; geo/rate/contract terms verify"],
 ["Catalant Expert", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://catalant.com/", "Consulting expert marketplace, enterprise approval; project fees/terms per engagement"],
 ["Podia", "Content Creation Earnings", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.podia.com/", "Course/digital storefront subscription tiers, transaction fees by plan; bring audience"],
 ["Whop Creator", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://whop.com/", "Digital community/product marketplace fees verify; policy/KYC/payout gates"],
 ["Skool Community", "Content Creation Earnings", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.skool.com/", "Paid community subscription + revenue share verify; bring own audience"],
 ["StorageCafe Operator", "Rental Opportunities", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.storagecafe.com/", "Storage facility listings/operator marketing, contract pricing; not spare-space earning"],
 ["RentRedi Landlord", "Rental Opportunities", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://rentredi.com/", "Landlord rent/tenant tool subscription; venture ops tool, not tenant discovery income"],
 ["TurboTenant Landlord", "Rental Opportunities", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.turbotenant.com/", "Landlord listing/screening/rent tools, paid tiers; venture ops, screening fees rules"],
 ["Stessa Rental Finance", "Rental Opportunities", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.stessa.com/", "Rental property finance tracking tiers; bank-link privacy, venture ops tool"],
 ["ReferralCandy", "Referral Programs", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.referralcandy.com/", "Merchant referral program tool subscription; reward costs + fraud rules on merchant"],
 ["Wildfire Systems", "Cashback", "D:api-keys", "B", "UNKNOWN", "UNKNOWN", "https://www.wildfire-corp.com/", "White-label cashback/coupon platform B2B contract; merchant commission funding, approval gate"],
 ["Cardlytics", "Cashback", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.cardlytics.com/", "Bank-channel card-linked offers B2B; consumer earning via participating bank only, data consent"],
 ["Checkout51", "Rebates", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.checkout51.com/", "Grocery receipt rebates geo offers; exact product, claim windows, payout threshold"],
 ["Bilt Rewards", "Loyalty Points", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.biltrewards.com/", "Rent points program terms/partner changes; credit-card variant is debt trap, points expiry/transfer rules"],
 ["LoyaltyLion", "Loyalty Points", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://loyaltylion.com/", "Merchant loyalty/referral tool tiers; reward liability on merchant, platform subscription"],
 ["Mode Earn", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.modeearn.com/", "Rewards app points geo; ad/data collection, redemption thresholds, slow accrual"],
 ["Dolly Helper", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://dolly.com/", "Moving/delivery helper gig; vehicle/insurance/background, physical work, pay per job"],
 ["GoShare Driver", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://goshare.co/", "Truck/van delivery gig; vehicle/insurance/background, expenses and deadhead miles on driver"],
 ["LuggageHero Host", "Rental Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "UNKNOWN", "https://luggagehero.com/", "Shop/cafe luggage storage host commission verify; space/security/liability, city geo gates"]
];
export const EARNING_SOURCE_SWEEP_20261231: EarningSweepRow[] = ROWS.map(
  ([name, category, hookupMethod, authClass, costClass, rateLimit,
    sourceUrl, note]) => ({
    id: slug(name), name, category, hookupMethod, authClass, costClass,
    rateLimit, sourceUrl, note,
    pinRule: PIN[category] ?? 'NEVER_PIN',
    pipelineCeiling: 'PREPARED', profitsOnly: true,
    state: authClass === 'B' || authClass === 'C'
      ? 'NOT_CONNECTED' : 'CATALOG',
    fallbacks: ['same-category source', 'official-link-out', 'NO_DATA'],
    canExecute: false,
  }));
export function earningSweep20261231Problems(
  rows: EarningSweepRow[] = EARNING_SOURCE_SWEEP_20261231,
): string[] {
  const out: string[] = [];
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  if (HOOKUP_RUNTIME_ROWS.length !== 113) out.push('hookups!=113');
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`); ids.add(r.id);
    const n = r.name.toLowerCase();
    if (names.has(n)) out.push(`dup-name:${r.name}`); names.add(n);
    if (!EARNING_CANONICAL_20.includes(r.category))
      out.push(`bad-category:${r.id}`);
    if (!hookups.has(r.hookupMethod))
      out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
    if (!r.sourceUrl.startsWith('https://')) out.push(`url:${r.id}`);
    if (!r.rateLimit || !r.note) out.push(`empty:${r.id}`);
    if (r.fallbacks[r.fallbacks.length-1] !== 'NO_DATA') out.push(`fallback:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
    if (r.pipelineCeiling !== 'PREPARED') out.push(`ceiling:${r.id}`);
    if (r.pinRule !== (PIN[r.category] ?? 'NEVER_PIN'))
      out.push(`pin:${r.id}`);
    const want = r.authClass === 'B' || r.authClass === 'C'
      ? 'NOT_CONNECTED' : 'CATALOG';
    if (r.state !== want) out.push(`state:${r.id}`);
  }
  for (const c of EARNING_CANONICAL_20)
    if (!rows.some((r) => r.category === c)) out.push(`unfilled:${c}`);
  return out;
}
export function earningSweep20261231Counts(
  rows: EarningSweepRow[] = EARNING_SOURCE_SWEEP_20261231,
) {
  const by = (k: (r: EarningSweepRow) => string) => {
    const m: Record<string, number> = {};
    for (const r of rows) m[k(r)] = (m[k(r)] ?? 0) + 1;
    return m;
  };
  return {
    total: rows.length,
    byCategory: by((r) => r.category),
    byAuthClass: by((r) => r.authClass),
    byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state),
    byPinRule: by((r) => r.pinRule),
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    rateLimitUnknown: rows.filter((r) => r.rateLimit.startsWith('UNKNOWN')).length,
    connected: 0, live: 0, execution: 'DISABLED',
  };
}
