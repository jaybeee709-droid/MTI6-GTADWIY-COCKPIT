import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import {
  TIER1_PROVIDERS,
  TIER2_PROVIDERS,
  TIER3_PROVIDERS,
  TIER4_PROVIDERS,
  TIER5_PROVIDERS,
  TIER6_PROVIDERS,
  TIER7_PROVIDERS,
  TIER8_PROVIDERS,
  TIER9_PROVIDERS,
  TIER10_PROVIDERS,
  TIER11_PROVIDERS,
  TIER12_PROVIDERS,
  TIER13_PROVIDERS,
  TIER14_PROVIDERS,
  KEYED_SEAMS,
  fetchAirQuality,
  fetchBeefyVaults,
  fetchBlockchairStats,
  fetchBlockscoutStats,
  fetchElevation,
  fetchEonetEvents,
  fetchFlood,
  fetchGeocode,
  fetchKpIndex,
  fetchMarine,
  fetchMempoolFees,
  fetchTreasuryDebt,
  fetchBlsLatest,
  fetchWorldBankGdp,
  fetchRipeNetworkInfo,
  fetchTideLevel,
  fetchSunTimes,
  fetchGbifOccurrences,
  fetchCrossrefWorks,
  fetchWikipediaPageviews,
  fetchINaturalistNear,
  fetchOpenFoodFactsProduct,
  fetchInternetArchiveSearch,
  fetchOpenLibrarySearch,
  fetchStellarLedger,
  fetchHederaSupply,
  fetchGleifSearch,
  fetchNwsAlerts,
  fetchNextHolidays,
  fetchWikidataSearch,
  fetchPubMedSearch,
  fetchFdaEnforcement,
  fetchStackExchangeSearch,
  fetchDevArticles,
  fetchHdxDatasets,
  fetchEurostatUnemployment,
  fetchFemaDeclarations,
  fetchCarbonIntensity,
  fetchClinicalTrialsSearch,
  fetchFederalRegisterSearch,
  fetchTflTubeStatus,
  fetchLidoStethApr,
  fetchAptosLedger,
  fetchNpmDownloads,
  fetchRorSearch,
  fetchPubChemCompound,
  fetchNasaImageSearch,
  fetchNasaPowerDaily,
  fetchNearStatus,
  fetchCosmosNodeInfo,
  fetchEuropePmcSearch,
  fetchDataCiteSearch,
  fetchDnsLookup,
  fetchRdapDomain,
  fetchAlgorandStatus,
  fetchArweaveInfo,
  fetchUniProtSearch,
  fetchHnSearch,
  fetchClevelandSearch,
  fetchIssPosition,
  fetchPostalLookup,
  fetchGithubRepoSearch,
  fetchHfModelSearch,
  fetchMastodonTrends,
  fetchRainViewerFrames,
  fetchKaspaBlockdag,
  fetchTezosHead,
  fetchMultiversxStats,
  fetchPythFeedCatalogue,
  fetchDeribitIndex,
  fetchDoajArticleSearch,
  fetchMlbTeams,
  fetchSeismicEvents,
  fetchMbtaAlerts,
  fetchMarineAisSummary,
  fetchStacksStatus,
  fetchXrplServerInfo,
  fetchEnsemblGene,
  fetchBrightSkyWeather,
  fetchSwissStationboard,
  fetchTonMasterchainInfo,
  fetchRcsbPdbEntry,
  fetchIpWhoLookup,
  fetchEcbExrRate,
  fetchOpenAqLocationsSeam,
  fetchNasaFirmsAreaSeam,
  fetchKeyedSeamStatus,
  fmtUsd,
  type Observation,
  type BeefyVaultsValue,
  type AirQualityNow,
  type MarineNow,
  type FloodForecast,
  type EonetEvent,
  type BlockchairStats,
  type KpValue,
  type GeocodeResult,
  type ElevationValue,
  type MempoolFees,
  type BlockscoutStats,
  type TreasuryDebt,
  type BlsValue,
  type WorldBankGdp,
  type RipeNetworkInfo,
  type TideLevel,
  type SunTimes,
  type GbifOccurrences,
  type CrossrefWorks,
  type Pageviews,
  type INaturalistNear,
  type FoodProduct,
  type ArchiveSearch,
  type OpenLibrarySearch,
  type StellarLedger,
  type HederaSupply,
  type GleifSearch,
  type NwsAlerts,
  type NextHolidays,
  type WikidataSearch,
  type PubMedSearch,
  type FdaEnforcement,
  type StackExchangeSearch,
  type DevArticles,
  type HdxDatasets,
  type EurostatUnemployment,
  type FemaDeclarations,
  type CarbonIntensity,
  type ClinicalTrialsSearch,
  type FederalRegisterSearch,
  type TflTubeStatus,
  type LidoStethApr,
  type AptosLedger,
  type NpmDownloads,
  type RorSearch,
  type PubChemCompound,
  type NasaImageSearch,
  type NasaPowerDaily,
  type NearStatus,
  type CosmosNodeInfo,
  type EuropePmcSearch,
  type DataCiteSearch,
  type DnsLookup,
  type RdapDomain,
  type AlgorandStatus,
  type ArweaveInfo,
  type UniProtSearch,
  type HnSearch,
  type ClevelandSearch,
  type IssPosition,
  type PostalLookup,
  type GithubRepoSearch,
  type HfModelSearch,
  type MastodonTrends,
  type RainViewerFrames,
  type KaspaBlockdag,
  type TezosHead,
  type MultiversxStats,
  type PythFeedCatalogue,
  type DeribitIndex,
  type DoajArticleSearch,
  type MlbTeams,
  type SeismicEvents,
  type MbtaAlerts,
  type MarineAisSummary,
  type StacksStatus,
  type XrplServerInfo,
  type EnsemblGene,
  type BrightSkyWeather,
  type SwissStationboard,
  type TonMasterchainInfo,
  type RcsbPdbEntry,
  type IpWhoLookup,
  type EcbExrRate,
  type SeamResult,
  type OpenAqLocationsData,
  type NasaFirmsAreaData,
  type KeyedSeamStatus,
} from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';

/* Provider-health denominator (Wave 2 C3): one LOAD measures
 * 88 observations = 85 observation legs (84 keyless providers; Blockchair
 * answers two legs, BTC + ETH) + 3 keyed-seam legs (seam
 * status, OpenAQ, NASA FIRMS). Observations, not providers —
 * never cited as the 84 keyless count or the 7 keyed seams.
 * Before the first LOAD health is UNMEASURED, never a zero count. */
const API_PANEL_OBSERVATION_DENOMINATOR = 88;

/* API TIER 1 + TIER 2 + TIER 3 + TIER 4 + TIER 5 + TIER 6 + TIER 7 + TIER 8 LIVE PANEL (2026-12-13).
 *
 * Tier 1 fetchers (Beefy, Open-Meteo Air Quality / Marine / Flood,
 * NASA EONET, Blockchair) shipped earlier as governed fetchers with
 * no UI mount; Tier 2 (NOAA SWPC Kp, Open-Meteo Geocoding /
 * Elevation, mempool.space fees, Blockscout ETH stats, Treasury
 * Debt-to-the-Penny) and Tier 3 (BLS CPI/unemployment, World
 * Bank GDP, RIPEstat, NOAA CO-OPS tides, Sunrise-Sunset, GBIF)
 * and Tier 4 (Crossref, Wikimedia pageviews, iNaturalist, Open
 * Food Facts, Internet Archive, Open Library) and Tier 5
 * (Stellar Horizon, Hedera Mirror supply, GLEIF LEI search,
 * NOAA/NWS active alerts, Nager.Date holidays, Wikidata entity
 * search) and Tier 6 (PubMed, openFDA enforcement, Stack
 * Exchange, DEV articles, HDX datasets, Eurostat unemployment)
 * and Tier 7 (FEMA disaster declarations, UK Carbon Intensity,
 * ClinicalTrials.gov, Federal Register, TfL Tube status, Lido
 * stETH APR) and Tier 8 (Aptos ledger, npm downloads, ROR,
 * PubChem, NASA Image Library, NASA POWER) land with them here
 * so all eight waves are reachable
 * on screen.
 * After a load, a measured health line counts observations by
 * governor status (LIVE / CACHED / STALE / NO_DATA) — counts
 * only, never a single health score.
 *
 * Fetch-on-demand by design: nothing is fetched on mount (Beefy's
 * payloads alone are ~500 KB), one explicit LOAD press walks the
 * governed fetchers once, and the governor TTLs dedupe repeats.
 * Every figure renders with its ProvenanceChip; a missing field is
 * UNKNOWN, a failed source is NO_DATA / STALE — never zero, never
 * invented. Observation only: nothing here prepares, signs, or
 * executes anything.
 *
 * Point-based feeds use the lat/lon inputs below (default: New
 * York City, labelled as a reference point, not the user's
 * location — no geolocation is requested). */

const UNKNOWN = 'UNKNOWN';
const num = (v: number | null, digits = 2): string =>
  v === null ? UNKNOWN : v.toLocaleString('en-US', { maximumFractionDigits: digits });

