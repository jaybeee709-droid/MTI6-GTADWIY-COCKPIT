/* MTI6 earning apps sweep 2026-12-31 (Daniel: add apps and
 * websites anything on the net we can earn from in Earnings
 * World). NEW earning APPS/websites worldwide beyond the 202
 * catalogued (sweep1 94 + sweep2 108): reward/cashback/receipt/
 * survey apps, gig/delivery/rideshare/shift apps, resale apps,
 * step/play rewards, data/bandwidth sharing, browser-extension
 * and card cashback apps, creator/social earning, microtask/
 * photo apps. 4 workers swept, every name grep-verified ZERO
 * hits in src/packages/js at development e5c663d before listing
 * (test re-proves vs whole tree excl. this file). Dead apps
 * excluded (Dosh, Streetbees, Mobee, ClipClaps, Kidizen, Pei,
 * Drop, Flip, EyeEm, Plutus). Official link-out only: no
 * signups, no scraping, no bot survey/gig/resale automation,
 * no fake income/pins. Stake apps (StepBet/HealthyWage) and
 * data/bandwidth apps (Repocket/Evidation/Joko/Frisbee) carry
 * loss/privacy traps in-row; credit cashback PREPARE-ONLY,
 * Daniel decides. D4 pin law inherited. Pipeline ceiling
 * PREPARED, profits-only, UNKNOWN cost = UNKNOWN profit.
 * CATALOG honest, fallback NO_DATA, 429/402 hard stop,
 * execution DISABLED, no secrets. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import type { AuthClass } from './universal-connector-registry.ts';
import { EARNING_CANONICAL_20, EARNING_SOURCE_SWEEP_20261231 } from './earning-source-sweep-20261231.ts';
import { EARNING_SOURCE_SWEEP2_20261231 } from './earning-source-sweep2-20261231.ts';
import type { EarningCanonicalCategory, EarningPinRule, EarningSweepCostClass } from './earning-source-sweep-20261231.ts';

export const EARNING_APPS_20261231_EXECUTION = 'DISABLED' as const;
export function earningAppsCanExecute(): false { return false; }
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
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export interface EarningAppRow {
  id: string; name: string; category: EarningCanonicalCategory;
  platforms: string; payoutMethod: string;
  hookupMethod: string; authClass: AuthClass;
  costClass: EarningSweepCostClass; rateLimit: string;
  sourceUrl: string; note: string; pinRule: EarningPinRule;
  pipelineCeiling: 'PREPARED'; profitsOnly: true;
  state: 'CATALOG' | 'NOT_CONNECTED';
  fallbacks: string[]; canExecute: false;
}
/* [name, category, platforms, sourceUrl, payoutMethod, trap] */
const ROWS: Array<[string, EarningCanonicalCategory, string, string, string, string]> = [
 ["MyPoints", "Reward Programs", "Web/Android/iOS", "https://www.mypoints.com", "Gift cards/PayPal", "Prodege sibling of Swagbucks; point thresholds, offer-tracking failures"],
 ["Poll Pay", "Survey Opportunities", "Android/iOS/Web", "https://pollpay.app", "PayPal/gift cards", "First redemption ~$15 reported, phone/ID check, screen-outs pay cents"],
 ["Valued Opinions", "Survey Opportunities", "Web/Android/iOS", "https://www.valuedopinions.com", "Retail vouchers", "Country panels only, high voucher threshold, frequent screen-outs"],
 ["OnePoll", "Survey Opportunities", "Web/Android/iOS", "https://www.onepoll.com", "PayPal/bank", "UK-centric, pennies per poll, slow climb to cash-out threshold"],
 ["Curious Cat", "Survey Opportunities", "Android/iOS", "https://curiouscatapp.com", "PayPal/e-wallets", "Low minimum but photo-ID check at first cash-out; screen-outs pay 0"],
 ["Quidco", "Cashback", "Web/Android/iOS/Extension", "https://www.quidco.com", "Bank/PayPal/gift cards", "UK cashback; tracking declines, Premium tier skims cashback"],
 ["OhMyDosh", "Cashback", "Web", "https://www.ohmydosh.co.uk", "PayPal/bank", "UK offers; credit depends on advertiser tracking/confirmation"],
 ["InboxPounds", "Survey Opportunities", "Web/Android/iOS", "https://www.inboxpounds.co.uk", "PayPal/gift cards", "UK sibling of InboxDollars; high threshold, very slow accrual"],
 ["Five Surveys", "Survey Opportunities", "Android/iOS/Web", "https://www.fivesurveys.com", "PayPal/Cash App/Venmo/bank/gift cards", "$5-per-5-surveys US-only; screen-outs do not count"],
 ["Eureka Surveys", "Survey Opportunities", "Android/iOS/Web", "https://www.eurekasurveys.com", "PayPal/gift cards", "Survey supply/screen-outs; cash-out options vary by country"],
 ["HeyCash", "Reward Programs", "Android/Web", "https://www.heycash.com", "PayPal/Cash App/Venmo/bank/gift cards", "No iOS app; game-offer tracking disputes"],
 ["Ipsos iSay", "Survey Opportunities", "Web/Android/iOS", "https://www.ipsosisay.com", "Vouchers/PayPal by market", "Points expiry, screen-outs, redemption catalogue varies by country"],
 ["Field Agent", "Local Money-Making Opportunities", "Android/iOS", "https://www.fieldagent.net", "Direct deposit", "US in-store gigs; rejected submissions pay 0, travel eats margin, impersonator scams"],
 ["Gigwalk", "Local Money-Making Opportunities", "Android/iOS", "https://www.gigwalk.com", "PayPal", "Payout minimum in terms; sparse gigs outside cities, stale app"],
 ["WeWard", "Reward Programs", "Android/iOS", "https://www.wewardapp.com", "Bank/PayPal/Venmo/gift cards", "Walking points tiny, daily cap, location tracking, ID check before cash-out"],
 ["Sweatcoin", "Reward Programs", "Android/iOS", "https://sweatco.in", "Marketplace goods/crypto, no direct cash free tier", "No direct cash conversion free tier; location/step data, Premium upsell, token volatile"],
 ["GrabPoints", "Reward Programs", "Web/Android/iOS", "https://grabpoints.com", "PayPal/Venmo/bank/gift cards", "GPT rates low; phone verification, VPN/proxy blocks redemption"],
 ["ZoomBucks", "Reward Programs", "Web/Android/iOS", "https://zoombucks.com", "PayPal/ACH/Venmo/gift cards", "GrabPoints sister site; same low GPT economics"],
 ["SurveyTime", "Survey Opportunities", "Web/Android/iOS", "https://www.surveytime.io", "PayPal/gift cards/BTC Lightning", "Flat $1/survey regardless of length; minimum + ID/selfie checks reported"],
 ["Mobrog", "Survey Opportunities", "Web/Android/iOS", "https://www.mobrog.com", "PayPal/Skrill/bank/vouchers", "Minimum ~EUR5; screen-outs, payout menu depends on country"],
 ["CashKaro", "Cashback", "Web/Android/iOS/Extension", "https://cashkaro.com", "Bank/Paytm/gift cards", "India; cashback confirms after return window, tracking breaks easily"],
 ["ShopBack", "Cashback", "Android/iOS/Web/Extension", "https://www.shopback.com", "Bank/PayPal by market", "SEA/AU country sites; pending cashback can take months, per-market minimums"],
 ["Méliuz", "Cashback", "Android/iOS/Web/Extension", "https://www.meliuz.com.br", "Pix/bank", "Brazil; balance minimum + merchant confirmation delay"],
 ["Cuponomia", "Cashback", "Web/Android/iOS/Extension", "https://www.cuponomia.com.br", "Bank/Pix", "Brazil; long pending period, minimum withdrawal"],
 ["Picodi", "Cashback", "Web/Android/iOS/Extension", "https://www.picodi.com", "Bank/PayPal", "Multi-country; threshold + tracking/returns void cashback"],
 ["Widilo", "Cashback", "Web/Android/iOS/Extension", "https://www.widilo.fr", "Bank/PayPal", "France; cashback pending until merchant validates"],
 ["Poulpeo", "Cashback", "Web/Android/iOS", "https://www.poulpeo.com", "Bank/PayPal", "France; minimum payout, slow merchant validation"],
 ["iGraal", "Cashback", "Web/Android/iOS/Extension", "https://www.igraal.com", "Bank/PayPal", "FR/DE/ES; cash-out threshold, pending periods"],
 ["Joko", "Cashback", "Android/iOS/Web/Extension", "https://www.joko.com", "Bank/gift cards", "In-store cashback needs bank/card linking (spend-data privacy); minimum, slow pending"],
 ["LetyShops", "Cashback", "Web/Android/iOS/Extension", "https://letyshops.com", "Bank/PayPal/card", "Minimums/payout rails vary by country, tracking-sensitive"],
 ["Extrabux", "Cashback", "Web/Android/iOS/Extension", "https://www.extrabux.com", "PayPal/check/gift cards", "US; cashback pending ~90 days, minimum withdrawal"],
 ["RebatesMe", "Cashback", "Web/Extension", "https://www.rebatesme.com", "PayPal/check", "US; long pending window before withdrawable"],
 ["ReceiptJar", "Rebates", "Android/iOS", "https://receiptjar.com", "E-gift cards", "Receipt/purchase-data harvesting; points expire inactive, account reviews"],
 ["Uber Driver", "Gig Economy Opportunities", "Android/iOS", "https://www.uber.com/us/en/drive/", "Per trip + tips, weekly/Instant Pay", "Vehicle/insurance/background gate; expenses, deactivation risk, no guaranteed hours"],
 ["Lyft Driver", "Gig Economy Opportunities", "Android/iOS", "https://www.lyft.com/driver", "Per ride + tips, weekly/Express Pay", "US/CA; insurance + vehicle age rules by city, expenses on driver"],
 ["Shipt Shopper", "Gig Economy Opportunities", "Android/iOS", "https://www.shipt.com/shopper/sign-up", "Offer pay per order + tips", "Must lift 50 lb, own vehicle/insurance, metro waitlists"],
 ["FRAYT", "Gig Economy Opportunities", "Android/iOS/Web", "https://www.frayt.com/drivers", "Per delivery, paid within 48h claimed", "Non-refundable application fee before knowing local demand; 21+"],
 ["Curri Delivery", "Gig Economy Opportunities", "Android/iOS/Web", "https://www.curri.com/", "Per job upfront, weekly", "Construction/industrial loads, heavy lifting; activation waitlisted by market"],
 ["Veho Delivery", "Gig Economy Opportunities", "Android/iOS", "https://shipveho.com/", "Per route, instant option", "25+, vehicle size rules, route pay hides unpaid hub drive"],
 ["Angi Pro", "Local Money-Making Opportunities", "Android/iOS/Web", "https://www.angi.com/", "Pro sets price, client-paid", "Pay-per-lead: leads cost win or lose; licence/insurance on pro"],
 ["Coople", "Gig Economy Opportunities", "Android/iOS", "https://www.coople.com/ch/en/workers/how-coople-works", "Hourly wage weekly/monthly", "UK/CH; right-to-work docs, strikes = suspension"],
 ["Zenjob", "Gig Economy Opportunities", "Android/iOS", "https://www.zenjob.com/en/jobs/", "Shift wage, part advance", "Germany students only; tax ID/IBAN/enrolment required"],
 ["Jobandtalent", "Gig Economy Opportunities", "Android/iOS", "https://www.jobandtalent.com/", "Hourly/shift wage payroll", "Employment via platform not freelance; no visa sponsorship"],
 ["Indeed Flex", "Gig Economy Opportunities", "Android/iOS", "https://indeedflex.com/", "Weekly payroll, same-day part", "US/UK agency employee, vetting/interview, shift supply inconsistent"],
 ["Stint Shifts", "Gig Economy Opportunities", "Android/iOS", "https://stint.co/en-gb/for-stinters", "Hourly, next-day part via partner", "UK student hospitality peaks; travel can eat a short shift"],
 ["Brigad", "Gig Economy Opportunities", "Android/iOS", "https://www.brigad.co/en-gb/find-jobs", "Per mission bank transfer", "FR/UK; register self-employed first, vetted hospitality only"],
 ["JobyPepper", "Gig Economy Opportunities", "Android/iOS", "https://www.jobypepper.com", "Per mission", "France, small platform; verify current mission volume"],
 ["Gojek Mitra", "Gig Economy Opportunities", "Android/iOS", "https://www.gojek.com/", "Per trip/order minus commission, e-wallet/bank", "ID/SG licence/vehicle/ID; commission/incentives set by platform"],
 ["foodpanda rider", "Gig Economy Opportunities", "Android/iOS", "https://www.foodpanda.com/", "Per delivery + bonuses", "Asia; batch/shift allocation and acceptance metrics control earnings"],
 ["Deliveroo Rider", "Gig Economy Opportunities", "Android/iOS", "https://deliveroo.co.uk/", "Per delivery + tips", "Right-to-work + licence/insurance; fee-per-drop varies by zone"],
 ["Just Eat courier", "Gig Economy Opportunities", "Android/iOS", "https://www.just-eat.co.uk/", "Per delivery/hourly by market", "Model differs by country: employed vs contractor vs agency"],
 ["Glovo courier", "Gig Economy Opportunities", "Android/iOS", "https://glovoapp.com/", "Per order + distance/bonuses", "Employment status varies by country (Spain riders law)"],
 ["Soy Rappi", "Gig Economy Opportunities", "Android/iOS", "https://soyrappi.com.co/", "Per order + tips", "LatAm Spanish-first; zone demand, ID/vehicle docs, cash-order handling"],
 ["PedidosYa rider", "Gig Economy Opportunities", "Android/iOS", "https://www.pedidosya.com/", "Per delivery + tips weekly", "LatAm; shift/connection-time rules, classification disputes"],
 ["iFood Entregador", "Gig Economy Opportunities", "Android/iOS", "https://www.ifood.com.br/", "Per delivery + bonuses", "Brazil Portuguese-first; tax registration commonly required"],
 ["Bolt Food courier", "Gig Economy Opportunities", "Android/iOS", "https://bolt.eu/en/food/courier/", "Per delivery weekly", "Some markets via fleet/settlement partner who takes a fee"],
 ["Wolt courier", "Gig Economy Opportunities", "Android/iOS", "https://wolt.com/", "Per task/delivery + bonuses", "Courier-partner status varies by country, often via fleet company"],
 ["Stuart Delivery", "Gig Economy Opportunities", "Android/iOS", "https://stuart.com/", "Per delivery", "EU B2B last-mile; onboarding via fleet partners in several markets"],
 ["Rover Pet Sitting", "Local Money-Making Opportunities", "Android/iOS/Web", "https://www.rover.com/", "Sitter rate minus ~20% fee, post-service", "Profile-review fee, approval not guaranteed; pet liability"],
 ["Wag Walking", "Local Money-Making Opportunities", "Android/iOS", "https://wagwalking.com/", "Caregiver share of owner price, weekly", "Application fee by state; background check, US resident"],
 ["Getaround", "Rental Opportunities", "Android/iOS/Web", "https://getaround.com/", "Per rental minus commission", "Europe only - US closed 2025; car wear/insurance/damage disputes"],
 ["Spacer Parking", "Rental Opportunities", "Web/Android/iOS", "https://www.spacer.com/how-it-works-for-hosts", "Monthly parking rent via Stripe", "Must own space or have permission; renter notice rules"],
 ["JustPark", "Rental Opportunities", "Android/iOS/Web", "https://www.justpark.com/", "Space rental per booking", "UK only; landlord permission if leaseholder, service fee"],
 ["Vinted", "Commerce Opportunities", "Web/Android/iOS", "https://www.vinted.com", "Sale to balance then bank, 0% seller fee", "Buyer-fee model suppresses prices; freezes/counterfeit disputes, region markets"],
 ["OfferUp", "Commerce Opportunities", "Web/Android/iOS", "https://offerup.com", "Cash in person local", "Meetup safety/scam risk; no escrow in-person, promoted upsells"],
 ["StockX", "Commerce Opportunities", "Web/Android/iOS", "https://stockx.com/about/selling-on-stockx/", "Bank/PayPal after verification", "Stacked fees; authentication rejection/penalties, ship deadline"],
 ["GOAT", "Commerce Opportunities", "Web/Android/iOS", "https://www.goat.com/selling", "Bank/PayPal cash-out", "Commission + seller + cash-out fees; authentication holds"],
 ["Carousell", "Commerce Opportunities", "Web/Android/iOS", "https://www.carousell.sg", "Protection balance to bank/card", "SEA; off-platform scams, boost upsells, protection fees vary"],
 ["Jiji", "Commerce Opportunities", "Web/Android/iOS", "https://jiji.ng", "Direct buyer payment, no commission", "Africa classifieds no escrow; advance-payment scams, phone exposed"],
 ["Gumtree", "Commerce Opportunities", "Web/Android/iOS", "https://www.gumtree.com", "Direct buyer payment", "UK/AU/ZA classifieds no protection local; scam/spam contacts"],
 ["Wallapop", "Commerce Opportunities", "Web/Android/iOS", "https://wallapop.com", "Wallet to bank shipped sales", "Spain/Italy/Portugal; fee structure by market, meetup risk"],
 ["Shpock", "Commerce Opportunities", "Web/Android/iOS", "https://www.shpock.com", "Direct local / in-app delivery", "Subscription + delivery fee reported; shrinking footprint, check country"],
 ["Kleinanzeigen", "Commerce Opportunities", "Web/Android/iOS", "https://www.kleinanzeigen.de", "Direct buyer payment, free private", "Germany no escrow most deals; fake secure-payment phishing endemic"],
 ["StepBet", "Side Hustles", "Android/iOS/Web", "https://www.stepbet.com", "PayPal stake returned + pot share if goals met", "STAKE LOSS: miss goal lose stake; house cut, health/step data"],
 ["HealthyWage", "Side Hustles", "Web/Android/iOS", "https://www.healthywage.com", "PayPal/check prize if goal met", "STAKE LOSS gambling-like: miss goal lose all bets; weigh-in health data"],
 ["Evidation", "Reward Programs", "Android/iOS/Web", "https://evidation.com", "Points to PayPal/Venmo/bank/gift card", "Health-data sharing is the product; very slow accrual, US only"],
 ["Macadam", "Reward Programs", "Android/iOS", "https://macadam.app", "Coins to bank/gift cards", "Virtual coins no guaranteed value; high threshold, ads/location data"],
 ["Winwalk", "Reward Programs", "Android/iOS", "https://winwalk.app", "Coins to gift cards only", "No cash; slow accrual, ads, VPN/multi-account suspension"],
 ["JustPlay", "Reward Programs", "Android", "https://www.justplayapps.com", "PayPal/gift cards", "Coin conversion sole-discretion not guaranteed; expiry, face-scan biometric at cash-out"],
 ["Repocket", "Side Hustles", "Windows/macOS/Linux/Android", "https://repocket.com", "Bandwidth pay via Wise/crypto rails", "DATA/BANDWIDTH: residential proxy, your IP routes strangers traffic; ISP ToS/reputation risk"],
 ["Hideout.tv", "Reward Programs", "Web", "https://hideout.co", "Points to prepaid Visa/gift cards/partner transfer", "Earns only when ads serve in your country, often near-zero; viewing-data tracking"],
 ["Frisbee", "Rebates", "Android/iOS", "https://frisbeerewards.com", "Receipt points to gift cards/Visa", "Receipt/purchase-data harvesting incl linked loyalty; pennies per receipt"],
 ["Wirex Cryptoback", "Cashback", "Android/iOS/Web", "https://help.wirexapp.com/article/wirexs-cryptobacktm-rewards-explained-1346", "Cryptoback in WXT token", "Top rates paid plan + token lock; WXT volatile, region limits, not US"],
 ["Monzo Cashback", "Cashback", "Android/iOS/Web", "https://monzo.com/ie/features/cashback", "Cashback pot to Monzo account", "UK/IE account required; offers end dates, credit leg PREPARE-ONLY Daniel decides"],
 ["Fluz", "Cashback", "Android/iOS/Web", "https://help.fluz.app/en/articles/5314562-how-much-cashback-can-i-earn-on-a-gift-card-purchase", "Instant cashback wallet, bank withdrawal", "Gift cards non-refundable pre-buy; rate cut by funding method"],
 ["Satsback", "Cashback", "Web/Extension/iOS", "https://satsback.com/faq", "Bitcoin sats Lightning after confirmation", "Tracking dependent ~60d; withdraw window, BTC volatility"],
 ["Neo Financial", "Cashback", "Android/iOS/Web", "https://www.neofinancial.com/credit-cards/neo-world-elite-mastercard", "Cashback rewards wallet", "CREDIT PREPARE-ONLY Daniel decides; Canada only, caps/fees/APR erase rewards"],
 ["KOHO", "Cashback", "Android/iOS/Web", "https://www.koho.ca/accounts/", "Cash back spendable balance", "Canada only; paid plans for higher rates, KYC, prepaid"],
 ["Fold App", "Cashback", "Android/iOS/Web", "https://foldapp.com/credit-card", "Bitcoin rewards", "Credit leg PREPARE-ONLY; top rate needs large Reserve not FDIC, sats minimum, BTC volatility"],
 ["Cash App Boosts", "Cashback", "Android/iOS", "https://cash.app/help/us/en-us/14425", "Instant checkout discounts", "Discount not withdrawable earnings; one Boost, caps/expiry, ID for card"],
 ["Venmo Stash", "Cashback", "Android/iOS", "https://venmo.com/stash-rewards", "Cash back Venmo balance", "Participating brands + spend thresholds; monthly cap"],
 ["Snapchat Monetization", "Content Creation Earnings", "Android/iOS/Web", "https://help.snapchat.com/hc/en-us/articles/14669003687444-About-Snapchat-s-Monetization-Program", "Creator Rewards ad share, Hyperwallet", "Invite-only follower/view-hour gates; opaque formula, minimum cash-out"],
 ["Lemon8", "Content Creation Earnings", "Android/iOS", "https://www.lemon8-app.com/experience/does-lemon8-pay?region=us", "Invite creator campaigns PayPal reported", "No open fund/revenue share; invite only, no published rate"],
 ["Fanbase", "Content Creation Earnings", "Android/iOS/Web", "https://www.fanbase.app/", "Subscriptions + Love tips", "Small/fragile platform, bring own audience, revenue-share verify terms"],
 ["Clapper", "Content Creation Earnings", "Android/iOS", "https://blog.clapperapp.com/2025/11/19/a-complete-beginners-guide-to-making-money-on-clapper/", "Gifts/subscriptions/shop, ACH/PayPal", "Fan-funded no ad guarantee; high withdrawal threshold, tax forms"],
 ["Dreamstime Contributor", "Content Creation Earnings", "Web", "https://www.dreamstime.com/sell-stock-photos-images", "Revenue share, payment at threshold", "Review/rejection; subscription downloads cents, exclusivity locks portfolio"],
 ["Shutterstock Contributor", "Content Creation Earnings", "Web/Android/iOS", "https://submit.shutterstock.com/", "Per-licence share monthly", "Level resets, tax form, cents per download, AI restrictions"],
 ["Alamy Contributor", "Content Creation Earnings", "Web", "https://www.alamy.com/contributor/", "Tiered share monthly cleared funds", "Sales clear months; distributor cuts, AI uploads prohibited"],
 ["Wirestock", "Content Creation Earnings", "Web", "https://wirestock.io/creators", "Fixed projects or commission, PayPal/Payoneer", "AI training-data licensing pivot; dataset terms/opt-out verify, unpaid test"],
 ["BeMyEye", "Local Money-Making Opportunities", "Android/iOS", "https://content.bemyeye.com/earn-money/", "Per mission wallet to bank/PayPal", "Task scarcity, unpaid travel, validation rejection, 18+"],
 ["Roamler", "Local Money-Making Opportunities", "Android/iOS", "https://www.roamler.com/roamlers/retail/", "Per task PayPal/bank", "Task scarcity, levels, self-employed status some markets, ID/tax"],
 ["Streetspotr", "Local Money-Making Opportunities", "Android/iOS", "https://streetspotr.com/", "Per microjob PayPal", "Europe regional supply, short windows, review/rejection"],
 ["Survey Merchandiser", "Local Money-Making Opportunities", "Android/iOS", "https://merchandiser.survey.com/retail-gigs", "Per project direct deposit/prepaid", "Contractor enrolment, review delay, GPS, physical resets"],
];
export const EARNING_APPS_SWEEP_20261231: EarningAppRow[] = ROWS.map(
  ([name, category, platforms, sourceUrl, payoutMethod, note]) => ({
    id: slug(name), name, category, platforms, payoutMethod,
    hookupMethod: 'D:rest-https', authClass: 'G' as AuthClass,
    costClass: 'FREE_WITH_LIMITS' as EarningSweepCostClass,
    rateLimit: 'UNKNOWN', sourceUrl, note,
    pinRule: PIN[category] ?? 'NEVER_PIN',
    pipelineCeiling: 'PREPARED', profitsOnly: true,
    state: 'CATALOG',
    fallbacks: ['same-category app', 'official-link-out', 'NO_DATA'],
    canExecute: false,
  }));
