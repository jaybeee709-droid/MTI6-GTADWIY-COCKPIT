/* Live data — barrel (v261 split).
 *
 * live-data.ts was 66,634 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now six files, each
 * readable on its own:
 *   live-data-core.ts        Observation / provenance / governor /
 *                            CoinGecko governor / fetch helpers
 *   live-data-prices.ts      price chain + fetchPrice / fetchHistory +
 *                            DEX pair intel + Bitcoin tip
 *   live-data-defillama.ts   stablecoins / perp funding / Pendle /
 *                            bridge fee / yields / protocol index /
 *                            DEX volumes / protocol fees
 *   live-data-dex.ts         decimal helpers / swap quotes /
 *                            address balances / honeypot check
 *   live-data-surfaces.ts    weather / governance / useObservation /
 *                            fmtUsd / fmtTime
 * Existing importers keep importing from './live-data' — the public
 * API is EXACTLY unchanged; every original export is re-exported
 * below by name, and nothing new is added. Internal helpers
 * (governed, fetchJson, fetchJsonPost, isRecord, num, noData) are
 * exported from ./live-data-core for cross-module use only and are
 * deliberately NOT re-exported here.
 */
export {
  COINGECKO_TTL,
  getProvenanceLog,
  useProvenanceLog,
  governedCoinGecko,
} from './live-data-core';
export type { ObsStatus, Observation, ProvenanceRecord } from './live-data-core';
export {
  PRICE_CHAIN,
  PRICE_SOURCES,
  fetchPrice,
  fetchDexPairIntel,
  fetchGeckoTerminalPrice,
  fetchBitcoinTip,
  BTC_TIP_CHAIN,
  HISTORY_CHAIN,
  fetchHistory,
} from './live-data-prices';
export type { PriceValue, DexPairIntel, HistoryValue } from './live-data-prices';
export {
  fetchStablecoins,
  fetchPerpFunding,
  fetchPendleMarkets,
  fetchBridgeFee,
  YIELD_CHAIN,
  fetchYields,
  parseYieldPools,
  fetchProtocolIndex,
  fetchDefiLlamaProtocols,
  LLAMA_PROTOCOLS_TTL,
  LLAMA_PROTOCOLS_CACHE_KEY,
  fetchDexVolumes,
  fetchProtocolFees,
} from './live-data-defillama';
export type {
  StablecoinObs,
  PerpFundingObs,
  PendleMarketObs,
  BridgeFeeObs,
  PoolYield,
  ParsedYieldPools,
  ProtocolIndexEntry,
  LlamaProtocol,
  DexVolumeEntry,
  ProtocolFeesEntry,
} from './live-data-defillama';
export {
  fetchMorphoBorrowApy,
  fetchKaminoBorrowApy,
  MORPHO_BORROW_MARKETS,
  KAMINO_BORROW_MARKETS,
  parseMorphoApyAverages,
  parseKaminoReserves,
} from './live-data-borrow';
export type { BorrowRow, MorphoMarketSelection, KaminoMarketSelection, KaminoReserveRaw } from './live-data-borrow';
export {
  MAX_YIELD_PCT,
  isSaneYieldPct,
  saneYieldPctOrNull,
  saneDecimalToPctOrNull,
  notConnectedYieldRow,
  CRYPTO_EARNING_NOT_CONNECTED,
  freshnessFromObsStatus,
  yieldRateDisplay,
  checkYieldHonesty,
} from './lending-yield-honesty';
export type { YieldRateState, YieldRateRow } from './lending-yield-honesty';
export { fetchBridgeQuote, fetchDebridgeBridgeQuote, parseAcrossBridgeFee, parseDebridgeEstimation, ACROSS_QUOTE_URL, DEBRIDGE_QUOTE_URL, BRIDGE_QUOTE_CHAIN } from './live-data-bridge';
export type { BridgeQuoteObs } from './live-data-bridge';
export {
  rawFromHuman,
  humanFromRaw,
  fetchSwapQuote,
  fetchAddressBalances,
  fetchHoneypotCheck,
} from './live-data-dex';
export type { SwapQuoteToken, SwapQuote, AddressBalances, HoneypotCheck } from './live-data-dex';
export {
  fetchWeather,
  GOVERNANCE_SPACES,
  fetchGovernanceProposals,
  useObservation,
  fmtUsd,
  fmtTime,
} from './live-data-surfaces';
export type { WeatherNow, GovernanceProposal } from './live-data-surfaces';
export {
  TIER1_PROVIDERS,
  BEEFY_APY_SANITY_CAP,
  BLOCKCHAIR_CHAINS,
  parseBeefyVaults,
  fetchBeefyVaults,
  parseAirQuality,
  fetchAirQuality,
  parseMarine,
  fetchMarine,
  parseFlood,
  fetchFlood,
  parseEonetEvents,
  fetchEonetEvents,
  parseBlockchairStats,
  fetchBlockchairStats,
} from './live-data-tier1';
export type {
  Tier1CostClass,
  Tier1Provider,
  BeefyVaultRow,
  BeefyVaultsValue,
  AirQualityNow,
  MarineNow,
  FloodDay,
  FloodForecast,
  EonetEvent,
  BlockchairChain,
  BlockchairStats,
} from './live-data-tier1';
export {
  TIER2_PROVIDERS,
  parseKpIndex,
  fetchKpIndex,
  parseGeocode,
  fetchGeocode,
  parseElevation,
  fetchElevation,
  parseMempoolFees,
  fetchMempoolFees,
  parseBlockscoutStats,
  fetchBlockscoutStats,
  parseTreasuryDebt,
  fetchTreasuryDebt,
} from './live-data-tier2';
export type {
  Tier2CostClass,
  Tier2Provider,
  KpReading,
  KpValue,
  GeocodeResult,
  ElevationValue,
  MempoolFees,
  BlockscoutStats,
  TreasuryDebt,
} from './live-data-tier2';