interface TierState {
  beefy: Observation<BeefyVaultsValue>;
  air: Observation<AirQualityNow>;
  marine: Observation<MarineNow>;
  flood: Observation<FloodForecast>;
  eonet: Observation<EonetEvent[]>;
  btc: Observation<BlockchairStats>;
  eth: Observation<BlockchairStats>;
  kp: Observation<KpValue>;
  geocode: Observation<GeocodeResult[]>;
  elevation: Observation<ElevationValue>;
  fees: Observation<MempoolFees>;
  blockscout: Observation<BlockscoutStats>;
  treasury: Observation<TreasuryDebt>;
  bls: Observation<BlsValue>;
  gdp: Observation<WorldBankGdp>;
  ripe: Observation<RipeNetworkInfo>;
  tide: Observation<TideLevel>;
  sun: Observation<SunTimes>;
  gbif: Observation<GbifOccurrences>;
  crossref: Observation<CrossrefWorks>;
  pageviews: Observation<Pageviews>;
  inat: Observation<INaturalistNear>;
  food: Observation<FoodProduct>;
  archive: Observation<ArchiveSearch>;
  books: Observation<OpenLibrarySearch>;
  stellar: Observation<StellarLedger>;
  hedera: Observation<HederaSupply>;
  gleif: Observation<GleifSearch>;
  nws: Observation<NwsAlerts>;
  holidays: Observation<NextHolidays>;
  wikidata: Observation<WikidataSearch>;
  pubmed: Observation<PubMedSearch>;
  fda: Observation<FdaEnforcement>;
  stack: Observation<StackExchangeSearch>;
  dev: Observation<DevArticles>;
  hdx: Observation<HdxDatasets>;
  eurostat: Observation<EurostatUnemployment>;
  fema: Observation<FemaDeclarations>;
  carbon: Observation<CarbonIntensity>;
  trials: Observation<ClinicalTrialsSearch>;
  fedreg: Observation<FederalRegisterSearch>;
  tfl: Observation<TflTubeStatus>;
  lido: Observation<LidoStethApr>;
  aptos: Observation<AptosLedger>;
  npm: Observation<NpmDownloads>;
  ror: Observation<RorSearch>;
  pubchem: Observation<PubChemCompound>;
  nasaImages: Observation<NasaImageSearch>;
  nasaPower: Observation<NasaPowerDaily>;
  near: Observation<NearStatus>;
  cosmos: Observation<CosmosNodeInfo>;
  europepmc: Observation<EuropePmcSearch>;
  datacite: Observation<DataCiteSearch>;
  dns: Observation<DnsLookup>;
  rdap: Observation<RdapDomain>;
  algorand: Observation<AlgorandStatus>;
  arweave: Observation<ArweaveInfo>;
  uniprot: Observation<UniProtSearch>;
  hn: Observation<HnSearch>;
  cleveland: Observation<ClevelandSearch>;
  iss: Observation<IssPosition>;
  postal: Observation<PostalLookup>;
  github: Observation<GithubRepoSearch>;
  hfModels: Observation<HfModelSearch>;
  mastodon: Observation<MastodonTrends>;
  rainviewer: Observation<RainViewerFrames>;
  kaspa: Observation<KaspaBlockdag>;
  tezos: Observation<TezosHead>;
  multiversx: Observation<MultiversxStats>;
  pythFeeds: Observation<PythFeedCatalogue>;
  deribit: Observation<DeribitIndex>;
  doaj: Observation<DoajArticleSearch>;
  mlb: Observation<MlbTeams>;
  seismic: Observation<SeismicEvents>;
  mbta: Observation<MbtaAlerts>;
  ais: Observation<MarineAisSummary>;
  stacks: Observation<StacksStatus>;
  xrpl: Observation<XrplServerInfo>;
  ensembl: Observation<EnsemblGene>;
  brightsky: Observation<BrightSkyWeather>;
  swiss: Observation<SwissStationboard>;
  ton: Observation<TonMasterchainInfo>;
  rcsb: Observation<RcsbPdbEntry>;
  ipwho: Observation<IpWhoLookup>;
  ecb: Observation<EcbExrRate>;
  seamStatus: Observation<KeyedSeamStatus>;
  openaqSeam: Observation<SeamResult<OpenAqLocationsData>>;
  firmsSeam: Observation<SeamResult<NasaFirmsAreaData>>;
}

