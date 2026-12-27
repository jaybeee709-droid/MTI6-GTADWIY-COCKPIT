/* Satellites + live feeds, every country (owner Dec 26 2026).
 * Honest core: NO provider gives live satellite video of every
 * place. GEO weather = near-live stills every ~10 min; optical/
 * SAR = dated scenes hours-days old; "live" is only tracking
 * positions, planes/ships, cameras, radar/lightning feeds.
 * Census + pure planners only: no network, no keys, no signup,
 * execution DISABLED. KEY_STORED is not connected; a row is
 * WIRED_FREE only where code already in repo serves it. */

export type SatCategory =
  | 'GEO_WEATHER' | 'POLAR_EO' | 'OPTICAL' | 'SAR'
  | 'HIGHRES_COMMERCIAL' | 'TRACKING' | 'LIVE_FEED'
  | 'CATALOG' | 'GNSS';
export type SatAuth =
  | 'KEYLESS' | 'FREE_ACCOUNT' | 'FREE_KEY' | 'OAUTH'
  | 'PAID' | 'APPROVAL' | 'DEVICE' | 'UNVERIFIED';
export type SatState =
  | 'WIRED_FREE' | 'KEY_STORED_NOT_CONNECTED' | 'NOT_CONNECTED'
  | 'SKIP_PAID' | 'PARK_VERIFY' | 'DEAD';
export type SatVerdict = 'GET_FREE' | 'SKIP_PAID' | 'PARK' | 'HAVE';

export interface SatProvider {
  id: string; name: string; operator: string; category: SatCategory;
  coverage: string; cadence: string; transports: string[];
  auth: SatAuth; env: string | null; state: SatState;
  verdict: SatVerdict; attribution: string; note: string;
  datedNotLive: boolean;
}

type In = Partial<SatProvider> & Pick<SatProvider,
  'id' | 'name' | 'operator' | 'category' | 'coverage' | 'cadence' |
  'transports' | 'auth' | 'attribution' | 'note'>;
const P = (i: In): SatProvider => ({
  env: null, state: 'NOT_CONNECTED', verdict: 'GET_FREE',
  datedNotLive: i.category !== 'LIVE_FEED' && i.category !== 'TRACKING',
  ...i,
});
const paid = (i: Omit<In, 'auth'>): SatProvider =>
  P({ ...i, auth: 'PAID', state: 'SKIP_PAID', verdict: 'SKIP_PAID' });
const park = (i: In): SatProvider =>
  P({ ...i, state: 'PARK_VERIFY', verdict: 'PARK' });