export {
  TIER3_PROVIDERS,
  parseBlsSeries,
  fetchBlsLatest,
  parseWorldBankGdp,
  fetchWorldBankGdp,
  parseRipeNetworkInfo,
  fetchRipeNetworkInfo,
  parseTideLevel,
  fetchTideLevel,
  parseSunTimes,
  fetchSunTimes,
  parseGbifOccurrences,
  fetchGbifOccurrences,
} from './live-data-tier3';
export type {
  Tier3CostClass,
  Tier3Provider,
  BlsReading,
  BlsValue,
  WorldBankGdp,
  RipeNetworkInfo,
  TideLevel,
  SunTimes,
  GbifOccurrenceRow,
  GbifOccurrences,
} from './live-data-tier3';

export {
  TIER4_PROVIDERS,
  parseCrossrefWorks,
  fetchCrossrefWorks,
  parsePageviews,
  fetchWikipediaPageviews,
  parseINaturalistNear,
  fetchINaturalistNear,
  parseFoodProduct,
  fetchOpenFoodFactsProduct,
  parseArchiveSearch,
  fetchInternetArchiveSearch,
  parseOpenLibrarySearch,
  fetchOpenLibrarySearch,
} from './live-data-tier4';
export type {
  Tier4CostClass,
  Tier4Provider,
  CrossrefWorkRow,
  CrossrefWorks,
  Pageviews,
  INaturalistRow,
  INaturalistNear,
  FoodProduct,
  ArchiveRow,
  ArchiveSearch,
  OpenLibraryRow,
  OpenLibrarySearch,
} from './live-data-tier4';

export {
  TIER5_PROVIDERS,
  parseStellarLedger,
  fetchStellarLedger,
  parseHederaSupply,
  fetchHederaSupply,
  parseGleifSearch,
  fetchGleifSearch,
  parseNwsAlerts,
  fetchNwsAlerts,
  parseNextHolidays,
  fetchNextHolidays,
  parseWikidataSearch,
  fetchWikidataSearch,
} from './live-data-tier5';
export type {
  Tier5CostClass,
  Tier5Provider,
  StellarLedger,
  HederaSupply,
  GleifRow,
  GleifSearch,
  NwsAlertRow,
  NwsAlerts,
  HolidayRow,
  NextHolidays,
  WikidataRow,
  WikidataSearch,
} from './live-data-tier5';