function Card({
  title,
  obs,
  children,
}: {
  title: string;
  obs: Observation<unknown> | null;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg bg-[#151515] px-3 py-2.5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-white">{title}</span>
        {obs ? (
          <ProvenanceChip obs={obs} compact />
        ) : (
          <span className="font-mono text-[10px] text-white/50">NOT FETCHED YET</span>
        )}
      </div>
      <div className="font-mono text-[11px] leading-relaxed text-white/75">{children}</div>
    </div>
  );
}

export function ApiTierPanel() {
  const [lat, setLat] = useState('40.7128');
  const [lon, setLon] = useState('-74.0060');
  const [place, setPlace] = useState('New York');
  const [country, setCountry] = useState('USA');
  const [resource, setResource] = useState('8.8.8.8');
  const [station, setStation] = useState('8518750');
  const [topic, setTopic] = useState('bitcoin');
  const [barcode, setBarcode] = useState('3017620422003');
  const [entity, setEntity] = useState('Coinbase');
  const [alertArea, setAlertArea] = useState('NY');
  const [holidayCountry, setHolidayCountry] = useState('US');
  const [pkg, setPkg] = useState('react');
  const [org, setOrg] = useState('Harvard University');
  const [compound, setCompound] = useState('aspirin');
  const [domain, setDomain] = useState('example.com');
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<TierState | null>(null);

  const load = async () => {
    const la = Number.parseFloat(lat);
    const lo = Number.parseFloat(lon);
    const pointOk = Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
    setLoading(true);
    try {
      const [beefy, air, marine, flood, eonet, btc, eth, kp, geocode, elevation, fees, blockscout, treasury, bls, gdp, ripe, tide, sun, gbif, crossref, pageviews, inat, food, archive, books, stellar, hedera, gleif, nws, holidays, wikidata, pubmed, fda, stack, dev, hdx, eurostat, fema, carbon, trials, fedreg, tfl, lido, aptos, npm, ror, pubchem, nasaImages, nasaPower, near, cosmos, europepmc, datacite, dns, rdap, algorand, arweave, uniprot, hn, cleveland, iss, postal, github, hfModels, mastodon, rainviewer, kaspa, tezos, multiversx, pythFeeds, deribit, doaj, mlb, seismic, mbta, ais, stacks, xrpl, ensembl, brightsky, swiss, ton, rcsb, ipwho, ecb, seamStatus, openaqSeam, firmsSeam] =
        await Promise.all([
          fetchBeefyVaults(),
          pointOk ? fetchAirQuality(la, lo) : Promise.resolve(null),
          pointOk ? fetchMarine(la, lo) : Promise.resolve(null),
          pointOk ? fetchFlood(la, lo) : Promise.resolve(null),
          fetchEonetEvents(10),
          fetchBlockchairStats('bitcoin'),
          fetchBlockchairStats('ethereum'),
          fetchKpIndex(),
          fetchGeocode(place || 'New York'),
          pointOk ? fetchElevation(la, lo) : Promise.resolve(null),
          fetchMempoolFees(),
          fetchBlockscoutStats(),
          fetchTreasuryDebt(),
          fetchBlsLatest(),
          fetchWorldBankGdp(country || 'USA'),
          fetchRipeNetworkInfo(resource || '8.8.8.8'),
          fetchTideLevel(station || '8518750'),
          pointOk ? fetchSunTimes(la, lo) : Promise.resolve(null),
          pointOk ? fetchGbifOccurrences(la, lo) : Promise.resolve(null),
          fetchCrossrefWorks(topic || 'bitcoin'),
          fetchWikipediaPageviews(topic || 'Bitcoin'),
          pointOk ? fetchINaturalistNear(la, lo) : Promise.resolve(null),
          fetchOpenFoodFactsProduct(barcode || '3017620422003'),
          fetchInternetArchiveSearch(topic || 'bitcoin'),
          fetchOpenLibrarySearch(topic || 'bitcoin'),
          fetchStellarLedger(),
          fetchHederaSupply(),
          fetchGleifSearch(entity || 'Coinbase'),
          fetchNwsAlerts(alertArea || 'NY'),
          fetchNextHolidays(holidayCountry || 'US'),
          fetchWikidataSearch(topic || 'bitcoin'),
          fetchPubMedSearch(topic || 'bitcoin'),
          fetchFdaEnforcement(),
          fetchStackExchangeSearch(topic || 'bitcoin'),
          fetchDevArticles(topic || 'bitcoin'),
          fetchHdxDatasets('population'),
          fetchEurostatUnemployment('DE'),
          fetchFemaDeclarations(),
          fetchCarbonIntensity(),
          fetchClinicalTrialsSearch(topic || 'bitcoin'),
          fetchFederalRegisterSearch(topic || 'bitcoin'),
          fetchTflTubeStatus(),
          fetchLidoStethApr(),
          fetchAptosLedger(),
          fetchNpmDownloads(pkg || 'react'),
          fetchRorSearch(org || 'Harvard University'),
          fetchPubChemCompound(compound || 'aspirin'),
          fetchNasaImageSearch(topic || 'moon'),
          pointOk ? fetchNasaPowerDaily(la, lo) : Promise.resolve(null),
          fetchNearStatus(),
          fetchCosmosNodeInfo(),
          fetchEuropePmcSearch(topic || 'bitcoin'),
          fetchDataCiteSearch(topic || 'bitcoin'),
          fetchDnsLookup(domain || 'example.com', 'A'),
          fetchRdapDomain(domain || 'example.com'),
          fetchAlgorandStatus(),
          fetchArweaveInfo(),
          fetchUniProtSearch(topic || 'insulin'),
          fetchHnSearch(topic || 'bitcoin'),
          fetchClevelandSearch(topic || 'monet'),
          fetchIssPosition(),
          fetchPostalLookup(),
          fetchGithubRepoSearch(topic || 'bitcoin'),
          fetchHfModelSearch(topic || 'llama'),
          fetchMastodonTrends(),
          fetchRainViewerFrames(),
          fetchKaspaBlockdag(),
          fetchTezosHead(),
          fetchMultiversxStats(),
          fetchPythFeedCatalogue(topic || 'BTC'),
          fetchDeribitIndex(),
          fetchDoajArticleSearch(topic || 'bitcoin'),
          fetchMlbTeams(),
          fetchSeismicEvents(),
          fetchMbtaAlerts(),
          fetchMarineAisSummary(),
          fetchStacksStatus(),
          fetchXrplServerInfo(),
          fetchEnsemblGene(),
          fetchBrightSkyWeather(),
          fetchSwissStationboard(),
          fetchTonMasterchainInfo(),
          fetchRcsbPdbEntry(),
          fetchIpWhoLookup(resource || '8.8.8.8'),
          fetchEcbExrRate(),
          fetchKeyedSeamStatus(),
          pointOk ? fetchOpenAqLocationsSeam(la, lo) : Promise.resolve(null),
          pointOk ? fetchNasaFirmsAreaSeam(Math.max(-180, lo - 2), Math.max(-90, la - 2), Math.min(180, lo + 2), Math.min(90, la + 2)) : Promise.resolve(null),
        ]);
      const noPoint = <T,>(chain: string[]): Observation<T> => ({
        value: null,
        status: 'NO_DATA',
        source: null,
        fetchedAt: null,
        chain,
        note: 'Invalid lat/lon input — nothing was fetched. Enter latitude -90..90 and longitude -180..180.',
      });
      setState({
        beefy,
        air: air ?? noPoint(['Open-Meteo Air Quality (CAMS)']),
        marine: marine ?? noPoint(['Open-Meteo Marine']),
        flood: flood ?? noPoint(['Open-Meteo Flood (GloFAS)']),
        eonet,
        btc,
        eth,
        kp,
        geocode,
        elevation: elevation ?? noPoint(['Open-Meteo Elevation']),
        fees,
        blockscout,
        treasury,
        bls,
        gdp,
        ripe,
        tide,
        sun: sun ?? noPoint(['Sunrise-Sunset.org']),
        gbif: gbif ?? noPoint(['GBIF']),
        crossref,
        pageviews,
        inat: inat ?? noPoint(['iNaturalist']),
        food,
        archive,
        books,
        stellar,
        hedera,
        gleif,
        nws,
        holidays,
        wikidata,
        pubmed,
        fda,
        stack,
        dev,
        hdx,
        eurostat,
        fema,
        carbon,
        trials,
        fedreg,
        tfl,
        lido,
        aptos,
        npm,
        ror,
        pubchem,
        nasaImages,
        nasaPower: nasaPower ?? noPoint(['NASA POWER']),
        near,
        cosmos,
        europepmc,
        datacite,
        dns,
        rdap,
        algorand,
        arweave,
        uniprot,
        hn,
        cleveland,
        iss,
        postal,
        github,
        hfModels,
        mastodon,
        rainviewer,
        kaspa,
        tezos,
        multiversx,
        pythFeeds,
        deribit,
        doaj,
        mlb,
        seismic,
        mbta,
        ais,
        stacks,
        xrpl,
        ensembl,
        brightsky,
        swiss,
        ton,
        rcsb,
        ipwho,
        ecb,
        seamStatus,
        openaqSeam: openaqSeam ?? noPoint(['MTI6 gateway openaq.locations (OpenAQ)']),
        firmsSeam: firmsSeam ?? noPoint(['MTI6 gateway nasa.firmsArea (NASA FIRMS)']),
      });
    } finally {
      setLoading(false);
    }
  };

  const s = state;
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
          <Activity className="h-4 w-4" />
          <span>KEYLESS API TIERS 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13 + 14 — LIVE</span>
        </div>
        <span className="text-[10px] font-mono text-[#B8B8B8]">
          {TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length + TIER5_PROVIDERS.length + TIER6_PROVIDERS.length + TIER7_PROVIDERS.length + TIER8_PROVIDERS.length + TIER9_PROVIDERS.length + TIER10_PROVIDERS.length + TIER11_PROVIDERS.length + TIER12_PROVIDERS.length + TIER13_PROVIDERS.length + TIER14_PROVIDERS.length} GOVERNED KEYLESS PROVIDERS · OBSERVATION ONLY
        </span>
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-white/60">
        Tier 1: Beefy · Open-Meteo Air Quality / Marine / Flood · NASA EONET · Blockchair. Tier 2:
        NOAA SWPC Kp · Open-Meteo Geocoding / Elevation · mempool.space fees · Blockscout · Treasury
        Debt-to-the-Penny. Tier 3: BLS CPI/unemployment · World Bank GDP · RIPEstat · NOAA CO-OPS
        tides · Sunrise-Sunset (attribution) · GBIF. Tier 4: Crossref · Wikimedia pageviews ·
        iNaturalist · Open Food Facts · Internet Archive · Open Library. Tier 5: Stellar Horizon ·
        Hedera Mirror supply · GLEIF LEI search · NOAA/NWS active alerts · Nager.Date holidays ·
        Wikidata entity search. Tier 6: PubMed · openFDA enforcement · Stack Exchange · DEV
        articles · HDX datasets · Eurostat unemployment. Tier 7: FEMA disaster declarations ·
        UK Carbon Intensity · ClinicalTrials.gov · Federal Register · TfL Tube status · Lido
        stETH APR (variable, as reported). Tier 8: Aptos ledger · npm downloads (usage, not
        earnings) · ROR organizations · PubChem compound · NASA Image Library · NASA POWER
        solar/temperature. Tier 9: NEAR status · Cosmos Hub node info · Europe PMC ·
        DataCite DOIs · Cloudflare DNS via gateway · Verisign RDAP (.com/.net). Tier 10: Algorand
        AlgoNode status · Arweave network info · UniProt proteins · Hacker News search ·
        Cleveland Museum Open Access · ISS position. Tier 11: Zippopotam postal lookup · GitHub repo search · Hugging Face models · Mastodon trending tags · RainViewer radar frames · Kaspa blockDAG. Tier 12: TzKT Tezos head · MultiversX stats · Pyth feed catalogue · Deribit BTC index · DOAJ articles · MLB teams. Tier 13: EMSC SeismicPortal events · MBTA alerts · Digitraffic marine AIS summary · Stacks Hiro status · XRPL server_info · Ensembl gene lookup. Tier 14: Bright Sky weather (DWD, Berlin reference) · Swiss stationboard (Zürich HB) · TON masterchain · RCSB PDB entry · ipwho.is explicit-IP lookup (entered IP only, never your own) · ECB euro reference rate. Nothing fetches until LOAD is pressed; point feeds use the reference
        point below (default New York City — not your location, no geolocation requested). Missing
        fields are UNKNOWN, failed sources NO_DATA — never zero.
      </p>
      <div className="flex flex-wrap items-end gap-2 font-mono text-[11px] text-white/70">
        <label className="space-y-1">
          <span className="block text-white/60">LAT</span>
          <input value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal"
            className="w-24 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">LON</span>
          <input value={lon} onChange={(e) => setLon(e.target.value)} inputMode="decimal"
            className="w-24 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">PLACE (GEOCODING)</span>
          <input value={place} onChange={(e) => setPlace(e.target.value)}
            className="w-40 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">COUNTRY ISO3 (GDP)</span>
          <input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={3}
            className="w-20 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">IP / HOST (RIPESTAT + IPWHO EXPLICIT IP)</span>
          <input value={resource} onChange={(e) => setResource(e.target.value)}
            className="w-32 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">TIDE STATION (CO-OPS)</span>
          <input value={station} onChange={(e) => setStation(e.target.value)} inputMode="numeric" maxLength={7}
            className="w-24 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">TOPIC (TIER 4 SEARCH)</span>
          <input value={topic} onChange={(e) => setTopic(e.target.value)}
            className="w-36 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">BARCODE (OPEN FOOD FACTS)</span>
          <input value={barcode} onChange={(e) => setBarcode(e.target.value)} inputMode="numeric" maxLength={14}
            className="w-36 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">ENTITY NAME (GLEIF LEI)</span>
          <input value={entity} onChange={(e) => setEntity(e.target.value)}
            className="w-36 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">ALERT AREA (NWS STATE)</span>
          <input value={alertArea} onChange={(e) => setAlertArea(e.target.value)} maxLength={2}
            className="w-20 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">HOLIDAY COUNTRY ISO2</span>
          <input value={holidayCountry} onChange={(e) => setHolidayCountry(e.target.value)} maxLength={2}
            className="w-20 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">PACKAGE (NPM)</span>
          <input value={pkg} onChange={(e) => setPkg(e.target.value)}
            className="w-32 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">ORGANIZATION (ROR)</span>
          <input value={org} onChange={(e) => setOrg(e.target.value)}
            className="w-44 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">COMPOUND (PUBCHEM)</span>
          <input value={compound} onChange={(e) => setCompound(e.target.value)}
            className="w-32 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <label className="space-y-1">
          <span className="block text-white/60">DOMAIN (DNS + RDAP .COM/.NET)</span>
          <input value={domain} onChange={(e) => setDomain(e.target.value)}
            className="w-40 rounded border border-white/15 bg-[#151515] px-2 py-1 text-white" />
        </label>
        <button type="button" onClick={load} disabled={loading}
          className="rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 px-3 py-1.5 text-[#00B7FF] disabled:opacity-50">
          {loading ? 'LOADING…' : s ? 'REFRESH (GOVERNED TTL)' : 'LOAD LIVE'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        <Card title="BEEFY VAULTS (APY × TVL)" obs={s?.beefy ?? null}>
          {s?.beefy.value ? (
            <>
              <div>{s.beefy.value.rows.length} shown · {s.beefy.value.excludedGarbageApy} of {s.beefy.value.apyEntries} APY entries excluded as garbage · vault status UNKNOWN</div>
              {s.beefy.value.rows.slice(0, 5).map((r) => (
                <div key={r.vaultId}>
                  {r.vaultId} · APY {num(r.apyPercent)}% · TVL {r.tvlUsd === null ? UNKNOWN : fmtUsd(r.tvlUsd)} · chain {r.chainId ?? UNKNOWN}
                </div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="AIR QUALITY (CAMS)" obs={s?.air ?? null}>
          {s?.air.value
            ? <>PM2.5 {num(s.air.value.pm25, 1)} µg/m³ · PM10 {num(s.air.value.pm10, 1)} · US AQI {num(s.air.value.usAqi, 0)} · EU AQI {num(s.air.value.europeanAqi, 0)} · observed {s.air.value.observedAt ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MARINE" obs={s?.marine ?? null}>
          {s?.marine.value
            ? <>Wave {num(s.marine.value.waveHeightM)} m · period {num(s.marine.value.wavePeriodS, 1)} s · SST {num(s.marine.value.seaSurfaceTempC, 1)} °C · observed {s.marine.value.observedAt ?? UNKNOWN} · not for navigation</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="FLOOD / RIVER DISCHARGE (GloFAS)" obs={s?.flood ?? null}>
          {s?.flood.value
            ? s.flood.value.days.slice(0, 3).map((d) => (
                <div key={d.date}>{d.date} · {num(d.riverDischargeM3s, 1)} m³/s (max {num(d.riverDischargeMaxM3s, 1)})</div>
              ))
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NASA EONET EVENTS" obs={s?.eonet ?? null}>
          {s?.eonet.value ? (
            s.eonet.value.length === 0 ? 'Source answered: no open events in this window.' :
            s.eonet.value.slice(0, 5).map((e) => (
              <div key={e.id}>{e.title} · {e.categories.join(', ') || UNKNOWN} · {e.latestAt ?? UNKNOWN}</div>
            ))
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="BLOCKCHAIR CHAIN STATS" obs={s?.btc ?? null}>
          {s?.btc.value || s?.eth.value ? (
            <>
              {s?.btc.value && <div>BTC height {num(s.btc.value.bestBlockHeight, 0)} · mempool {num(s.btc.value.mempoolTransactions, 0)} tx · {s.btc.value.bestBlockTime ?? UNKNOWN} UTC</div>}
              {s?.eth.value && <div>ETH height {num(s.eth.value.bestBlockHeight, 0)} · mempool {num(s.eth.value.mempoolTransactions, 0)} tx · {s.eth.value.bestBlockTime ?? UNKNOWN} UTC</div>}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NOAA SWPC PLANETARY Kp" obs={s?.kp ?? null}>
          {s?.kp.value
            ? <>Kp {num(s.kp.value.latest.kp)} · observed {s.kp.value.latest.observedAt ?? UNKNOWN} UTC · stations {num(s.kp.value.latest.stationCount, 0)}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="GEOCODING (GEONAMES)" obs={s?.geocode ?? null}>
          {s?.geocode.value ? (
            s.geocode.value.length === 0 ? 'Source answered: no match for that place name.' :
            s.geocode.value.slice(0, 5).map((g, i) => (
              <div key={`${g.id ?? g.name}-${i}`}>{g.name} · {num(g.lat, 4)}, {num(g.lon, 4)} · {g.admin1 ?? UNKNOWN} · {g.countryCode ?? UNKNOWN} · {g.timezone ?? UNKNOWN}</div>
            ))
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="ELEVATION" obs={s?.elevation ?? null}>
          {s?.elevation.value
            ? <>{num(s.elevation.value.elevationM, 1)} m at {s.elevation.value.lat}, {s.elevation.value.lon} (modelled, not surveyed)</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="BITCOIN FEES (MEMPOOL.SPACE)" obs={s?.fees ?? null}>
          {s?.fees.value
            ? <>Fastest {num(s.fees.value.fastestFee, 0)} · 30m {num(s.fees.value.halfHourFee, 0)} · 1h {num(s.fees.value.hourFee, 0)} · economy {num(s.fees.value.economyFee, 0)} sat/vB · read-only, nothing broadcast</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="BLOCKSCOUT ETHEREUM STATS" obs={s?.blockscout ?? null}>
          {s?.blockscout.value
            ? <>Gas slow {num(s.blockscout.value.gasSlowGwei)} / avg {num(s.blockscout.value.gasAverageGwei)} / fast {num(s.blockscout.value.gasFastGwei)} gwei · blocks {s.blockscout.value.totalBlocksRaw ?? UNKNOWN} · tx today {s.blockscout.value.transactionsTodayRaw ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="TREASURY DEBT TO THE PENNY" obs={s?.treasury ?? null}>
          {s?.treasury.value
            ? <>Total public debt ${s.treasury.value.totalPublicDebtRaw ?? UNKNOWN} · held by public ${s.treasury.value.debtHeldByPublicRaw ?? UNKNOWN} · record {s.treasury.value.recordDate ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="BLS CPI + UNEMPLOYMENT" obs={s?.bls ?? null}>
          {s?.bls.value
            ? <>CPI {num(s.bls.value.cpi?.value ?? null, 3)} ({s.bls.value.cpi?.periodName ?? UNKNOWN} {s.bls.value.cpi?.year ?? UNKNOWN}) · unemployment {num(s.bls.value.unemployment?.value ?? null, 1)}% ({s.bls.value.unemployment?.periodName ?? UNKNOWN} {s.bls.value.unemployment?.year ?? UNKNOWN})</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="WORLD BANK GDP" obs={s?.gdp ?? null}>
          {s?.gdp.value
            ? <>{s.gdp.value.countryName ?? s.gdp.value.countryIso3} GDP {s.gdp.value.gdpUsd === null ? UNKNOWN : fmtUsd(s.gdp.value.gdpUsd)} · latest reported year {s.gdp.value.year ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="RIPESTAT NETWORK-INFO" obs={s?.ripe ?? null}>
          {s?.ripe.value
            ? <>{s.ripe.value.resource} · AS{s.ripe.value.asns.join(', AS') || UNKNOWN} · prefix {s.ripe.value.prefix ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NOAA CO-OPS TIDE LEVEL" obs={s?.tide ?? null}>
          {s?.tide.value
            ? <>{s.tide.value.stationName ?? s.tide.value.stationId} · {num(s.tide.value.waterLevelFt)} ft MLLW · observed {s.tide.value.observedAt ?? UNKNOWN} GMT · quality {s.tide.value.quality ?? UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="SUN TIMES (SUNRISE-SUNSET.ORG)" obs={s?.sun ?? null}>
          {s?.sun.value
            ? <>Sunrise {s.sun.value.sunriseUtc ?? UNKNOWN} · sunset {s.sun.value.sunsetUtc ?? UNKNOWN} · day length {s.sun.value.dayLengthSeconds === null ? UNKNOWN : `${Math.floor(s.sun.value.dayLengthSeconds / 3600)}h ${Math.floor((s.sun.value.dayLengthSeconds % 3600) / 60)}m`}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="GBIF OCCURRENCES WITHIN 5 KM" obs={s?.gbif ?? null}>
          {s?.gbif.value ? (
            <>
              <div>{s.gbif.value.reportedCount === null ? UNKNOWN : s.gbif.value.reportedCount.toLocaleString('en-US')} records reported by GBIF · historical observations, not live presence · coordinates not carried</div>
              {s.gbif.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.key ?? i}>{r.scientificName ?? UNKNOWN} · {r.eventDate ?? UNKNOWN} · {r.basisOfRecord ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="CROSSREF SCHOLARLY WORKS" obs={s?.crossref ?? null}>
          {s?.crossref.value ? (
            <>
              <div>{s.crossref.value.reportedTotal === null ? UNKNOWN : s.crossref.value.reportedTotal.toLocaleString('en-US')} works reported for “{s.crossref.value.query}”</div>
              {s.crossref.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.doi ?? i}>{r.title ?? UNKNOWN} · {r.year ?? UNKNOWN} · {r.doi ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="WIKIPEDIA PAGEVIEWS (WIKIMEDIA)" obs={s?.pageviews ?? null}>
          {s?.pageviews.value
            ? <>{s.pageviews.value.article} · {num(s.pageviews.value.windowViews, 0)} views over {s.pageviews.value.daysReported} reported days · latest {s.pageviews.value.latestDay ?? UNKNOWN}: {num(s.pageviews.value.latestDayViews, 0)} · attention only, not a signal</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="INATURALIST OBSERVATIONS WITHIN 5 KM" obs={s?.inat ?? null}>
          {s?.inat.value ? (
            <>
              <div>{s.inat.value.reportedTotal === null ? UNKNOWN : s.inat.value.reportedTotal.toLocaleString('en-US')} observations reported by iNaturalist · community observations · observer/coords not carried</div>
              {s.inat.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.commonName ?? r.taxonName ?? UNKNOWN} · {r.observedOn ?? UNKNOWN} · {r.qualityGrade ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="OPEN FOOD FACTS PRODUCT" obs={s?.food ?? null}>
          {s?.food.value
            ? s.food.value.found
              ? <>{s.food.value.productName ?? UNKNOWN} · {s.food.value.brands ?? UNKNOWN} · {s.food.value.quantity ?? UNKNOWN} · barcode {s.food.value.barcode} · no grade shown</>
              : <>Source answered: no product record for barcode {s.food.value.barcode}.</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="INTERNET ARCHIVE SEARCH" obs={s?.archive ?? null}>
          {s?.archive.value ? (
            <>
              <div>{s.archive.value.reportedTotal === null ? UNKNOWN : s.archive.value.reportedTotal.toLocaleString('en-US')} items reported for “{s.archive.value.query}”</div>
              {s.archive.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.identifier ?? i}>{r.title ?? UNKNOWN} · {r.identifier ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="OPEN LIBRARY BOOKS" obs={s?.books ?? null}>
          {s?.books.value ? (
            <>
              <div>{s.books.value.reportedTotal === null ? UNKNOWN : s.books.value.reportedTotal.toLocaleString('en-US')} books reported for “{s.books.value.query}”</div>
              {s.books.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.title ?? UNKNOWN} · {r.firstAuthor ?? UNKNOWN} · {r.firstPublishYear ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>
        <Card title="STELLAR LATEST LEDGER (HORIZON)" obs={s?.stellar ?? null}>
          {s?.stellar.value
            ? <>Ledger {num(s.stellar.value.sequence, 0)} · closed {s.stellar.value.closedAt ?? UNKNOWN} · ok tx {num(s.stellar.value.successfulTransactions, 0)} · failed {num(s.stellar.value.failedTransactions, 0)} · ops {num(s.stellar.value.operationCount, 0)} · base fee {num(s.stellar.value.baseFeeStroops, 0)} stroops · protocol {num(s.stellar.value.protocolVersion, 0)}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="HEDERA NETWORK SUPPLY (MIRROR NODE)" obs={s?.hedera ?? null}>
          {s?.hedera.value
            ? <>Released {s.hedera.value.releasedSupplyRaw ?? UNKNOWN} tinybar · total {s.hedera.value.totalSupplyRaw ?? UNKNOWN} tinybar · raw as reported, no conversion applied</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="GLEIF LEI ENTITY SEARCH" obs={s?.gleif ?? null}>
          {s?.gleif.value ? (
            <>
              <div>{s.gleif.value.reportedTotal === null ? UNKNOWN : s.gleif.value.reportedTotal.toLocaleString('en-US')} entities reported for “{s.gleif.value.query}” · identity anchor only, not verification · street addresses not carried</div>
              {s.gleif.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.lei ?? i}>{r.legalName ?? UNKNOWN} · {r.lei ?? UNKNOWN} · {r.country ?? UNKNOWN}{r.region ? ` / ${r.region}` : ''} · {r.entityStatus ?? UNKNOWN} · reg {r.registrationStatus ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NWS ACTIVE ALERTS" obs={s?.nws ?? null}>
          {s?.nws.value ? (
            s.nws.value.activeCount === 0
              ? <>Source answered: no active alerts for {s.nws.value.area} · updated {s.nws.value.updated ?? UNKNOWN}</>
              : <>
                  <div>{s.nws.value.activeCount} active alerts reported for {s.nws.value.area} · updated {s.nws.value.updated ?? UNKNOWN} · geometry not carried</div>
                  {s.nws.value.rows.slice(0, 4).map((r, i) => (
                    <div key={i}>{r.event ?? UNKNOWN} · {r.severity ?? UNKNOWN} · {r.areaDesc ?? UNKNOWN} · expires {r.expires ?? UNKNOWN}</div>
                  ))}
                </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NEXT PUBLIC HOLIDAYS (NAGER.DATE)" obs={s?.holidays ?? null}>
          {s?.holidays.value ? (
            s.holidays.value.rows.length === 0
              ? <>Source answered: no upcoming holidays listed for {s.holidays.value.countryCode}.</>
              : s.holidays.value.rows.slice(0, 4).map((r, i) => (
                  <div key={i}>{r.date ?? UNKNOWN} · {r.name ?? UNKNOWN}{r.localName && r.localName !== r.name ? ` (${r.localName})` : ''} · {r.types.join(', ') || UNKNOWN}</div>
                ))
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="WIKIDATA ENTITY SEARCH" obs={s?.wikidata ?? null}>
          {s?.wikidata.value ? (
            s.wikidata.value.rows.length === 0
              ? <>Source answered: no entity match for “{s.wikidata.value.query}”.</>
              : s.wikidata.value.rows.slice(0, 4).map((r, i) => (
                  <div key={r.qid ?? i}>{r.label ?? UNKNOWN} · {r.qid ?? UNKNOWN} · {r.description ?? UNKNOWN}</div>
                ))
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>
<Card title="PUBMED LITERATURE (NCBI)" obs={s?.pubmed ?? null}>
          {s?.pubmed.value
            ? <>{s.pubmed.value.reportedTotal === null ? UNKNOWN : s.pubmed.value.reportedTotal.toLocaleString('en-US')} records reported for “{s.pubmed.value.query}” · recent IDs {s.pubmed.value.ids.join(', ') || UNKNOWN}</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="OPENFDA DRUG ENFORCEMENT" obs={s?.fda ?? null}>
          {s?.fda.value ? (
            <>
              <div>{s.fda.value.reportedTotal === null ? UNKNOWN : s.fda.value.reportedTotal.toLocaleString('en-US')} reports · source updated {s.fda.value.lastUpdated ?? UNKNOWN} · unvalidated, not medical advice</div>
              {s.fda.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.reportDate ?? UNKNOWN} · {r.classification ?? UNKNOWN} · {r.status ?? UNKNOWN} · {r.recallingFirm ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="STACK OVERFLOW SEARCH" obs={s?.stack ?? null}>
          {s?.stack.value ? (
            <>
              <div>Keyless quota remaining {num(s.stack.value.quotaRemaining, 0)} · asker identity not carried</div>
              {s.stack.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.title ?? UNKNOWN} · answers {num(r.answerCount, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="DEV ARTICLES BY TAG" obs={s?.dev ?? null}>
          {s?.dev.value ? (
            s.dev.value.rows.length === 0 ? 'Source answered: no articles for that tag.' :
            s.dev.value.rows.slice(0, 4).map((r, i) => (
              <div key={i}>{r.title ?? UNKNOWN} · {r.publishedAt ?? UNKNOWN} · reactions {num(r.reactions, 0)}</div>
            ))
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="HDX HUMANITARIAN DATASETS" obs={s?.hdx ?? null}>
          {s?.hdx.value ? (
            <>
              <div>{s.hdx.value.reportedTotal === null ? UNKNOWN : s.hdx.value.reportedTotal.toLocaleString('en-US')} datasets reported for “{s.hdx.value.query}”</div>
              {s.hdx.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.title ?? UNKNOWN} · {r.organization ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="EUROSTAT UNEMPLOYMENT" obs={s?.eurostat ?? null}>
          {s?.eurostat.value
            ? <>{s.eurostat.value.geoLabel ?? s.eurostat.value.geo} · {s.eurostat.value.months.map((m) => `${m.month}: ${num(m.ratePct, 1)}%`).join(' · ')} · seasonally adjusted</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="FEMA DISASTER DECLARATIONS" obs={s?.fema ?? null}>
          {s?.fema.value ? (
            <>
              <div>{s.fema.value.rows.length} distinct declarations deduped from {s.fema.value.reportedRows} designated-area rows · declaration records, not a live incident feed</div>
              {s.fema.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>DR-{num(r.disasterNumber, 0)} · {r.state ?? UNKNOWN} · {r.incidentType ?? UNKNOWN} · {r.declarationTitle ?? UNKNOWN} · {r.declarationDate?.slice(0, 10) ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="UK GRID CARBON INTENSITY (NESO)" obs={s?.carbon ?? null}>
          {s?.carbon.value
            ? <>Forecast {num(s.carbon.value.forecastGco2PerKwh, 0)} gCO₂/kWh · actual {num(s.carbon.value.actualGco2PerKwh, 0)} · index {s.carbon.value.index ?? UNKNOWN} · {s.carbon.value.from ?? UNKNOWN} to {s.carbon.value.to ?? UNKNOWN} · actual UNKNOWN until settled</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="CLINICALTRIALS.GOV STUDIES" obs={s?.trials ?? null}>
          {s?.trials.value ? (
            <>
              <div>{s.trials.value.reportedTotal === null ? UNKNOWN : s.trials.value.reportedTotal.toLocaleString('en-US')} studies reported for “{s.trials.value.query}” · registry metadata only · contacts/locations not carried</div>
              {s.trials.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.nctId ?? i}>{r.nctId ?? UNKNOWN} · {r.overallStatus ?? UNKNOWN} · {r.phases.join(', ') || UNKNOWN} · {r.title ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="FEDERAL REGISTER DOCUMENTS" obs={s?.fedreg ?? null}>
          {s?.fedreg.value ? (
            <>
              <div>{s.fedreg.value.reportedTotal === null ? UNKNOWN : s.fedreg.value.reportedTotal.toLocaleString('en-US')} documents reported for “{s.fedreg.value.query}”, newest first · metadata only, not legal advice</div>
              {s.fedreg.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.documentNumber ?? i}>{r.publicationDate ?? UNKNOWN} · {r.type ?? UNKNOWN} · {r.agencies.join(', ') || UNKNOWN} · {r.title ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="TFL TUBE LINE STATUS" obs={s?.tfl ?? null}>
          {s?.tfl.value ? (
            <>
              <div>{s.tfl.value.goodServiceLines} of {s.tfl.value.linesReported} lines report Good Service · status descriptions only, reason text not carried</div>
              {s.tfl.value.lines.filter((l) => !(l.statuses.length > 0 && l.statuses.every((x) => x === 'Good Service'))).slice(0, 4).map((l, i) => (
                <div key={i}>{l.name ?? UNKNOWN} · {l.statuses.join(', ') || UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="LIDO stETH STAKING APR" obs={s?.lido ?? null}>
          {s?.lido.value
            ? <>{s.lido.value.symbol ?? UNKNOWN} SMA APR {num(s.lido.value.smaAprPct)}% · latest daily {num(s.lido.value.latestAprPct)}% over {s.lido.value.aprPoints} points · variable as reported, not guaranteed or earned · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="APTOS MAINNET LEDGER" obs={s?.aptos ?? null}>
          {s?.aptos.value
            ? <>Chain {num(s.aptos.value.chainId, 0)} · epoch {s.aptos.value.epochRaw ?? UNKNOWN} · ledger version {s.aptos.value.ledgerVersionRaw ?? UNKNOWN} · block height {s.aptos.value.blockHeightRaw ?? UNKNOWN} · {s.aptos.value.nodeRole ?? UNKNOWN} · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NPM DOWNLOADS (LAST WEEK)" obs={s?.npm ?? null}>
          {s?.npm.value
            ? <>{s.npm.value.packageName ?? UNKNOWN} · {num(s.npm.value.downloads, 0)} downloads · {s.npm.value.start ?? UNKNOWN} to {s.npm.value.end ?? UNKNOWN} · usage count, not earnings</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="ROR ORGANIZATIONS" obs={s?.ror ?? null}>
          {s?.ror.value ? (
            <>
              <div>{s.ror.value.reportedTotal === null ? UNKNOWN : s.ror.value.reportedTotal.toLocaleString('en-US')} reported for “{s.ror.value.query}” (fuzzy) · identity anchor only · domains/coords not carried</div>
              {s.ror.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.rorId ?? i}>{r.displayName ?? UNKNOWN} · {r.city ?? UNKNOWN}, {r.country ?? UNKNOWN} · {r.status ?? UNKNOWN} · est {num(r.established, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="PUBCHEM COMPOUND" obs={s?.pubchem ?? null}>
          {s?.pubchem.value
            ? <>{s.pubchem.value.query} · CID {num(s.pubchem.value.cid, 0)} · {s.pubchem.value.molecularFormula ?? UNKNOWN} · MW {s.pubchem.value.molecularWeightRaw ?? UNKNOWN} · {s.pubchem.value.iupacName ?? UNKNOWN} · registry metadata, not medical advice</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NASA IMAGE LIBRARY" obs={s?.nasaImages ?? null}>
          {s?.nasaImages.value ? (
            <>
              <div>{s.nasaImages.value.reportedTotal === null ? UNKNOWN : s.nasaImages.value.reportedTotal.toLocaleString('en-US')} images reported for “{s.nasaImages.value.query}” · catalogue metadata only</div>
              {s.nasaImages.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.nasaId ?? i}>{r.title ?? UNKNOWN} · {r.center ?? UNKNOWN} · {r.dateCreated?.slice(0, 10) ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NASA POWER SOLAR + TEMP (DAILY)" obs={s?.nasaPower ?? null}>
          {s?.nasaPower.value ? (
            <>
              <div>Modelled at {s.nasaPower.value.lat}, {s.nasaPower.value.lon} · window ends a week ago · fill = UNKNOWN · not a yield promise</div>
              {s.nasaPower.value.days.slice(-3).map((d) => (
                <div key={d.date}>{d.date} · solar {num(d.solarKwhM2Day)} kW-hr/m²/day · T2M {num(d.temp2mC, 1)} °C</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="NEAR MAINNET STATUS" obs={s?.near ?? null}>
          {s?.near.value
            ? <>{s.near.value.chainId ?? UNKNOWN} · height {num(s.near.value.latestBlockHeight, 0)} · syncing {s.near.value.syncing === null ? UNKNOWN : String(s.near.value.syncing)} · protocol {num(s.near.value.protocolVersion, 0)} (latest {num(s.near.value.latestProtocolVersion, 0)}) · {s.near.value.latestBlockTime ?? UNKNOWN} · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="COSMOS HUB NODE INFO" obs={s?.cosmos ?? null}>
          {s?.cosmos.value
            ? <>{s.cosmos.value.network ?? UNKNOWN} · app {s.cosmos.value.appName ?? UNKNOWN} {s.cosmos.value.appVersion ?? UNKNOWN} · node {s.cosmos.value.nodeVersion ?? UNKNOWN} · p2p protocol {s.cosmos.value.p2pProtocolVersion ?? UNKNOWN} · no height claimed from node_info</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="EUROPE PMC LITERATURE" obs={s?.europepmc ?? null}>
          {s?.europepmc.value ? (
            <>
              <div>{s.europepmc.value.reportedTotal === null ? UNKNOWN : s.europepmc.value.reportedTotal.toLocaleString('en-US')} reported for “{s.europepmc.value.query}” · catalogue metadata only, not medical advice · authors not carried</div>
              {s.europepmc.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.id ?? i}>{r.title ?? UNKNOWN} · {r.journalTitle ?? UNKNOWN} · {r.pubYear ?? UNKNOWN} · cited {num(r.citedByCount, 0)} · OA {r.isOpenAccess ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="DATACITE DOIS" obs={s?.datacite ?? null}>
          {s?.datacite.value ? (
            <>
              <div>{s.datacite.value.reportedTotal === null ? UNKNOWN : s.datacite.value.reportedTotal.toLocaleString('en-US')} reported for “{s.datacite.value.query}” · creators not carried</div>
              {s.datacite.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.doi ?? i}>{r.doi ?? UNKNOWN} · {r.title ?? UNKNOWN} · {r.publisher ?? UNKNOWN} · {num(r.publicationYear, 0)} · {r.resourceType ?? UNKNOWN} · {r.state ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="DNS LOOKUP VIA GATEWAY (CLOUDFLARE DoH)" obs={s?.dns ?? null}>
          {s?.dns.value ? (
            <>
              <div>{s.dns.value.hostname} {s.dns.value.recordType} · status {num(s.dns.value.statusCode, 0)} · AD {s.dns.value.authenticatedData === null ? UNKNOWN : String(s.dns.value.authenticatedData)} · identity evidence, never verification</div>
              {s.dns.value.answers.length === 0
                ? <div>Source answered: no {s.dns.value.recordType} answers for that hostname.</div>
                : s.dns.value.answers.slice(0, 6).map((r, i) => (
                    <div key={i}>{r.name ?? UNKNOWN} · type {num(r.typeCode, 0)} · TTL {num(r.ttlSeconds, 0)}s · {r.data ?? UNKNOWN}</div>
                  ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE (gateway dns.lookup; NO_DATA until deployed).'}
        </Card>

        <Card title="RDAP DOMAIN (VERISIGN .COM/.NET)" obs={s?.rdap ?? null}>
          {s?.rdap.value
            ? <>{s.rdap.value.ldhName ?? s.rdap.value.domain} · status {s.rdap.value.status.join(', ') || UNKNOWN} · registered {s.rdap.value.registeredAt ?? UNKNOWN} · expires {s.rdap.value.expiresAt ?? UNKNOWN} · nameservers {s.rdap.value.nameservers.join(', ') || UNKNOWN} · DNSSEC {s.rdap.value.dnssecSigned === null ? UNKNOWN : String(s.rdap.value.dnssecSigned)} · contact entities not carried</>
            : 'NO_DATA — press LOAD LIVE (.com/.net only; other TLDs NO_DATA for this leg).'}
        </Card>

        <Card title="ALGORAND NODE STATUS (ALGONODE)" obs={s?.algorand ?? null}>
          {s?.algorand.value
            ? <>round {num(s.algorand.value.lastRound, 0)} · version {s.algorand.value.lastVersion ?? UNKNOWN} · next {s.algorand.value.nextVersion ?? UNKNOWN} at round {num(s.algorand.value.nextVersionRound, 0)} · stopped at unsupported {s.algorand.value.stoppedAtUnsupportedRound === null ? UNKNOWN : String(s.algorand.value.stoppedAtUnsupportedRound)} · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="ARWEAVE NETWORK INFO" obs={s?.arweave ?? null}>
          {s?.arweave.value
            ? <>{s.arweave.value.network ?? UNKNOWN} · height {num(s.arweave.value.height, 0)} · peers {num(s.arweave.value.peers, 0)} · queue {num(s.arweave.value.queueLength, 0)} · version {num(s.arweave.value.version, 0)} release {num(s.arweave.value.release, 0)} · hashes not carried</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="UNIPROT PROTEINS" obs={s?.uniprot ?? null}>
          {s?.uniprot.value ? (
            <>
              <div>reported for “{s.uniprot.value.query}” · catalogue metadata only, not medical advice · sequences not carried</div>
              {s.uniprot.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.accession ?? i}>{r.accession ?? UNKNOWN} · {r.proteinName ?? UNKNOWN} · {r.organismScientific ?? UNKNOWN} · length {num(r.sequenceLength, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="HACKER NEWS SEARCH (ALGOLIA)" obs={s?.hn ?? null}>
          {s?.hn.value ? (
            <>
              <div>{s.hn.value.reportedTotal === null ? UNKNOWN : s.hn.value.reportedTotal.toLocaleString('en-US')} stories reported for “{s.hn.value.query}” · community signal only, points as reported · authors not carried</div>
              {s.hn.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.objectId ?? i}>{r.title ?? UNKNOWN} · points {num(r.points, 0)} · comments {num(r.numComments, 0)} · {r.createdAt?.slice(0, 10) ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="CLEVELAND MUSEUM OPEN ACCESS" obs={s?.cleveland ?? null}>
          {s?.cleveland.value ? (
            <>
              <div>{s.cleveland.value.reportedTotal === null ? UNKNOWN : s.cleveland.value.reportedTotal.toLocaleString('en-US')} reported for “{s.cleveland.value.query}” · catalogue metadata only · biographies/provenance not carried</div>
              {s.cleveland.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.id ?? i}>{r.title ?? UNKNOWN} · {r.creator ?? UNKNOWN} · {r.creationDate ?? UNKNOWN} · {r.department ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="ISS POSITION" obs={s?.iss ?? null}>
          {s?.iss.value
            ? <>lat {num(s.iss.value.latitude, 3)} · lon {num(s.iss.value.longitude, 3)} · altitude {num(s.iss.value.altitudeKm, 1)} km · velocity {num(s.iss.value.velocityKmh, 0)} km/h · {s.iss.value.visibility ?? UNKNOWN} · as reported at fetch, never a prediction</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="POSTAL LOOKUP (ZIPPOPOTAM)" obs={s?.postal ?? null}>
          {s?.postal.value ? (
            <>
              <div>{s.postal.value.postCode ?? UNKNOWN} · {s.postal.value.country ?? UNKNOWN} · place catalogue only, not a verified address</div>
              {s.postal.value.places.slice(0, 4).map((r, i) => (
                <div key={i}>{r.placeName ?? UNKNOWN} · {r.state ?? UNKNOWN} · lat {num(r.latitude, 3)} · lon {num(r.longitude, 3)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="GITHUB REPO SEARCH" obs={s?.github ?? null}>
          {s?.github.value ? (
            <>
              <div>{s.github.value.reportedTotal === null ? UNKNOWN : s.github.value.reportedTotal.toLocaleString('en-US')} repos reported for “{s.github.value.query}” · catalogue metadata only, stars as reported · owner details not carried</div>
              {s.github.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.fullName ?? i}>{r.fullName ?? UNKNOWN} · {r.language ?? UNKNOWN} · stars {num(r.stars, 0)} · forks {num(r.forks, 0)} · pushed {r.pushedAt?.slice(0, 10) ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="HUGGING FACE MODELS" obs={s?.hfModels ?? null}>
          {s?.hfModels.value ? (
            <>
              <div>reported for “{s.hfModels.value.query}” · catalogue metadata only, likes/downloads as reported · trending scores not carried</div>
              {s.hfModels.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.modelId ?? i}>{r.modelId ?? UNKNOWN} · {r.pipelineTag ?? UNKNOWN} · likes {num(r.likes, 0)} · downloads {num(r.downloads, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MASTODON TRENDING TAGS" obs={s?.mastodon ?? null}>
          {s?.mastodon.value ? (
            <>
              <div>mastodon.social instance only · community signal, uses as reported · never a whole-network claim</div>
              {s.mastodon.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.name ?? i}>#{r.name ?? UNKNOWN} · latest uses {num(r.latestUses, 0)} · accounts {num(r.latestAccounts, 0)} · window uses {num(r.windowUses, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="RAINVIEWER RADAR FRAMES" obs={s?.rainviewer ?? null}>
          {s?.rainviewer.value
            ? <>past frames {num(s.rainviewer.value.pastFrameCount, 0)} · latest {s.rainviewer.value.latestPastTime === null ? UNKNOWN : new Date(s.rainviewer.value.latestPastTime * 1000).toISOString().slice(11, 16) + ' UTC'} · nowcast {num(s.rainviewer.value.nowcastFrameCount, 0)} · infrared {num(s.rainviewer.value.infraredFrameCount, 0)} · frame index only, no tiles fetched, no weather claim</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="KASPA BLOCKDAG" obs={s?.kaspa ?? null}>
          {s?.kaspa.value
            ? <>{s.kaspa.value.networkName ?? UNKNOWN} · blocks {num(s.kaspa.value.blockCount, 0)} · headers {num(s.kaspa.value.headerCount, 0)} · DAA score {num(s.kaspa.value.virtualDaaScore, 0)} · tips {num(s.kaspa.value.tipCount, 0)} · hashes not carried · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="TEZOS HEAD (TZKT)" obs={s?.tezos ?? null}>
          {s?.tezos.value
            ? <>{s.tezos.value.chain ?? UNKNOWN} · level {num(s.tezos.value.level, 0)} · cycle {num(s.tezos.value.cycle, 0)} · voting epoch {num(s.tezos.value.votingEpoch, 0)} · synced {s.tezos.value.synced === null ? UNKNOWN : String(s.tezos.value.synced)} · hash and quotes not carried · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MULTIVERSX NETWORK STATS" obs={s?.multiversx ?? null}>
          {s?.multiversx.value
            ? <>shards {num(s.multiversx.value.shards, 0)} · blocks {num(s.multiversx.value.blocks, 0)} · accounts {num(s.multiversx.value.accounts, 0)} · transactions {num(s.multiversx.value.transactions, 0)} · epoch {num(s.multiversx.value.epoch, 0)} · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="PYTH FEED CATALOGUE" obs={s?.pythFeeds ?? null}>
          {s?.pythFeeds.value ? (
            <>
              <div>catalogue metadata only · no price value read · feed ids not carried</div>
              {s.pythFeeds.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.symbol ?? i}>{r.displaySymbol ?? UNKNOWN} · {r.description ?? UNKNOWN} · {r.assetType ?? UNKNOWN} · market {r.marketOpen === null ? UNKNOWN : r.marketOpen ? 'open' : 'closed'}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="DERIBIT BTC INDEX" obs={s?.deribit ?? null}>
          {s?.deribit.value
            ? <>index {s.deribit.value.indexPrice === null ? UNKNOWN : fmtUsd(s.deribit.value.indexPrice)} · estimated delivery {s.deribit.value.estimatedDeliveryPrice === null ? UNKNOWN : fmtUsd(s.deribit.value.estimatedDeliveryPrice)} · one venue index as reported · never a valuation verdict</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="DOAJ ARTICLE SEARCH" obs={s?.doaj ?? null}>
          {s?.doaj.value ? (
            <>
              <div>{num(s.doaj.value.reportedTotal, 0)} open-access articles reported · catalogue metadata only · author details not carried</div>
              {s.doaj.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.title ?? i}>{r.title ?? UNKNOWN} · {num(r.year, 0)} · {r.journalTitle ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MLB TEAMS CATALOGUE" obs={s?.mlb ?? null}>
          {s?.mlb.value ? (
            <>
              <div>{num(s.mlb.value.reportedCount, 0)} teams reported · catalogue only · no scores or standings</div>
              {s.mlb.value.rows.slice(0, 4).map((r, i) => (
                <div key={r.name ?? i}>{r.name ?? UNKNOWN} ({r.abbreviation ?? UNKNOWN}) · {r.locationName ?? UNKNOWN} · {r.divisionName ?? UNKNOWN} · since {num(r.firstYearOfPlay, 0)}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>
        <Card title="EMSC SEISMIC EVENTS" obs={s?.seismic ?? null}>
          {s?.seismic.value ? (
            <>
              <div>{num(s.seismic.value.reportedCount, 0)} recent events reported · agency magnitudes as stated · never a verified-alert claim</div>
              {s.seismic.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>M{num(r.magnitude, 1)} {r.magnitudeType ?? UNKNOWN} · {r.region ?? UNKNOWN} · depth {num(r.depthKm, 0)} km · {r.time?.slice(0, 16).replace('T', ' ') ?? UNKNOWN} UTC</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MBTA SERVICE ALERTS" obs={s?.mbta ?? null}>
          {s?.mbta.value ? (
            <>
              <div>Boston-area transit · severity is the agency scale as reported, never an MTI6 score</div>
              {s.mbta.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.effect ?? UNKNOWN} · severity {num(r.severity, 0)} · {r.header ?? UNKNOWN}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="MARINE AIS SUMMARY (FINLAND)" obs={s?.ais ?? null}>
          {s?.ais.value
            ? <>vessels {num(s.ais.value.vesselCount, 0)} · underway {num(s.ais.value.underwayCount, 0)} · snapshot {s.ais.value.dataUpdatedTime?.slice(0, 16).replace('T', ' ') ?? UNKNOWN} UTC · counts only, vessel identifiers never carried · Finland waters only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="STACKS STATUS (HIRO)" obs={s?.stacks ?? null}>
          {s?.stacks.value
            ? <>{s.stacks.value.status ?? UNKNOWN} · block height {num(s.stacks.value.blockHeight, 0)} · burn height {num(s.stacks.value.burnBlockHeight, 0)} · {s.stacks.value.serverVersion ?? UNKNOWN} · hashes not carried · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="XRP LEDGER SERVER" obs={s?.xrpl ?? null}>
          {s?.xrpl.value
            ? <>{s.xrpl.value.serverState ?? UNKNOWN} · validated ledger {num(s.xrpl.value.validatedLedgerSeq, 0)} · peers {num(s.xrpl.value.peers, 0)} · load factor {num(s.xrpl.value.loadFactor, 2)} · version {s.xrpl.value.buildVersion ?? UNKNOWN} · host identity not carried</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="ENSEMBL GENE LOOKUP" obs={s?.ensembl ?? null}>
          {s?.ensembl.value
            ? <>{s.ensembl.value.displayName ?? UNKNOWN} · {s.ensembl.value.biotype ?? UNKNOWN} · {s.ensembl.value.species ?? UNKNOWN} · {s.ensembl.value.assemblyName ?? UNKNOWN} chr{s.ensembl.value.seqRegionName ?? UNKNOWN}:{num(s.ensembl.value.start, 0)}-{num(s.ensembl.value.end, 0)} · catalogue metadata only, never a clinical claim</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="BRIGHT SKY WEATHER (DWD, BERLIN)" obs={s?.brightsky ?? null}>
          {s?.brightsky.value
            ? <>{s.brightsky.value.condition ?? UNKNOWN} · {num(s.brightsky.value.temperatureC, 1)} °C · humidity {num(s.brightsky.value.relativeHumidityPct, 0)}% · pressure {num(s.brightsky.value.pressureMslHpa, 1)} hPa · wind {num(s.brightsky.value.windSpeed10Kmh, 1)} km/h · station {s.brightsky.value.stationName ?? UNKNOWN} · {s.brightsky.value.timestamp?.slice(0, 16).replace('T', ' ') ?? UNKNOWN} UTC · Germany coverage only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="SWISS STATIONBOARD (ZÜRICH HB)" obs={s?.swiss ?? null}>
          {s?.swiss.value ? (
            <>
              <div>{s.swiss.value.stationName ?? UNKNOWN} · next departures as reported · delay UNKNOWN when absent</div>
              {s.swiss.value.rows.slice(0, 4).map((r, i) => (
                <div key={i}>{r.departure?.slice(11, 16) ?? UNKNOWN} {r.category ?? UNKNOWN}{r.number ?? ''} to {r.destination ?? UNKNOWN} · platform {r.platform ?? UNKNOWN} · delay {r.delayMinutes === null ? UNKNOWN : `${r.delayMinutes} min`}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="TON MASTERCHAIN (TON CENTER)" obs={s?.ton ?? null}>
          {s?.ton.value
            ? <>workchain {num(s.ton.value.workchain, 0)} · seqno {num(s.ton.value.seqno, 0)} · shard {s.ton.value.shard ?? UNKNOWN} · hashes not carried · observation only</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="RCSB PDB ENTRY" obs={s?.rcsb ?? null}>
          {s?.rcsb.value
            ? <>{s.rcsb.value.pdbId} · {s.rcsb.value.title ?? UNKNOWN} · {s.rcsb.value.experimentalMethod ?? UNKNOWN} · resolution {num(s.rcsb.value.resolutionAngstrom, 2)} Å · polymer entities {num(s.rcsb.value.polymerEntityCount, 0)} · catalogue metadata only, never a clinical claim</>
            : 'NO_DATA — press LOAD LIVE.'}
        </Card>

        <Card title="IPWHO.IS EXPLICIT-IP LOOKUP" obs={s?.ipwho ?? null}>
          {s?.ipwho.value
            ? <>{s.ipwho.value.ip} · {s.ipwho.value.city ?? UNKNOWN}, {s.ipwho.value.region ?? UNKNOWN}, {s.ipwho.value.country ?? UNKNOWN} · AS{num(s.ipwho.value.asn, 0)} {s.ipwho.value.org ?? UNKNOWN} · {s.ipwho.value.timezoneId ?? UNKNOWN} · approximate registry data for the entered IP only, never your own IP</>
            : 'NO_DATA — press LOAD LIVE (explicit IP literal only; hostnames fetch nothing).'}
        </Card>

        <Card title="ECB EURO REFERENCE RATE (EXR)" obs={s?.ecb ?? null}>
          {s?.ecb.value ? (
            <>
              <div>{s.ecb.value.currency ?? UNKNOWN} per {s.ecb.value.currencyDenom ?? UNKNOWN} · ECB daily reference as published · never a tradable quote</div>
              {s.ecb.value.observations.slice(-4).map((o, i) => (
                <div key={i}>{o.date ?? UNKNOWN} · {o.rate === null ? UNKNOWN : o.rate}</div>
              ))}
            </>
          ) : 'NO_DATA — press LOAD LIVE.'}
        </Card>
      </div>

      <div className="space-y-2">
        <p className="font-mono text-[11px] leading-relaxed text-white/60">
          KEYED SEAMS — CLIENT → MTI6 PROXY → NETLIFY ENV SECRET → PROVIDER. Not counted in the
          keyless panel total above. Each seam is wired end to end and answers NOT_CONFIGURED until
          the owner places its env var in Netlify; keys never reach the client. LI.FI / Relay are
          quote-only (executable material dropped at the gateway) and need a public pricing address
          — none is on record, so those two are not fetched here.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {KEYED_SEAMS.map((seamDef) => {
            const configured = s?.seamStatus.value?.configured[seamDef.id];
            return (
              <div key={seamDef.id} className="rounded-lg bg-[#151515] px-3 py-2.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-white">{seamDef.name.toUpperCase()}</span>
                  <span className="font-mono text-[10px] text-white/50">
                    {!s ? 'NOT FETCHED YET' : configured === true ? 'KEY PLACED' : configured === false ? 'NOT_CONFIGURED' : UNKNOWN}
                  </span>
                </div>
                <div className="font-mono text-[11px] leading-relaxed text-white/75">
                  {seamDef.gatewayActions.join(' · ')} · env {seamDef.envVar} · {seamDef.costClass}
                  {seamDef.quoteOnly ? ' · QUOTE-ONLY, execution DISABLED' : ''} · {seamDef.limitsNote}
                </div>
              </div>
            );
          })}
          <Card title="OPENAQ STATIONS (KEYED SEAM)" obs={s?.openaqSeam ?? null}>
            {s?.openaqSeam.value?.state === 'NOT_CONFIGURED'
              ? <>NOT_CONFIGURED — place {s.openaqSeam.value.envVar} in Netlify env to activate. Nothing was called upstream.</>
              : s?.openaqSeam.value?.data ? (
                <>
                  <div>{s.openaqSeam.value.data.reportedFound === null ? UNKNOWN : s.openaqSeam.value.data.reportedFound.toLocaleString('en-US')} stations reported near the reference point · showing {s.openaqSeam.value.data.locations.length} · metadata only, no measurement claimed{s.openaqSeam.value.data.measuredAt ? ` · measured ${s.openaqSeam.value.data.measuredAt.slice(0, 10)}` : ''}</div>
                  {s.openaqSeam.value.data.locations.slice(0, 4).map((r, i) => (
                    <div key={r.id ?? i}>{r.name ?? UNKNOWN} · {r.locality ?? UNKNOWN}, {r.countryCode ?? UNKNOWN} · sensors {num(r.sensorCount, 0)} · last {r.datetimeLastUtc?.slice(0, 10) ?? UNKNOWN}{r.provider ? ` · provider ${r.provider}` : ''}{r.owner && r.owner !== r.provider ? ` · owner ${r.owner}` : ''}{r.licenses.map((l) => l.name ? ` · ${l.name}${l.attribution ? ` (${l.attribution})` : ''}` : '').join('')}</div>
                  ))}
                  <div>{s.openaqSeam.value.data.attribution ?? 'Air-quality station data via OpenAQ (openaq.org); credit each location provider/license as returned.'}</div>
                </>
              ) : 'NO_DATA — press LOAD LIVE.'}
          </Card>
          <Card title="NASA FIRMS FIRE DETECTIONS (KEYED SEAM)" obs={s?.firmsSeam ?? null}>
            {s?.firmsSeam.value?.state === 'NOT_CONFIGURED'
              ? <>NOT_CONFIGURED — place {s.firmsSeam.value.envVar} in Netlify env to activate. Nothing was called upstream.</>
              : s?.firmsSeam.value?.data
                ? <>{num(s.firmsSeam.value.data.detections, 0)} detections in the box · {s.firmsSeam.value.data.source ?? UNKNOWN} · {num(s.firmsSeam.value.data.dayRange, 0)} day range · latest {s.firmsSeam.value.data.latestAcquisition ?? UNKNOWN} · satellite thermal detections, not confirmed fires</>
                : 'NO_DATA — press LOAD LIVE.'}
          </Card>
        </div>
      </div>
      {s ? (
        <p className="font-mono text-[10px] text-white/50">
          GOVERNOR HEALTH (MEASURED COUNTS, NO SCORE):{' '}
          {(['LIVE', 'CACHED', 'STALE', 'NO_DATA'] as const)
            .map((status) => `${status} ${Object.values(s).filter((o) => o.status === status).length}`)
            .join(' · ')}
          {' '}OF {Object.values(s).length} OBSERVATIONS THIS LOAD
        </p>
      ) : (
        <p className="font-mono text-[10px] text-white/50">
          GOVERNOR HEALTH: UNMEASURED — no LOAD yet this session, so no
          LIVE / CACHED / STALE / NO_DATA count is claimed (never 0).
          One LOAD measures {API_PANEL_OBSERVATION_DENOMINATOR} observations
          (85 observation legs + 3 keyed-seam legs).
        </p>
      )}
    </div>
  );
}
