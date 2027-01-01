/* Property platforms worldwide (Lane A, Dec 30 2026): Trulia /
 * HotPads / Zillow / Realtor.com / Redfin / Apartments.com and
 * their local equivalents, catalogued by country / region /
 * town-scope. Official homepage links ONLY, owner tap opens the
 * official site and the town is entered there. NO scraping, no
 * listings, prices or counts are held in MTI6 (NO_DATA in-app),
 * nothing here is fetched, signed up for, or keyed in this lane.
 *
 * REFERENCE, NOT DUPLICATE: portals already catalogued in
 * src/gps-providers.ts (HOUSE_PORTALS_BY_COUNTRY) and
 * src/for-sale-listings.ts (FOR_SALE_SOURCES) are imported and
 * referenced, never re-typed. PROPERTY_PLATFORMS_NEW below holds
 * only platforms absent from both (test-pinned by name + URL).
 * The for-sale business sources (LoopNet/BizBuySell/BizQuest)
 * stay owned by for-sale-listings and are not counted here.
 *
 * States (availability law): WIRED = a licensed in-app data feed
 * is connected (none is: wired is honestly 0 everywhere);
 * CATALOG = official link-out catalogued, bright as a link only;
 * FADED = keyed/partner/review-gated, readable but fully inert
 * (no fetch, paper, alerts, bots or analysis; tap explains what
 * turns it on); GAP = a country slot with no platform catalogued
 * in this pass (NOT_CONNECTED; UNKNOWN listings, never zero).
 * Catalogue state is DISCOVERED Dec 30 2026, not live-verified;
 * terms must be re-read on the official site before any wiring.
 * Execution DISABLED. */
import { HOUSE_PORTALS_BY_COUNTRY } from './gps-providers';
import { FOR_SALE_SOURCES } from './for-sale-listings';

export const PROPERTY_PLATFORMS_CAN_EXECUTE = false as const;
export const PROPERTY_PLATFORMS_NO_SCRAPING = true as const;

export type PropertyRegion =
  | 'North America' | 'Latin America & Caribbean' | 'Europe'
  | 'Africa' | 'Middle East' | 'Asia-Pacific' | 'Oceania' | 'Global';
export type PropertyKind = 'SALE' | 'RENT' | 'SALE_AND_RENT' | 'ROOM_SHARE' | 'HOMES';
export type PropertyAccess = 'LINK_OUT' | 'KEYED' | 'PARTNER' | 'KEYED_OR_PARTNER';
export type PropertyState = 'WIRED' | 'CATALOG' | 'FADED' | 'GAP';
/* How finely the official site itself can be searched. The town
 * is always typed on the official site; MTI6 builds no deep
 * search URL it has not verified. */
export type TownScope = 'TOWN_SEARCH' | 'REGION_SEARCH' | 'COUNTRY_ONLY';

export interface PropertyPlatform {
  id: string;
  name: string;
  country: string;
  region: PropertyRegion;
  kind: PropertyKind;
  access: PropertyAccess;
  state: Exclude<PropertyState, 'GAP'>;
  townScope: TownScope;
  officialUrl: string;
  licenceTerms: string;
  source: 'NEW_THIS_LANE' | 'REFERENCED_GPS_PROVIDERS' | 'REFERENCED_FOR_SALE';
  note: string;
}

const LINK_TERMS =
  'Official link-out only; no scraping or automated extraction; listings/prices stay on the official site under its terms';
const FADED_TERMS =
  'Keyed/partner licence required; faded inert until owner ruling + contract/key by owner tap + dated probe; no scraping';

/* Country -> region. Every catalogued and gap country must be
 * listed; validatePropertyPlatforms() fails on an unmapped one. */