export function earningAppsProblems(rows: EarningAppRow[] = EARNING_APPS_SWEEP_20261231): string[] {
  const out: string[] = [];
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  if (HOOKUP_RUNTIME_ROWS.length !== 113) out.push('hookups!=113');
  const prior = new Set([...EARNING_SOURCE_SWEEP_20261231, ...EARNING_SOURCE_SWEEP2_20261231]
    .map((r) => r.name.toLowerCase()));
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`); ids.add(r.id);
    const n = r.name.toLowerCase();
    if (names.has(n)) out.push(`dup-name:${r.name}`); names.add(n);
    if (prior.has(n)) out.push(`dup-prior-catalog:${r.name}`);
    if (!EARNING_CANONICAL_20.includes(r.category)) out.push(`bad-category:${r.id}`);
    if (!hookups.has(r.hookupMethod)) out.push(`hookup-not-in-113:${r.id}`);
    if (!r.sourceUrl.startsWith('https://')) out.push(`url:${r.id}`);
    if (!r.platforms || !r.payoutMethod || !r.note || !r.rateLimit) out.push(`empty:${r.id}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') out.push(`fallback:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
    if (r.pipelineCeiling !== 'PREPARED' || r.profitsOnly !== true) out.push(`ceiling:${r.id}`);
    if (r.pinRule !== (PIN[r.category] ?? 'NEVER_PIN')) out.push(`pin:${r.id}`);
    if (r.state !== 'CATALOG') out.push(`state:${r.id}`);
  }
  return out;
}
export function earningAppsCounts(rows: EarningAppRow[] = EARNING_APPS_SWEEP_20261231) {
  const by = (k: (r: EarningAppRow) => string) => {
    const m: Record<string, number> = {};
    for (const r of rows) m[k(r)] = (m[k(r)] ?? 0) + 1;
    return m;
  };
  const priorTotal = EARNING_SOURCE_SWEEP_20261231.length + EARNING_SOURCE_SWEEP2_20261231.length;
  return {
    total: rows.length, priorCatalogTotal: priorTotal,
    combinedTotal: priorTotal + rows.length,
    byCategory: by((r) => r.category), byPinRule: by((r) => r.pinRule),
    byState: by((r) => r.state),
    android: rows.filter((r) => r.platforms.includes('Android')).length,
    ios: rows.filter((r) => r.platforms.includes('iOS')).length,
    web: rows.filter((r) => r.platforms.includes('Web')).length,
    extension: rows.filter((r) => r.platforms.includes('Extension')).length,
    rateLimitUnknown: rows.filter((r) => r.rateLimit.startsWith('UNKNOWN')).length,
    connected: 0, live: 0, execution: 'DISABLED',
  };
}
