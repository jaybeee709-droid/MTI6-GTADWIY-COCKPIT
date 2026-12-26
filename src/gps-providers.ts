/* GPS source-provider registry (owner Dec 25, 2026 19:25 EST):
 * Yellow Pages literally + every buy/sell homes app + providers
 * for EVERY GPS category, A-Z in every list, gaps labelled
 * NO_DATA / NOT_CONNECTED per country/category. Full research:
 * docs/GPS-PROVIDER-MATRIX-2026-12-25.md (verified Dec 25, 2026).
 * Status: LIVE_KEYLESS = wired/fetchable no key; OFFICIAL_LINK =
 * owner's tap opens official site (real prices there);
 * OWNER_TAP_KEY = free key queued one by one, his hands;
 * PARTNER = contract/approval gate; NOT_CONNECTED = no lawful
 * free route found yet. Scraping OFF ruling: no provider here is
 * scraped. Residents = public business/directory listings +
 * aggregate demographics; simulated residents in-world. */
import type { GpsFilter } from './one-map';

export type ProviderStatus =
  | 'LIVE_KEYLESS' | 'OFFICIAL_LINK' | 'OWNER_TAP_KEY' | 'PARTNER' | 'NOT_CONNECTED' | 'DEAD_KEY_REQUIRED';

export interface GpsProvider {
  name: string;
  categories: GpsFilter[];
  countries: string;
  status: ProviderStatus;
  url: string;
  note: string;
  rank: 1 | 2 | 3;
}
const Pv = (name: string, categories: GpsFilter[], countries: string,
  status: ProviderStatus, url: string, note: string, rank: 1 | 2 | 3): GpsProvider =>
  ({ name, categories, countries, status, url, note, rank });

/* A-Z by provider name (test-pinned). 3+ per function where a
 * lawful route exists; gaps stay NOT_CONNECTED, never faked. */