export const PROPERTY_COUNTRY_REGION: Record<string, PropertyRegion> = {
  USA: 'North America', Canada: 'North America', Mexico: 'North America',
  'Costa Rica': 'North America', Panama: 'North America',
  'Dominican Republic': 'Latin America & Caribbean', 'Puerto Rico': 'Latin America & Caribbean',
  Argentina: 'Latin America & Caribbean', Brazil: 'Latin America & Caribbean',
  Chile: 'Latin America & Caribbean', Colombia: 'Latin America & Caribbean',
  Jamaica: 'Latin America & Caribbean', Peru: 'Latin America & Caribbean',
  Ecuador: 'Latin America & Caribbean', Uruguay: 'Latin America & Caribbean',
  Paraguay: 'Latin America & Caribbean', Bolivia: 'Latin America & Caribbean',
  Belize: 'Latin America & Caribbean', Cuba: 'Latin America & Caribbean',
  Haiti: 'Latin America & Caribbean', Honduras: 'Latin America & Caribbean',
  'El Salvador': 'Latin America & Caribbean', Nicaragua: 'Latin America & Caribbean',
  Venezuela: 'Latin America & Caribbean', Guyana: 'Latin America & Caribbean',
  Suriname: 'Latin America & Caribbean', Bahamas: 'Latin America & Caribbean',
  Barbados: 'Latin America & Caribbean', 'Trinidad and Tobago': 'Latin America & Caribbean',
  Austria: 'Europe', Belgium: 'Europe', Denmark: 'Europe', Finland: 'Europe',
  France: 'Europe', Germany: 'Europe', Greece: 'Europe', Ireland: 'Europe',
  Italy: 'Europe', Netherlands: 'Europe', Norway: 'Europe', Poland: 'Europe',
  Portugal: 'Europe', Spain: 'Europe', Sweden: 'Europe', Switzerland: 'Europe',
  'United Kingdom': 'Europe', Luxembourg: 'Europe', Iceland: 'Europe',
  Czechia: 'Europe', Slovakia: 'Europe', Hungary: 'Europe', Romania: 'Europe',
  Bulgaria: 'Europe', Croatia: 'Europe', Serbia: 'Europe',
  'Bosnia and Herzegovina': 'Europe', Montenegro: 'Europe',
  'North Macedonia': 'Europe', Albania: 'Europe', Slovenia: 'Europe',
  Estonia: 'Europe', Latvia: 'Europe', Lithuania: 'Europe', Malta: 'Europe',
  Cyprus: 'Europe', Ukraine: 'Europe', Belarus: 'Europe', Moldova: 'Europe',
  Russia: 'Europe', Georgia: 'Europe', Armenia: 'Europe', Azerbaijan: 'Europe',
  Kazakhstan: 'Asia-Pacific', Uzbekistan: 'Asia-Pacific', Kyrgyzstan: 'Asia-Pacific',
  Tajikistan: 'Asia-Pacific', Turkmenistan: 'Asia-Pacific',
  Egypt: 'Africa', Ghana: 'Africa', Kenya: 'Africa', Nigeria: 'Africa',
  'South Africa': 'Africa', Morocco: 'Africa', Tunisia: 'Africa',
  Algeria: 'Africa', Tanzania: 'Africa', Uganda: 'Africa', Zambia: 'Africa',
  Zimbabwe: 'Africa', Namibia: 'Africa', Mauritius: 'Africa',
  Libya: 'Africa', Sudan: 'Africa', Ethiopia: 'Africa', Rwanda: 'Africa',
  Angola: 'Africa', Mozambique: 'Africa', Botswana: 'Africa',
  Madagascar: 'Africa', Cameroon: 'Africa', Senegal: 'Africa',
  "Côte d'Ivoire": 'Africa', Mali: 'Africa', Niger: 'Africa', Chad: 'Africa',
  Somalia: 'Africa', 'DR Congo': 'Africa', Congo: 'Africa', Gabon: 'Africa',
  Benin: 'Africa', Togo: 'Africa', Guinea: 'Africa', 'Sierra Leone': 'Africa',
  Liberia: 'Africa', Mauritania: 'Africa', Gambia: 'Africa',
  'Burkina Faso': 'Africa', 'South Sudan': 'Africa', Eritrea: 'Africa',
  Djibouti: 'Africa', Comoros: 'Africa', Seychelles: 'Africa',
  'Cape Verde': 'Africa', 'Equatorial Guinea': 'Africa',
  'Central African Republic': 'Africa', 'Guinea-Bissau': 'Africa',
  'São Tomé and Príncipe': 'Africa', Malawi: 'Africa', Lesotho: 'Africa',
  Eswatini: 'Africa', Burundi: 'Africa',
  UAE: 'Middle East', 'Saudi Arabia': 'Middle East', Turkey: 'Middle East',
  Israel: 'Middle East', Qatar: 'Middle East', Kuwait: 'Middle East',
  Oman: 'Middle East', Bahrain: 'Middle East', Jordan: 'Middle East',
  Lebanon: 'Middle East', Iraq: 'Middle East', Iran: 'Middle East',
  Yemen: 'Middle East', Syria: 'Middle East',
  India: 'Asia-Pacific', Indonesia: 'Asia-Pacific', Japan: 'Asia-Pacific',
  Malaysia: 'Asia-Pacific', Pakistan: 'Asia-Pacific', Philippines: 'Asia-Pacific',
  Singapore: 'Asia-Pacific', 'South Korea': 'Asia-Pacific', Thailand: 'Asia-Pacific',
  Vietnam: 'Asia-Pacific', China: 'Asia-Pacific', 'Hong Kong': 'Asia-Pacific',
  Taiwan: 'Asia-Pacific', Bangladesh: 'Asia-Pacific', 'Sri Lanka': 'Asia-Pacific',
  Nepal: 'Asia-Pacific', Myanmar: 'Asia-Pacific', Cambodia: 'Asia-Pacific',
  Mongolia: 'Asia-Pacific', Afghanistan: 'Asia-Pacific', Bhutan: 'Asia-Pacific',
  Brunei: 'Asia-Pacific', Laos: 'Asia-Pacific', 'North Korea': 'Asia-Pacific',
  'Timor-Leste': 'Asia-Pacific',
  Australia: 'Oceania', 'New Zealand': 'Oceania', Fiji: 'Oceania',
  'Papua New Guinea': 'Oceania', Samoa: 'Oceania', Tonga: 'Oceania',
  Vanuatu: 'Oceania', 'Solomon Islands': 'Oceania', Kiribati: 'Oceania',
  Global: 'Global',
};

/* New platforms only: [name, country, officialUrl, kind,
 * access?, townScope?, note?]. Default LINK_OUT / TOWN_SEARCH /
 * CATALOG. KEYED/PARTNER rows are FADED inert. */
type Row = [string, string, string, PropertyKind,
  (PropertyAccess | undefined)?, (TownScope | undefined)?, (string | undefined)?];