export {
  TIER6_PROVIDERS,
  parsePubMedSearch, fetchPubMedSearch,
  parseFdaEnforcement, fetchFdaEnforcement,
  parseStackExchangeSearch, fetchStackExchangeSearch,
  parseDevArticles, fetchDevArticles,
  parseHdxDatasets, fetchHdxDatasets,
  parseEurostatUnemployment, fetchEurostatUnemployment,
} from './live-data-tier6';
export type {
  Tier6CostClass, Tier6Provider,
  PubMedSearch, FdaEnforcementRow, FdaEnforcement,
  StackExchangeRow, StackExchangeSearch,
  DevArticleRow, DevArticles,
  HdxDatasetRow, HdxDatasets,
  EurostatMonth, EurostatUnemployment,
} from './live-data-tier6';

export {
  TIER7_PROVIDERS,
  parseFemaDeclarations, fetchFemaDeclarations,
  parseCarbonIntensity, fetchCarbonIntensity,
  parseClinicalTrialsSearch, fetchClinicalTrialsSearch,
  parseFederalRegisterSearch, fetchFederalRegisterSearch,
  parseTflTubeStatus, fetchTflTubeStatus,
  parseLidoStethApr, fetchLidoStethApr,
} from './live-data-tier7';
export type {
  Tier7CostClass, Tier7Provider,
  FemaDeclarationRow, FemaDeclarations,
  CarbonIntensity,
  ClinicalTrialRow, ClinicalTrialsSearch,
  FederalRegisterRow, FederalRegisterSearch,
  TflLineRow, TflTubeStatus,
  LidoStethApr,
} from './live-data-tier7';

export {
  TIER8_PROVIDERS,
  parseAptosLedger, fetchAptosLedger,
  parseNpmDownloads, fetchNpmDownloads,
  parseRorSearch, fetchRorSearch,
  parsePubChemCompound, fetchPubChemCompound,
  parseNasaImageSearch, fetchNasaImageSearch,
  parseNasaPowerDaily, fetchNasaPowerDaily,
} from './live-data-tier8';
export type {
  Tier8CostClass, Tier8Provider,
  AptosLedger,
  NpmDownloads,
  RorRow, RorSearch,
  PubChemCompound,
  NasaImageRow, NasaImageSearch,
  NasaPowerDay, NasaPowerDaily,
} from './live-data-tier8';

export {
  TIER9_PROVIDERS, DNS_RECORD_TYPES, cleanHostname,
  parseNearStatus, fetchNearStatus,
  parseCosmosNodeInfo, fetchCosmosNodeInfo,
  parseEuropePmcSearch, fetchEuropePmcSearch,
  parseDataCiteSearch, fetchDataCiteSearch,
  parseDnsLookup, fetchDnsLookup,
  parseRdapDomain, fetchRdapDomain,
} from './live-data-tier9';
export type {
  Tier9CostClass, Tier9Provider, DnsRecordType,
  NearStatus, CosmosNodeInfo,
  EuropePmcRow, EuropePmcSearch,
  DataCiteRow, DataCiteSearch,
  DnsAnswerRow, DnsLookup, RdapDomain,
} from './live-data-tier9';

export {
  TIER10_PROVIDERS,
  parseAlgorandStatus, fetchAlgorandStatus,
  parseArweaveInfo, fetchArweaveInfo,
  parseUniProtSearch, fetchUniProtSearch,
  parseHnSearch, fetchHnSearch,
  parseClevelandSearch, fetchClevelandSearch,
  parseIssPosition, fetchIssPosition,
} from './live-data-tier10';
export type {
  Tier10CostClass, Tier10Provider,
  AlgorandStatus, ArweaveInfo,
  UniProtRow, UniProtSearch,
  HnStoryRow, HnSearch,
  ClevelandRow, ClevelandSearch,
  IssPosition,
} from './live-data-tier10';

export {
  TIER11_PROVIDERS,
  parsePostalLookup, fetchPostalLookup,
  parseGithubRepoSearch, fetchGithubRepoSearch,
  parseHfModelSearch, fetchHfModelSearch,
  parseMastodonTrends, fetchMastodonTrends,
  parseRainViewerFrames, fetchRainViewerFrames,
  parseKaspaBlockdag, fetchKaspaBlockdag,
} from './live-data-tier11';
export type {
  Tier11CostClass, Tier11Provider,
  PostalPlace, PostalLookup,
  GithubRepoRow, GithubRepoSearch,
  HfModelRow, HfModelSearch,
  MastodonTagRow, MastodonTrends,
  RainViewerFrames, KaspaBlockdag,
} from './live-data-tier11';