export const GPS_PROVIDERS: GpsProvider[] = [
  Pv('adsb.fi', ['flights'], 'Global', 'LIVE_KEYLESS', 'https://adsb.fi/', 'Live plane positions failover, 1 req/s, personal use', 2),
  Pv('adsb.lol', ['flights'], 'Global', 'LIVE_KEYLESS', 'https://www.adsb.lol/', 'Live plane positions primary, ODbL, 500/day/IP no key', 1),
  Pv('Airbnb', ['houses', 'stays'], 'Global', 'OFFICIAL_LINK', 'https://www.airbnb.com/', 'BnB stays official search; no public API', 1),
  Pv('AirLabs', ['flights'], 'Global', 'OWNER_TAP_KEY', 'https://airlabs.co/', 'Flight status/schedules, 1,000/mo free personal', 1),
  Pv('Alpha Vantage', ['exchanges'], 'Global', 'OWNER_TAP_KEY', 'https://www.alphavantage.co/', 'Stock data key, scarce free quota', 3),
  Pv('Amtrak', ['trains'], 'USA', 'OFFICIAL_LINK', 'https://www.amtrak.com/', 'Official schedules/fares; GTFS free, no live API', 1),
  Pv('ATTOM', ['houses', 'land'], 'USA', 'PARTNER', 'https://www.attomdata.com/', 'Parcel/property data, commercial licence', 3),
  Pv('Bayut', ['houses', 'land'], 'UAE/Saudi/Egypt/Pakistan', 'OFFICIAL_LINK', 'https://www.bayut.com/', 'Homes portal official search', 1),
  Pv('BizBuySell', ['opportunities', 'businesses'], 'USA', 'OFFICIAL_LINK', 'https://www.bizbuysell.com/', 'Businesses for sale official search', 1),
  Pv('Booking.com', ['stays'], 'Global', 'OFFICIAL_LINK', 'https://www.booking.com/', 'Hotels/stays official search; Demand API partner-only', 1),
  Pv('ChargePoint', ['gas-ev', 'opportunities'], 'North America/Europe', 'OFFICIAL_LINK', 'https://www.chargepoint.com/', 'EV network + host/join program', 2),
  Pv('CoinGecko', ['exchanges', 'earning'], 'Global', 'OWNER_TAP_KEY', 'https://www.coingecko.com/', 'Crypto exchange directory + market data', 1),
  Pv('CoinPaprika', ['exchanges'], 'Global', 'LIVE_KEYLESS', 'https://coinpaprika.com/', 'Crypto directory keyless depth', 2),
  Pv('Daft.ie', ['houses', 'land'], 'Ireland', 'OFFICIAL_LINK', 'https://www.daft.ie/', 'Homes portal official search', 1),
  Pv('Deutsche Bahn', ['trains'], 'Germany/Europe', 'OWNER_TAP_KEY', 'https://developers.deutschebahn.com/', 'Rail boards/timetables free key CC BY', 2),
  Pv('Domain', ['houses', 'land'], 'Australia', 'OFFICIAL_LINK', 'https://www.domain.com.au/', 'Homes portal official search', 2),
  Pv('Duffel', ['flights', 'stays'], 'Global', 'OWNER_TAP_KEY', 'https://duffel.com/', 'Flights/stays test free simulated; live is a paid gate', 3),
  Pv('EEA Bathing Water', ['beaches'], 'Europe', 'LIVE_KEYLESS', 'https://www.eea.europa.eu/en/topics/in-depth/bathing-water', 'Beach quality annual official data', 2),
  Pv('EIA Open Data', ['gas-ev'], 'USA', 'OWNER_TAP_KEY', 'https://www.eia.gov/opendata/', 'Official fuel price averages, free key', 1),
  Pv('Estated', ['houses', 'land'], 'USA', 'PARTNER', 'https://estated.com/', 'Property records API commercial', 3),
  Pv('Eurostar', ['trains'], 'UK/France/Belgium/Netherlands', 'OFFICIAL_LINK', 'https://www.eurostar.com/', 'Official fares/schedules', 2),
  Pv('Finn.no', ['houses', 'land'], 'Norway', 'OFFICIAL_LINK', 'https://www.finn.no/realestate/browse.html', 'Homes portal official search', 1),
  Pv('Foursquare Places', ['businesses', 'stays', 'parks'], 'Global', 'OWNER_TAP_KEY', 'https://foursquare.com/products/places/', 'Places API; open dataset via Overture', 3),
  Pv('Funda', ['houses', 'land'], 'Netherlands', 'OFFICIAL_LINK', 'https://www.funda.nl/', 'Homes portal official search', 1),
  Pv('Geoapify', ['businesses', 'cities'], 'Global', 'OWNER_TAP_KEY', 'https://www.geoapify.com/', 'Places/geocoding free tier key', 3),
  Pv('GeoNames', ['cities', 'rivers', 'lakes', 'mountains', 'forests', 'deserts', 'islands', 'countries', 'states'], 'Global', 'OWNER_TAP_KEY', 'https://www.geonames.org/', 'Named-feature A-Z search, free username', 1),
  Pv('Google Flights', ['flights'], 'Global', 'OFFICIAL_LINK', 'https://www.google.com/travel/flights', 'Official fare search; no public API', 1),
  Pv('Google Places', ['businesses', 'stays', 'parks', 'beaches'], 'Global', 'OWNER_TAP_KEY', 'https://developers.google.com/maps/documentation/places/web-service', 'Places API, billing account gate', 2),
  Pv('GOV.UK Fuel Finder', ['gas-ev'], 'United Kingdom', 'LIVE_KEYLESS', 'https://www.gov.uk/guidance/access-fuel-price-data', 'Official station fuel prices where covered', 1),
  Pv('Hemnet', ['houses', 'land'], 'Sweden', 'OFFICIAL_LINK', 'https://www.hemnet.se/', 'Homes portal official search', 1),
  Pv('HERE', ['businesses', 'gas-ev'], 'Global', 'OWNER_TAP_KEY', 'https://www.here.com/', 'Places/fuel APIs, fuel paid from first request', 3),
  Pv('Hipcamp', ['stays', 'parks'], 'USA/Canada/Australia', 'OFFICIAL_LINK', 'https://www.hipcamp.com/', 'Cabins/campsites official search', 2),
  Pv('Hotelbeds', ['stays'], 'Global', 'OWNER_TAP_KEY', 'https://developer.hotelbeds.com/', 'Hotel API free evaluation test data', 2),
  Pv('Idealista', ['houses', 'land'], 'Spain/Italy/Portugal', 'OFFICIAL_LINK', 'https://www.idealista.com/', 'Homes portal official search', 1),
  Pv('ImmoScout24', ['houses', 'land'], 'Germany/Austria', 'OFFICIAL_LINK', 'https://www.immobilienscout24.de/', 'Homes portal official search', 1),
  Pv('JamesEdition', ['houses', 'land'], 'Global luxury', 'OFFICIAL_LINK', 'https://www.jamesedition.com/', 'Luxury homes official search', 3),
  Pv('Kyero', ['houses', 'land'], 'Spain/Portugal/France/Italy', 'OFFICIAL_LINK', 'https://www.kyero.com/', 'Overseas homes official search', 2),
  Pv('Land.com', ['land'], 'USA', 'OFFICIAL_LINK', 'https://www.land.com/', 'Land for sale official search', 2),
  Pv('LandWatch', ['land'], 'USA', 'OFFICIAL_LINK', 'https://www.landwatch.com/', 'Land for sale official search', 1),
  Pv('LoopNet', ['opportunities', 'businesses', 'houses'], 'USA/Canada', 'OFFICIAL_LINK', 'https://www.loopnet.com/', 'Commercial property/business official search', 2),
  Pv('Mobility Database', ['trains'], 'Global', 'LIVE_KEYLESS', 'https://mobilitydatabase.org/', 'GTFS feed catalog A-Z, 8,204 feeds, CC0 metadata', 1),
  Pv('MTA GTFS-RT', ['trains'], 'New York, USA', 'LIVE_KEYLESS', 'https://www.mta.info/developers', 'Subway/LIRR/Metro-North realtime keyless', 1),
  Pv('National Rail Darwin', ['trains'], 'United Kingdom', 'OWNER_TAP_KEY', 'https://raildata.org.uk/', 'UK rail realtime free key via marketplace', 2),
  Pv('Natural Earth', ['cities', 'rivers', 'lakes', 'mountains', 'forests', 'deserts', 'islands', 'countries', 'states'], 'Global', 'LIVE_KEYLESS', 'https://www.naturalearthdata.com/', 'Public-domain physical/cultural base A-Z', 1),
  Pv('NPS API', ['parks', 'stays', 'beaches'], 'USA', 'OWNER_TAP_KEY', 'https://www.nps.gov/subjects/developer/', 'National parks/campgrounds official API', 1),
  Pv('NREL AFDC', ['gas-ev'], 'USA/Canada', 'OWNER_TAP_KEY', 'https://afdc.energy.gov/stations/', 'Alt-fuel/EV stations authoritative, free key', 1),
  Pv('OnTheMarket', ['houses', 'land'], 'United Kingdom', 'OFFICIAL_LINK', 'https://www.onthemarket.com/', 'Homes portal official search', 3),
  Pv('OpenAddresses', ['houses', 'businesses', 'residents'], 'Global (patchy)', 'LIVE_KEYLESS', 'https://openaddresses.io/', 'Open address points A-Z by source, gaps labelled', 2),
  Pv('OpenChargeMap', ['gas-ev'], 'Global', 'OWNER_TAP_KEY', 'https://openchargemap.org/', 'EV charging global registry, free key', 1),
  Pv('OpenCorporates', ['businesses', 'opportunities'], 'Global', 'OWNER_TAP_KEY', 'https://opencorporates.com/', 'Company registers A-Z by jurisdiction', 2),
  Pv('OpenSky Network', ['flights'], 'Global', 'OWNER_TAP_KEY', 'https://opensky-network.org/', 'Plane positions/history, registered quota', 3),
  Pv('OpenStreetMap / Overpass', ['houses', 'land', 'businesses', 'gas-ev', 'stays', 'parks', 'beaches', 'cities', 'rivers', 'lakes', 'mountains', 'forests', 'deserts', 'islands', 'countries', 'states'], 'Global', 'LIVE_KEYLESS', 'https://www.openstreetmap.org/', 'Keyless places/addresses/features on owner tap, ODbL', 1),
  Pv('OurAirports', ['flights'], 'Global', 'LIVE_KEYLESS', 'https://ourairports.com/data/', '86k airports public-domain nightly CSV A-Z', 1),
  Pv('Overture Maps', ['businesses', 'houses', 'parks', 'cities', 'countries', 'states'], 'Global', 'LIVE_KEYLESS', 'https://overturemaps.org/', '90M places + 460M addresses bulk open data, CDLA/ODbL', 1),
  Pv('PropertyGuru', ['houses', 'land'], 'Singapore/Malaysia/Thailand/Vietnam', 'OFFICIAL_LINK', 'https://www.propertyguru.com.sg/', 'Homes portal official search', 1),
  Pv('Protected Planet / WDPA', ['parks', 'forests', 'beaches'], 'Global', 'PARTNER', 'https://www.protectedplanet.net/', 'Protected areas, licence-restricted API', 2),
  Pv('Realtor.com', ['houses', 'land'], 'USA', 'OFFICIAL_LINK', 'https://www.realtor.com/', 'Homes official search; listings via MLS/RESO partners', 1),
  Pv('Recreation.gov RIDB', ['stays', 'parks'], 'USA', 'OWNER_TAP_KEY', 'https://ridb.recreation.gov/', 'Campgrounds/federal stays official API free key', 1),
  Pv('Redfin', ['houses', 'land'], 'USA/Canada', 'OFFICIAL_LINK', 'https://www.redfin.com/', 'Homes official search; no public API', 2),
  Pv('Regrid', ['land', 'houses'], 'USA/Canada', 'PARTNER', 'https://regrid.com/', 'Parcel data commercial licence', 3),
  Pv('REST Countries', ['countries'], 'Global', 'DEAD_KEY_REQUIRED', 'https://restcountries.com/', 'v1-v4 dead Dec 25 probe; v5 needs key — demoted, use World Bank/GeoNames queue', 3),
  Pv('Rightmove', ['houses', 'land'], 'United Kingdom', 'OFFICIAL_LINK', 'https://www.rightmove.co.uk/', 'Homes portal official search; partner feeds only', 1),
  Pv('SeLoger', ['houses', 'land'], 'France', 'OFFICIAL_LINK', 'https://www.seloger.com/', 'Homes portal official search', 1),
  Pv('SNCF', ['trains'], 'France', 'LIVE_KEYLESS', 'https://www.sncf-connect.com/', 'GTFS-RT keyless Licence Ouverte; fares official link', 2),
  Pv('TomTom', ['businesses', 'gas-ev'], 'Global', 'OWNER_TAP_KEY', 'https://developer.tomtom.com/', 'Places API; fuel prices sales-only', 3),
  Pv('Transitland', ['trains'], 'Global', 'OWNER_TAP_KEY', 'https://www.transit.land/', 'Transit feeds API free non-commercial tier', 2),
  Pv('Travelpayouts', ['flights', 'stays'], 'Global', 'OWNER_TAP_KEY', 'https://www.travelpayouts.com/', 'Cached fares 48h-7d labelled CACHED PRICE dated', 2),
  Pv('Trulia', ['houses', 'land'], 'USA', 'OFFICIAL_LINK', 'https://www.trulia.com/', 'Homes official search (Zillow Group)', 3),
  Pv('TwelveData', ['exchanges'], 'Global', 'OWNER_TAP_KEY', 'https://twelvedata.com/', 'Stock prices/reference key', 1),
  Pv('UK Land Registry', ['houses', 'land'], 'England/Wales', 'LIVE_KEYLESS', 'https://landregistry.data.gov.uk/', 'Price Paid transactions open data', 1),
  Pv('US Census ACS/TIGER', ['residents', 'cities', 'states', 'countries'], 'USA', 'LIVE_KEYLESS', 'https://www.census.gov/data/developers.html', 'Aggregate demographics/geography A-Z, keyless/key', 1),
  Pv('USGS GNIS', ['rivers', 'lakes', 'mountains', 'forests', 'deserts', 'islands', 'cities'], 'USA', 'LIVE_KEYLESS', 'https://www.usgs.gov/tools/geographic-names-information-system-gnis', 'US named features public domain A-Z', 1),
  Pv('Vrbo', ['stays', 'houses'], 'Global', 'OFFICIAL_LINK', 'https://www.vrbo.com/', 'Vacation homes official search', 2),
  Pv('WFE World Federation of Exchanges', ['exchanges'], 'Global', 'OFFICIAL_LINK', 'https://www.world-exchanges.org/', 'Stock exchange directory truth A-Z', 1),
  Pv('Wikidata SPARQL', ['cities', 'rivers', 'lakes', 'mountains', 'forests', 'deserts', 'islands', 'countries', 'states', 'businesses'], 'Global', 'LIVE_KEYLESS', 'https://query.wikidata.org/', 'CC0 enrichment keyless', 2),
  Pv('Caltrans CWWP2 Cameras', ['cities', 'parks'], 'California, USA', 'LIVE_KEYLESS', 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm', 'Traffic cams JPEG stills + HLS video, LIVE only while playing', 1),
  Pv('explore.org Live Cams', ['parks', 'beaches'], 'Global wildlife', 'OFFICIAL_LINK', 'https://explore.org/livecams', 'Wildlife live video official embeds', 2),
  Pv('NASA GIBS / GOES', ['cities', 'countries', 'beaches'], 'Global', 'LIVE_KEYLESS', 'https://nasa-gibs.github.io/gibs-api-docs/', 'Satellite imagery 10-min tiles NEAR-LIVE dated, never live video', 1),
  Pv('TfL JamCams', ['cities', 'trains'], 'London, UK', 'LIVE_KEYLESS', 'https://tfl.gov.uk/info-for/open-data-users/', 'Traffic camera stills NEAR-LIVE 2-3 min', 2),
  Pv('Windy Webcams', ['cities', 'beaches', 'parks', 'gas-ev'], 'Global A-Z', 'OWNER_TAP_KEY', 'https://api.windy.com/webcams/docs', '50k+ public webcams discovery + stills, free key', 1),
  Pv('Yellow Pages (YP.com / Thryv)', ['businesses'], 'USA', 'OFFICIAL_LINK', 'https://www.yellowpages.com/', 'Literal Yellow Pages official search; developer API discontinued, automated extraction needs Thryv consent', 1),
  Pv('Yelp Fusion', ['businesses', 'stays', 'parks'], 'USA/Canada + select', 'OWNER_TAP_KEY', 'https://www.yelp.com/developers', 'Business search API key, terms-restricted storage', 2),
  Pv('Zillow', ['houses', 'land'], 'USA', 'OFFICIAL_LINK', 'https://www.zillow.com/', 'Homes official search; public API retired 2021, Bridge/RESO partner route', 1),
  Pv('Zoopla', ['houses', 'land'], 'United Kingdom', 'OFFICIAL_LINK', 'https://www.zoopla.co.uk/', 'Homes portal official search', 2),
].sort((a, b) => a.name.localeCompare(b.name));

export const providersForCategory = (id: GpsFilter): GpsProvider[] =>
  GPS_PROVIDERS.filter((p) => p.categories.includes(id))
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

/* Houses/land portals by country, A-Z by country then portal.
 * Official search links, owner tap; in-app price NO_DATA until a
 * licensed feed is connected. Countries without a portal row
 * read NOT_CONNECTED in the matrix doc — never invented. */
export interface CountryPortals { country: string; portals: Array<{ name: string; url: string }> }
export const HOUSE_PORTALS_BY_COUNTRY: CountryPortals[] = [
  ['Argentina', [['ZonaProp', 'https://www.zonaprop.com.ar/']]],
  ['Australia', [['Domain', 'https://www.domain.com.au/'], ['realestate.com.au', 'https://www.realestate.com.au/']]],
  ['Austria', [['ImmoScout24.at', 'https://www.immobilienscout24.at/'], ['Willhaben', 'https://www.willhaben.at/iad/immobilien']]],
  ['Belgium', [['Immoweb', 'https://www.immoweb.be/']]],
  ['Brazil', [['QuintoAndar', 'https://www.quintoandar.com.br/'], ['VivaReal', 'https://www.vivareal.com.br/'], ['ZAP Imóveis', 'https://www.zapimoveis.com.br/']]],
  ['Canada', [['Realtor.ca', 'https://www.realtor.ca/'], ['Redfin Canada', 'https://www.redfin.ca/'], ['Zillow Canada', 'https://www.zillow.com/canada/']]],
  ['Chile', [['Portal Inmobiliario', 'https://www.portalinmobiliario.com/']]],
  ['Colombia', [['Metrocuadrado', 'https://www.metrocuadrado.com/']]],
  ['Denmark', [['Boligsiden', 'https://www.boligsiden.dk/']]],
  ['Egypt', [['Bayut Egypt', 'https://www.bayut.eg/']]],
  ['Finland', [['Etuovi', 'https://www.etuovi.com/'], ['Oikotie', 'https://asunnot.oikotie.fi/']]],
  ['France', [['Bien’ici', 'https://www.bienici.com/'], ['Leboncoin Immobilier', 'https://www.leboncoin.fr/'], ['SeLoger', 'https://www.seloger.com/']]],
  ['Germany', [['ImmoScout24', 'https://www.immobilienscout24.de/'], ['Immowelt', 'https://www.immowelt.de/']]],
  ['Ghana', [['Meqasa', 'https://meqasa.com/']]],
  ['Greece', [['Spitogatos', 'https://www.spitogatos.gr/']]],
  ['India', [['99acres', 'https://www.99acres.com/'], ['Magicbricks', 'https://www.magicbricks.com/'], ['NoBroker', 'https://www.nobroker.in/']]],
  ['Indonesia', [['Rumah123', 'https://www.rumah123.com/']]],
  ['Ireland', [['Daft.ie', 'https://www.daft.ie/'], ['MyHome.ie', 'https://www.myhome.ie/']]],
  ['Italy', [['Idealista.it', 'https://www.idealista.it/'], ['Immobiliare.it', 'https://www.immobiliare.it/']]],
  ['Jamaica', [['PropertyAds Jamaica', 'https://propertyadsja.com/']]],
  ['Japan', [['SUUMO', 'https://suumo.jp/']]],
  ['Kenya', [['BuyRentKenya', 'https://www.buyrentkenya.com/'], ['Property24 Kenya', 'https://www.property24.co.ke/']]],
  ['Malaysia', [['iProperty', 'https://www.iproperty.com.my/'], ['PropertyGuru Malaysia', 'https://www.propertyguru.com.my/']]],
  ['Mexico', [['Inmuebles24', 'https://www.inmuebles24.com/'], ['Lamudi Mexico', 'https://www.lamudi.com.mx/']]],
  ['Netherlands', [['Funda', 'https://www.funda.nl/'], ['Pararius', 'https://www.pararius.com/']]],
  ['New Zealand', [['OneRoof', 'https://www.oneroof.co.nz/'], ['Trade Me Property', 'https://www.trademe.co.nz/a/property']]],
  ['Nigeria', [['Nigeria Property Centre', 'https://nigeriapropertycentre.com/'], ['Private Property Nigeria', 'https://www.privateproperty.com.ng/']]],
  ['Norway', [['Finn.no', 'https://www.finn.no/realestate/browse.html']]],
  ['Pakistan', [['Zameen', 'https://www.zameen.com/']]],
  ['Philippines', [['Lamudi Philippines', 'https://www.lamudi.com.ph/']]],
  ['Poland', [['Otodom', 'https://www.otodom.pl/']]],
  ['Portugal', [['Idealista.pt', 'https://www.idealista.pt/'], ['Imovirtual', 'https://www.imovirtual.com/']]],
  ['Saudi Arabia', [['Bayut Saudi', 'https://www.bayut.sa/']]],
  ['Singapore', [['99.co', 'https://www.99.co/singapore'], ['PropertyGuru Singapore', 'https://www.propertyguru.com.sg/']]],
  ['South Africa', [['Private Property', 'https://www.privateproperty.co.za/'], ['Property24', 'https://www.property24.com/']]],
  ['South Korea', [['Zigbang', 'https://www.zigbang.com/']]],
  ['Spain', [['Fotocasa', 'https://www.fotocasa.es/'], ['Idealista', 'https://www.idealista.com/']]],
  ['Sweden', [['Hemnet', 'https://www.hemnet.se/']]],
  ['Switzerland', [['Homegate', 'https://www.homegate.ch/'], ['ImmoScout24.ch', 'https://www.immoscout24.ch/']]],
  ['Thailand', [['DDproperty', 'https://www.ddproperty.com/']]],
  ['Turkey', [['Sahibinden', 'https://www.sahibinden.com/']]],
  ['UAE', [['Bayut', 'https://www.bayut.com/'], ['Dubizzle Property', 'https://uae.dubizzle.com/property/'], ['Property Finder', 'https://www.propertyfinder.ae/']]],
  ['United Kingdom', [['OnTheMarket', 'https://www.onthemarket.com/'], ['Rightmove', 'https://www.rightmove.co.uk/'], ['Zoopla', 'https://www.zoopla.co.uk/']]],
  ['USA', [['LandWatch', 'https://www.landwatch.com/'], ['Realtor.com', 'https://www.realtor.com/'], ['Redfin', 'https://www.redfin.com/'], ['Trulia', 'https://www.trulia.com/'], ['Zillow', 'https://www.zillow.com/']]],
  ['Vietnam', [['Batdongsan', 'https://batdongsan.com.vn/']]],
].map(([country, portals]) => ({
  country: country as string,
  portals: (portals as Array<[string, string]>)
    .map(([name, url]) => ({ name, url }))
    .sort((a, b) => a.name.localeCompare(b.name)),
})).sort((a, b) => a.country.localeCompare(b.country));

/* Yellow-Pages-style business directories by country, A-Z. */
export const DIRECTORY_BY_COUNTRY: CountryPortals[] = [
  ['Australia', [['Yellow Pages AU', 'https://www.yellowpages.com.au/']]],
  ['Canada', [['Yellow Pages Canada', 'https://www.yellowpages.ca/']]],
  ['France', [['PagesJaunes', 'https://www.pagesjaunes.fr/']]],
  ['Germany', [['Gelbe Seiten', 'https://www.gelbeseiten.de/']]],
  ['India', [['Justdial', 'https://www.justdial.com/']]],
  ['Italy', [['Pagine Gialle', 'https://www.paginegialle.it/']]],
  ['New Zealand', [['Yellow NZ', 'https://yellow.co.nz/']]],
  ['Spain', [['Páginas Amarillas', 'https://www.paginasamarillas.es/']]],
  ['United Kingdom', [['Yell', 'https://www.yell.com/']]],
  ['USA', [['Yellow Pages (YP.com)', 'https://www.yellowpages.com/'], ['Yelp', 'https://www.yelp.com/']]],
].map(([country, portals]) => ({
  country: country as string,
  portals: (portals as Array<[string, string]>)
    .map(([name, url]) => ({ name, url }))
    .sort((a, b) => a.name.localeCompare(b.name)),
})).sort((a, b) => a.country.localeCompare(b.country));

/* Owner-tap key queue, one by one in value order (free/no-card
 * first). Muse prepares each screen; sign-up/key is his tap. */
export const OWNER_TAP_QUEUE: Array<{ name: string; why: string; url: string }> = [
  { name: 'GeoNames username', why: 'A-Z named places every category', url: 'https://www.geonames.org/login' },
  { name: 'OpenChargeMap key', why: 'EV charging global', url: 'https://openchargemap.org/site/developerinfo' },
  { name: 'NREL AFDC key', why: 'US/CA fuel+EV authoritative', url: 'https://developer.nrel.gov/signup/' },
  { name: 'NPS API key', why: 'US parks/campgrounds', url: 'https://www.nps.gov/subjects/developer/get-started.htm' },
  { name: 'Recreation.gov RIDB key', why: 'Campgrounds/stays', url: 'https://ridb.recreation.gov/' },
  { name: 'EIA key', why: 'Fuel price averages', url: 'https://www.eia.gov/opendata/register.php' },
  { name: 'AirLabs key', why: 'Flight status 1,000/mo free', url: 'https://airlabs.co/signup' },
  { name: 'Travelpayouts', why: 'Cached flight/stay prices labelled dated', url: 'https://www.travelpayouts.com/' },
  { name: 'OpenSky account', why: 'Plane positions bigger quota', url: 'https://opensky-network.org/' },
  { name: 'Transitland key', why: 'Train/transit feeds', url: 'https://www.transit.land/' },
  { name: 'Yelp Fusion key', why: 'Businesses depth USA', url: 'https://www.yelp.com/developers' },
  { name: 'Geoapify key', why: 'Places/geocoding fallback', url: 'https://www.geoapify.com/' },
];
