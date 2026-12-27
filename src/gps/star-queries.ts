/* MTI6 GPS Intelligence — Phase 1 STAR read-only query commands.
 *
 * Hooked into STAR in src/app-star.ts (sendStar), before the
 * local brain and the live brain, so these answers work in both
 * STAR modes. They are READ-ONLY and INFORMATIONAL: they compute
 * from existing records and answer in words. They never move,
 * route, track, or execute anything.
 *
 * Permissions: INFORMATIONAL + READ_ONLY only. TRANSACTIONAL is
 * never granted, never requested, never implied — see
 * src/permissions.ts (INFORMATIONAL ≠ TRANSACTIONAL; 0 of 25
 * crypto roles require TRANSACTIONAL, and the validator rejects
 * any role that does).
 *
 * Honesty rules:
 * - Position is UNKNOWN in Phase 1, so any "within N miles of
 *   me" question is answered as an honest unknown, not a guess.
 * - An empty result is an honest empty state ("No located
 *   records yet"), never invented pins.
 * - Place-name lookups ("show Bronx intelligence nodes") are
 *   NOT wired in Phase 1: there is no geocoded place index and
 *   no located node set to search, so the answer says so.
 * - Missions, live routing, device tracking and geofencing are
 *   DEFERRED (Mission entity is WF-2, unapproved; the rest are
 *   later phases). A question about them gets the deferral in
 *   words, not a fabricated answer.
 */
import { FROM_RECORDS } from '../star-local-intents';
import type { Permission } from '../permissions';
import { formatDistance, haversineMeters, metersToMiles, parseRadiusMiles } from './geo';
import { collectLocatedRecords } from './located';
import { getPosition } from './store';
import { GLOBE_LAYERS, type GlobeLayerId } from './types';

/** The only permissions a GPS query ever carries. */
export const GPS_QUERY_PERMISSIONS: Permission[] = ['INFORMATIONAL', 'READ_ONLY'];

const MILES_DEFAULT = 5;

/** One-line status for the overlay header and STAR status answers. */
export function gpsStatusText(): string {
  const pos = getPosition();
  const { totalLocated, totalChecked, checks } = collectLocatedRecords();
  const positionLine =
    pos.state === 'KNOWN'
      ? `position KNOWN (${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} — owner-set reference, not live GPS)`
      : 'position UNKNOWN — no live GPS in Phase 1, no device is tracked, and no opt-in has been given';
  const perSource = checks.map((c) => `${c.source} ${c.located}/${c.checked} located`).join(' · ');
  const locatedLine =
    totalLocated === 0
      ? `No located records yet — ${totalChecked} source records checked, none carries a location.`
      : `${totalLocated} located record(s) across ${totalChecked} source records checked.`;
  return (
    `GPS — Geospatial Intelligence, Phase 1 foundation. ${positionLine}. ` +
    `${locatedLine} Sources: ${perSource}. ` +
    `Overlay layers (Opportunities / Knowledge / Events / Assets / Alerts) show only records that actually carry a location. ` +
    `Live GPS, device tracking, geofencing, live routing and missions are not in Phase 1.`
  );
}

function answerRadiusQuery(layer: GlobeLayerId, radiusMiles: number): string {
  const label = GLOBE_LAYERS.find((l) => l.id === layer)?.label ?? layer;
  const pos = getPosition();
  const { records, totalLocated } = collectLocatedRecords();
  const layerRecords = records.filter((r) => r.layer === layer);

  if (pos.state === 'UNKNOWN') {
    const listed =
      layerRecords.length > 0
        ? ` Located ${label.toLowerCase()} records (distances need a known position, so none is measured): ${layerRecords
            .map((r) => `${r.title} (${r.lat.toFixed(5)}, ${r.lon.toFixed(5)})`)
            .join('; ')}.`
        : '';
    return (
      `${FROM_RECORDS}I cannot measure "${label} within ${radiusMiles} miles" — GPS position is UNKNOWN. ` +
      `Phase 1 has no live GPS, no device is tracked, and no opt-in has been given, so there is no "you" to measure from. ` +
      `${totalLocated === 0 ? 'There are also no located records yet at all — nothing to pin within any radius.' : `${totalLocated} located record(s) exist in total.`}${listed} ` +
      `Once a reference position is set (owner opt-in, a later phase) and records carry real locations, this same question will list them nearest first.`
    );
  }

  const within = layerRecords
    .map((r) => ({
      record: r,
      meters: haversineMeters(pos.lat, pos.lon, r.lat, r.lon),
    }))
    .filter((x) => metersToMiles(x.meters) <= radiusMiles)
    .sort((a, b) => a.meters - b.meters);

  if (within.length === 0) {
    return (
      `${FROM_RECORDS}no ${label.toLowerCase()} within ${radiusMiles} miles of your reference position ` +
      `(${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} — owner-set, not live GPS). ` +
      `${layerRecords.length === 0 ? `No ${label.toLowerCase()} record carries a location at all yet.` : `${layerRecords.length} located ${label.toLowerCase()} record(s) exist, none inside ${radiusMiles} miles.`} ` +
      `An empty result — nothing was invented to fill it.`
    );
  }
  return (
    `${FROM_RECORDS}${within.length} ${label.toLowerCase()} within ${radiusMiles} miles of your reference position ` +
    `(${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} — owner-set, not live GPS), nearest first: ` +
    within.map((x) => `${x.record.title} — ${formatDistance(x.meters)}${x.record.detail ? ` (${x.record.detail})` : ''}`).join('; ') +
    `. All are UNVERIFIED until your gate.`
  );
}

