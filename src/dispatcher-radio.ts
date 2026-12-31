/* Dispatcher Radio (Lane C, 2026-12-30, base 57df5d8).
 * Public agency scanner/radio catalog PER PLACE: NYC transit (MTA/NYPD
 * Transit), fire/EMS, police, aviation ATC, rail, marine. Repo-first:
 * no dispatcher-radio/scanner module existed at base (only unrelated
 * opportunity/bot-trade "scanner" and a wireless-live SDR seam note),
 * so this is a new pure catalog, no wiring/shared/CSS edits.
 *
 * LAWS (honest, not legal advice):
 * - Official/public streams and pages ONLY. Play happens on the
 *   provider/agency page after one tap; MTI6 never embeds, hotlinks,
 *   proxies, records or rebroadcasts a stream URL. (LiveATC terms,
 *   eff. 2026-09-01: personal non-commercial listening on their site/
 *   apps; stream URLs/playlists must not be put in a third-party app;
 *   linking to a LiveATC page is fine; no AI training/data mining.)
 * - Volunteer public feeds (Broadcastify/OpenMHz/RailroadRadio) are
 *   labelled PUBLIC_VOLUNTEER, never "official" unless the agency
 *   designated the feed. Feed up/down is UNKNOWN until tap time —
 *   a catalog row is never a LIVE claim.
 * - NEVER private/encrypted/tactical: encrypted precinct/Airwave,
 *   tactical/SWAT/narcotics, EMS-to-hospital medical, government-only
 *   channels are BLOCKED_NEVER rows — named so the gap is honest,
 *   inert, no tap, no workaround, no decryption, ever.
 * - Keyed/paid/credentialed = FADED + inert (owner-tap queue only;
 *   Muse never signs up, pays, or holds credentials).
 * - Jurisdiction legality varies and is the listener's to check:
 *   unencrypted public-safety listening at home is generally lawful
 *   in the US, but state vehicle-scanner laws, recording/publication
 *   rules, and purpose limits differ; several countries (e.g. UK
 *   Wireless Telegraphy Act 2006) restrict intercepting/rebroadcasting
 *   transmissions not intended for the public. Never transmit on
 *   agency frequencies; never use audio to facilitate a crime, evade
 *   police, or interfere with operations. Delayed feeds stay delayed.
 * Execution DISABLED. Nothing fetched/wired here. */

export const DISPATCHER_RADIO_CAN_EXECUTE = false as const;
export const DISPATCHER_RADIO_DATE = '2026-12-30' as const;
export const DISPATCHER_RADIO_BASE = '57df5d8' as const;
/** Playback is always on the provider/agency page, never embedded. */
export const DISPATCHER_RADIO_EMBEDDED_PLAYBACK = false as const;

export type RadioCategoryId =
  | 'transit' | 'fire-ems' | 'police' | 'aviation-atc' | 'rail' | 'marine';
export type RadioStatus = 'LINK_OUT' | 'CATALOG' | 'FADED' | 'GAP' | 'BLOCKED_NEVER';
export type RadioAccess =
  | 'free-public' | 'paid' | 'credentialed' | 'none-lawful-public';
export type RadioOfficialness =
  | 'OFFICIAL_AGENCY_PAGE' | 'AGENCY_INTEGRATED' | 'PUBLIC_VOLUNTEER_FEED'
  | 'DIRECTORY' | 'NONE';
export type RadioEncryption =
  | 'UNENCRYPTED_PUBLIC' | 'MIXED_PER_CHANNEL_VERIFY' | 'ENCRYPTED_NEVER'
  | 'UNKNOWN_VERIFY_AT_TAP';

export interface DispatcherRadioRow {
  id: string;
  name: string;
  /** Place this row is for — catalog is per place, never summed global. */
  place: string;
  jurisdiction: string;
  agency: string;
  category: RadioCategoryId;
  status: RadioStatus;
  access: RadioAccess;
  officialness: RadioOfficialness;
  encryption: RadioEncryption;
  /** Provider/agency PAGE to open on tap (play there). Null = no tap.
   *  Never a raw stream URL. */
  pageUrl: string | null;
  /** Licence/terms flag, UNKNOWN stays UNKNOWN. */
  licenceTerms: string;
  /** Jurisdiction legality note for THIS row. */
  legalityNote: string;
  /** Delay honesty: 'UNKNOWN' unless a source states a delay. */
  delayNote: string;
  evidence: string;
  /** FADED only: owner-tap queue (signup/pay/credential is his tap). */
  tapQueue: boolean;
}