const NEW_ROWS: Row[] = [
  /* North America — rentals first (the named gap) */
  ['HotPads', 'USA', 'https://hotpads.com/', 'RENT', undefined, undefined, 'Zillow Group rentals; named by owner, was absent'],
  ['Apartments.com', 'USA', 'https://www.apartments.com/', 'RENT', undefined, undefined, 'CoStar rentals; named by owner, was absent'],
  ['Homes.com', 'USA', 'https://www.homes.com/', 'SALE_AND_RENT'],
  ['Movoto', 'USA', 'https://www.movoto.com/', 'SALE'],
  ['Zumper', 'USA', 'https://www.zumper.com/', 'RENT'],
  ['PadMapper', 'USA', 'https://www.padmapper.com/', 'RENT'],
  ['ApartmentGuide', 'USA', 'https://www.apartmentguide.com/', 'RENT'],
  ['ForRent.com', 'USA', 'https://www.forrent.com/', 'RENT'],
  ['RentCafe', 'USA', 'https://www.rentcafe.com/', 'RENT'],
  ['Point2Homes', 'USA', 'https://www.point2homes.com/', 'SALE_AND_RENT'],
  ['Estately', 'USA', 'https://www.estately.com/', 'SALE'],
  ['SpareRoom US', 'USA', 'https://www.spareroom.com/', 'ROOM_SHARE'],
  ['Rentals.ca', 'Canada', 'https://rentals.ca/', 'RENT'],
  ['liv.rent', 'Canada', 'https://liv.rent/', 'RENT'],
  ['Centris', 'Canada', 'https://www.centris.ca/', 'SALE_AND_RENT', undefined, 'REGION_SEARCH', 'Quebec broker portal'],
  ['DuProprio', 'Canada', 'https://duproprio.com/', 'SALE', undefined, 'REGION_SEARCH', 'Quebec, no-agent sales'],
  ['HouseSigma', 'Canada', 'https://housesigma.com/', 'SALE_AND_RENT'],
  ['Zoocasa', 'Canada', 'https://www.zoocasa.com/', 'SALE_AND_RENT'],
  ['Vivanuncios', 'Mexico', 'https://www.vivanuncios.com.mx/', 'SALE_AND_RENT'],
  ['Propiedades.com', 'Mexico', 'https://propiedades.com/', 'SALE_AND_RENT'],
  ['Encuentra24 Costa Rica', 'Costa Rica', 'https://www.encuentra24.com/', 'SALE_AND_RENT'],
  ['Encuentra24 Panama', 'Panama', 'https://www.encuentra24.com/', 'SALE_AND_RENT'],
  /* Latin America & Caribbean */
  ['SuperCasas', 'Dominican Republic', 'https://www.supercasas.com/', 'SALE_AND_RENT'],
  ['ClasificadosOnline', 'Puerto Rico', 'https://www.clasificadosonline.com/', 'SALE_AND_RENT'],
  ['Argenprop', 'Argentina', 'https://www.argenprop.com/', 'SALE_AND_RENT'],
  ['Properati Argentina', 'Argentina', 'https://www.properati.com.ar/', 'SALE_AND_RENT'],
  ['OLX Brasil Imóveis', 'Brazil', 'https://www.olx.com.br/imoveis', 'SALE_AND_RENT'],
  ['Imovelweb', 'Brazil', 'https://www.imovelweb.com.br/', 'SALE_AND_RENT'],
  ['TocToc', 'Chile', 'https://www.toctoc.com/', 'SALE_AND_RENT'],
  ['FincaRaíz', 'Colombia', 'https://www.fincaraiz.com.co/', 'SALE_AND_RENT'],
  ['Ciencuadras', 'Colombia', 'https://www.ciencuadras.com/', 'SALE_AND_RENT'],
  ['Urbania', 'Peru', 'https://urbania.pe/', 'SALE_AND_RENT'],
  ['Adondevivir', 'Peru', 'https://www.adondevivir.com/', 'SALE_AND_RENT'],
  ['Plusvalía', 'Ecuador', 'https://www.plusvalia.com/', 'SALE_AND_RENT'],
  ['InfoCasas Uruguay', 'Uruguay', 'https://www.infocasas.com.uy/', 'SALE_AND_RENT'],
  ['Gallito', 'Uruguay', 'https://www.gallito.com.uy/', 'SALE_AND_RENT'],
  ['InfoCasas Paraguay', 'Paraguay', 'https://www.infocasas.com.py/', 'SALE_AND_RENT'],
  ['Ultracasas', 'Bolivia', 'https://www.ultracasas.com/', 'SALE_AND_RENT'],
  /* Europe */
  ['OpenRent', 'United Kingdom', 'https://www.openrent.co.uk/', 'RENT'],
  ['SpareRoom UK', 'United Kingdom', 'https://www.spareroom.co.uk/', 'ROOM_SHARE'],
  ['PrimeLocation', 'United Kingdom', 'https://www.primelocation.com/', 'SALE_AND_RENT'],
  ['Rent.ie', 'Ireland', 'https://www.rent.ie/', 'RENT'],
  ['PAP', 'France', 'https://www.pap.fr/', 'SALE_AND_RENT'],
  ['Logic-Immo', 'France', 'https://www.logic-immo.com/', 'SALE_AND_RENT'],
  ['Habitaclia', 'Spain', 'https://www.habitaclia.com/', 'SALE_AND_RENT'],
  ['Pisos.com', 'Spain', 'https://www.pisos.com/', 'SALE_AND_RENT'],
  ['Casa.it', 'Italy', 'https://www.casa.it/', 'SALE_AND_RENT'],
  ['Casa Sapo', 'Portugal', 'https://casa.sapo.pt/', 'SALE_AND_RENT'],
  ['WG-Gesucht', 'Germany', 'https://www.wg-gesucht.de/', 'ROOM_SHARE'],
  ['Kleinanzeigen Immobilien', 'Germany', 'https://www.kleinanzeigen.de/', 'SALE_AND_RENT'],
  ['Huurwoningen', 'Netherlands', 'https://www.huurwoningen.nl/', 'RENT'],
  ['Kamernet', 'Netherlands', 'https://kamernet.nl/', 'ROOM_SHARE'],
  ['Zimmo', 'Belgium', 'https://www.zimmo.be/', 'SALE_AND_RENT'],
  ['athome.lu', 'Luxembourg', 'https://www.athome.lu/', 'SALE_AND_RENT'],
  ['Newhome', 'Switzerland', 'https://www.newhome.ch/', 'SALE_AND_RENT'],
  ['Flatfox', 'Switzerland', 'https://flatfox.ch/', 'RENT'],
  ['BoligPortal', 'Denmark', 'https://www.boligportal.dk/', 'RENT'],
  ['Home.dk', 'Denmark', 'https://www.home.dk/', 'SALE'],
  ['Blocket Bostad', 'Sweden', 'https://www.blocket.se/', 'SALE_AND_RENT'],
  ['Hybel', 'Norway', 'https://hybel.no/', 'RENT'],
  ['Vuokraovi', 'Finland', 'https://www.vuokraovi.com/', 'RENT'],
  ['OLX Nieruchomości', 'Poland', 'https://www.olx.pl/nieruchomosci/', 'SALE_AND_RENT'],
  ['Gratka Nieruchomości', 'Poland', 'https://gratka.pl/nieruchomosci', 'SALE_AND_RENT'],
  ['Sreality', 'Czechia', 'https://www.sreality.cz/', 'SALE_AND_RENT'],
  ['Bezrealitky', 'Czechia', 'https://www.bezrealitky.cz/', 'SALE_AND_RENT'],
  ['Nehnutelnosti.sk', 'Slovakia', 'https://www.nehnutelnosti.sk/', 'SALE_AND_RENT'],
  ['Ingatlan.com', 'Hungary', 'https://ingatlan.com/', 'SALE_AND_RENT'],
  ['Alberlet.hu', 'Hungary', 'https://alberlet.hu/', 'RENT'],
  ['Imobiliare.ro', 'Romania', 'https://www.imobiliare.ro/', 'SALE_AND_RENT'],
  ['Storia', 'Romania', 'https://www.storia.ro/', 'SALE_AND_RENT'],
  ['Imot.bg', 'Bulgaria', 'https://www.imot.bg/', 'SALE_AND_RENT'],
  ['Alo.bg', 'Bulgaria', 'https://www.alo.bg/', 'SALE_AND_RENT'],
  ['XE Property', 'Greece', 'https://www.xe.gr/', 'SALE_AND_RENT'],
  ['Njuškalo', 'Croatia', 'https://www.njuskalo.hr/', 'SALE_AND_RENT'],
  ['Halo Oglasi', 'Serbia', 'https://www.halooglasi.com/', 'SALE_AND_RENT'],
  ['4zida', 'Serbia', 'https://www.4zida.rs/', 'SALE_AND_RENT'],
  ['OLX.ba', 'Bosnia and Herzegovina', 'https://olx.ba/', 'SALE_AND_RENT'],
  ['Realitica', 'Montenegro', 'https://www.realitica.com/', 'SALE_AND_RENT', undefined, 'REGION_SEARCH', 'Montenegro/Croatia coast'],
  ['Pazar3', 'North Macedonia', 'https://www.pazar3.mk/', 'SALE_AND_RENT'],
  ['MerrJep', 'Albania', 'https://www.merrjep.al/', 'SALE_AND_RENT'],
  ['Nepremičnine.net', 'Slovenia', 'https://www.nepremicnine.net/', 'SALE_AND_RENT'],
  ['KV.ee', 'Estonia', 'https://www.kv.ee/', 'SALE_AND_RENT'],
  ['City24 Estonia', 'Estonia', 'https://www.city24.ee/', 'SALE_AND_RENT'],
  ['City24 Latvia', 'Latvia', 'https://www.city24.lv/', 'SALE_AND_RENT'],
  ['SS.com', 'Latvia', 'https://www.ss.com/', 'SALE_AND_RENT'],
  ['Aruodas', 'Lithuania', 'https://www.aruodas.lt/', 'SALE_AND_RENT'],
  ['Domoplius', 'Lithuania', 'https://domoplius.lt/', 'SALE_AND_RENT'],
  ['MaltaPark', 'Malta', 'https://www.maltapark.com/', 'SALE_AND_RENT'],
  ['Bazaraki', 'Cyprus', 'https://www.bazaraki.com/', 'SALE_AND_RENT'],
  ['Dom.ria', 'Ukraine', 'https://dom.ria.com/', 'SALE_AND_RENT'],
  ['OLX Ukraine', 'Ukraine', 'https://www.olx.ua/', 'SALE_AND_RENT'],
  ['Realt.by', 'Belarus', 'https://realt.by/', 'SALE_AND_RENT'],
  ['999.md', 'Moldova', 'https://999.md/', 'SALE_AND_RENT'],
  ['CIAN', 'Russia', 'https://www.cian.ru/', 'SALE_AND_RENT', undefined, undefined, 'Terms/sanctions review owed before any wiring; link-out catalog only'],
  ['Avito Property', 'Russia', 'https://www.avito.ru/', 'SALE_AND_RENT', undefined, undefined, 'Terms/sanctions review owed before any wiring; link-out catalog only'],
  ['MyHome.ge', 'Georgia', 'https://www.myhome.ge/', 'SALE_AND_RENT'],
  ['List.am', 'Armenia', 'https://www.list.am/', 'SALE_AND_RENT'],
  ['Bina.az', 'Azerbaijan', 'https://bina.az/', 'SALE_AND_RENT'],
  /* Middle East */
  ['Madlan', 'Israel', 'https://www.madlan.co.il/', 'SALE_AND_RENT'],
  ['Yad2', 'Israel', 'https://www.yad2.co.il/', 'SALE_AND_RENT'],
  ['Qatar Living', 'Qatar', 'https://www.qatarliving.com/', 'SALE_AND_RENT'],
  ['Property Finder Qatar', 'Qatar', 'https://www.propertyfinder.qa/', 'SALE_AND_RENT'],
  ['4Sale Kuwait', 'Kuwait', 'https://www.4sale.com.kw/', 'SALE_AND_RENT'],
  ['OpenSooq Oman', 'Oman', 'https://om.opensooq.com/', 'SALE_AND_RENT'],
  ['Property Finder Bahrain', 'Bahrain', 'https://www.propertyfinder.bh/', 'SALE_AND_RENT'],
  ['OpenSooq Jordan', 'Jordan', 'https://jo.opensooq.com/', 'SALE_AND_RENT'],
  ['OLX Lebanon', 'Lebanon', 'https://www.olx.com.lb/', 'SALE_AND_RENT'],
  ['OpenSooq Iraq', 'Iraq', 'https://iq.opensooq.com/', 'SALE_AND_RENT'],
  ['Divar', 'Iran', 'https://divar.ir/', 'SALE_AND_RENT', 'PARTNER', undefined, 'Faded: sanctions/terms review + owner ruling before any use beyond naming'],
  ['Aqarmap', 'Egypt', 'https://aqarmap.com.eg/', 'SALE_AND_RENT'],
  ['OLX Egypt', 'Egypt', 'https://www.olx.com.eg/', 'SALE_AND_RENT'],
  ['Aqar', 'Saudi Arabia', 'https://sa.aqar.fm/', 'SALE_AND_RENT'],
  ['Emlakjet', 'Turkey', 'https://www.emlakjet.com/', 'SALE_AND_RENT'],
  ['Hepsiemlak', 'Turkey', 'https://www.hepsiemlak.com/', 'SALE_AND_RENT'],
  /* Africa */
  ['Mubawab Morocco', 'Morocco', 'https://www.mubawab.ma/', 'SALE_AND_RENT'],
  ['Avito.ma', 'Morocco', 'https://www.avito.ma/', 'SALE_AND_RENT'],
  ['Tayara', 'Tunisia', 'https://www.tayara.tn/', 'SALE_AND_RENT'],
  ['Mubawab Tunisia', 'Tunisia', 'https://www.mubawab.tn/', 'SALE_AND_RENT'],
  ['Ouedkniss', 'Algeria', 'https://www.ouedkniss.com/', 'SALE_AND_RENT'],
  ['Jiji Nigeria', 'Nigeria', 'https://jiji.ng/', 'SALE_AND_RENT'],
  ['PropertyPro.ng', 'Nigeria', 'https://propertypro.ng/', 'SALE_AND_RENT'],
  ['Jiji Ghana', 'Ghana', 'https://jiji.com.gh/', 'SALE_AND_RENT'],
  ['PigiaMe', 'Kenya', 'https://www.pigiame.co.ke/', 'SALE_AND_RENT'],
  ['Zoom Tanzania', 'Tanzania', 'https://www.zoomtanzania.com/', 'SALE_AND_RENT'],
  ['Jiji Uganda', 'Uganda', 'https://jiji.ug/', 'SALE_AND_RENT'],
  ['Property24 Zambia', 'Zambia', 'https://www.property24.co.zm/', 'SALE_AND_RENT'],
  ['Property.co.zw', 'Zimbabwe', 'https://www.property.co.zw/', 'SALE_AND_RENT'],
  ['MyProperty Namibia', 'Namibia', 'https://www.myproperty.com.na/', 'SALE_AND_RENT'],
  ["L'Express Property", 'Mauritius', 'https://www.lexpressproperty.com/', 'SALE_AND_RENT'],
  ['Gumtree South Africa', 'South Africa', 'https://www.gumtree.co.za/', 'SALE_AND_RENT'],
  ['MyProperty South Africa', 'South Africa', 'https://www.myproperty.co.za/', 'SALE_AND_RENT'],
  /* Asia-Pacific */
  ['Krisha.kz', 'Kazakhstan', 'https://krisha.kz/', 'SALE_AND_RENT'],
  ['OLX Uzbekistan', 'Uzbekistan', 'https://www.olx.uz/', 'SALE_AND_RENT'],
  ['Lalafo Kyrgyzstan', 'Kyrgyzstan', 'https://lalafo.kg/', 'SALE_AND_RENT'],
  ['Beike', 'China', 'https://www.ke.com/', 'SALE_AND_RENT'],
  ['Anjuke', 'China', 'https://www.anjuke.com/', 'SALE_AND_RENT'],
  ['Fang.com', 'China', 'https://www.fang.com/', 'SALE_AND_RENT'],
  ['Squarefoot', 'Hong Kong', 'https://www.squarefoot.com.hk/', 'SALE_AND_RENT'],
  ['28Hse', 'Hong Kong', 'https://www.28hse.com/', 'SALE_AND_RENT'],
  ['591', 'Taiwan', 'https://www.591.com.tw/', 'SALE_AND_RENT'],
  ['AtHome', 'Japan', 'https://www.athome.co.jp/', 'SALE_AND_RENT'],
  ['Homes.co.jp', 'Japan', 'https://www.homes.co.jp/', 'SALE_AND_RENT'],
  ['Naver Real Estate', 'South Korea', 'https://land.naver.com/', 'SALE_AND_RENT'],
  ['Dabang', 'South Korea', 'https://www.dabangapp.com/', 'RENT'],
  ['Housing.com', 'India', 'https://housing.com/', 'SALE_AND_RENT'],
  ['Square Yards', 'India', 'https://www.squareyards.com/', 'SALE_AND_RENT'],
  ['Bproperty', 'Bangladesh', 'https://www.bproperty.com/', 'SALE_AND_RENT'],
  ['Bikroy', 'Bangladesh', 'https://bikroy.com/', 'SALE_AND_RENT'],
  ['LankaPropertyWeb', 'Sri Lanka', 'https://www.lankapropertyweb.com/', 'SALE_AND_RENT'],
  ['Ikman', 'Sri Lanka', 'https://ikman.lk/', 'SALE_AND_RENT'],
  ['Hamrobazaar', 'Nepal', 'https://hamrobazaar.com/', 'SALE_AND_RENT'],
  ['ShweProperty', 'Myanmar', 'https://www.shweproperty.com/', 'SALE_AND_RENT'],
  ['Realestate.com.kh', 'Cambodia', 'https://www.realestate.com.kh/', 'SALE_AND_RENT'],
  ['Unegui', 'Mongolia', 'https://www.unegui.mn/', 'SALE_AND_RENT'],
  ['OLX Indonesia', 'Indonesia', 'https://www.olx.co.id/', 'SALE_AND_RENT'],
  ['99.co Indonesia', 'Indonesia', 'https://www.99.co/id', 'SALE_AND_RENT'],
  ['Mudah.my', 'Malaysia', 'https://www.mudah.my/', 'SALE_AND_RENT'],
  ['Dot Property Philippines', 'Philippines', 'https://www.dotproperty.com.ph/', 'SALE_AND_RENT'],
  ['FazWaz', 'Thailand', 'https://www.fazwaz.com/', 'SALE_AND_RENT'],
  ['Hipflat', 'Thailand', 'https://www.hipflat.com/', 'SALE_AND_RENT'],
  ['Chotot', 'Vietnam', 'https://www.chotot.com/', 'SALE_AND_RENT'],
  ['EdgeProp Singapore', 'Singapore', 'https://www.edgeprop.sg/', 'SALE_AND_RENT'],
  ['Graana', 'Pakistan', 'https://www.graana.com/', 'SALE_AND_RENT'],
  ['OLX Pakistan', 'Pakistan', 'https://www.olx.com.pk/', 'SALE_AND_RENT'],
  /* Oceania */
  ['Rent.com.au', 'Australia', 'https://www.rent.com.au/', 'RENT'],
  ['Flatmates Australia', 'Australia', 'https://flatmates.com.au/', 'ROOM_SHARE'],
  ['Realestate.co.nz', 'New Zealand', 'https://www.realestate.co.nz/', 'SALE_AND_RENT'],
  /* Global */
  ['Properstar', 'Global', 'https://www.properstar.com/', 'SALE', undefined, 'COUNTRY_ONLY'],
  ['ListGlobally', 'Global', 'https://www.listglobally.com/', 'SALE', undefined, 'COUNTRY_ONLY'],
  ['Mansion Global', 'Global', 'https://www.mansionglobal.com/', 'SALE'],
  ["Christie's International Real Estate", 'Global', 'https://www.christiesrealestate.com/', 'SALE'],
  ["Sotheby's International Realty", 'Global', 'https://www.sothebysrealestate.com/', 'SALE'],
  /* Faded: keyed / partner data routes (inert, no key held) */
  ['Bridge Interactive', 'USA', 'https://www.bridgeinteractive.com/', 'HOMES', 'PARTNER', 'COUNTRY_ONLY', 'Zillow Group MLS/RESO partner route; public Zillow API retired'],
  ['RESO', 'USA', 'https://www.reso.org/', 'HOMES', 'PARTNER', 'COUNTRY_ONLY', 'MLS data standard; access via participating MLS/partner'],
  ['CoreLogic', 'USA', 'https://www.corelogic.com/', 'HOMES', 'PARTNER', 'COUNTRY_ONLY', 'Property data licence, commercial'],
  ['HouseCanary', 'USA', 'https://www.housecanary.com/', 'HOMES', 'KEYED_OR_PARTNER', 'COUNTRY_ONLY', 'Valuation/data API, commercial key'],
  ['Rentometer', 'USA', 'https://www.rentometer.com/', 'RENT', 'KEYED', 'TOWN_SEARCH', 'Rent estimates; keyed/commercial terms'],
  ['CoStar', 'USA', 'https://www.costar.com/', 'HOMES', 'PARTNER', 'COUNTRY_ONLY', 'Commercial property data licence'],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROPERTY_PLATFORMS_NEW: PropertyPlatform[] = NEW_ROWS.map(
  ([name, country, officialUrl, kind, access, townScope, note]) => {
    const acc = access ?? 'LINK_OUT';
    return {
      id: slug(name), name, country,
      region: PROPERTY_COUNTRY_REGION[country] ?? 'Global',
      kind, access: acc,
      state: (acc === 'LINK_OUT' ? 'CATALOG' : 'FADED') as PropertyPlatform['state'],
      townScope: townScope ?? 'TOWN_SEARCH',
      officialUrl,
      licenceTerms: acc === 'LINK_OUT' ? LINK_TERMS : FADED_TERMS,
      source: 'NEW_THIS_LANE' as const,
      note: note ?? 'Local equivalent portal; enter the town on the official site',
    };
  },
).sort((a, b) => a.region.localeCompare(b.region) ||
  a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* Referenced, not duplicated: derived live from the owning
 * modules, so their rows are never re-typed here. */
export const PROPERTY_PLATFORMS_REFERENCED: PropertyPlatform[] =
  HOUSE_PORTALS_BY_COUNTRY.flatMap((c) => c.portals.map((p) => ({
    id: slug(p.name), name: p.name, country: c.country,
    region: PROPERTY_COUNTRY_REGION[c.country] ?? 'Global',
    kind: 'HOMES' as PropertyKind, access: 'LINK_OUT' as PropertyAccess,
    state: 'CATALOG' as const, townScope: 'TOWN_SEARCH' as TownScope,
    officialUrl: p.url, licenceTerms: LINK_TERMS,
    source: 'REFERENCED_GPS_PROVIDERS' as const,
    note: 'Owned by src/gps-providers.ts HOUSE_PORTALS_BY_COUNTRY; referenced here for town search + counts',
  }))).sort((a, b) => a.region.localeCompare(b.region) ||
    a.country.localeCompare(b.country) || a.name.localeCompare(b.name));

/* For-sale house sources already owned elsewhere; business
 * sources named so nobody re-adds them as property platforms. */
export const PROPERTY_FOR_SALE_REFERENCED = {
  houseSourceIds: FOR_SALE_SOURCES.filter((s) => s.kind === 'house').map((s) => s.id),
  businessSourceIdsNotCounted: FOR_SALE_SOURCES.filter((s) => s.kind === 'business').map((s) => s.id),
  owner: 'src/for-sale-listings.ts FOR_SALE_SOURCES',
} as const;

export const PROPERTY_PLATFORMS_ALL: PropertyPlatform[] = [
  ...PROPERTY_PLATFORMS_REFERENCED, ...PROPERTY_PLATFORMS_NEW,
];

/* Gap slots: no platform catalogued in this pass. A gap is a
 * named NOT_CONNECTED slot, never a claim of zero listings. */
export const PROPERTY_GAP_COUNTRIES: Array<{ country: string; region: PropertyRegion; state: 'GAP'; note: string }> = [
  'Belize', 'Cuba', 'Haiti', 'Honduras', 'El Salvador', 'Nicaragua', 'Venezuela',
  'Guyana', 'Suriname', 'Bahamas', 'Barbados', 'Trinidad and Tobago',
  'Iceland',
  'Libya', 'Sudan', 'Ethiopia', 'Rwanda', 'Angola', 'Mozambique', 'Botswana',
  'Madagascar', 'Cameroon', 'Senegal', "Côte d'Ivoire", 'Mali', 'Niger', 'Chad',
  'Somalia', 'DR Congo', 'Congo', 'Gabon', 'Benin', 'Togo', 'Guinea',
  'Sierra Leone', 'Liberia', 'Mauritania', 'Gambia', 'Burkina Faso',
  'South Sudan', 'Eritrea', 'Djibouti', 'Comoros', 'Seychelles', 'Cape Verde',
  'Equatorial Guinea', 'Central African Republic', 'Guinea-Bissau',
  'São Tomé and Príncipe', 'Malawi', 'Lesotho', 'Eswatini', 'Burundi',
  'Yemen', 'Syria',
  'Afghanistan', 'Bhutan', 'Brunei', 'Laos', 'North Korea', 'Timor-Leste',
  'Tajikistan', 'Turkmenistan',
  'Fiji', 'Papua New Guinea', 'Samoa', 'Tonga', 'Vanuatu', 'Solomon Islands',
  'Kiribati',
].map((country) => ({
  country, region: PROPERTY_COUNTRY_REGION[country] ?? 'Global',
  state: 'GAP' as const,
  note: 'NOT_CONNECTED: no local platform catalogued this pass; listings UNKNOWN, never zero; next pass names one or keeps the gap',
})).sort((a, b) => a.region.localeCompare(b.region) || a.country.localeCompare(b.country));

export interface PropertyCounts { wired: number; catalog: number; faded: number; gap: number; total: number }
const empty = (): PropertyCounts => ({ wired: 0, catalog: 0, faded: 0, gap: 0, total: 0 });

/* Counts per region; every region row and the grand total sum
 * wired+catalog+faded+gap. Wired is 0: no licensed feed is
 * connected, so in-app listings stay NO_DATA. */
export function propertyPlatformCounts(): { byRegion: Record<PropertyRegion, PropertyCounts>; totals: PropertyCounts } {
  const regions: PropertyRegion[] = ['North America', 'Latin America & Caribbean',
    'Europe', 'Africa', 'Middle East', 'Asia-Pacific', 'Oceania', 'Global'];
  const byRegion = Object.fromEntries(regions.map((r) => [r, empty()])) as
    Record<PropertyRegion, PropertyCounts>;
  for (const p of PROPERTY_PLATFORMS_ALL) {
    const c = byRegion[p.region];
    if (p.state === 'WIRED') c.wired++; else if (p.state === 'CATALOG') c.catalog++; else c.faded++;
  }
  for (const g of PROPERTY_GAP_COUNTRIES) byRegion[g.region].gap++;
  const totals = empty();
  for (const r of regions) {
    const c = byRegion[r];
    c.total = c.wired + c.catalog + c.faded + c.gap;
    totals.wired += c.wired; totals.catalog += c.catalog;
    totals.faded += c.faded; totals.gap += c.gap; totals.total += c.total;
  }
  return { byRegion, totals };
}

export const platformsForCountry = (country: string): PropertyPlatform[] =>
  PROPERTY_PLATFORMS_ALL.filter((p) => p.country.toLowerCase() === country.trim().toLowerCase());

export const platformsForRegion = (region: PropertyRegion): PropertyPlatform[] =>
  PROPERTY_PLATFORMS_ALL.filter((p) => p.region === region);

/* Search-by-town helper: MTI6 holds no listings, so this returns
 * the official platforms that can search that town (filtered by
 * country/region/kind when given) plus the exact instruction for
 * the owner tap. It builds no unverified deep-search URL. With
 * no country it returns town-searchable platforms worldwide and
 * says so; a gap country returns the gap, honestly. */
export function searchPropertyPlatformsByTown(
  town: string,
  opts: { country?: string; region?: PropertyRegion; kind?: PropertyKind } = {},
): {
  town: string; country: string | null; state: 'CATALOG' | 'GAP' | 'NO_MATCH';
  matches: Array<PropertyPlatform & { ownerTap: string }>;
  note: string;
} {
  const t = town.trim();
  const country = opts.country?.trim() || null;
  let pool = PROPERTY_PLATFORMS_ALL.filter((p) => p.townScope === 'TOWN_SEARCH');
  if (country) pool = pool.filter((p) =>
    p.country.toLowerCase() === country.toLowerCase() || p.country === 'Global');
  if (opts.region) pool = pool.filter((p) => p.region === opts.region || p.region === 'Global');
  if (opts.kind) pool = pool.filter((p) => p.kind === opts.kind || p.kind === 'HOMES');
  const matches = pool
    .sort((a, b) => (a.state === b.state ? a.name.localeCompare(b.name)
      : a.state === 'CATALOG' ? -1 : 1))
    .map((p) => ({
      ...p,
      ownerTap: p.state === 'FADED'
        ? `Faded inert (${p.access.toLowerCase()}): tap explains what turns it on; no search runs in MTI6`
        : `Owner tap opens ${p.officialUrl} — type "${t}" in that site's own search; MTI6 holds no listings (NO_DATA)`,
    }));
  const isGap = !!country && PROPERTY_GAP_COUNTRIES
    .some((g) => g.country.toLowerCase() === country.toLowerCase());
  return {
    town: t, country,
    state: matches.length ? 'CATALOG' : isGap ? 'GAP' : 'NO_MATCH',
    matches,
    note: !t ? 'Town is empty: name a town; nothing searched'
      : isGap && !matches.length
        ? `${country} is a GAP slot (NOT_CONNECTED); listings UNKNOWN, never zero`
        : country
          ? `${matches.length} official platform(s) can search "${t}" in ${country}; link-out only, no scraping`
          : `${matches.length} town-searchable platform(s) worldwide; pass a country to narrow to local equivalents`,
  };
}

export function validatePropertyPlatforms(): string[] {
  const e: string[] = [];
  const names = PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase());
  if (new Set(names).size !== names.length) e.push('duplicate platform name');
  const refNames = new Set(PROPERTY_PLATFORMS_REFERENCED.map((p) => p.name.toLowerCase()));
  const refUrls = new Set(PROPERTY_PLATFORMS_REFERENCED.map((p) => p.officialUrl));
  const forSaleUrls = new Set(FOR_SALE_SOURCES.map((s) => s.officialUrl));
  for (const p of PROPERTY_PLATFORMS_NEW) {
    if (refNames.has(p.name.toLowerCase())) e.push(`new duplicates referenced name: ${p.name}`);
    if (refUrls.has(p.officialUrl) || forSaleUrls.has(p.officialUrl))
      e.push(`new duplicates existing URL: ${p.name}`);
  }
  for (const p of PROPERTY_PLATFORMS_ALL) {
    if (!p.officialUrl.startsWith('https://')) e.push(`not https: ${p.name}`);
    if (!PROPERTY_COUNTRY_REGION[p.country]) e.push(`unmapped country: ${p.country}`);
    if (p.access === 'LINK_OUT' && p.state !== 'CATALOG') e.push(`link-out not catalog: ${p.name}`);
    if (p.access !== 'LINK_OUT' && p.state !== 'FADED') e.push(`keyed/partner not faded: ${p.name}`);
    if (!p.licenceTerms.includes('no scraping')) e.push(`terms missing no-scraping: ${p.name}`);
  }
  const covered = new Set(PROPERTY_PLATFORMS_ALL.map((p) => p.country));
  for (const g of PROPERTY_GAP_COUNTRIES) {
    if (covered.has(g.country)) e.push(`gap country also covered: ${g.country}`);
    if (!PROPERTY_COUNTRY_REGION[g.country]) e.push(`unmapped gap country: ${g.country}`);
  }
  const { byRegion, totals } = propertyPlatformCounts();
  for (const [r, c] of Object.entries(byRegion))
    if (c.wired + c.catalog + c.faded + c.gap !== c.total) e.push(`counts do not sum: ${r}`);
  if (totals.wired + totals.catalog + totals.faded + totals.gap !== totals.total)
    e.push('totals do not sum');
  if (totals.wired !== 0) e.push('wired must stay 0 until a licensed feed is connected');
  if (totals.catalog + totals.faded !== PROPERTY_PLATFORMS_ALL.length)
    e.push('catalog+faded must equal all platforms');
  if (totals.gap !== PROPERTY_GAP_COUNTRIES.length) e.push('gap count mismatch');
  return e;
}
