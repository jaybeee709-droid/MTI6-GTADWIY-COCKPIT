/* MTI6 earning websites sweep 2026-12-31 (Daniel: add apps and
 * websites anything on the net we can earn from in Earnings World).
 * NEW earning websites worldwide beyond catalog 202 (sweep1 94 +
 * sweep2 108): GPT, PTC (scam traps named, never deposit),
 * microtask, transcription/captioning, tutoring, freelance,
 * print-on-demand, digital stores, affiliate/ad networks, domain
 * and website flipping, stock/music licensing, ebook, courses,
 * newsletter/community. Every name grep-verified ZERO hits in
 * src/packages/js at development e5c663d before listing (test
 * re-proves vs whole tree excl. this file). Official link-out
 * only: no scraping, no signups, no bot bidding/applying/survey/
 * click automation (PTC/GPT automation = ban + fraud), no fake
 * listings/pins/income. Wager rows (StepBet/DietBet/HealthyWage)
 * prepare-only, Daniel decides, stake can be lost. D4 pin law
 * inherited. Pipeline ceiling PREPARED, profits-only, UNKNOWN
 * cost = UNKNOWN profit. CATALOG honest, fallback NO_DATA,
 * 429/402 hard stop, execution DISABLED, no secrets. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import type { AuthClass } from './universal-connector-registry.ts';
import { EARNING_CANONICAL_20, EARNING_SOURCE_SWEEP_20261231 } from './earning-source-sweep-20261231.ts';
import { EARNING_SOURCE_SWEEP2_20261231 } from './earning-source-sweep2-20261231.ts';
import type { EarningCanonicalCategory, EarningPinRule, EarningSweepCostClass, EarningSweepRow } from './earning-source-sweep-20261231.ts';

export const EARNING_WEBSITES_20261231_EXECUTION = 'DISABLED' as const;
export function earningWebsitesCanExecute(): false { return false; }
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
 ["MyPoints", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.mypoints.com/", "GPT shopping/surveys/games points; US/CA, payout threshold, offer spend traps, screen-outs"],
 ["GrabPoints", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://grabpoints.com/", "GPT surveys/games/offers; low cashout reported, pending points, offer-wall spend traps, geo"],
 ["Superpay.me", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://superpay.me/", "GPT surveys/offers; screen-outs, payout minimum/fees, VPN bans"],
 ["QuickRewards", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://quickrewards.net/", "GPT surveys/offers low minimum; slow accrual, screen-outs, geo"],
 ["FusionCash", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.fusioncash.net/", "GPT surveys/offers; cashout threshold, offer terms, account activity rules"],
 ["SendEarnings", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.sendearnings.com/", "GPT paid email/surveys/offers; threshold, low hourly, offer spend traps"],
 ["UniqueRewards", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.uniquerewards.com/", "GPT surveys/offers; threshold/fees, screen-outs, geo"],
 ["Points2Shop", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.points2shop.com/", "GPT points to gift cards; screen-outs, pending offers, geo"],
 ["RewardingWays", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.rewardingways.com/", "GPT surveys/offers; threshold, screen-outs, offer spend traps"],
 ["Ipsos iSay", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.ipsosisay.com/", "Panel surveys points; screen-outs, geo, payout minimum"],
 ["Opinion Outpost", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.opinionoutpost.com/", "Panel surveys; screen-outs, points expiry, geo"],
 ["Valued Opinions", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.valuedopinions.com/", "Panel surveys gift cards; screen-outs, geo, threshold"],
 ["SurveyWorld", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.surveyworld.net/", "Survey panel directory, earns nothing itself; verify each panel, never pay to join"],
 ["PanelPlace", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.panelplace.com/", "Survey panel aggregator; underlying panel terms vary, never pay to join"],
 ["SurveyCompare", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.surveycompare.net/", "Survey site comparison directory; affiliate rankings, verify panel terms"],
 ["InboxPounds", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.inboxpounds.co.uk/", "UK GPT surveys/offers; threshold, screen-outs, offer spend traps"],
 ["SavvyConnect", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.savvyconnect.com/", "Passive metering panel; device/data consent, geo, rewards threshold"],
 ["MobileXpression", "Survey Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.mobilexpression.com/", "Mobile metering panel; privacy/data consent, geo, slow rewards"],
 ["NeoBux", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.neobux.com/", "PTC SCAM-TRAP: ~$0.001/click, rented-referral/upgrade losses reported, suspensions near payout; never deposit"],
 ["ClixSense", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.clixsense.com/", "PTC/GPT tiny click pay; upgrade/referral traps, threshold, verify still paying"],
 ["DonkeyMails", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://donkeymails.com/", "PTC/paid-email fractions of cents; threshold, upgrade traps, verify paying"],
 ["WordLinx", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.wordlinx.com/", "PTC tiny click pay; threshold, referral/upgrade traps"],
 ["Scarlet Clicks", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.scarlet-clicks.info/", "PTC SCAM-TRAP: rented referrals/upgrades, tiny pay, payout risk; never deposit"],
 ["GPTPlanet", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.gptplanet.com/", "PTC SCAM-TRAP: rented referrals/upgrades, tiny pay; never deposit"],
 ["Clicksia", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.clicksia.com/", "PTC tiny click pay; threshold, upgrade traps, verify paying"],
 ["MyFreeShares", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.myfreeshares.com/", "PTC/paid-email tiny pay; threshold, verify paying, never deposit"],
 ["MicroWorkers", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.microworkers.com/", "Microtasks per task; low hourly, rejection gates, payout minimum/fees, geo"],
 ["SproutGigs", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://sproutgigs.com/", "Microtasks (ex-Picoworkers); low pay, rejection, payout fees, scam tasks refuse"],
 ["RapidWorkers", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://rapidworkers.com/", "Microtasks; low hourly, rejection, payout minimum, geo"],
 ["SEOClerk", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.seoclerk.com/", "SEO gig marketplace; black-hat SEO services risk penalties, fees, disputes"],
 ["Legiit", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://legiit.com/", "Marketing gig marketplace; fees, quality/disputes, bring buyers"],
 ["Truelancer", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.truelancer.com/", "Freelance marketplace; bidding competition, fees, escrow terms"],
 ["Workana", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.workana.com/", "LatAm freelance marketplace; commission tiers, geo/language, disputes"],
 ["Aquent", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://aquent.com/", "Creative staffing roles; screening, geo, contract terms"],
 ["99designs", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://99designs.com/", "Design contests/projects; unpaid contest work risk, fees, IP transfer on win"],
 ["DesignCrowd", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.designcrowd.com/", "Design contests; unpaid entries, fees, IP on win"],
 ["Crowdspring", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.crowdspring.com/", "Design/naming contests; unpaid entries, fees, IP transfer"],
 ["Threadless Artist", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.threadless.com/", "Artist shop print-on-demand royalty; approval, IP, bring audience"],
 ["DesignByHumans", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.designbyhumans.com/", "Artist print-on-demand; royalty, IP review, bring audience"],
 ["Displate", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://displate.com/", "Metal poster artist royalty; IP review, promotion discounts trim payout"],
 ["INPRNT", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.inprnt.com/", "Art print shop margin; invite/approval, IP, bring buyers"],
 ["ArtStation Marketplace", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.artstation.com/marketplace", "Digital art assets commission; IP/licence, bring buyers"],
 ["TurboSquid", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.turbosquid.com/", "3D model marketplace royalty tiers; IP, quality review"],
 ["Sketchfab Store", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://sketchfab.com/store", "3D model store commission; IP/licence, bring buyers"],
 ["Unity Asset Store", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://assetstore.unity.com/", "Game asset revenue share; review gates, support obligations, IP"],
 ["Unreal Marketplace", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.unrealengine.com/marketplace", "Game asset revenue share; review, support, IP"],
 ["Etsy Seller", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.etsy.com/sell", "Handmade/digital shop listing+transaction fees; ads optional spend, IP/returns, tax"],
 ["Amazon KDP", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://kdp.amazon.com/", "Ebook/paperback royalties; bring readers, KU exclusivity terms, account bans for violations"],
 ["Apple Books Author", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://authors.apple.com/", "Ebook royalties via Apple; bring readers, tax/banking setup"],
 ["Google Play Books Partner", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://play.google.com/books/publish/", "Ebook royalties; bring readers, pricing/discount rules"],
 ["Kobo Writing Life", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.kobo.com/writinglife", "Ebook royalties; bring readers, geo/tax"],
 ["Barnes Noble Press", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://press.barnesandnoble.com/", "Ebook/print royalties; bring readers, print costs on author editions"],
 ["Smashwords", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.smashwords.com/", "Ebook distribution royalty; bring readers, formatting/review gates"],
 ["PublishDrive", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://publishdrive.com/", "Ebook distribution subscription/royalty tiers; bring readers"],
 ["StreetLib", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.streetlib.com/", "Ebook distribution royalty; bring readers, geo"],
 ["BookBaby", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.bookbaby.com/", "Publishing services paid packages; upsell traps, royalties vary, read contract"],
 ["Buy Me a Coffee", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://buymeacoffee.com/", "Creator tips/memberships fee per transaction; bring audience, tax"],
 ["Memberful", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://memberful.com/", "Membership software subscription+fees; bring members, churn"],
 ["Discord Server Subscriptions", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://discord.com/creators", "Paid server tiers revenue share; eligibility/geo, bring members, moderation load"],
 ["Rumble Creator", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://rumble.com/", "Video ad revenue share; eligibility, bring audience, payout threshold"],
 ["Odysee", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://odysee.com/", "Video tips/rewards crypto-linked; volatility, bring audience, verify payout"],
 ["Kick Creator", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://kick.com/", "Livestream subs revenue share; eligibility, bring audience, policy risk"],
 ["TikTok Shop Seller", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://seller-us.tiktok.com/", "Social commerce fees; geo, shipping/returns, policy bans, bring buyers"],
 ["Facebook Monetization", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.facebook.com/business/help", "In-stream ads/stars eligibility; policy strikes, bring audience, payout threshold"],
 ["Instagram Subscriptions", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://creators.instagram.com/", "Creator subscriptions eligibility/geo; bring followers, platform cut verify"],
 ["Snapchat Spotlight", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.snapchat.com/", "Spotlight rewards eligibility; viral lottery, bring audience"],
 ["Lemon8", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.lemon8-app.com/", "Creator incentives campaigns vary; eligibility, bring audience, verify paying"],
 ["Vocal Media", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://vocal.media/", "Writing per-read pay + tips; bring readers, payout threshold, quality gates"],
 ["HubPages", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://hubpages.com/", "Article ad revenue share; bring traffic, policy/quality gates"],
 ["Wattpad Paid Stories", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.wattpad.com/", "Serial fiction paid program invite; bring readers, rights terms read"],
 ["GoodNovel", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.goodnovel.com/", "Webnovel author contracts; rights/exclusivity terms, update quotas"],
 ["Webnovel", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.webnovel.com/", "Webnovel author contracts; rights/exclusivity, update quotas, geo"],
 ["Royal Road", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.royalroad.com/", "Serial fiction, earn via own Patreon links; bring readers, no direct pay"],
 ["Tapas", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://tapas.io/", "Webcomic/novel revenue share; bring readers, payout threshold"],
 ["WEBTOON Canvas", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.webtoons.com/", "Webcomic ad revenue eligibility; bring readers, update schedule"],
 ["Walmart Affiliates", "Affiliate Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://affiliates.walmart.com/", "Retail affiliate commission; approval, attribution cookie, tax"],
 ["Target Partners", "Affiliate Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://partners.target.com/", "Retail affiliate commission; approval, attribution, exclusions"],
 ["Best Buy Affiliate", "Affiliate Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.bestbuy.com/site/misc/affiliate-program/pcmcat198500050002.c", "Retail affiliate commission; approval, attribution"],
 ["Etsy Affiliate", "Affiliate Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.etsy.com/affiliates", "Marketplace affiliate commission; approval, attribution window"],
 ["Google AdSense", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://adsense.google.com/", "Site/YouTube ads revenue share; approval, invalid-traffic bans, payout threshold, tax"],
 ["Media.net", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.media.net/", "Contextual ads revenue share; approval/traffic gates, payout threshold"],
 ["Ezoic", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.ezoic.com/", "Ad optimization revenue share; site speed/UX tradeoffs, approval"],
 ["Mediavine", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.mediavine.com/", "Premium ad network traffic threshold; revenue share, exclusivity terms"],
 ["Monumetric", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.monumetric.com/", "Ad network traffic tiers/setup fee verify; revenue share"],
 ["PropellerAds", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://propellerads.com/", "Push/pop ads revenue; intrusive formats hurt audience/SEO, policy risk"],
 ["Adsterra", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://adsterra.com/", "Ad network revenue; ad quality/policy risk, payout minimum"],
 ["HilltopAds", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://hilltopads.com/", "Ad network revenue; ad quality risk, payout minimum"],
 ["PopAds", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.popads.net/", "Popunder ads revenue; intrusive, audience/SEO harm, payout minimum"],
 ["Outbrain", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.outbrain.com/", "Content recommendation ads traffic gates; revenue share, ad quality"],
 ["Taboola", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.taboola.com/", "Content recommendation ads traffic gates; revenue share, exclusivity"],
 ["Revcontent", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.revcontent.com/", "Content recommendation ads; approval, ad quality, payout terms"],
 ["MGID", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.mgid.com/", "Native ads revenue; approval, ad quality, payout minimum"],
 ["Amazon Publisher Services", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://aps.amazon.com/", "Header bidding demand approval/traffic gates; revenue share"],
 ["Google Ad Manager", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://admanager.google.com/", "Ad server, earns via own demand deals; setup complexity, policy"],
 ["AdMob", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://admob.google.com/", "Mobile app ads revenue share; invalid-traffic bans, payout threshold"],
 ["AppLovin MAX", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.applovin.com/max/", "Mobile ad mediation revenue; app traffic needed, policy"],
 ["Chartboost", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.chartboost.com/", "Mobile game ads revenue; traffic needed, payout terms"],
 ["Tapjoy", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.tapjoy.com/", "Offerwall app monetization; offer quality/user complaints, revenue share"],
 ["OfferToro", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.offertoro.com/", "Offerwall provider for sites/apps; revenue share, offer spend traps for users"],
 ["AdGate Media", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://adgatemedia.com/", "Offerwall provider; revenue share, user offer traps, approval"],
 ["Lootably", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://lootably.com/", "Offerwall provider; revenue share, approval, user offer traps"],
 ["Afternic", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.afternic.com/", "Domain resale commission; renewal carrying costs, most domains never sell, trademark risk"],
 ["Atom Squadhelp", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.atom.com/", "Brandable domain marketplace commission tiers; approval, carrying costs"],
 ["BrandBucket", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.brandbucket.com/", "Curated brandable domains commission; approval, listing terms, carrying costs"],
 ["Empire Flippers", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://empireflippers.com/", "Website broker commission, profit/history minimums; vetting, exclusivity, escrow terms"],
 ["Motion Invest", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://motioninvest.com/", "Content site marketplace commission; vetting, valuation risk"],
 ["Acquire.com", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://acquire.com/", "Startup acquisition marketplace fees; vetting, deal risk, escrow"],
 ["FE International", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.feinternational.com/", "Business broker commission minimums; vetting, exclusivity"],
 ["Quiet Light", "Commerce Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://quietlight.com/", "Business broker commission; vetting, deal timelines"],
 ["Shutterstock Contributor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://submit.shutterstock.com/", "Stock photo/video royalty tiers; review, releases, AI-content policy"],
 ["Dreamstime", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.dreamstime.com/", "Stock royalty; review, exclusivity tiers, payout threshold"],
 ["123RF", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.123rf.com/", "Stock royalty; review, payout threshold"],
 ["Depositphotos Contributor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://depositphotos.com/", "Stock royalty; review, payout threshold"],
 ["Pond5", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.pond5.com/", "Stock video/music royalty; review, pricing competition"],
 ["Storyblocks Contributor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://contribute.storyblocks.com/", "Stock royalty; review, subscription pool payout"],
 ["Artgrid", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://artgrid.io/", "Stock footage licensing pool; invite/review, payout terms"],
 ["Musicbed", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.musicbed.com/", "Music licensing roster; invite/review, rights splits"],
 ["Epidemic Sound Artist", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.epidemicsound.com/", "Music licensing buyout/royalty terms; invite, rights transfer read contract"],
 ["Artlist Artist", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://artlist.io/", "Music/SFX licensing; invite/review, rights terms"],
 ["AudioJungle", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://audiojungle.net/", "Stock music royalty tiers; review, exclusivity"],
 ["PremiumBeat", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.premiumbeat.com/", "Stock music licensing; invite/review, rights terms"],
 ["DistroKid", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://distrokid.com/", "Music distribution annual fee, keep royalties; bring listeners, takedown rules"],
 ["TuneCore", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.tunecore.com/", "Music distribution fees/tiers; bring listeners, renewal costs"],
 ["CD Baby", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://cdbaby.com/", "Music distribution fee+commission; bring listeners"],
 ["LANDR Distribution", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.landr.com/", "Music distribution subscription tiers; bring listeners"],
 ["Too Lost", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://toolost.com/", "Music distribution subscription; bring listeners, verify terms"],
 ["Vydia", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://vydia.com/", "Music/video distribution commission; approval, bring audience"],
 ["Symphonic", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://symphonic.com/", "Music distribution commission; approval, bring audience"],
 ["UnitedMasters", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://unitedmasters.com/", "Music distribution tiers/commission; bring listeners, rights terms"],
 ["Coursera Instructor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.coursera.org/", "Course partner via institutions mostly; approval, revenue share"],
 ["Domestika Teacher", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.domestika.org/", "Creative course royalty; invite/production terms, bring students"],
 ["LinkedIn Learning Instructor", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.linkedin.com/learning/", "Instructor royalty invite; production standards, bring audience"],
 ["Pluralsight Author", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.pluralsight.com/", "Tech course author royalty invite; production standards"],
 ["Packt Author", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.packtpub.com/", "Book/course author royalties; contract deadlines, bring readers"],
 ["Manning Author", "Content Creation Earnings", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.manning.com/", "Book author royalties; contract, bring readers"],
 ["GoTranscript", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://gotranscript.com/", "Transcription per-minute pay tests; accuracy gates, low hourly hard audio"],
 ["Scribie", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://scribie.com/", "Transcription per-audio-hour pay; tests, accuracy gates"],
 ["Happy Scribe", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.happyscribe.com/", "Transcription/subtitling gigs; language tests, pay per minute"],
 ["Way With Words", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://waywithwords.net/", "Transcription contractor tests; accuracy/deadline gates"],
 ["Verbal Ink", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://verbalink.com/", "Transcription contractor; tests, deadline gates"],
 ["Tigerfish", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://tigerfish.com/", "Transcription contractor; tests, turnaround gates"],
 ["GMR Transcription", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.gmrtranscription.com/", "Transcription contractor; tests, accuracy gates"],
 ["Daily Transcription", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://dailytranscription.com/", "Transcription/caption contractor; tests, deadline gates"],
 ["3Play Media", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.3playmedia.com/", "Captioning contractor tests; accuracy/speed gates"],
 ["CaptionHub", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.captionhub.com/", "Captioning platform, work via clients; bring clients, subscription"],
 ["Verbling", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.verbling.com/", "Language tutor commission; student acquisition, trial lessons"],
 ["AmazingTalker", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://en.amazingtalker.com/", "Tutor marketplace commission tiers; student acquisition"],
 ["Superprof", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.superprof.com/", "Tutor listings subscription verify; student acquisition, geo"],
 ["Varsity Tutors", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.varsitytutors.com/", "Tutor contractor screening; schedule demand, pay per session"],
 ["Tutor.com", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.tutor.com/", "Tutor contractor screening; schedule blocks, pay per hour"],
 ["Skooli", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.skooli.com/", "Tutor marketplace; screening, student demand"],
 ["Numerade Educator", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.numerade.com/", "STEM video solutions pay per video; quality gates, academic integrity"],
 ["Study.com Contributor", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://study.com/", "Lesson writing contractor; editorial gates, pay per piece"],
 ["iWriter", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.iwriter.com/", "Article writing tiers; low starting pay, rejection gates"],
 ["Textbroker", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.textbroker.com/", "Article writing per-word tiers; rating gates, low pay"],
 ["Constant Content", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.constant-content.com/", "Article marketplace commission; editorial gates, bring buyers"],
 ["Verblio", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.verblio.com/", "Content writing contractor; editorial gates, pay per piece"],
 ["ClearVoice", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.clearvoice.com/", "Freelance writer marketplace; approval, bring clients"],
 ["WriterAccess", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.writeraccess.com/", "Writer marketplace tiers; approval, low starting pay"],
 ["Crowd Content", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.crowdcontent.com/", "Content writing tiers; editorial gates, pay per word"],
 ["HireWriters", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.hirewriters.com/", "Article writing tiers; low pay, rejection gates"],
 ["ProBlogger Job Board", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://problogger.com/jobs/", "Writing job listings link-out; verify employer, never pay to apply"],
 ["Who Pays Writers", "Freelance Opportunities", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.whopayswriters.com/", "Writer pay-rate directory, earns nothing itself; verify outlet terms"],
 ["OneClass", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://oneclass.com/", "Notes/homework help; academic-integrity rules, commission, disputes"],
 ["StuDocu", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.studocu.com/", "Notes upload rewards; copyright of course materials, payout threshold"],
 ["Nexus Notes", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://nexusnotes.com/", "Notes marketplace commission; copyright, bring buyers"],
 ["Notesgen", "Side Hustles", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.notesgen.com/", "Notes marketplace commission; copyright, geo/payout"],
 ["WeWard", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.weward.fr/", "Walking rewards points; geo, location data consent, payout threshold"],
 ["Sweatcoin", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://sweatcoin.com/", "Walking rewards marketplace offers; geo, crypto-linked volatility, data consent"],
 ["StepBet", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.stepbet.com/", "Wager-to-walk pools: can LOSE stake; prepare-only, Daniel decides, gambling-like risk"],
 ["HealthyWage", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.healthywage.com/", "Weight-loss prize challenges entry fees: can lose; prepare-only, health claims verify"],
 ["DietBet", "Reward Programs", "D:rest-https", "G", "FREE_WITH_LIMITS", "https://www.dietbet.com/", "Weight-loss bet pools entry fees: can lose; prepare-only, Daniel decides"],
];
export const EARNING_WEBSITES_SWEEP_20261231: EarningSweepRow[] = ROWS.map(
  ([name, category, hookupMethod, authClass, costClass, sourceUrl, note]) => ({
    id: slug(name), name, category, hookupMethod, authClass, costClass,
    rateLimit: 'UNKNOWN', sourceUrl, note,
    pinRule: PIN[category] ?? 'NEVER_PIN',
    pipelineCeiling: 'PREPARED', profitsOnly: true,
    state: authClass === 'B' || authClass === 'C' ? 'NOT_CONNECTED' : 'CATALOG',
    fallbacks: ['same-category source', 'official-link-out', 'NO_DATA'],
    canExecute: false,
  }));
export function earningWebsitesProblems(rows: EarningSweepRow[] = EARNING_WEBSITES_SWEEP_20261231): string[] {
  const out: string[] = [];
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map((r) => r.key));
  if (HOOKUP_RUNTIME_ROWS.length !== 113) out.push('hookups!=113');
  const prior = new Set([...EARNING_SOURCE_SWEEP_20261231, ...EARNING_SOURCE_SWEEP2_20261231].map((r) => r.name.toLowerCase()));
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`dup-id:${r.id}`); ids.add(r.id);
    const n = r.name.toLowerCase();
    if (names.has(n)) out.push(`dup-name:${r.name}`); names.add(n);
    if (prior.has(n)) out.push(`dup-prior:${r.name}`);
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
export function earningWebsitesCounts(rows: EarningSweepRow[] = EARNING_WEBSITES_SWEEP_20261231) {
  const by = (k: (r: EarningSweepRow) => string) => {
    const m: Record<string, number> = {};
    for (const r of rows) m[k(r)] = (m[k(r)] ?? 0) + 1;
    return m;
  };
  const priorTotal = EARNING_SOURCE_SWEEP_20261231.length + EARNING_SOURCE_SWEEP2_20261231.length;
  const combined: Record<string, number> = {};
  for (const r of [...EARNING_SOURCE_SWEEP_20261231, ...EARNING_SOURCE_SWEEP2_20261231, ...rows])
    combined[r.category] = (combined[r.category] ?? 0) + 1;
  return {
    total: rows.length, priorTotal, combinedTotal: priorTotal + rows.length,
    byCategory: by((r) => r.category), combinedByCategory: combined,
    byAuthClass: by((r) => r.authClass), byCostClass: by((r) => r.costClass),
    byState: by((r) => r.state), byPinRule: by((r) => r.pinRule),
    hookupMethodsUsed: new Set(rows.map((r) => r.hookupMethod)).size,
    rateLimitUnknown: rows.filter((r) => r.rateLimit.startsWith('UNKNOWN')).length,
    connected: 0, live: 0, execution: 'DISABLED',
  };
}