export interface RadioCategory {
  id: RadioCategoryId;
  label: string;
  wholeWorldDone: false;
  rows: DispatcherRadioRow[];
}

const R = (
  id: string, name: string, place: string, jurisdiction: string,
  agency: string, category: RadioCategoryId, status: RadioStatus,
  access: RadioAccess, officialness: RadioOfficialness,
  encryption: RadioEncryption, pageUrl: string | null,
  licenceTerms: string, legalityNote: string, delayNote: string,
  evidence: string, tapQueue = false,
): DispatcherRadioRow => ({
  id, name, place, jurisdiction, agency, category, status, access,
  officialness, encryption, pageUrl, licenceTerms, legalityNote,
  delayNote, evidence, tapQueue,
});

const US_HOME =
  'US: listening at home to unencrypted public dispatch is generally lawful; state vehicle/recording/publication rules and purpose limits vary — check local law, never transmit, never use to evade/facilitate.';
const BC_TERMS =
  'Broadcastify feed-provider TOS: law feeds routine dispatch/special events ONLY — no dedicated tactical/SWAT/narcotics/records talkgroups; listener terms UNKNOWN in repo, play on Broadcastify page only, no embed/rebroadcast.';
const VOLUNTEER =
  'Volunteer receiver feed: may be offline/delayed/silent without notice; catalogued != LIVE, verify at tap time.';

const NYC_BC = 'https://www.broadcastify.com/listen/ctid/1855';

