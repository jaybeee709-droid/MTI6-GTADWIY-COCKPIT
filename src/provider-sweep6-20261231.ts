/* MTI6 provider sweep6 2026-12-31 (Daniel keep sweeping): dictionaries/quotes/jokes/trivia/flags/coins/stamps/postcodes/phone-codes/time-zones/holidays/names/horoscopes/tarot/dream/fonts/icons/palettes/gradients/textures/3D/sound/stock/illustrations/emojis/memes/GIFs/stickers/wallpapers/ringtones. 107 NEW providers, names grep ZERO hits in src at 921a8f3 incl sweeps1-5. Web search rate-limited (429) during lane, so rateLimit UNKNOWN unless stated and cost conservative; rights traps named per row. Horoscope/tarot/dream ENTERTAINMENT ONLY. Honest CATALOG/NOT_CONNECTED, fallback NO_DATA, execution DISABLED, no signup/key/probe claimed. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { CONNECTOR_PROFILES_BATCH7 } from './connector-profiles-batch7.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP6_EXECUTION = 'DISABLED' as const;
export function providerSweep6CanExecute(): false { return false; }
export const PROVIDER_SWEEP6_SECTIONS = ["Dictionaries/thesaurus", "Quotes", "Jokes", "Trivia", "Flags/emblems", "Currencies/coins", "Stamps", "Postcodes", "Phone codes", "Time zones", "Holidays world", "Names/baby", "Horoscopes", "Tarot", "Dream dictionary", "Fonts", "Icons", "Color palettes", "Gradients", "Textures", "3D models", "Sound effects", "Stock photos/video", "Illustrations", "Emojis", "Memes", "GIFs", "Stickers", "Wallpapers", "Ringtones"] as const;
export type ProviderSweep6Section = typeof PROVIDER_SWEEP6_SECTIONS[number];
export type ProviderSweep6CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep6Row { id:string; name:string; section:ProviderSweep6Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep6CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep6Section,string,AuthClass,ProviderSweep6CostClass,string,string,string]> = [
 ["Merriam-Webster", "Dictionaries/thesaurus", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://dictionaryapi.com/", "Dictionary/thesaurus APIs with audio; TRAP key required, commercial/display terms and per-dictionary licences, definitions copyrighted not bulk-copyable"],
 ["WordsAPI", "Dictionaries/thesaurus", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.wordsapi.com/", "Definitions synonyms antonyms rhymes frequency; TRAP key/plan quotas, word data licensed for app display not redistribution"],
 ["Linguee", "Dictionaries/thesaurus", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.linguee.com/", "Multilingual dictionary with translated sentence examples; TRAP example sentences from third-party texts, no public API verified, link-out only, scraping forbidden"],
 ["Big Huge Thesaurus", "Dictionaries/thesaurus", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://words.bighugelabs.com/api.php", "Synonyms/antonyms/related terms API; TRAP key required, free tier limits and attribution terms check before wiring"],
 ["Quotable", "Quotes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://github.com/lukePeavey/quotable", "Keyless quotes API with tags/authors; TRAP quote text may still be copyrighted by author/estate, service availability not guaranteed"],
 ["ZenQuotes", "Quotes", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://zenquotes.io/", "Daily/random quotes API; TRAP free tier attribution/rate terms, quote copyright stays with authors"],
 ["FavQs", "Quotes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://favqs.com/api", "Quotes API with favourites and tags; TRAP token required for most endpoints, user-submitted quotes unverified attribution"],
 ["Quote Garden", "Quotes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://pprathameshmore.github.io/QuoteGarden/", "Keyless quotes by genre/author; TRAP hobby service, attribution accuracy unverified, no SLA"],
 ["icanhazdadjoke", "Jokes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://icanhazdadjoke.com/api", "Keyless dad jokes JSON/text/Slack format; TRAP community jokes, keep family filter, custom User-Agent requested"],
 ["Chuck Norris API", "Jokes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://api.chucknorris.io/", "Keyless Chuck Norris jokes by category/search; TRAP celebrity-name jokes, content filter needed, novelty only"],
 ["Official Joke API", "Jokes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://official-joke-api.appspot.com/", "Keyless setup/punchline jokes; TRAP small static set repeats, hobby hosting no SLA"],
 ["Humor API", "Jokes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://humorapi.com/", "Jokes/memes API with content filters; TRAP key + points quotas, meme images third-party copyright"],
 ["The Trivia API", "Trivia", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://the-trivia-api.com/", "Keyless trivia questions by category/difficulty; TRAP question accuracy community-sourced, verify before scored play"],
 ["jService", "Trivia", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://jservice.io/", "Jeopardy-style clues API; TRAP show clues copyrighted by producers, personal/educational use only, service intermittent"],
 ["QuizAPI", "Trivia", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://quizapi.io/", "Tech quiz questions API; TRAP key required, free plan question/rate caps, answers need spot-check"],
 ["Flagpedia", "Flags/emblems", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://flagpedia.net/", "Country flag images by code/size; TRAP flag designs public domain varies, site images licence check, hotlink terms"],
 ["FlagCDN", "Flags/emblems", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://flagcdn.com/", "Flag images via CDN by ISO code; TRAP no API guarantees, emblems/coats of arms may have restricted use by country law"],
 ["Country Flags API", "Flags/emblems", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://flagsapi.com/", "Flag image by country code and style; TRAP hobby service, verify code coverage, official emblem misuse rules still apply"],
 ["Numista", "Currencies/coins", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://en.numista.com/api/", "Coin/banknote catalogue API, types and issuers; TRAP key + quota, catalogue photos contributor-copyrighted, values are estimates not prices"],
 ["CoinAPI", "Currencies/coins", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.coinapi.io/", "Crypto/fiat exchange rates and OHLCV; TRAP key quotas, market data redistribution/display licence by plan, not a trading venue"],
 ["NGC Coin Explorer", "Currencies/coins", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.ngccoin.com/coin-explorer/", "Graded coin population/price guides link-out; TRAP guide prices not offers, no public API verified, scraping forbidden"],
 ["Colnect", "Stamps", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://colnect.com/en/stamps", "Stamp catalogue and collector marketplace link-out; TRAP catalogue images contributor rights, marketplace purchases owner-only, no API verified"],
 ["StampWorld", "Stamps", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.stampworld.com/en/", "Stamp catalogue with values link-out; TRAP catalogue values estimates, subscription tiers, images copyrighted"],
 ["Delcampe", "Stamps", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.delcampe.net/en_GB/collectables/stamps/", "Collectables marketplace incl stamps link-out; TRAP real-money marketplace, prepare-only, fees/shipping/authenticity risk"],
 ["GeoNames Postal", "Postcodes", "D:api-keys", "B", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.geonames.org/export/", "Postal code search/datasets by country; TRAP username required, CC BY attribution, postal data completeness varies by country"],
 ["UK Postcode API", "Postcodes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://api.postcodes.io/", "UK postcode lookup/nearest/autocomplete; TRAP UK only, OGL data attribution, not address validation for delivery"],
 ["SmartyStreets", "Postcodes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.smarty.com/products/apis/us-zipcode-api", "US ZIP/city/state validation API; TRAP key + lookup quotas, paid overages, address data licence no bulk extraction"],
 ["libphonenumber", "Phone codes", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://github.com/google/libphonenumber", "Phone parsing/validation library and metadata; TRAP library not lookup service, metadata updates lag numbering-plan changes, no carrier/owner data"],
 ["Numverify", "Phone codes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://numverify.com/", "Phone validation carrier/line-type API; TRAP key quotas, carrier data stale after porting, never use to identify a person"],
 ["Abstract Phone Validation", "Phone codes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.abstractapi.com/api/phone-validation-api", "Phone format/carrier/region validation; TRAP key quotas, validation is not reachability or identity proof"],
 ["WorldTimeAPI", "Time zones", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://worldtimeapi.org/", "Keyless current time by timezone/IP; TRAP hobby service outages known, cache and fall back to local tz database"],
 ["TimeZoneDB", "Time zones", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://timezonedb.com/api", "Timezone conversion and zone list API; TRAP key required, free tier rate cap, historical DST rules need version pinning"],
 ["IANA Time Zone Database", "Time zones", "D:rest-https", "F", "FREE_KEYLESS", "UNKNOWN", "https://www.iana.org/time-zones", "Authoritative tz database releases; TRAP data files not API, governments change rules with little notice, pin release version"],
 ["TimeAPI.io", "Time zones", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://timeapi.io/", "Time by zone/coordinate and conversion API; TRAP third-party service, verify against IANA rules for scheduling"],
 ["Calendarific", "Holidays world", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://calendarific.com/api-documentation", "Public holidays by country/year API; TRAP key quotas, observance vs public holiday distinction, local law changes"],
 ["Abstract Holidays", "Holidays world", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.abstractapi.com/api/holidays-api", "Holiday lookup by country/date; TRAP key quotas, coverage/accuracy varies, not legal advice for closures"],
 ["HolidayAPI", "Holidays world", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://holidayapi.com/", "Holiday data API by country; TRAP key + plan year limits, free tier may restrict current year"],
 ["Behind the Name", "Names/baby", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.behindthename.com/", "Name meanings/origins/popularity link-out; TRAP content copyrighted, no public API verified, etymology disputed for some names"],
 ["Nameberry", "Names/baby", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://nameberry.com/", "Baby name lists and meanings link-out; TRAP editorial content copyrighted, popularity data source-specific, no API verified"],
 ["SSA Baby Names", "Names/baby", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.ssa.gov/oact/babynames/", "US Social Security baby name rankings datasets; TRAP US births only, names under 5 occurrences suppressed, privacy threshold"],
 ["Aztro", "Horoscopes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://aztro.sameerkumar.website/", "Daily horoscope API by sign/day; TRAP ENTERTAINMENT ONLY, no predictive validity, hobby service"],
 ["Astrology API", "Horoscopes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.astrologyapi.com/", "Horoscope/astrology calculations API; TRAP ENTERTAINMENT ONLY, key quotas, birth data is personal data minimize collection"],
 ["Prokerala Astrology", "Horoscopes", "D:oauth2", "C", "FREEMIUM", "UNKNOWN", "https://api.prokerala.com/", "Astrology/horoscope/panchang APIs OAuth; TRAP ENTERTAINMENT ONLY, credits quotas, birth details personal data"],
 ["Tarot API", "Tarot", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://tarotapi.dev/", "Keyless tarot card meanings and draws; TRAP ENTERTAINMENT ONLY, meanings are tradition not fact, card art rights separate"],
 ["Sacred Texts Tarot", "Tarot", "D:rest-https", "G", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://sacred-texts.com/tarot/", "Public-domain tarot texts link-out; TRAP ENTERTAINMENT ONLY, some editions/translations still copyrighted, check per text"],
 ["DreamMoods", "Dream dictionary", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.dreammoods.com/dreamdictionary/", "Dream symbol dictionary link-out; TRAP ENTERTAINMENT ONLY, no scientific validity, content copyrighted no scraping"],
 ["MyDreamDictionary", "Dream dictionary", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://mydreamdictionary.com/", "Dream meanings A-Z link-out; TRAP ENTERTAINMENT ONLY, interpretations unverified, no API verified"],
 ["Fontsource", "Fonts", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://fontsource.org/", "Self-hostable open font packages via npm/CDN; TRAP per-font licence (OFL etc), reserved font names, subsetting duties"],
 ["Bunny Fonts", "Fonts", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://fonts.bunny.net/", "Privacy-friendly webfont CDN; TRAP per-font licence still applies, CDN availability, GDPR claims verify"],
 ["Fontshare", "Fonts", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.fontshare.com/", "Free font families with API/CDN; TRAP Fontshare licence not OFL, redistribution/embedding limits per family"],
 ["Fontpair", "Fonts", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.fontpair.co/", "Font pairing suggestions link-out; TRAP pairings editorial, underlying font licences separate, no API verified"],
 ["Iconify", "Icons", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://iconify.design/", "Unified icon API across open icon sets; TRAP each icon set own licence/attribution, brand icons trademarked"],
 ["Tabler Icons", "Icons", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://tabler.io/icons", "Open SVG icon set; TRAP MIT licence keep notice, brand icons trademark limits"],
 ["Heroicons", "Icons", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://heroicons.com/", "Open SVG icons by Tailwind team; TRAP MIT licence, limited set, no brand icons"],
 ["Phosphor Icons", "Icons", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://phosphoricons.com/", "Flexible open icon family weights; TRAP MIT licence keep notice, duotone fills check contrast"],
 ["Remix Icon", "Icons", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://remixicon.com/", "Open icon set line/fill; TRAP Apache licence notice, brand icons trademark limits"],
 ["Simple Icons", "Icons", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://simpleicons.org/", "Brand icons SVG dataset; TRAP CC0 dataset but trademarks belong to brands, nominative use only, some brands removed on request"],
 ["Flaticon", "Icons", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.flaticon.com/api", "Icon/sticker API and library; TRAP free licence attribution per icon, premium assets, API plan quotas"],
 ["IconScout", "Icons", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://iconscout.com/api", "Icons illustrations 3D API; TRAP per-asset licence, free assets attribution, resale/redistribution banned"],
 ["Coolors", "Color palettes", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://coolors.co/", "Palette generator and trending palettes link-out; TRAP user palettes rights unclear, no public API verified, export terms"],
 ["Color Hunt", "Color palettes", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://colorhunt.co/", "Curated color palettes link-out; TRAP palette curation copyright, no API verified, scraping forbidden"],
 ["Adobe Color", "Color palettes", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://color.adobe.com/", "Color wheel/themes/accessibility tools; TRAP Adobe account/terms, community themes rights, no public API verified"],
 ["Khroma", "Color palettes", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.khroma.co/", "AI color palette generator link-out; TRAP generated combos check contrast/accessibility, no API verified"],
 ["uiGradients", "Gradients", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://uigradients.com/", "Gradient collection with CSS export; TRAP collection licence check repo, gradient names trademarked words"],
 ["Gradient Hunt", "Gradients", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://gradienthunt.com/", "Gradient palettes link-out; TRAP curation rights, no API verified, scraping forbidden"],
 ["Grabient", "Gradients", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.grabient.com/", "Gradient picker/editor link-out; TRAP export licence check, no API verified"],
 ["WebGradients", "Gradients", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://webgradients.com/", "180 CSS gradients collection; TRAP attribution/licence terms on site, check before commercial ship"],
 ["Texture Haven", "Textures", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://polyhaven.com/textures", "CC0 PBR textures HDRIs models; TRAP CC0 but file sizes large, credit appreciated not required, verify per asset"],
 ["3DTextures.me", "Textures", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://3dtextures.me/", "PBR texture downloads; TRAP licence per site terms, attribution, redistribution of raw textures restricted"],
 ["TextureCan", "Textures", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.texturecan.com/", "PBR textures free downloads; TRAP daily/download limits and licence terms, raw redistribution restricted"],
 ["ShareTextures", "Textures", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://www.sharetextures.com/", "Free PBR textures library; TRAP licence/attribution terms per asset, account for some downloads"],
 ["Poly Pizza", "3D models", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://poly.pizza/", "Low-poly 3D model search/API; TRAP per-model CC licence attribution, key for API, creator rights"],
 ["CGTrader", "3D models", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.cgtrader.com/", "3D model marketplace link-out; TRAP real-money purchases owner-only, per-model licence editorial vs royalty-free, AI-generated listings"],
 ["Free3D", "3D models", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://free3d.com/", "Free/paid 3D models link-out; TRAP per-model licence, attribution, quality/virus scan downloads"],
 ["Zapsplat", "Sound effects", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.zapsplat.com/", "Sound effects library downloads; TRAP free licence attribution + account, mp3 vs wav tiers, no redistribution"],
 ["SoundBible", "Sound effects", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://soundbible.com/", "Free sound clips library; TRAP per-clip licence CC/public domain mix, attribution, verify each clip"],
 ["99Sounds", "Sound effects", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://99sounds.org/", "Free sound sample packs; TRAP licence no standalone resale, pack terms vary, attribution appreciated"],
 ["Orange Free Sounds", "Sound effects", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://orangefreesounds.com/", "Free sounds/music loops; TRAP CC BY attribution per track, commercial terms check"],
 ["Coverr", "Stock photos/video", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://coverr.co/", "Free stock videos; TRAP licence no standalone redistribution, people/property releases vary, check per clip"],
 ["Mixkit", "Stock photos/video", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://mixkit.co/", "Free stock video/music/templates; TRAP Mixkit licence restrictions, music cue sheets, no trademark use"],
 ["StockSnap", "Stock photos/video", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://stocksnap.io/", "Free stock photos CC0-style; TRAP verify per-photo licence, model/property releases not guaranteed"],
 ["Videvo", "Stock photos/video", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.videvo.net/", "Stock video/motion graphics; TRAP free clips attribution licence mix, premium tiers, editorial restrictions"],
 ["unDraw", "Illustrations", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://undraw.co/illustrations", "Open illustrations customizable color; TRAP licence no standalone redistribution/trademark, attribution not required"],
 ["Open Doodles", "Illustrations", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://www.opendoodles.com/", "CC0 doodle illustrations; TRAP CC0 verify pack, style consistency, no releases needed for drawings"],
 ["Humaaans", "Illustrations", "D:rest-https", "A", "FREE_WITH_LIMITS", "UNKNOWN", "https://www.humaaans.com/", "Mix-and-match people illustrations; TRAP licence terms no standalone sale, diversity representation check"],
 ["DrawKit", "Illustrations", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.drawkit.com/", "Illustration packs free/premium; TRAP per-pack licence attribution free tier, no redistribution"],
 ["Storyset", "Illustrations", "D:rest-https", "A", "FREE_WITH_ATTRIBUTION", "UNKNOWN", "https://storyset.com/", "Customizable illustrations Freepik; TRAP free licence attribution required, premium removes it, asset limits"],
 ["OpenMoji", "Emojis", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://openmoji.org/", "Open emoji set CC BY-SA; TRAP share-alike licence, attribution, glyph coverage lags Unicode"],
 ["Twemoji", "Emojis", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://github.com/twitter/twemoji", "Twitter emoji graphics/code; TRAP CC BY 4.0 graphics attribution, code MIT, project maintenance status check"],
 ["EmojiHub", "Emojis", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://emojihub.yurace.pro/", "Keyless emoji data API categories; TRAP emoji glyphs platform-copyrighted, data only, hobby service"],
 ["JoyPixels", "Emojis", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://www.joypixels.com/", "Emoji set and API; TRAP licence tiers free attribution/personal, commercial licence paid, brand emoji limits"],
 ["Noto Emoji", "Emojis", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://github.com/googlefonts/noto-emoji", "Google Noto emoji fonts/images; TRAP OFL/Apache licences per asset, monochrome vs color versions"],
 ["Imgflip", "Memes", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://imgflip.com/api", "Meme template captioning API; TRAP template images copyrighted/trademarked, generated memes rights unclear, account for caption API"],
 ["Memegen", "Memes", "D:rest-https", "F", "SELF_HOSTABLE", "UNKNOWN", "https://memegen.link/", "Open meme generator API/templates; TRAP template images third-party copyright, self-host does not clear rights"],
 ["Know Your Meme", "Memes", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://knowyourmeme.com/", "Meme encyclopedia link-out; TRAP editorial content and images copyrighted, no API verified, scraping forbidden"],
 ["Meme API", "Memes", "D:rest-https", "A", "FREE_KEYLESS", "UNKNOWN", "https://meme-api.com/", "Random meme posts API from Reddit; TRAP posts/images third-party copyright, NSFW filtering required, Reddit terms"],
 ["GIPHY", "GIFs", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://developers.giphy.com/", "GIF/sticker search API; TRAP key + production approval, attribution/branding rules, content rights per GIF, rate caps"],
 ["Klipy", "GIFs", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://klipy.com/", "GIF/clip/sticker API; TRAP key quotas, content licensing terms, attribution"],
 ["Stickerly", "Stickers", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://sticker.ly/", "Sticker packs app/link-out; TRAP user-uploaded stickers copyright/trademark, no API verified, takedown risk"],
 ["Telegram Stickers", "Stickers", "D:api-keys", "B", "FREE_WITH_LIMITS", "UNKNOWN", "https://core.telegram.org/bots/api", "Sticker sets via Bot API; TRAP bot token owner step, sticker art creator rights, platform terms"],
 ["Signal Stickers", "Stickers", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://signalstickers.org/", "Signal sticker pack directory link-out; TRAP pack art creator rights, unofficial directory, no API verified"],
 ["Wallhaven", "Wallpapers", "D:api-keys", "B", "FREEMIUM", "UNKNOWN", "https://wallhaven.cc/help/api", "Wallpaper search API; TRAP user uploads copyrighted, purity filters, API key for some endpoints, no redistribution"],
 ["WallpapersCraft", "Wallpapers", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://wallpaperscraft.com/", "Wallpaper downloads link-out; TRAP images copyrighted personal use, ads, no API verified"],
 ["Zedge", "Wallpapers", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://www.zedge.net/", "Wallpapers ringtones stickers marketplace; TRAP creator content licence personal use, subscriptions, no API verified"],
 ["Audiko", "Ringtones", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://audiko.net/", "Ringtone maker/downloads link-out; TRAP songs copyrighted, personal-use only, no API verified, takedown risk"],
 ["Mobile9", "Ringtones", "D:rest-https", "G", "UNKNOWN", "UNKNOWN", "https://www.mobile9.com/", "Ringtones wallpapers themes link-out; TRAP media copyrighted, download safety, no API verified"],
 ["itch.io Game Assets", "3D models", "D:rest-https", "G", "FREEMIUM", "UNKNOWN", "https://itch.io/game-assets", "Indie game asset packs incl 3D models link-out; TRAP per-asset licence varies free/paid, creator rights, purchases owner-only"]
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP6_20261231: ProviderSweep6Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep6Problems(rows:ProviderSweep6Row[]=PROVIDER_SWEEP6_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH7.map(p=>norm(p.name)),...CONNECTOR_PROFILES_SEED_BATCH.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP4_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP5_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP6_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note||!r.note.includes('TRAP'))out.push('empty-or-no-trap:'+r.id);
  if((r.section==='Horoscopes'||r.section==='Tarot'||r.section==='Dream dictionary')&&!r.note.includes('ENTERTAINMENT ONLY'))out.push('entertainment-label:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP6_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep6Counts(rows:ProviderSweep6Row[]=PROVIDER_SWEEP6_20261231){
 const by=(k:(r:ProviderSweep6Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
