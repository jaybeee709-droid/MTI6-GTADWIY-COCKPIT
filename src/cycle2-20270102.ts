/* Jan2 2027 cycle2: dated evidence + gap rows. DISCOVERED /
 * CONNECTION_TESTED_DIRECT only — never LIVE, execution DISABLED,
 * no signup/key/wallet. Gateway/preview probes still owed. */
export const CYCLE2_DATE = '2027-01-02';
export const TRANSIT_PROBES_20270102 = [
  { id:'bart', truth:'PREDICTED_ARRIVAL', canPaintObserved:false,
    state:'KEYLESS_CONNECTION_TESTED_DIRECT_PREDICTED',
    endpoints:['https://api.bart.gov/gtfsrt/tripupdate.aspx','https://api.bart.gov/gtfsrt/alerts.aspx'],
    licence:'BART Developer License Agreement; attribution requested; no logo/map/trademarks',
    note:'No vehicle-positions feed exists; header-only alerts = no active alerts, not no service.' },
  { id:'mbta', truth:'OBSERVED_CANDIDATE_PLUS_PREDICTED', canPaintObserved:false,
    state:'KEYLESS_CONNECTION_TESTED_DIRECT_OBSERVED_CANDIDATE',
    endpoints:['https://cdn.mbta.com/realtime/TripUpdates.pb','https://cdn.mbta.com/realtime/VehiclePositions.pb'],
    licence:'MassDOT Developers License Agreement; must acknowledge MassDOT; no logos/trademarks',
    note:'Paint only after protobuf decode + static GTFS join + dated gateway probe; schedule-based = SCHEDULED.' },
] as const;
export const CAMERA_GAP5_20270102 = [
  { country:'Madagascar', name:'Nosy Be Andilana Beach Resort live cam', kind:'tourist',
    state:'CATALOG_LINK_OUT', licence:'SkylineWebcams terms: link/embed only, no recording/retransmission/scraping',
    url:'https://www.skylinewebcams.com/en/webcam/madagascar/diana/nosy-be/nosy-be-andilana-resort.html' },
] as const;
export const PROPERTY_GAP_20270102 = [
  { country:'Burundi', name:'INZU', state:'CATALOG_LINK_OUT', url:'https://inzuburundi.com/' },
  { country:'Cape Verde', name:'Casa Sapo Cabo Verde', state:'CATALOG_LINK_OUT', url:'https://casasapo.cv/en-gb/general/who_are_we.php' },
  { country:'Seychelles', name:'MyProperty Seychelles', state:'CATALOG_LINK_OUT', url:'https://www.mypropertyseychelles.com/category/app/' },
  { country:'South Sudan', name:'JUWA Real Estate', state:'CATALOG_LINK_OUT', url:'https://juwass.com/' },
  { country:'Haiti', name:'Best of Haiti Real Estate', state:'CATALOG_LINK_OUT', url:'https://www.bestofhaitirealestate.com/search-results/page/2/?status%5B0%5D&location%5B0%5D=port-au-prince&location%5B1%5D=delmas&location%5B2%5D=petion-ville&keyword' },
  { country:'Equatorial Guinea', name:'CasasEG', state:'FADED_INERT', url:'https://casaseg.com/' },
  { country:'Timor-Leste', name:'Sites of Timor', state:'FADED_INERT', url:'https://spaces.oftimor.com/sites-home/' },
] as const;
export function cycle2Counts() {
  return { transitProbed:2, cameraGapBefore:53, cameraGapAfter:52,
    propertyGapBefore:13, propertyCatalogNew:5, propertyFadedNew:2, propertyGapAfter:6,
    connectedLive:0, execution:'DISABLED' as const };
}