export const DISPATCHER_RADIO: RadioCategory[] = [
  {
    id: 'transit', label: 'Transit (MTA / NYC)', wholeWorldDone: false,
    rows: [
      R('mta-nyct-train-dispatch', 'MTA New York City Transit train dispatcher radio',
        'New York City, NY', 'US-NY', 'MTA New York City Transit', 'transit',
        'GAP', 'none-lawful-public', 'NONE', 'UNKNOWN_VERIFY_AT_TAP', null,
        'No official public dispatcher stream found 2026-12-30; MTA service alerts/GTFS are data, not radio audio — never label them radio.',
        'Internal operations radio; no public stream offered = no lawful tap to offer.',
        'n/a — gap slot', 'Repo/web check 2026-12-30: MTA dispatcher material is job/ops, no public audio stream.'),
      R('mta-bus-dispatch', 'MTA Bus / NYCT bus dispatch radio',
        'New York City, NY', 'US-NY', 'MTA Bus Company / NYCT', 'transit',
        'GAP', 'none-lawful-public', 'NONE', 'UNKNOWN_VERIFY_AT_TAP', null,
        'No official public bus-dispatch stream found; Bus Time arrivals are not dispatcher audio.',
        'Internal operations radio; no public stream offered.',
        'n/a — gap slot', 'Web check 2026-12-30, no official public stream surfaced.'),
      R('nypd-transit-bureau', 'NYPD Transit Bureau division channels (public feeds)',
        'New York City, NY (subway)', 'US-NY', 'NYPD Transit Bureau via Broadcastify volunteers',
        'transit', 'CATALOG', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', NYC_BC, BC_TERMS,
        US_HOME + ' Transit channels listed in the clear Dec 2026; any channel that goes encrypted drops to BLOCKED_NEVER.',
        'UNKNOWN per feed; ' + VOLUNTEER,
        'Broadcastify NYC page lists NYPD Bronx/Manhattan Transit + FDNY All Boroughs/NYPD Citywide incl. MTA Transit Police dispatch (crawl Dec 2026); RadioReference NYC County lists Transit Bureau channels.'),
      R('mta-police-metro25', 'MTA Police / Bridges & Tunnels talkgroups (Metro-25/MRRS listing)',
        'NYC metro / Nassau County, NY', 'US-NY', 'MTA Police, MTA Bridges & Tunnels',
        'transit', 'CATALOG', 'free-public', 'DIRECTORY',
        'MIXED_PER_CHANNEL_VERIFY', 'https://www.police-frequencies.com/new-york/nassau/',
        'Directory listing only, licence UNKNOWN; talkgroups flagged encrypted are never playable. Play only via a public feed page if one exists at tap time.',
        US_HOME + ' Encrypted talkgroups on the same system are BLOCKED_NEVER, not a puzzle to solve.',
        'UNKNOWN; directory proves listing, not audio.',
        'Metro-25/MTA MRRS talkgroup listing incl. MTA PD dispatch + B&T, with encrypted entries flagged (Nov 2026 data).'),
    ],
  },
  {
    id: 'fire-ems', label: 'Fire / EMS', wholeWorldDone: false,
    rows: [
      R('fdny-all-boroughs', 'FDNY all-boroughs + citywide fire dispatch',
        'New York City, NY (5 boroughs)', 'US-NY', 'FDNY via Broadcastify volunteers',
        'fire-ems', 'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'UNENCRYPTED_PUBLIC', NYC_BC, BC_TERMS,
        US_HOME + ' FDNY dispatch remains in the clear Dec 2026.',
        'UNKNOWN per feed; ' + VOLUNTEER,
        'Broadcastify NYC page: FDNY All Boroughs/Citywide + per-borough dispatch playlists (crawl Dec 2026).'),
      R('fdny-ems-dispatch', 'FDNY EMS borough dispatch',
        'New York City, NY', 'US-NY', 'FDNY EMS via public feeds',
        'fire-ems', 'CATALOG', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', NYC_BC, BC_TERMS,
        US_HOME + ' Dispatch only — patient/medical detail is never a feature; do not record/publish personal medical info heard incidentally.',
        'UNKNOWN per feed; ' + VOLUNTEER,
        'FDNY EMS dispatch channels listed clear Dec 2026 (Manhattan Central/North/South); feed presence varies by borough.'),
      R('pulsepoint-fire-ems', 'PulsePoint agency fire/EMS incidents (+ radio where agency enables)',
        'Participating US communities (per agency)', 'US (per agency)',
        'Local fire/EMS agencies via PulsePoint Foundation', 'fire-ems',
        'LINK_OUT', 'free-public', 'AGENCY_INTEGRATED', 'UNENCRYPTED_PUBLIC',
        'https://www.pulsepoint.org/pulsepoint-respond?utm_medium=email&utm_source=govdelivery',
        'Agency-integrated CAD incident data; coverage only where the local agency adopted it — NYC coverage NOT claimed. App terms apply, no scraping/rebroadcast.',
        'Official agency-published incident info; CPR alerts are for trained responders — not a scanner substitute everywhere.',
        'Agency-set; incident display may be filtered/delayed by agency.',
        'PulsePoint: 911-connected, agency-led adoption; app can monitor dispatch radio for most connected communities (Dec 2026 listing).'),
      R('broadcastify-calls-fire', 'Broadcastify Calls fire/EMS playlists (per county)',
        'Per county, US/CA', 'US/CA (per county)', 'County fire/EMS via SDR nodes',
        'fire-ems', 'CATALOG', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', 'https://www.broadcastify.com/listen/ctid/1978/I',
        BC_TERMS + ' Calls playlists/multi-system features may be Premium (see faded row).',
        US_HOME, 'Events shown delayed 15 min for free listeners on county pages; audio delay UNKNOWN per node.',
        'Example Wake County page: Calls coverage + fire playlists, 15-min event delay note (Dec 2026).'),
      R('ems-hospital-medical', 'EMS-to-hospital medical report channels',
        'Anywhere', 'Any', 'EMS / hospitals', 'fire-ems',
        'BLOCKED_NEVER', 'none-lawful-public', 'NONE', 'ENCRYPTED_NEVER', null,
        'Never catalogued as playable: dedicated medical/hospital operations are outside public dispatch terms.',
        'Patient privacy: never seek, record or publish medical-report audio.',
        'n/a — never', 'Broadcastify TOS scope excludes dedicated hospital/medical operations.'),
      R('uk-fire-ambulance-airwave', 'UK fire & ambulance radio (Airwave TETRA)',
        'United Kingdom', 'UK', 'UK fire/ambulance services', 'fire-ems',
        'BLOCKED_NEVER', 'none-lawful-public', 'NONE', 'ENCRYPTED_NEVER', null,
        'Encrypted Airwave/TETRA; no lawful public stream.',
        'UK Wireless Telegraphy Act 2006: intercepting transmissions not intended for you is an offence; encrypted besides.',
        'n/a — never', 'UK emergency services on encrypted Airwave (checked Dec 2026).'),
    ],
  },
  {
    id: 'police', label: 'Police', wholeWorldDone: false,
    rows: [
      R('nypd-citywide-1', 'NYPD Citywide 1 (unencrypted critical-incident channel)',
        'New York City, NY', 'US-NY', 'NYPD (channel) via public streaming services',
        'police', 'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'UNENCRYPTED_PUBLIC', NYC_BC, BC_TERMS,
        'NYPD Local Law 46-2026 policy: Citywide 1 is unencrypted, real-time, free to the public via online streaming services or a scanner. ' + US_HOME,
        'Real-time per NYPD policy; volunteer feed delay UNKNOWN.',
        'NYPD Policy Pursuant to Local Law 46-2026 (nyc.gov, Oct 2026) + Broadcastify NYC Citywide 1/2/3 listings.'),
      R('nypd-precinct-dispatch', 'NYPD precinct / borough dispatch',
        'New York City, NY', 'US-NY', 'NYPD', 'police',
        'BLOCKED_NEVER', 'none-lawful-public', 'NONE', 'ENCRYPTED_NEVER', null,
        'Encrypted by design; no public feed can lawfully carry it. Never seek a workaround.',
        'Encryption protects victims/witnesses/operations (NYPD policy); public path is Citywide 1 only.',
        'n/a — never', 'NYPD encryption rollout complete citywide by early 2026; precinct/borough channels encrypted.'),
      R('nypd-press-encrypted-access', 'NYPD encrypted-channel access for credentialed journalists (30-min delay)',
        'New York City, NY', 'US-NY', 'NYPD / MOME press credential holders', 'police',
        'FADED', 'credentialed', 'OFFICIAL_AGENCY_PAGE', 'ENCRYPTED_NEVER', null,
        'Credentialed press only, signed acceptable-use agreement, 30-min delayed platform; not a public/owner feature and never credential-shared.',
        'Local Law 46-2026 press mechanism; implementation timeline per NYPD policy — status UNKNOWN at tap time.',
        '30-minute delay by policy.', 'NYPD Local Law 46-2026 policy (nyc.gov).', true),
      R('broadcastify-law-dispatch', 'Broadcastify law-enforcement dispatch feeds (per county)',
        'Per county, US/CA', 'US/CA (per county)', 'Local agencies via feed providers',
        'police', 'CATALOG', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', 'https://broadcastify.zendesk.com/hc/en-us/articles/204740105-Law-Enforcement-Feeds-TOS-Clarifications',
        BC_TERMS + ' Official-feed designation is per agency request; most feeds are volunteer, not agency-run, and may be delayed up to 30 min where the agency requires.',
        US_HOME + ' Counties that encrypt dispatch simply have no lawful feed — row stays CATALOG with verify-at-tap, never a promise.',
        'UNKNOWN per feed; official feeds may delay up to 30 min.',
        'Broadcastify law-feed TOS clarification (routine dispatch/special events only).'),
      R('openmhz-trunked', 'OpenMHz public trunked-system calls (per system)',
        'Per trunked system, mainly US', 'US (per system)', 'Public-safety systems via SDR contributors',
        'police', 'CATALOG', 'free-public', 'DIRECTORY',
        'MIXED_PER_CHANNEL_VERIFY', null,
        'Licence/terms UNKNOWN in repo — link-out only after terms check; encrypted talkgroups never included/playable.',
        US_HOME + ' Archived calls raise recording/publication questions — listen only, do not republish.',
        'Near-live to archived, UNKNOWN per system.',
        'OpenMHz: volunteer SDR/trunk-recorder nodes publishing unencrypted trunked calls; no URL pinned until terms verified.'),
      R('broadcastify-premium-archives', 'Broadcastify / RadioReference Premium (archives, playlists, ad-free)',
        'Per county, US/CA', 'US/CA', 'Broadcastify / RadioReference', 'police',
        'FADED', 'paid', 'DIRECTORY', 'MIXED_PER_CHANNEL_VERIFY', null,
        'Paid: $15/6mo, $30/yr, $60/2yr listed Dec 2026, non-refundable; 365-day archives + Calls playlists. Owner tap only, never auto-buy.',
        'Paid tier changes archives/features only — it never unlocks encrypted/tactical audio.',
        'Premium sees events real-time vs 15-min free delay on county pages.',
        'Broadcastify Premium listing (Dec 2026).', true),
      R('uk-police-airwave', 'UK police radio (Airwave TETRA)',
        'United Kingdom', 'UK', 'UK police forces', 'police',
        'BLOCKED_NEVER', 'none-lawful-public', 'NONE', 'ENCRYPTED_NEVER', null,
        'Encrypted Airwave/TETRA nationwide; no lawful public stream exists.',
        'UK Wireless Telegraphy Act 2006 s.48: unauthorised interception is an offence; owning a scanner is legal, listening to non-public transmissions is not.',
        'n/a — never', 'UK Airwave encryption + WTA 2006 (checked Dec 2026).'),
    ],
  },
  {
    id: 'aviation-atc', label: 'Aviation ATC', wholeWorldDone: false,
    rows: [
      R('liveatc-jfk', 'LiveATC KJFK tower/ground/approach (New York JFK)',
        'New York, NY (KJFK)', 'US-NY', 'FAA ATC via LiveATC volunteers', 'aviation-atc',
        'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED', 'UNENCRYPTED_PUBLIC',
        'https://www.liveatc.net/search/?icao=jfk',
        'LiveATC terms eff. 2026-09-01: personal non-commercial, listen on LiveATC site/apps only, NO embedding stream URLs in third-party apps, no AI training/data mining, not for operational use. Linking to the page is allowed.',
        'US: listening to unencrypted ATC is generally lawful; transmitting requires licensed station + purpose — never transmit.',
        'Volunteer receiver delay UNKNOWN; feeds may be DOWN (status shown on page).',
        'LiveATC JFK airport page: tower/ground/approach feeds UP Dec 30 2026 crawl.'),
      R('liveatc-ny-class-b', 'LiveATC New York Class B feeds (JFK/LGA/EWR area, NY Approach/Center)',
        'New York metro, NY/NJ', 'US-NY/NJ', 'FAA ATC via LiveATC volunteers', 'aviation-atc',
        'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED', 'UNENCRYPTED_PUBLIC',
        'https://www.liveatc.net/feedindex.php?type=class-b&state=New+York',
        'Same LiveATC terms: page link only, no embedded stream, personal non-commercial, not operational.',
        'US listening generally lawful; check state vehicle-scanner rules if mobile.',
        'UNKNOWN per feed; volunteer-run.', 'LiveATC US Class B New York index (Dec 2026).'),
      R('liveatc-top-feeds', 'LiveATC top ATC feeds (per airport worldwide where lawful)',
        'Per airport (coverage varies)', 'Per feed country', 'ATC via LiveATC volunteers',
        'aviation-atc', 'CATALOG', 'free-public', 'DIRECTORY', 'UNENCRYPTED_PUBLIC',
        'https://www.liveatc.net/topfeeds.php',
        'LiveATC terms as above; commercial use needs written licence — MTI6 links out, never rebroadcasts.',
        'Coverage excludes jurisdictions where ATC rebroadcast is restricted (e.g. UK, Germany, Italy, Spain, Belgium, Iceland, India, NZ per LiveATC listings) — absence is legal, not a bug to route around.',
        'UNKNOWN per feed.', 'LiveATC top-50 page + terms page (Dec 2026).'),
      R('uk-atc-stream', 'UK ATC online stream',
        'United Kingdom', 'UK', 'NATS / UK airports', 'aviation-atc',
        'GAP', 'none-lawful-public', 'NONE', 'UNENCRYPTED_PUBLIC', null,
        'No lawful public UK ATC stream hosted (LiveATC carries none); do not source one elsewhere.',
        'UK: rebroadcasting ATC is restricted under Wireless Telegraphy Act 2006 framework; personal reception rules are strict/grey — MTI6 offers no UK ATC tap.',
        'n/a — gap slot', 'LiveATC coverage exclusions include UK (Dec 2026).'),
      R('paid-atc-app', 'Paid ATC listening apps/subscriptions',
        'Per airport', 'Per country', 'Commercial ATC app vendors', 'aviation-atc',
        'FADED', 'paid', 'DIRECTORY', 'UNENCRYPTED_PUBLIC', null,
        'Paid example listed $3.99/mo Dec 2026; free LiveATC page exists first — paid only by owner tap, terms per vendor UNKNOWN.',
        'Paying never changes jurisdiction legality (UK etc. still restricted).',
        'UNKNOWN per vendor.', 'Paid ATC channel listing for KLGA (Dec 2026).', true),
    ],
  },
  {
    id: 'rail', label: 'Rail', wholeWorldDone: false,
    rows: [
      R('railroadradio-bnsf-centralia', 'RailroadRadio BNSF Centralia South dispatcher/road',
        'Centralia–Vancouver, WA', 'US-WA', 'BNSF/Amtrak/UP via railfan stream hosts',
        'rail', 'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED', 'UNENCRYPTED_PUBLIC',
        'http://www.railroadradio.net/content/view/147/335/',
        'Volunteer railfan stream (also via Broadcastify player); licence UNKNOWN — link out, play there, no embed/rebroadcast.',
        'US railroad voice radio is unencrypted and listening is generally lawful; never transmit on railroad frequencies, never trespass for reception.',
        'UNKNOWN; mountain-top receiver, may drop.', 'RailroadRadio BNSF Centralia South page (Dec 2026 crawl).'),
      R('railroadradio-calgary', 'RailroadRadio CP Calgary terminal/RTC channels',
        'Calgary, AB', 'CA-AB', 'Canadian Pacific via railfan hosts', 'rail',
        'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED', 'UNENCRYPTED_PUBLIC',
        'http://www.railroadradio.net/content/view/272/315/',
        'Volunteer stream now hosted on Broadcastify per page; licence UNKNOWN — link out only.',
        'Canada: check federal/provincial rules before recording/publishing; listening note is not legal advice.',
        'UNKNOWN per stream.', 'RailroadRadio Calgary page (Dec 2026 crawl).'),
      R('broadcastify-rail-county', 'Broadcastify rail feeds (per county/subdivision)',
        'Per county, US/CA', 'US/CA (per county)', 'Class I / shortline railroads via volunteers',
        'rail', 'CATALOG', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', 'https://www.broadcastify.com/listen/ctid/722',
        BC_TERMS.replace('law feeds', 'feeds') + ' Rail genre listed per county; verify subdivision coverage at tap.',
        'US listening generally lawful; defect-detector/road/dispatcher channels only where publicly streamed.',
        'UNKNOWN per feed; ' + VOLUNTEER,
        'Example Hancock County page lists CSX Indianapolis Sub rail feed (Dec 2026).'),
      R('amtrak-nec-dispatch', 'Amtrak Northeast Corridor / commuter-rail dispatcher official stream',
        'Northeast Corridor, US', 'US (multi-state)', 'Amtrak / commuter agencies', 'rail',
        'GAP', 'none-lawful-public', 'NONE', 'UNKNOWN_VERIFY_AT_TAP', null,
        'No official public dispatcher stream found; train-status pages are data, not radio. Volunteer feeds, if any, enter via Broadcastify rail catalog row only.',
        'No public stream offered = no tap; never present status data as dispatcher audio.',
        'n/a — gap slot', 'Web check 2026-12-30, no official stream surfaced.'),
    ],
  },
  {
    id: 'marine', label: 'Marine', wholeWorldDone: false,
    rows: [
      R('marine-nyc-nj-broadcastify', 'Northern NJ / NYC area VHF marine feed',
        'New York Harbor / Northern NJ', 'US-NY/NJ', 'Marine VHF via Broadcastify volunteers',
        'marine', 'LINK_OUT', 'free-public', 'PUBLIC_VOLUNTEER_FEED',
        'MIXED_PER_CHANNEL_VERIFY', 'https://www.broadcastify.com/listen/ctid/1855/marine',
        BC_TERMS + ' Marine genre page; channel mix per feed provider.',
        'US: marine VHF safety channels are public by design; never transmit distress/hoax traffic, never interfere.',
        'UNKNOWN per feed; ' + VOLUNTEER,
        'Broadcastify NYC marine page lists Northern NJ/NYC marine feed (Dec 2026).'),
      R('uscg-vhf-16-22a', 'USCG VHF Ch 16 distress/calling + Ch 22A safety broadcasts (official channel info)',
        'US coastal waters (per sector)', 'US', 'U.S. Coast Guard', 'marine',
        'LINK_OUT', 'free-public', 'OFFICIAL_AGENCY_PAGE', 'UNENCRYPTED_PUBLIC',
        'https://navcen.uscg.gov/us-vhf-channel-information?fbclid=IwAR17Z8zroLk3ZTXw4dhbcTxDe_TFq-Yi0w0J8kqvqOL6J_Cfaf-ZApLeJL8',
        'Official USCG Navigation Center channel table; this tap is channel/watch INFO, not an audio stream — labelled so it is never sold as play.',
        'Ch 16 (156.800) distress/safety/calling and 22A (157.100) USCG liaison/safety broadcasts are public safety channels; a receiver is required absent a volunteer feed.',
        'Broadcasts announced on 16, read on 22A per sector schedule.',
        'USCG NAVCEN US VHF channel information (Dec 2026).'),
      R('noaa-kwo35-nyc', 'NOAA Weather Radio NYC KWO35 162.550 (marine/coastal hazards)',
        'New York City, NY', 'US-NY', 'National Weather Service New York', 'marine',
        'LINK_OUT', 'free-public', 'OFFICIAL_AGENCY_PAGE', 'UNENCRYPTED_PUBLIC',
        'http://www.weather.gov/okx/wxradio',
        'Official NWS transmitter page; online audio, where linked, is third-party volunteer relay — not an official NWS player, never a warning-system replacement.',
        'Public broadcast intended for everyone; still keep a real weather radio/alerts for safety.',
        'Volunteer relay delay seconds-to-minutes, UNKNOWN per relay.',
        'NWS New York NOAA Weather Radio page lists KWO35 NYC 162.550 (Dec 2026).'),
      R('marine-vts-port-ops', 'Vessel Traffic Service / port-operations channels (per port)',
        'Per US port', 'US (per port)', 'USCG VTS / port authorities', 'marine',
        'CATALOG', 'free-public', 'DIRECTORY', 'MIXED_PER_CHANNEL_VERIFY',
        'https://www.radioreference.com/db/aid/7748',
        'RadioReference maritime listing; licence UNKNOWN, directory only — playable only via a public feed page at tap time.',
        'VTS channels (01A/05A/11/12/14/63A in VTS areas) are safety traffic; listen only, never transmit without licence/need.',
        'UNKNOWN; listing != audio.', 'RadioReference Maritime (US) reference (Dec 2026).'),
      R('uscg-only-channels', 'USCG-only VHF channels 21A / 23A',
        'US coastal waters', 'US', 'U.S. Coast Guard', 'marine',
        'BLOCKED_NEVER', 'none-lawful-public', 'NONE', 'ENCRYPTED_NEVER', null,
        'Government-only channels are never catalogued as playable, streamed, or sought out.',
        'Public path is Ch 16/22A safety broadcasts only.',
        'n/a — never', 'USCG NAVCEN table marks 21A/23A U.S. Coast Guard only.'),
    ],
  },
];