/**
 * Answer a GPS question from the platform's own records, or null
 * when the message is not a GPS question. Matched questions are
 * specific (distance / nearby / location / GPS wording plus a
 * layer word), so ordinary opportunity questions still reach the
 * local brain untouched.
 */
export function answerGpsQuery(raw: string): string | null {
  const q = raw.toLowerCase();

  // Deferred capabilities answer in words, never with invented data.
  if (/mission/i.test(q)) {
    return (
      `${FROM_RECORDS}missions are not built yet — the Mission entity is WF-2, which is unapproved, ` +
      `and GPS Phase 1 explicitly defers territory coverage, achievements and game missions (the Yahawah's World game layer is a later phase). ` +
      `I cannot show, create or track missions. What Phase 1 does have: the GPS foundation (position UNKNOWN, no live GPS), the five overlay layers over records that actually carry a location — none do yet — and read-only distance queries over those records.`
    );
  }
  if (/(route me|route to|plot .*route|highest[- ]value route|best route|most profitable (route|path)|optimise route|optimize route)/i.test(q)) {
    return (
      `${FROM_RECORDS}live routing is not in GPS Phase 1 — no route optimisation, no travel-time or travel-cost computation, no "route me to…" action. ` +
      `Routing needs a known position (UNKNOWN in Phase 1) and located records (none exist yet), plus a routing source that is not connected. It is deferred to a later phase.`
    );
  }
  if (/(track(ing)? (my|a|the|this) (device|phone|vehicle|asset|car)|geofenc|where is my (phone|device|car|vehicle))/i.test(q)) {
    return (
      `${FROM_RECORDS}device tracking and geofencing are not in GPS Phase 1 — no device is tracked, no position is watched, and no geofence alert exists. ` +
      `Those need an owner opt-in and a tracking design that has not been approved. Nothing is being tracked right now.`
    );
  }

  if (/(where am i|my location|current location|my position|show my position|what is my location)/i.test(q)) {
    const pos = getPosition();
    if (pos.state === 'KNOWN') {
      return `${FROM_RECORDS}your reference position is ${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} — an owner-set reference, not live GPS. No device is being tracked; this is the reference you set, and it does not move on its own.`;
    }
    return (
      `${FROM_RECORDS}your GPS position is UNKNOWN. Phase 1 has no live GPS: no geolocation permission has been requested, no position is watched, and no device is tracked. ` +
      `A reference position can only be set by you, as an opt-in in a later phase. Until then, "nearby" questions have no centre to measure from — and I will say so rather than guess one.`
    );
  }

  // "show opportunities within 5 miles" / "crypto events nearby" / "events near me"
  const radius = parseRadiusMiles(q);
  const wantsNearby = radius !== null || /\b(nearby|near me|close by|around me|around here)\b/i.test(q);
  if (wantsNearby) {
    if (/opportunit/i.test(q)) return answerRadiusQuery('opportunities', radius ?? MILES_DEFAULT);
    if (/event/i.test(q)) return answerRadiusQuery('events', radius ?? MILES_DEFAULT);
    if (/asset/i.test(q)) return answerRadiusQuery('assets', radius ?? MILES_DEFAULT);
    if (/alert/i.test(q)) return answerRadiusQuery('alerts', radius ?? MILES_DEFAULT);
    if (/(knowledge|node|intelligence)/i.test(q)) return answerRadiusQuery('knowledge', radius ?? MILES_DEFAULT);
  }

  // Place-name node lookup ("display all Bronx intelligence nodes"): not wired in Phase 1.
  if (/(node|intelligence)/i.test(q) && /(show|display|list|all)\b/i.test(q)) {
    const { totalLocated } = collectLocatedRecords();
    return (
      `${FROM_RECORDS}I cannot list intelligence nodes for a named place yet — Phase 1 has no geocoded place index and ` +
      `${totalLocated === 0 ? 'no located nodes at all' : `${totalLocated} located node(s) in total, none searchable by place name`}. ` +
      `Place-name lookup needs a geocoding step that is not wired (a later phase). What exists now: the five overlay layers over records that actually carry a location — none do yet.`
    );
  }

  if (/\b(gps|geospatial|located records?|no located records)\b/i.test(q)) {
    return `${FROM_RECORDS}${gpsStatusText()}`;
  }

  return null;
}