export {
  TIER12_PROVIDERS,
  parseTezosHead, fetchTezosHead,
  parseMultiversxStats, fetchMultiversxStats,
  parsePythFeedCatalogue, fetchPythFeedCatalogue,
  parseDeribitIndex, fetchDeribitIndex,
  parseDoajArticleSearch, fetchDoajArticleSearch,
  parseMlbTeams, fetchMlbTeams,
} from './live-data-tier12';
export type {
  Tier12CostClass, Tier12Provider,
  TezosHead, MultiversxStats,
  PythFeedRow, PythFeedCatalogue,
  DeribitIndex,
  DoajArticleRow, DoajArticleSearch,
  MlbTeamRow, MlbTeams,
} from './live-data-tier12';

/* Options live leg (Lane 32) — outside the tier panel count. */
export {
  parseDeribitDvol, parseOptionInstrument, parseDeribitOptionBook,
  filterOptionRows, optionExpiryMs, fetchDeribitOptions,
} from './live-data-options';
export type { OptionsCurrency, DvolObs, OptionRow, OptionsObs } from './live-data-options';

/* DEX58 gated/no-feed seat legs (Lane F) — rendered evidence,
 * classification unchanged until owner flip ruling. */
export {
  parseOpenRouterModels, fetchAiComputeInference,
  parseCeleniumHead, parseCeleniumBlobs, fetchModularDa,
  parseCoinbaseTicker, parseKrakenTicker, parseBinanceTicker,
  parseOkxTicker, parseGeminiTicker, fetchCexObservation,
} from './live-data-gated';
export type { AiModelRow, AiComputeObs, ModularDaObs, CexTickerRow } from './live-data-gated';

export {
  TIER13_PROVIDERS,
  parseSeismicEvents, fetchSeismicEvents,
  parseMbtaAlerts, fetchMbtaAlerts,
  parseMarineAisSummary, fetchMarineAisSummary,
  parseStacksStatus, fetchStacksStatus,
  parseXrplServerInfo, fetchXrplServerInfo,
  parseEnsemblGene, fetchEnsemblGene,
} from './live-data-tier13';
export type {
  Tier13CostClass, Tier13Provider,
  SeismicEventRow, SeismicEvents,
  MbtaAlertRow, MbtaAlerts,
  MarineAisSummary,
  StacksStatus,
  XrplServerInfo,
  EnsemblGene,
} from './live-data-tier13';

export {
  TIER14_PROVIDERS,
  parseBrightSkyWeather, fetchBrightSkyWeather,
  parseSwissStationboard, fetchSwissStationboard,
  parseTonMasterchainInfo, fetchTonMasterchainInfo,
  parseRcsbPdbEntry, fetchRcsbPdbEntry,
  isExplicitIpLiteral, parseIpWhoLookup, fetchIpWhoLookup,
  parseEcbExrRate, fetchEcbExrRate,
} from './live-data-tier14';
export type {
  Tier14CostClass, Tier14Provider,
  BrightSkyWeather,
  SwissDepartureRow, SwissStationboard,
  TonMasterchainInfo,
  RcsbPdbEntry,
  IpWhoLookup,
  EcbExrObservation, EcbExrRate,
} from './live-data-tier14';

export {
  KEYED_SEAMS, FIRMS_SOURCES,
  parseLifiQuoteData, fetchLifiQuoteSeam,
  parseRelayQuoteData, fetchRelayQuoteSeam,
  parseOpenAqLocationsData, fetchOpenAqLocationsSeam,
  parseNasaFirmsAreaData, fetchNasaFirmsAreaSeam,
  parseKeyedSeamStatus, fetchKeyedSeamStatus,
} from './live-data-keyed-seams';
export type {
  KeyedCostClass, KeyedSeam, SeamState, SeamResult,
  LifiQuoteParams, LifiQuoteData,
  RelayQuoteParams, RelayQuoteData,
  OpenAqLocationRow, OpenAqLocationsData,
  FirmsSource, NasaFirmsAreaData,
  KeyedSeamStatus,
} from './live-data-keyed-seams';