export const SAT_PROVIDERS: SatProvider[] = [
  /* ---- GEO weather ring: one satellite per longitude sector ---- */
  P({ id: 'goes-east', name: 'GOES-East ABI (GOES-19)', operator: 'NOAA, USA',
    category: 'GEO_WEATHER', coverage: 'Americas, 75.2W sector',
    cadence: 'full disk ~10 min, mesoscale ~1 min, near-live stills',
    transports: ['OGC_WMTS', 'S3_HTTPS', 'HTTPS_REST'], auth: 'KEYLESS',
    state: 'WIRED_FREE', verdict: 'HAVE', attribution: 'NOAA / NASA GIBS',
    note: 'GIBS GeoColor tiles wired; raw NetCDF in public S3 noaa-goes19, no account' }),
  P({ id: 'goes-west', name: 'GOES-West ABI (GOES-18)', operator: 'NOAA, USA',
    category: 'GEO_WEATHER', coverage: 'Pacific + western Americas, 137.2W',
    cadence: 'full disk ~10 min near-live stills',
    transports: ['OGC_WMTS', 'S3_HTTPS'], auth: 'KEYLESS',
    attribution: 'NOAA / NASA GIBS',
    note: 'Same GIBS/S3 route as GOES-East; sector leg not yet in viewer' }),
  P({ id: 'meteosat-0', name: 'Meteosat MTG-I1 FCI', operator: 'EUMETSAT, Europe',
    category: 'GEO_WEATHER', coverage: 'Europe/Africa/Atlantic, 0 deg',
    cadence: 'full disk ~10 min near-live stills',
    transports: ['OGC_WMS', 'OGC_WMTS', 'HTTPS_REST'], auth: 'KEYLESS',
    env: 'MTI6_EUMETSAT_CONSUMER_KEY', attribution: 'EUMETSAT, CC BY 4.0 core',
    note: 'EUMETView WMS viewable without registration; Data Store files need free account key+secret; <1h level-1 licence limits' }),
  P({ id: 'meteosat-iodc', name: 'Meteosat IODC (MSG)', operator: 'EUMETSAT, Europe',
    category: 'GEO_WEATHER', coverage: 'Indian Ocean, Middle East, E Africa, 45.5E',
    cadence: '~15 min near-live stills', transports: ['OGC_WMS', 'HTTPS_REST'],
    auth: 'KEYLESS', env: 'MTI6_EUMETSAT_CONSUMER_KEY',
    attribution: 'EUMETSAT', note: 'EUMETView WMS; same account as Meteosat 0' }),
  P({ id: 'himawari', name: 'Himawari-9 AHI', operator: 'JMA, Japan',
    category: 'GEO_WEATHER', coverage: 'East Asia + W/C Pacific, 140.7E',
    cadence: 'full disk 10 min, regions 2.5 min near-live stills',
    transports: ['OGC_WMTS', 'S3_HTTPS'], auth: 'KEYLESS',
    attribution: 'JMA via NOAA/NASA GIBS',
    note: 'GIBS tiles + public S3 noaa-himawari9 anonymous; attribution requested' }),
  P({ id: 'gk2a', name: 'GEO-KOMPSAT-2A AMI', operator: 'KMA, South Korea',
    category: 'GEO_WEATHER', coverage: 'Korea/E Asia, 128.2E',
    cadence: '~10 min full disk near-live stills',
    transports: ['S3_HTTPS', 'HTTPS_REST'], auth: 'KEYLESS',
    env: 'MTI6_KMA_API_KEY', attribution: 'KMA via NOAA NODD',
    note: 'Public S3 noaa-gk2a-pds keyless; KMA portal key optional' }),
  P({ id: 'fengyun4', name: 'FengYun-4 AGRI', operator: 'CMA, China',
    category: 'GEO_WEATHER', coverage: 'China/E Asia/Oceania, ~105E',
    cadence: '~15 min full disk near-live stills',
    transports: ['HTTPS_REST', 'FTP_SFTP'], auth: 'FREE_ACCOUNT',
    env: 'MTI6_CMA_FY_USERNAME', attribution: 'CMA NSMC',
    note: 'NSMC account; Himawari/GIBS cover sector keyless first' }),
  P({ id: 'insat', name: 'INSAT-3D/3DR Imager', operator: 'IMD/ISRO, India',
    category: 'GEO_WEATHER', coverage: 'India/Indian Ocean, 74E/82E',
    cadence: '~30 min near-live stills', transports: ['HTTPS_REST'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_IMD_USERNAME', attribution: 'IMD/ISRO',
    note: 'MOSDAC account; Meteosat IODC covers sector keyless first' }),
  park({ id: 'electrol', name: 'Electro-L', operator: 'Roscosmos, Russia',
    category: 'GEO_WEATHER', coverage: 'Europe/Asia/Africa sectors 76E/14.5W',
    cadence: '~30 min stills', transports: ['HTTPS_REST'], auth: 'UNVERIFIED',
    attribution: 'Roscosmos', note: 'Access route unverified; Meteosat covers sector' }),
  park({ id: 'arktika', name: 'Arktika-M', operator: 'Roscosmos, Russia',
    category: 'GEO_WEATHER', coverage: 'Arctic HEO, poles GEO cannot see',
    cadence: '~15 min apogee stills', transports: ['HTTPS_REST'],
    auth: 'UNVERIFIED', attribution: 'Roscosmos',
    note: 'Polar gap filler on paper; access unverified, polar orbiters cover' }),
  P({ id: 'goes-glm', name: 'GOES GLM lightning', operator: 'NOAA, USA',
    category: 'LIVE_FEED', coverage: 'Americas', cadence: '~20 s groups, near-live',
    transports: ['S3_HTTPS'], auth: 'KEYLESS', attribution: 'NOAA',
    note: 'Public S3 with GOES; needs server-side NetCDF read, not browser-direct' }),

  /* ---- Polar EO: dated scenes, global ---- */
  P({ id: 'gibs', name: 'NASA GIBS (MODIS/VIIRS/GOES/Himawari)', operator: 'NASA, USA',
    category: 'POLAR_EO', coverage: 'global, 1000+ layers',
    cadence: 'daily mosaics + 10-min GEO, dated/near-live stills',
    transports: ['OGC_WMTS', 'OGC_WMS'], auth: 'KEYLESS',
    state: 'WIRED_FREE', verdict: 'HAVE', attribution: 'NASA GIBS',
    note: 'Wired in Cesium viewer free tier; keyless WMTS/WMS' }),
  P({ id: 'sentinel-cdse', name: 'Copernicus Sentinel-1/2/3/5P (CDSE)', operator: 'ESA/EU',
    category: 'OPTICAL', coverage: 'global; S2 10m ~5d, S1 SAR ~6-12d',
    cadence: 'dated scenes, hours after pass',
    transports: ['STAC', 'HTTPS_REST', 'S3_HTTPS', 'OGC_WMTS'],
    auth: 'OAUTH', env: 'MTI6_CDSE_CLIENT_ID',
    attribution: 'Copernicus, attribution',
    note: 'STAC search keyless-limited; download/process needs free OAuth account' }),
  P({ id: 'landsat', name: 'Landsat 8/9 Collection 2', operator: 'USGS/NASA, USA',
    category: 'OPTICAL', coverage: 'global land 30m, 8d combined',
    cadence: 'dated scenes', transports: ['STAC', 'HTTPS_REST', 'S3_HTTPS'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_USGS_USERNAME',
    attribution: 'USGS, cite', note: 'Free account M2M; STAC mirrors keyless; S3 requester-pays avoid' }),
  P({ id: 'nisar', name: 'NISAR L+S SAR', operator: 'NASA + ISRO',
    category: 'SAR', coverage: 'global land/ice, 12d repeat',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_NASA_EARTHDATA_TOKEN',
    attribution: 'NASA/ISRO open', note: 'ASF/Earthdata/Bhoonidhi free account' }),
  P({ id: 'planetary-computer', name: 'Microsoft Planetary Computer', operator: 'Microsoft, USA',
    category: 'CATALOG', coverage: 'global open collections Sentinel/Landsat/MODIS/NAIP',
    cadence: 'dated scenes, source mission revisit',
    transports: ['STAC', 'COG_RANGE'], auth: 'KEYLESS',
    attribution: 'per-collection upstream',
    note: 'STAC search keyless; asset SAS signing keyless short-lived' }),
  P({ id: 'earth-search', name: 'Element 84 Earth Search', operator: 'Element 84, USA',
    category: 'CATALOG', coverage: 'Sentinel/Landsat/NAIP/DEM on AWS Open Data',
    cadence: 'dated scenes', transports: ['STAC', 'COG_RANGE'], auth: 'KEYLESS',
    attribution: 'per-collection upstream',
    note: 'Anonymous STAC + COG; some s3:// requester-pays, use https assets' }),
  park({ id: 'earth-engine', name: 'Google Earth Engine', operator: 'Google, USA',
    category: 'CATALOG', coverage: 'global catalog + compute',
    cadence: 'dated scenes', transports: ['HTTPS_REST'], auth: 'FREE_ACCOUNT',
    env: 'MTI6_GEE_PROJECT_ID', attribution: 'Google + per-dataset',
    note: 'Free only verified noncommercial + Cloud project; confirm use class first' }),
  P({ id: 'eox-sentinel2', name: 'EOX Sentinel-2 cloudless', operator: 'EOX, Austria',
    category: 'OPTICAL', coverage: 'global dated mosaic tiles',
    cadence: 'annual/dated mosaic', transports: ['HTTPS_TILES_XYZ', 'OGC_WMTS'],
    auth: 'KEYLESS', attribution: 'EOX / Copernicus',
    note: 'Keyless tile leg already catalogued in cesium-yahawah' }),
  P({ id: 'esri-imagery', name: 'Esri World Imagery', operator: 'Esri/Maxar',
    category: 'OPTICAL', coverage: 'global dated aerial/satellite tiles',
    cadence: 'dated mosaic, not live', transports: ['HTTPS_TILES_XYZ'],
    auth: 'KEYLESS', state: 'WIRED_FREE', verdict: 'HAVE',
    attribution: 'Esri, Maxar, Earthstar Geographics',
    note: 'Wired free aerial detail in Cesium viewer' }),
  P({ id: 'cesium-ion', name: 'Cesium ion (Google 3D/terrain/buildings)', operator: 'Cesium, USA',
    category: 'OPTICAL', coverage: 'global 3D tiles',
    cadence: 'dated/streamed tiles', transports: ['HTTPS_TILES_XYZ', 'HTTPS_REST'],
    auth: 'FREE_KEY', env: 'MTI6_CESIUM_ION_TOKEN',
    state: 'KEY_STORED_NOT_CONNECTED', verdict: 'HAVE',
    attribution: 'Cesium/Google/OSM credits',
    note: 'Token stored Dec 24 preview-only; ULTRA load test still owed' }),
  P({ id: 'mapbox-satellite', name: 'Mapbox Satellite', operator: 'Mapbox, USA',
    category: 'OPTICAL', coverage: 'global dated tiles',
    cadence: 'dated mosaic', transports: ['HTTPS_TILES_XYZ'], auth: 'FREE_KEY',
    env: 'MTI6_MAPBOX_ACCESS_TOKEN', state: 'KEY_STORED_NOT_CONNECTED',
    verdict: 'HAVE', attribution: 'Mapbox / Maxar',
    note: 'Token stored Dec 24, not wired/tested; avoid geocoding endpoint charges' }),

  P({ id: 'jpss-viirs', name: 'JPSS NOAA-20/21 + Suomi NPP VIIRS', operator: 'NOAA/NASA, USA',
    category: 'POLAR_EO', coverage: 'global polar incl poles/oceans',
    cadence: '~2 passes/day/place, granules minutes-hours old',
    transports: ['S3_HTTPS'], auth: 'KEYLESS', attribution: 'NOAA public domain',
    note: 'Public S3 NODD keyless; polar gap filler, dated passes' }),
  P({ id: 'coastwatch-erddap', name: 'NOAA CoastWatch ERDDAP', operator: 'NOAA, USA',
    category: 'POLAR_EO', coverage: 'global ocean SST/chlorophyll/winds/ice grids',
    cadence: 'hourly-daily grids, hours-days old',
    transports: ['HTTPS_REST', 'OGC_WMS'], auth: 'KEYLESS',
    attribution: 'NOAA CoastWatch per-dataset',
    note: 'ERDDAP subset by URL keyless' }),
  P({ id: 'dscovr-epic', name: 'DSCOVR EPIC whole Earth', operator: 'NOAA/NASA, USA',
    category: 'POLAR_EO', coverage: 'whole sunlit Earth disc from L1',
    cadence: 'image set 60-100 min, posted 12-36h old, dated',
    transports: ['HTTPS_REST'], auth: 'KEYLESS', attribution: 'NASA EPIC Team',
    note: 'Keyless JSON+PNG; hero image, never live' }),
  P({ id: 'copernicus-marine', name: 'Copernicus Marine Service', operator: 'Mercator Ocean/EU',
    category: 'POLAR_EO', coverage: 'global + European seas SST/currents/waves/ice',
    cadence: 'hourly-daily model+obs, forecast labelled',
    transports: ['HTTPS_REST', 'STAC', 'S3_HTTPS'], auth: 'FREE_ACCOUNT',
    env: 'MTI6_COPERNICUS_MARINE_USERNAME',
    attribution: 'Generated using E.U. Copernicus Marine Service Information',
    note: 'Free registration; model/forecast is not satellite observation' }),

  /* ---- National EO archives ---- */
  P({ id: 'jaxa-alos', name: 'JAXA ALOS PALSAR ScanSAR', operator: 'JAXA, Japan',
    category: 'SAR', coverage: 'global L-SAR, 14d repeat',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'FTP_SFTP'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_JAXA_GPORTAL_USERNAME',
    attribution: 'JAXA', note: 'G-Portal free ScanSAR; high-res paid distributors skip' }),
  P({ id: 'isro-bhoonidhi', name: 'ISRO NRSC Bhoonidhi', operator: 'ISRO, India',
    category: 'OPTICAL', coverage: 'India + some global, >=5m free',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'FTP_SFTP'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_BHOONIDHI_USERNAME',
    attribution: 'ISRO/NRSC', note: '>=5m free registered; <5m priced, skip that leg' }),
  P({ id: 'inpe-cbers', name: 'INPE CBERS/Amazonia + Brazil Data Cube', operator: 'INPE, Brazil/China',
    category: 'OPTICAL', coverage: 'global archive, S America strength, 2-64m',
    cadence: 'dated scenes ~5-31d by sensor',
    transports: ['STAC', 'S3_HTTPS', 'COG_RANGE'], auth: 'KEYLESS',
    attribution: 'INPE, CC BY 4.0 in BDC',
    note: 'STAC/S3 largely keyless' }),
  P({ id: 'csa-radarsat', name: 'CSA RADARSAT Constellation', operator: 'CSA, Canada',
    category: 'SAR', coverage: 'Canada/Arctic priority, public >=16m land',
    cadence: 'dated scenes', transports: ['HTTPS_REST'], auth: 'FREE_ACCOUNT',
    env: 'MTI6_CSA_EODMS_USERNAME', attribution: 'CSA RCM licence',
    note: 'EODMS free public coarse; finer vetted only' }),
  P({ id: 'umbra-open', name: 'Umbra SAR Open Data', operator: 'Umbra, USA',
    category: 'SAR', coverage: 'selected sites only, 16-25cm samples',
    cadence: 'dated scenes', transports: ['S3_HTTPS', 'STAC'], auth: 'KEYLESS',
    attribution: 'Umbra CC BY 4.0 open subset',
    note: 'Open subset only; tasked commercial skip' }),
  P({ id: 'wyvern-open', name: 'Wyvern Dragonette open scenes', operator: 'Wyvern, Canada',
    category: 'OPTICAL', coverage: 'selected hyperspectral 5.3m scenes',
    cadence: 'dated scenes', transports: ['STAC', 'S3_HTTPS'], auth: 'KEYLESS',
    attribution: 'Wyvern CC BY 4.0 open subset',
    note: 'Open subset only; tasking paid skip' }),
  park({ id: 'conae-saocom', name: 'CONAE SAOCOM', operator: 'CONAE, Argentina/Italy',
    category: 'SAR', coverage: 'global L-SAR 10-100m, 8d pair',
    cadence: 'dated scenes', transports: ['HTTPS_REST'], auth: 'APPROVAL',
    env: 'MTI6_CONAE_SAOCOM_USERNAME', attribution: 'CONAE/ASI licence',
    note: 'Download needs registration + agreement, area-dependent' }),
  park({ id: 'mbrsc', name: 'MBRSC KhalifaSat/MBZ-SAT', operator: 'MBRSC, UAE',
    category: 'OPTICAL', coverage: 'global tasked, UAE priority, sub-metre',
    cadence: 'dated scenes', transports: ['HTTPS_REST'], auth: 'UNVERIFIED',
    attribution: 'MBRSC', note: 'No public API/order route verified' }),
  park({ id: 'asi-prisma', name: 'ASI PRISMA hyperspectral', operator: 'ASI, Italy',
    category: 'OPTICAL', coverage: 'global 30m hyperspectral',
    cadence: 'dated scenes <7d pointing', transports: ['HTTPS_REST'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_ASI_PRISMA_USERNAME',
    attribution: 'ASI quasi-open licence',
    note: 'Free registration; redistribution/commercial limits, read licence first' }),
  park({ id: 'jilin-gaofen', name: 'Jilin-1 / Gaofen commercial', operator: 'CGSTL/CNSA, China',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global tasked sub-metre claims',
    cadence: 'dated scenes', transports: ['HTTPS_REST'], auth: 'PAID',
    attribution: 'commercial, restricted dissemination',
    note: 'Foreign-sale restrictions reported; no verified self-serve route' }),

  /* ---- Commercial high-res: paid, closed without owner yes ---- */
  paid({ id: 'planet', name: 'Planet PlanetScope/SkySat', operator: 'Planet, USA',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global land near-daily 3m, 50cm tasked',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'HTTPS_TILES_XYZ'],
    env: 'MTI6_PLANET_API_KEY', attribution: 'Planet commercial',
    note: 'Paid credits; earlier registry already SKIP' }),
  paid({ id: 'vantor-maxar', name: 'Vantor (Maxar) WorldView/Legion', operator: 'Vantor, USA',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global tasked 34cm class',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    env: 'MTI6_VANTOR_API_KEY', attribution: 'commercial EULA', note: 'Quote/credits' }),
  paid({ id: 'blacksky', name: 'BlackSky', operator: 'BlackSky, USA',
    category: 'HIGHRES_COMMERCIAL', coverage: 'tasked sites 35-83cm',
    cadence: 'dated scenes', transports: ['HTTPS_REST'],
    env: 'MTI6_BLACKSKY_API_KEY', attribution: 'commercial EULA', note: 'Subscription/tasking' }),
  paid({ id: 'capella', name: 'Capella SAR', operator: 'Capella, USA',
    category: 'SAR', coverage: 'global tasked X-SAR 25cm spotlight',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    env: 'MTI6_CAPELLA_API_KEY', attribution: 'commercial; open samples CC BY',
    note: 'Use open samples only' }),
  paid({ id: 'iceye', name: 'ICEYE SAR', operator: 'ICEYE, Finland',
    category: 'SAR', coverage: 'global tasked X-SAR 25cm class',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    env: 'MTI6_ICEYE_API_KEY', attribution: 'commercial; open subset CC BY',
    note: 'Catastrophe open data only' }),
  paid({ id: 'satellogic', name: 'Satellogic Aleph', operator: 'Satellogic, Argentina',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global tasked 70cm',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    env: 'MTI6_SATELLOGIC_API_KEY', attribution: 'commercial licence', note: 'Paid archive/tasking' }),
  paid({ id: 'axelspace', name: 'Axelspace GRUS', operator: 'Axelspace, Japan',
    category: 'OPTICAL', coverage: 'global tasked 2.2-5m',
    cadence: 'dated scenes', transports: ['HTTPS_REST'],
    env: 'MTI6_AXELSPACE_API_KEY', attribution: 'commercial licence', note: 'Quote only' }),
  paid({ id: 'airbus', name: 'Airbus Pleiades/SPOT/TerraSAR-X', operator: 'Airbus, France/Germany',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global tasked 30cm optical, SAR',
    cadence: 'dated scenes', transports: ['HTTPS_REST', 'STAC'],
    env: 'MTI6_AIRBUS_ONEATLAS_API_KEY', attribution: 'commercial licence',
    note: 'OneAtlas credits' }),
  paid({ id: 'kari-kompsat', name: 'KARI KOMPSAT', operator: 'KARI, South Korea',
    category: 'HIGHRES_COMMERCIAL', coverage: 'global tasked 0.55m optical/SAR',
    cadence: 'dated scenes', transports: ['HTTPS_REST'],
    env: 'MTI6_KARI_SIIS_API_KEY', attribution: 'commercial licence', note: 'SI Imaging ordering' }),
  paid({ id: 'ghgsat', name: 'GHGSat methane', operator: 'GHGSat, Canada',
    category: 'OPTICAL', coverage: 'targeted industrial sites ~25m',
    cadence: 'dated scenes ~24h delivery', transports: ['HTTPS_REST'],
    env: 'MTI6_GHGSAT_API_KEY', attribution: 'commercial', note: 'Quote/contract' }),
  paid({ id: 'spire', name: 'Spire LEMUR RF/weather', operator: 'Spire, USA',
    category: 'LIVE_FEED', coverage: 'global GNSS-RO/ADS-B/RF, not imagery',
    cadence: 'sub-hourly claims', transports: ['HTTPS_REST', 'S3_HTTPS'],
    env: 'MTI6_SPIRE_API_KEY', attribution: 'commercial', note: 'Subscription quote' }),
  paid({ id: 'synspective-iqps', name: 'Synspective StriX + iQPS QPS-SAR', operator: 'Japan',
    category: 'SAR', coverage: 'global tasked X-SAR ~46cm spotlight',
    cadence: 'dated scenes', transports: ['HTTPS_REST'],
    env: 'MTI6_SYNSPECTIVE_API_KEY', attribution: 'commercial licence', note: 'Quote only' }),
  paid({ id: 'pixxel', name: 'Pixxel Firefly hyperspectral', operator: 'Pixxel, India/USA',
    category: 'OPTICAL', coverage: 'global tasked ~5.4m hyperspectral',
    cadence: 'dated scenes', transports: ['HTTPS_REST'],
    env: 'MTI6_PIXXEL_API_KEY', attribution: 'commercial licence', note: 'Paid platform' }),

  /* ---- Tracking: positions are computed, elements dated ---- */
  P({ id: 'celestrak', name: 'CelesTrak GP elements', operator: 'CelesTrak, USA',
    category: 'TRACKING', coverage: 'global catalog TLE/OMM',
    cadence: 'elements refreshed ~2h; propagate locally SGP4',
    transports: ['HTTPS_REST'], auth: 'KEYLESS', state: 'WIRED_FREE',
    verdict: 'HAVE', attribution: 'CelesTrak / 18 SDS data',
    note: 'Keyless feed wired; cache hours, never poll per second' }),
  P({ id: 'wheretheiss', name: 'WhereTheISS', operator: 'WhereTheISS',
    category: 'TRACKING', coverage: 'ISS position', cadence: 'seconds',
    transports: ['HTTPS_REST'], auth: 'KEYLESS', state: 'WIRED_FREE',
    verdict: 'HAVE', attribution: 'WhereTheISS public API',
    note: 'Wired keyless feed; cross-check, not authority' }),
  P({ id: 'space-track', name: 'Space-Track.org', operator: 'US Space Force 18 SDS',
    category: 'TRACKING', coverage: 'authoritative global catalog',
    cadence: 'GP refreshed hours', transports: ['HTTPS_REST'],
    auth: 'FREE_ACCOUNT', env: 'MTI6_SPACETRACK_USERNAME',
    attribution: 'US Government terms, cite',
    note: 'Free account approval; credentials server-side only, CelesTrak first' }),
  P({ id: 'n2yo', name: 'N2YO positions/passes', operator: 'N2YO',
    category: 'TRACKING', coverage: 'global per-satellite positions/passes',
    cadence: 'seconds, rate-limited', transports: ['HTTPS_REST'],
    auth: 'FREE_KEY', env: 'MTI6_N2YO_API_KEY', attribution: 'N2YO terms',
    note: 'Free key, paste box exists; key in URL so gateway-only, never browser' }),
  P({ id: 'satnogs', name: 'SatNOGS DB + observations', operator: 'Libre Space Foundation',
    category: 'TRACKING', coverage: 'open satellite/transmitter catalog, ground stations',
    cadence: 'catalog + scheduled observations', transports: ['HTTPS_REST'],
    auth: 'KEYLESS', attribution: 'SatNOGS open data',
    note: 'Keyless API; radio observations are recordings, not imagery' }),

  /* ---- Live feeds that move on the map ---- */
  P({ id: 'adsb-lol', name: 'adsb.lol aircraft', operator: 'adsb.lol community',
    category: 'LIVE_FEED', coverage: 'global receiver coverage, gaps named',
    cadence: 'seconds', transports: ['HTTPS_REST'], auth: 'KEYLESS',
    state: 'WIRED_FREE', verdict: 'HAVE', attribution: 'adsb.lol',
    note: 'Earth registry LIVE; CORS not enabled so gateway leg; receiver gaps = NO_DATA' }),
  P({ id: 'opensky', name: 'OpenSky Network aircraft', operator: 'OpenSky, Switzerland',
    category: 'LIVE_FEED', coverage: 'global ADS-B', cadence: '10s anonymous limited',
    transports: ['HTTPS_REST'], auth: 'FREE_ACCOUNT',
    env: 'MTI6_OPENSKY_USERNAME', attribution: 'OpenSky terms',
    note: 'Anonymous rate-limited; account raises limits' }),
  P({ id: 'digitraffic-ais', name: 'Digitraffic AIS ships', operator: 'Fintraffic, Finland',
    category: 'LIVE_FEED', coverage: 'Baltic/Finland waters', cadence: 'seconds',
    transports: ['MQTT', 'HTTPS_REST'], auth: 'KEYLESS',
    state: 'WIRED_FREE', verdict: 'HAVE', attribution: 'CC BY 4.0 Fintraffic',
    note: 'MQTT-over-WebSocket + REST; regional, NO_DATA elsewhere' }),
  P({ id: 'aisstream', name: 'AISStream ships', operator: 'AISStream',
    category: 'LIVE_FEED', coverage: 'global AIS was key-gated', cadence: 'seconds',
    transports: ['WEBSOCKET'], auth: 'FREE_KEY', env: 'MTI6_AISSTREAM_API_KEY',
    state: 'DEAD', verdict: 'PARK', attribution: 'provider terms',
    note: 'DEAD: shutting down 2026-12-31, DO NOT GET; Digitraffic is ship leg' }),
  P({ id: 'rainviewer', name: 'RainViewer radar', operator: 'RainViewer',
    category: 'LIVE_FEED', coverage: 'global radar mosaic where radars exist',
    cadence: '~10 min frames, past 2h', transports: ['HTTPS_TILES_XYZ', 'HTTPS_REST'],
    auth: 'KEYLESS', attribution: 'RainViewer',
    note: 'Keyless tiles max zoom 7; free nowcast/satellite IR ended 2026-01-01, frames dated' }),
  park({ id: 'blitzortung', name: 'Blitzortung lightning', operator: 'Blitzortung community',
    category: 'LIVE_FEED', coverage: 'global lightning network', cadence: 'seconds',
    transports: ['WEBSOCKET'], auth: 'UNVERIFIED', attribution: 'Blitzortung terms',
    note: 'Terms restrict reuse; verify licence before wiring, GLM first' }),
  P({ id: 'windy-webcams', name: 'Windy Webcams discovery', operator: 'Windy',
    category: 'LIVE_FEED', coverage: 'global camera catalog, varies by country',
    cadence: 'camera-dependent', transports: ['HTTPS_REST', 'HLS_DASH'],
    auth: 'FREE_KEY', env: 'MTI6_WINDY_API_KEY', attribution: 'Windy + camera owners',
    note: 'Discovery only; stream only where owner licence allows embed' }),
  P({ id: 'youtube-embeds', name: 'Official YouTube live embeds (ISS/agencies)', operator: 'YouTube',
    category: 'LIVE_FEED', coverage: 'agency/city streams where published',
    cadence: 'live video when stream up', transports: ['EMBED_IFRAME', 'HTTPS_REST'],
    auth: 'KEYLESS', env: 'MTI6_YOUTUBE_API_KEY', attribution: 'channel owners',
    note: 'Official embeds only, no scraping; Data API key only for search' }),
  P({ id: 'nasa-iss-live', name: 'NASA ISS live video (official stream)', operator: 'NASA, USA',
    category: 'LIVE_FEED', coverage: 'ISS external/internal views, Earth below',
    cadence: 'live video when stream up; black=night, blue=handover',
    transports: ['EMBED_IFRAME'], auth: 'KEYLESS',
    state: 'WIRED_FREE', verdict: 'HAVE', attribution: 'NASA',
    note: 'Tap-to-load nocookie embed in Settings Live Video panel, verified 2026-12-26; UNMEASURED until playing, fallback nasa.gov/live' }),
  P({ id: 'gtfs-rt', name: 'GTFS-RT transit (Mobility Database)', operator: 'agencies worldwide',
    category: 'LIVE_FEED', coverage: 'cities that publish feeds', cadence: '~30s',
    transports: ['HTTPS_REST'], auth: 'KEYLESS', attribution: 'per-agency',
    note: 'Protobuf over HTTPS; schedule-only labelled, never animated as live' }),

  /* ---- GNSS: device wireless, no API ---- */
  P({ id: 'gnss', name: 'GNSS GPS/Galileo/GLONASS/BeiDou/NavIC/QZSS', operator: 'USA/EU/Russia/China/India/Japan',
    category: 'GNSS', coverage: 'global/regional positioning',
    cadence: 'seconds on device', transports: ['WIRELESS_DEVICE'], auth: 'DEVICE',
    attribution: 'constellation operators',
    note: 'Phone chip receives directly; browser Geolocation owner-tap only, no tracking' }),
];

export const satProvider = (id: string) =>
  SAT_PROVIDERS.find((p) => p.id === id) ?? null;

export const satCounts = () => ({
  total: SAT_PROVIDERS.length,
  wiredFree: SAT_PROVIDERS.filter((p) => p.state === 'WIRED_FREE').length,
  keyStored: SAT_PROVIDERS.filter((p) => p.state === 'KEY_STORED_NOT_CONNECTED').length,
  notConnected: SAT_PROVIDERS.filter((p) => p.state === 'NOT_CONNECTED').length,
  skipPaid: SAT_PROVIDERS.filter((p) => p.state === 'SKIP_PAID').length,
  park: SAT_PROVIDERS.filter((p) => p.state === 'PARK_VERIFY').length,
  dead: SAT_PROVIDERS.filter((p) => p.state === 'DEAD').length,
  keyless: SAT_PROVIDERS.filter((p) => p.auth === 'KEYLESS').length,
  geoRing: SAT_PROVIDERS.filter((p) => p.category === 'GEO_WEATHER').length,
});

/* GEO sector by longitude: nearest operational ring satellite.
 * Boundaries follow the GIBS/EUMETView sector split. */
export interface GeoSector { providerId: string; sector: string; lonRange: [number, number]; }
export const GEO_SECTORS: GeoSector[] = [
  { providerId: 'goes-west', sector: 'GOES-West', lonRange: [-180, -106] },
  { providerId: 'goes-east', sector: 'GOES-East', lonRange: [-106, -37.5] },
  { providerId: 'meteosat-0', sector: 'Meteosat 0', lonRange: [-37.5, 22.75] },
  { providerId: 'meteosat-iodc', sector: 'Meteosat IODC', lonRange: [22.75, 93.1] },
  { providerId: 'himawari', sector: 'Himawari', lonRange: [93.1, 180] },
];
export function geoSectorForLongitude(lon: number): GeoSector {
  const l = ((lon + 540) % 360) - 180;
  return GEO_SECTORS.find((s) => l >= s.lonRange[0] && l < s.lonRange[1])
    ?? GEO_SECTORS[GEO_SECTORS.length - 1];
}

/* Pure request planners: build the request, never send it.
 * Sending stays with existing gateway/viewer legs + owner tap. */
export const gibsTileUrl = (layer: string, date: string, z: number, y: number, x: number) =>
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer}/default/${date}/GoogleMapsCompatible_Level7/${z}/${y}/${x}.png`;
export const celestrakGpUrl = (group: string) =>
  `https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(group)}&FORMAT=json`;
export interface StacSearchPlan { url: string; method: 'POST'; body: Record<string, unknown>; auth: string; }
export function stacSearchPlan(
  catalog: 'cdse' | 'planetary-computer' | 'earth-search',
  collection: string, bbox: [number, number, number, number],
  datetime: string, limit = 10,
): StacSearchPlan {
  const url = catalog === 'cdse'
    ? 'https://stac.dataspace.copernicus.eu/v1/search'
    : catalog === 'planetary-computer'
      ? 'https://planetarycomputer.microsoft.com/api/stac/v1/search'
      : 'https://earth-search.aws.element84.com/v1/search';
  return { url, method: 'POST',
    body: { collections: [collection], bbox, datetime, limit },
    auth: catalog === 'cdse' ? 'search keyless-limited; download OAuth free account'
      : 'keyless search; asset signing keyless short-lived' };
}

/* What a place gets, honestly, in Free-Roam/Drone/Map. */
export interface SatStackLeg { layer: string; providerId: string; truth: string; }
export function planSatelliteStack(lon: number): SatStackLeg[] {
  const geo = geoSectorForLongitude(lon);
  return [
    { layer: 'photoreal dated ground', providerId: 'cesium-ion',
      truth: 'KEY_STORED preview-only, ULTRA tap, dated tiles never live' },
    { layer: 'dated aerial fallback', providerId: 'esri-imagery',
      truth: 'WIRED_FREE dated mosaic' },
    { layer: 'near-live sky/weather', providerId: geo.providerId,
      truth: `${geo.sector} stills every ~10-15 min, dated, not video` },
    { layer: 'freshest free scene', providerId: 'sentinel-cdse',
      truth: 'dated scene days old, cloud-dependent, NOT_CONNECTED until account+test' },
    { layer: 'satellites overhead', providerId: 'celestrak',
      truth: 'elements ~2h old, positions computed locally' },
    { layer: 'planes/ships/cameras', providerId: 'adsb-lol',
      truth: 'live where receivers/cameras exist, NO_DATA in gaps' },
  ];
}

export const SAT_CAN_EXECUTE = false as const;

export function satCensusViolations(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const p of SAT_PROVIDERS) {
    if (ids.has(p.id)) v.push(`duplicate:${p.id}`);
    ids.add(p.id);
    if (!p.attribution || !p.coverage || !p.cadence) v.push(`thin:${p.id}`);
    if (p.auth === 'PAID' && p.verdict !== 'SKIP_PAID' && p.state !== 'PARK_VERIFY')
      v.push(`paid-not-skipped:${p.id}`);
    if ((p.auth === 'FREE_KEY' || p.auth === 'OAUTH') && !p.env)
      v.push(`key-without-env-name:${p.id}`);
    if (p.env && !/^MTI6_[A-Z0-9_]+$/.test(p.env)) v.push(`env-name:${p.id}`);
    if (p.category !== 'LIVE_FEED' && p.category !== 'TRACKING' && !p.datedNotLive)
      v.push(`imagery-claimed-live:${p.id}`);
    if (p.state === 'WIRED_FREE' && p.auth !== 'KEYLESS')
      v.push(`wired-free-but-keyed:${p.id}`);
  }
  const c = satCounts();
  if (c.wiredFree + c.keyStored + c.notConnected + c.skipPaid + c.park + c.dead !== c.total)
    v.push('counts-do-not-sum');
  return v;
}
