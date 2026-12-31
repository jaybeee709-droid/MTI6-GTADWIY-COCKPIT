/* MTI6 earning source sweep 2 2026-12-31 (Daniel: keep sweeping,
 * fill inventories). NEW lawful earning sources deepening the THIN
 * canonical categories from sweep1 (94): cashback/rebates/reward/
 * loyalty/gift-cards/coupons/referral/banking/savings/promo/gig/
 * local/side/survey, plus resale/print-on-demand/digital/courses/
 * newsletters/communities/freelance/AI-service angles. Every name
 * grep-verified ZERO hits in src/packages/js at development 921a8f3
 * before listing (test re-proves vs whole tree excl. this file;
 * sweep1 names included in corpus). Official link-out/API only:
 * no scraping, no signups, no bot bidding/applying/survey or
 * mystery-shop automation, no fake listings/pins/income. Credit-
 * card rewards rows are PREPARE-ONLY: Daniel decides, interest/
 * fees erase rewards. D4 pin law inherited from sweep1. Pipeline
 * ceiling PREPARED, profits-only, UNKNOWN cost = UNKNOWN profit.
 * CATALOG/NOT_CONNECTED honest, fallback NO_DATA, 429/402 hard
 * stop, execution DISABLED, no secrets. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import type { AuthClass } from './universal-connector-registry.ts';
import { EARNING_CANONICAL_20, EARNING_SOURCE_SWEEP_20261231 } from './earning-source-sweep-20261231.ts';
import type { EarningCanonicalCategory, EarningPinRule, EarningSweepCostClass, EarningSweepRow } from './earning-source-sweep-20261231.ts';

export const EARNING_SWEEP2_20261231_EXECUTION = 'DISABLED' as const;
export function earningSweep2CanExecute(): false { return false; }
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
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* [name, category, hookup, auth, cost, sourceUrl, trap] */
const ROWS: Array<[string, EarningCanonicalCategory, string, AuthClass, EarningSweepCostClass, string, string]> = [
 ["Fetch Rewards", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://fetch.com/", "Receipt points to gift cards, not cash; points expire with inactivity, receipt data shared"],
 ["CoinOut", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.coinout.com/", "Receipt-scan rewards, payout minimums/methods vary; purchase data collection"],
 ["RetailMeNot", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.retailmenot.com/", "Coupons+cashback tracking fails with outside codes/ad blockers; payout threshold/delay"],
 ["Mr. Rebates", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.mrrebates.com/", "Portal tracking/returns clawback; payout minimum and schedule verify"],
 ["Giving Assistant", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://givingassistant.org/", "Cashback split to charity option; tracking/returns rules, payout minimum"],
 ["BrandClub", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://brandclub.com/", "Brand survey/receipt rewards; account-linking data consent, redemption rules verify"],
 ["Receipt Hog", "Cashback", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.receipthog.com/", "Receipt coins/sweepstakes, slow accrual; receipt data monetized, geo limits"],
 ["Aisle Rebates", "Rebates", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://aisle.co/", "Text-receipt grocery rebates, exact product/store and claim windows; payout method verify"],
 ["Shopmium", "Rebates", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.shopmium.com/", "Geo grocery cashback offers; exact product, claim caps/windows, payout threshold"],
 ["GreenJinn", "Rebates", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.greenjinn.com/", "UK grocery cashback; exact product/retailer, claim windows, payout minimum"],
 ["ReceiptPal", "Rebates", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.receiptpalapp.com/", "Receipt points to gift cards; weekly caps, slow accrual, data collection"],
 ["PrizeRebel", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.prizerebel.com/", "Survey/offer points; screen-outs, offer-wall spend traps, account bans for VPN"],
 ["ySense", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.ysense.com/", "Survey/tasks points; screen-outs, payout minimums/fees by method, geo"],
 ["TimeBucks", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://timebucks.com/", "Microtask/offer earnings; low hourly, offer spend traps, payout minimum"],
 ["Shopkick", "Loyalty Points", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.shopkick.com/", "Kicks for walk-ins/scans/receipts to gift cards; location tracking, caps per store"],
 ["AwardWallet", "Loyalty Points", "D:oauth2", "C", "FREEMIUM", "https://awardwallet.com/", "Tracks loyalty balances/expiry, earns nothing itself; credential/data consent, paid tier"],
 ["Raise Marketplace", "Gift Cards", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.raise.com/", "Discount gift-card resale; seller fees, fraud/zero-balance risk, guarantee window"],
 ["CardCash", "Gift Cards", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.cardcash.com/", "Sell gift cards below face value; brand payout rates, verification holds"],
 ["GiftCash", "Gift Cards", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://giftcash.com/", "Sell gift cards for payout below face; geo/brand rates, ID checks verify"],
 ["Prezzee", "Gift Cards", "D:api-keys", "B", "UNKNOWN", "https://www.prezzee.com/", "Business e-gift cards; contract/funding terms, codes are bearer secrets"],
 ["Giftogram", "Gift Cards", "D:api-keys", "B", "UNKNOWN", "https://www.giftogram.com/", "Business gift-card platform; funding/fees, recipient choice rules, bearer codes"],
 ["CouponBirds", "Coupons", "D:rest-https", "A", "FREE_KEYLESS", "https://www.couponbirds.com/", "Coupon aggregator, codes expire/fail; affiliate links, verify at checkout"],
 ["SmartSource", "Coupons", "D:rest-https", "A", "FREE_KEYLESS", "https://www.smartsource.com/", "Printable/digital coupons; print limits, expiry, store policy varies"],
 ["CouponFollow", "Coupons", "D:rest-https", "A", "FREE_KEYLESS", "https://couponfollow.com/", "Coupon aggregator; expired codes, affiliate disclosure, verify total"],
 ["Wethrift", "Coupons", "D:rest-https", "A", "FREE_KEYLESS", "https://www.wethrift.com/", "Coupon finder; code success not guaranteed, affiliate links"],
 ["SimplyCodes", "Coupons", "D:rest-https", "A", "FREE_KEYLESS", "https://simplycodes.com/", "Community-tested codes; expiry/geo/account limits, verify at checkout"],
 ["Krazy Coupon Lady", "Promotional Offers", "D:rest-https", "A", "FREE_KEYLESS", "https://thekrazycouponlady.com/", "Deal/coupon guides expire fast; store policy/geo, affiliate links"],
 ["Hip2Save", "Promotional Offers", "D:rest-https", "A", "FREE_KEYLESS", "https://hip2save.com/", "Deal posts expire, price errors cancel; affiliate links, verify before buying"],
 ["Referral Rock", "Referral Programs", "D:api-keys", "B", "FREEMIUM", "https://referralrock.com/", "Merchant referral tool subscription; reward cost/fraud rules on merchant"],
 ["InviteReferrals", "Referral Programs", "D:api-keys", "B", "FREEMIUM", "https://www.invitereferrals.com/", "Merchant referral campaigns tiers; reward liability/fraud on merchant"],
 ["GrowSurf", "Referral Programs", "D:api-keys", "B", "FREEMIUM", "https://growsurf.com/", "Referral software for startups; subscription, reward fulfillment on merchant"],
 ["Viral Loops", "Referral Programs", "D:api-keys", "B", "FREEMIUM", "https://viral-loops.com/", "Referral/waitlist campaigns; subscription, prize/reward rules on merchant"],
 ["Digistore24", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "https://www.digistore24.com/", "Digital product affiliate marketplace; vendor approval, refunds claw back commission"],
 ["JVZoo", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "https://www.jvzoo.com/", "Digital launch affiliate network; vendor approval, refund/chargeback clawbacks, quality varies"],
 ["WarriorPlus", "Affiliate Programs", "D:api-keys", "B", "FREE_KEY_REQUIRED", "https://warriorplus.com/", "Digital offer affiliate network; vendor terms, refunds claw back, quality varies"],
 ["WalletHub", "Banking Bonuses", "D:rest-https", "A", "FREE_KEYLESS", "https://wallethub.com/", "Bonus/card listings advertiser-compensated; credit-card rewards prepare-only, Daniel decides, interest/fees erase rewards"],
 ["DepositAccounts", "Banking Bonuses", "D:rest-https", "A", "FREE_KEYLESS", "https://www.depositaccounts.com/", "Bank bonus/rate listings; direct-deposit/hold/geo/expiry traps, verify at bank"],
 ["MaxMyInterest", "Savings Rewards", "D:rest-https", "G", "FREEMIUM", "https://www.maxmyinterest.com/", "Cash sweep across banks, fee on interest; FDIC per bank, rates change, not a bank"],
 ["CD Valet", "Savings Rewards", "D:rest-https", "A", "FREE_KEYLESS", "https://www.cdvalet.com/", "CD rate listings; early-withdrawal penalties, membership/geo, verify at institution"],
 ["Wonolo", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.wonolo.com/", "Shift gigs link-out; background/geo, pay per shift, no guaranteed hours"],
 ["Instawork", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.instawork.com/", "Shift marketplace; vetting/geo, ratings discipline, pay timing verify"],
 ["Bluecrew", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.bluecrewjobs.com/", "W-2 shift work; geo/role availability, schedule not guaranteed"],
 ["Veryable", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.veryableops.com/", "Warehouse/manufacturing ops bids; geo, bidding pay varies, expenses on worker"],
 ["Jitjatjo", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://jitjatjo.com/", "Hospitality shift gigs; geo/vetting, shift availability varies"],
 ["Qwick", "Gig Economy Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.qwick.com/", "Hospitality shifts; experience/vetting, geo, pay per shift"],
 ["Handy Pro", "Local Money-Making Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.handy.com/pros", "Cleaning/handyman pro gigs; background, supplies/transport on pro, ratings discipline"],
 ["CraftJack", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "https://craftjack.com/", "Contractor lead buying; pay per lead win or lose, licence/insurance on pro"],
 ["Sittercity", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "https://www.sittercity.com/", "Caregiver listings; background checks, membership tiers, safety screening both ways"],
 ["UrbanSitter", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "https://www.urbansitter.com/", "Babysitter marketplace; geo, background checks, fees verify"],
 ["Care.com", "Local Money-Making Opportunities", "D:rest-https", "G", "FREEMIUM", "https://www.care.com/", "Care jobs marketplace; membership/background fees, scams impersonating families, never pay to apply"],
 ["Market Force Information", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.marketforce.com/", "Mystery shopping assignments; report deadlines, reimbursement caps, pay cycle slow"],
 ["BestMark", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.bestmark.com/", "Mystery shopping; assignment geo, purchase requirements, report rejection risk"],
 ["IntelliShop", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.intellishop.com/", "Mystery shopping; deadlines/report quality gates, reimbursement terms per shop"],
 ["Coyle Hospitality", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.coylehospitality.com/", "Hospitality evaluations; detailed reports, reimbursement not profit, selection gates"],
 ["HS Brands", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.hsbrands.com/", "Mystery shopping/audits; geo assignments, report deadlines, pay cycle"],
 ["SeeLevel HX", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.seelevelhx.com/", "Mystery shopping; purchase/report requirements, assignment scarcity by geo"],
 ["GigSpot", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://gigspot.com/", "Mystery shop aggregator app; underlying company terms/pay cycles vary"],
 ["User Interviews", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.userinterviews.com/", "Paid research studies; screener rejection common, incentive per study, geo/profile"],
 ["Userlytics", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.userlytics.com/", "Usability tests; qualification tests, screen/voice recording consent, pay per test"],
 ["TestingTime", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.testingtime.com/", "Paid user tests/interviews; geo/language, selection gates, pay per study"],
 ["PlaytestCloud", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.playtestcloud.com/", "Game playtests; device/geo gates, recording consent, test scarcity"],
 ["BetaTesting", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://betatesting.com/", "Beta test opportunities; selection gates, many unpaid tests, verify incentive"],
 ["CloudResearch Connect", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://connect.cloudresearch.com/", "Research studies; profile/geo, attention checks, pay per study"],
 ["Askable", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.askable.com/", "Research sessions; geo/profile selection, incentive per session"],
 ["PlaybookUX", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.playbookux.com/", "Usability tests/interviews; qualification, recording consent, test scarcity"],
 ["Testbirds", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.testbirds.com/", "Crowdtesting; device/geo, bug-report quality gates, pay per test/project"],
 ["Rare Patient Voice", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.rarepatientvoice.com/", "Patient/caregiver studies; health-data consent, eligibility narrow, incentive per study"],
 ["PaidViewpoint", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://paidviewpoint.com/", "Survey points; trait-score gates, slow accrual, payout threshold"],
 ["Qmee", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.qmee.com/", "Surveys/cashback; screen-outs, geo, payout minimums by method"],
 ["Depop", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.depop.com/", "Resale marketplace fees+shipping; counterfeit/returns, payout holds"],
 ["Grailed", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.grailed.com/", "Menswear resale commission; authentication/returns, payout timing"],
 ["Whatnot", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.whatnot.com/", "Live auction selling; seller approval, fees, shipping deadlines, chargebacks"],
 ["SidelineSwap", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://sidelineswap.com/", "Sports gear resale fees; shipping/returns, payout timing"],
 ["Geartrade", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.geartrade.com/", "Outdoor gear resale commission; condition disputes, shipping costs"],
 ["ThredUp", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.thredup.com/", "Clean-out resale payout % low on low-value items; processing times, fees"],
 ["Vestiaire Collective", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.vestiairecollective.com/", "Luxury resale commission; authentication, geo shipping/duties, payout timing"],
 ["Back Market", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "https://www.backmarket.com/", "Refurbished electronics seller marketplace; approval, warranty/returns obligations"],
 ["Merch by Amazon", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://merch.amazon.com/", "Print-on-demand invite/tier gates; royalty per sale, IP/trademark rejection risk"],
 ["Society6", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://society6.com/", "Art print-on-demand; artist margin rules/promotions trim payout, IP review"],
 ["Creative Market", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://creativemarket.com/", "Design asset shop commission; review gates, licence/support obligations"],
 ["Lemon Squeezy", "Commerce Opportunities", "D:api-keys", "B", "FREE_KEY_REQUIRED", "https://www.lemonsqueezy.com/", "Merchant-of-record digital sales fee per sale; bring buyers, tax/KYC, restricted countries"],
 ["Teachable", "Content Creation Earnings", "D:rest-https", "G", "FREEMIUM", "https://teachable.com/", "Course platform plans+transaction fees by tier; bring students, refund rules"],
 ["Thinkific", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://www.thinkific.com/", "Course platform tiers; bring students, payment fees, app costs"],
 ["Kajabi", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://kajabi.com/", "Course/community subscription high tier cost; bring audience, trial not free tier"],
 ["Udemy Instructor", "Content Creation Earnings", "D:api-keys", "B", "FREE_WITH_LIMITS", "https://www.udemy.com/teaching/", "Course marketplace revenue share depends on source; discounting, review gates"],
 ["Skillshare Teacher", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.skillshare.com/teach", "Class royalties by watch minutes; approval/quality gates, payout threshold"],
 ["Mighty Networks", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://www.mightynetworks.com/", "Paid community subscription+fees; bring members, churn risk"],
 ["Buttondown", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://buttondown.com/", "Newsletter tiers, paid subscriptions via Stripe; bring readers, fees"],
 ["MailerLite", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://www.mailerlite.com/", "Email/newsletter tiers by subscribers; deliverability/approval, sell via own offers"],
 ["Flodesk", "Content Creation Earnings", "D:api-keys", "B", "FREEMIUM", "https://flodesk.com/", "Email marketing subscription; bring audience, no free tier verify"],
 ["Spring Creator", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://spri.ng/", "Creator merch print-on-demand margin; product costs, bring audience, IP rules"],
 ["Gun.io", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://gun.io/", "Developer vetting/matching; contract/geo/tax, work not guaranteed"],
 ["X-Team", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://x-team.com/", "Developer community/roles screening; geo/contract terms verify"],
 ["Andela", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://andela.com/", "Tech talent matching screening; geo/contract, placement not guaranteed"],
 ["Rev Transcription", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.rev.com/freelancers", "Transcription/caption gigs per audio minute; accuracy tests, low effective hourly on hard audio"],
 ["TranscribeMe", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.transcribeme.com/", "Transcription exams/tiers; per-minute pay, accuracy gates, payout minimum"],
 ["Preply", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://preply.com/", "Tutor marketplace commission tiers; trial lessons, student churn, geo/tax"],
 ["Cambly", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.cambly.com/", "English tutor per-minute pay; application gates, schedule demand varies"],
 ["Outschool", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://outschool.com/", "Teach kids classes, platform % cut; background check, class approval, bring enrollments"],
 ["Wyzant", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.wyzant.com/", "Tutor marketplace commission tiers; student acquisition, background/badge costs verify"],
 ["Studypool", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.studypool.com/", "Homework help bidding; academic-integrity rules, commission, dispute risk"],
 ["Remotasks", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.remotasks.com/", "Data labeling tasks; geo/project availability, quality gates, pay varies, never pay to join"],
 ["CrowdGen", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.crowdgen.com/", "Appen crowd AI tasks; project/geo/language gates, pay per task verify"],
 ["OneForma", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.oneforma.com/", "AI data/language gigs; certification gates, project scarcity, pay terms per project"],
 ["Welocalize", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.welocalize.com/", "Localization/AI data roles; screening/language gates, contract terms"],
 ["TELUS Digital", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.telusdigital.com/", "AI data annotation roles; geo/language exams, contractor terms, never pay to apply"],
 ["Invisible Technologies", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.invisible.co/", "AI operations roles screening; contract/geo, role scarcity"],
 ["AfterQuery", "AI Service Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.afterquery.com/", "Expert AI data tasks screening; pay per task/project, geo/skill gates"],
];
export const EARNING_SOURCE_SWEEP2_20261231: EarningSweepRow[] = ROWS.map(
  ([name, category, hookupMethod, authClass, costClass, sourceUrl, note]) => ({
    id: slug(name), name, category, hookupMethod, authClass, costClass,
    rateLimit: 'UNKNOWN', sourceUrl, note,
    pinRule: PIN[category] ?? 'NEVER_PIN',
    pipelineCeiling: 'PREPARED', profitsOnly: true,
    state: authClass === 'B' || authClass === 'C' ? 'NOT_CONNECTED' : 'CATALOG',
    fallbacks: ['same-category source', 'official-link-out', 'NO_DATA'],
    canExecute: false,
  }));
export function earningSweep2Problems(rows: EarningSweepRow[] = EARNING_SOURCE_SWEEP2_20261231): string[] {
  const out: string[] = [];
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  if (HOOKUP_RUNTIME_ROWS.length !== 113) out.push('hookups!=113');
  const prior = new Set(EARNING_SOURCE_SWEEP_20261231.map((r) => r.name.toLowerCase()));
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`); ids.add(r.id);
    const n = r.name.toLowerCase();
    if (names.has(n)) out.push(`dup-name:${r.name}`); names.add(n);
    if (prior.has(n)) out.push(`dup-sweep1:${r.name}`);
    if (!EARNING_CANONICAL_20.includes(r.category)) out.push(`bad-category:${r.id}`);
    if (!hookups.has(r.hookupMethod)) out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
    if (!r.sourceUrl.startsWith('https://')) out.push(`url:${r.id}`);
    if (!r.rateLimit || !r.note) out.push(`empty:${r.id}`);
    if (r.fallbacks[r.fallbacks.length-1] !== 'NO_DATA') out.push(`fallback:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
    if (r.pipelineCeiling !== 'PREPARED') out.push(`ceiling:${r.id}`);
    if (r.pinRule !== (PIN[r.category] ?? 'NEVER_PIN')) out.push(`pin:${r.id}`);
    const want = r.authClass === 'B' || r.authClass === 'C' ? 'NOT_CONNECTED' : 'CATALOG';
    if (r.state !== want) out.push(`state:${r.id}`);
  }
  return out;
}
export function earningSweep2Counts(rows: EarningSweepRow[] = EARNING_SOURCE_SWEEP2_20261231) {
  const by = (k: (r: EarningSweepRow) => string) => {
    const m: Record<string, number> = {};
    for (const r of rows) m[k(r)] = (m[k(r)] ?? 0) + 1;
    return m;
  };
  const combined: Record<string, number> = {};
  for (const r of [...EARNING_SOURCE_SWEEP_20261231, ...rows])
    combined[r.category] = (combined[r.category] ?? 0) + 1;
  return {
    total: rows.length, sweep1Total: EARNING_SOURCE_SWEEP_20261231.length,
    combinedTotal: EARNING_SOURCE_SWEEP_20261231.length + rows.length,
    byCategory: by((r) => r.category), combinedByCategory: combined,
    byAuthClass: by((r) => r.authClass), byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state), byPinRule: by((r) => r.pinRule),
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    rateLimitUnknown: rows.filter((r) => r.rateLimit.startsWith('UNKNOWN')).length,
    connected: 0, live: 0, execution: 'DISABLED',
  };
}
