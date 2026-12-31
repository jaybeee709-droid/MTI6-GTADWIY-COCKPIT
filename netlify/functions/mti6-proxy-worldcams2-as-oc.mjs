/* MTI6 worldcams2 Lane C Asia+Oceania (2026-12-29).
 * Hunt result: NO new keyless leg qualifies, so this module
 * deliberately registers ZERO actions. Candidates rejected:
 * catalog portals ID/IL/JP/MY/TH/VN (image licence/API terms
 * UNVERIFIED — reachable is not licensed, link-out only in
 * src/worldcams2-as-oc.ts, never scrape); South Korea ITS and
 * Australia NSW/QLD/VIC (free key/account = owner-tap queue,
 * faded inert; QLDTraffic spec-printed shared apikey is still
 * a key and is never embedded); NZTA (map stills already
 * wired, API terms re-read owed before any gateway leg);
 * Taiwan/Hong Kong/Singapore already wired (cameras.taiwan /
 * cameras.hongkong / cameras.singapore, not duplicated).
 * If a future dated licence read clears a catalog source, add
 * its leg here as CONFIGURED_UNTESTED, NEAR-LIVE stills only,
 * never LIVE VIDEO, no ID/plate/face, one upstream call,
 * 429/402 hard stop. Execution DISABLED. */
export const WORLDCAMS2_AS_OC_ACTIONS = [];
export const WORLDCAMS2_AS_OC_STATE = "NO_NEW_KEYLESS_LEG";
export async function handleWorldCams2AsOcLeg(action, payload, fetchImpl) {
  void payload; void fetchImpl;
  if (!WORLDCAMS2_AS_OC_ACTIONS.includes(action)) return null;
  return null;
}
export function worldCams2AsOcCanExecute() { return false; }