export const DISPATCHER_RADIO_ROWS: DispatcherRadioRow[] =
  DISPATCHER_RADIO.flatMap((c) => c.rows);

export function dispatcherRadioCategory(
  id: string,
): RadioCategory | null {
  return DISPATCHER_RADIO.find((c) => c.id === id) ?? null;
}

export function dispatcherRadioForPlace(placeQuery: string): DispatcherRadioRow[] {
  const q = placeQuery.trim().toLowerCase();
  if (!q) return [];
  return DISPATCHER_RADIO_ROWS.filter((r) =>
    r.place.toLowerCase().includes(q) || r.agency.toLowerCase().includes(q));
}

/** One-tap model: bright rows open the provider/agency page and play
 *  THERE; faded/gap/blocked rows are inert and explain themselves. */
export function dispatcherRadioTap(row: DispatcherRadioRow): {
  action: 'OPEN_PAGE_AND_PLAY_THERE' | 'OPEN_DIRECTORY_VERIFY_FEED' | 'INERT_EXPLAIN';
  url: string | null;
  inert: boolean;
  label: string;
} {
  if (row.status === 'LINK_OUT' && row.pageUrl) {
    return { action: 'OPEN_PAGE_AND_PLAY_THERE', url: row.pageUrl, inert: false,
      label: `Tap: opens ${row.agency} page — press play there` };
  }
  if (row.status === 'CATALOG' && row.pageUrl) {
    return { action: 'OPEN_DIRECTORY_VERIFY_FEED', url: row.pageUrl, inert: false,
      label: 'Tap: opens directory — verify feed is up, then play there' };
  }
  if (row.status === 'CATALOG') {
    return { action: 'INERT_EXPLAIN', url: null, inert: true,
      label: 'Catalogued only: terms/feed page not pinned yet — verify before any tap is offered' };
  }
  if (row.status === 'FADED') {
    return { action: 'INERT_EXPLAIN', url: null, inert: true,
      label: 'Faded: paid/credentialed — owner tap queue only, nothing auto-bought or signed up' };
  }
  if (row.status === 'BLOCKED_NEVER') {
    return { action: 'INERT_EXPLAIN', url: null, inert: true,
      label: 'Never: encrypted/private/tactical — no public tap exists' };
  }
  return { action: 'INERT_EXPLAIN', url: null, inert: true,
    label: 'Gap: no lawful public stream known for this place yet' };
}

