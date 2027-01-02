// Lane H integrator-written from audit: transit recount + coverage, DISCOVERED, execution DISABLED.
export const TRANSIT_RECOUNT = { rows: 56, authorities: 55, index: 1, wired: 1, catalog: 1, faded: 54, gapRows: 0, keylessAsserted: 2, keyedAsserted: 0, authUnknown: 54, tapQueue: 55, canPaintObserved: 0 } as const;
export const TRANSIT_REGIONS = { GLOBAL: 1, NORTH_AMERICA: 13, EUROPE: 17, ASIA: 11, OCEANIA: 4, SOUTH_AMERICA: 5, AFRICA: 5 } as const;
export const TRANSIT_COVERAGE = { placeRows: 50, gapScopes: 6, total: 56, wired: 1, faded: 49, gap: 6, catalog: 0 } as const;
export const TRANSIT_VERDICTS = [
  { name: 'Mobility Database', verdict: 'CATALOG_ONLY', endpoint: 'NO_DATA', source: 'https://mobilitydatabase.org/about' },
  { name: 'MTA', verdict: 'WIRED_PREDICTED', endpoint: 'NO_DATA' },
  { name: 'BART', verdict: 'KEYLESS_CANDIDATE_PROBE_OWED', endpoint: 'NO_DATA', source: 'https://www.bart.gov/schedules/developers/gtfs-realtime' },
  { name: 'MBTA', verdict: 'KEYLESS_CANDIDATE_PROBE_OWED', endpoint: 'NO_DATA', source: 'https://www.mbta.com/developers' },
  { name: 'TfL', verdict: 'KEYED_TAP_QUEUE', endpoint: 'NO_DATA', source: 'https://als.tfl.gov.uk/' },
  { name: 'HSL Helsinki', verdict: 'KEYED_TAP_QUEUE', endpoint: 'NO_DATA', source: 'https://digitransit.fi/en/developers/apis/' },
  { name: 'CTA', verdict: 'KEYED_TAP_QUEUE', endpoint: 'NO_DATA' },
  { name: 'SEPTA', verdict: 'UNKNOWN_KEEP_FADED', endpoint: 'NO_DATA' },
  { name: 'LA Metro', verdict: 'UNKNOWN_KEEP_FADED', endpoint: 'NO_DATA', source: 'https://developer.metro.net/' },
] as const;
export const TRANSIT_GAP_SCOPES = ['Middle East+Central Asia','other North America','other Europe','other Asia','other Oceania+South America','other Africa'] as const;
export const canExecute = false;