export interface RadioCounts {
  categories: number;
  rows: number;
  totals: Record<RadioStatus, number>;
  perCategory: Array<{
    id: RadioCategoryId; total: number;
  } & Record<RadioStatus, number>>;
}

const emptyCounts = (): Record<RadioStatus, number> => ({
  LINK_OUT: 0, CATALOG: 0, FADED: 0, GAP: 0, BLOCKED_NEVER: 0,
});

export function dispatcherRadioCounts(): RadioCounts {
  const totals = emptyCounts();
  const perCategory = DISPATCHER_RADIO.map((c) => {
    const counts = emptyCounts();
    for (const r of c.rows) { counts[r.status]++; totals[r.status]++; }
    return { id: c.id, total: c.rows.length, ...counts };
  });
  return {
    categories: DISPATCHER_RADIO.length,
    rows: DISPATCHER_RADIO_ROWS.length,
    totals, perCategory,
  };
}

/** Self-audit: returns problem strings; empty = catalog obeys its laws. */
export function dispatcherRadioProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const c of DISPATCHER_RADIO) {
    if (c.wholeWorldDone !== false) problems.push(`${c.id}: wholeWorldDone`);
    if (!c.rows.some((r) => r.status === 'GAP' || r.status === 'BLOCKED_NEVER')) {
      problems.push(`${c.id}: no honest gap/blocked row`);
    }
    for (const r of c.rows) {
      if (ids.has(r.id)) problems.push(`${r.id}: duplicate id`);
      ids.add(r.id);
      if (r.category !== c.id) problems.push(`${r.id}: category mismatch`);
      if (!r.place || !r.jurisdiction || !r.licenceTerms || !r.legalityNote
        || !r.delayNote || !r.evidence) problems.push(`${r.id}: missing honesty field`);
      const tap = dispatcherRadioTap(r);
      if (r.status === 'LINK_OUT' || r.status === 'CATALOG') {
        if (r.access !== 'free-public') problems.push(`${r.id}: playable but not free-public`);
        if (r.encryption === 'ENCRYPTED_NEVER') problems.push(`${r.id}: playable encrypted`);
        if (r.pageUrl !== null && !r.pageUrl.startsWith('http')) {
          problems.push(`${r.id}: pageUrl not http(s) page`);
        }
        if (r.pageUrl && /\.(mp3|m3u8?|pls|aac|ogg)(\?|$)/i.test(r.pageUrl)) {
          problems.push(`${r.id}: raw stream URL pinned — link pages only`);
        }
      }
      if (r.status === 'LINK_OUT' && (!r.pageUrl || tap.inert)) {
        problems.push(`${r.id}: LINK_OUT without live tap`);
      }
      if (r.status === 'FADED') {
        if (!tap.inert || tap.url !== null) problems.push(`${r.id}: faded not inert`);
        if (!r.tapQueue) problems.push(`${r.id}: faded without owner tap queue`);
        if (r.access === 'free-public') problems.push(`${r.id}: faded but free-public`);
      }
      if (r.status === 'BLOCKED_NEVER' || r.status === 'GAP') {
        if (!tap.inert || tap.url !== null || r.pageUrl !== null) {
          problems.push(`${r.id}: gap/blocked must be inert with no page tap`);
        }
        if (r.tapQueue) problems.push(`${r.id}: gap/blocked in tap queue`);
      }
      if (r.encryption === 'ENCRYPTED_NEVER'
        && r.status !== 'BLOCKED_NEVER' && r.status !== 'FADED') {
        problems.push(`${r.id}: encrypted row not blocked/faded`);
      }
      if (r.tapQueue && r.status !== 'FADED') {
        problems.push(`${r.id}: tapQueue outside FADED`);
      }
    }
  }
  const counts = dispatcherRadioCounts();
  const sum = Object.values(counts.totals).reduce((a, b) => a + b, 0);
  if (sum !== counts.rows) problems.push('totals do not sum to rows');
  for (const p of counts.perCategory) {
    const parts = p.LINK_OUT + p.CATALOG + p.FADED + p.GAP + p.BLOCKED_NEVER;
    if (parts !== p.total) problems.push(`${p.id}: parts != total`);
  }
  return problems;
}
