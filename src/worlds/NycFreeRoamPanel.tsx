/* MTI6 NYC panel (lane 10 staged, landed do-all2 lane 1) — WORLD ENGINE · NYC FREE ROAM panel.
 * Static-import ONLY from GtadwiyWorld.tsx (already lazy via
 * app-worlds.tsx). Bundle fit: terser minify trim, budget 1680
 * never raised (see vite.config.ts).
 * No new chunk, no fetch, no geolocation, no storage, no timers
 * (feed age tick lives in WorldCards). Main FROZEN, PR #1 HOLD,
 * execution DISABLED. Self-contained: no gtadwiy.ts imports, so it
 * can move to the World Globe later unchanged.
 * Daniel: >=56px targets, big labels, read-to-me, one borough open
 * at a time, location OFF, no red, purple = STAR only. */
import React, { useEffect, useMemo, useState } from 'react';
import {
  BOROUGHS, MAIN_BOT_ID, NYC_GAP_CARDS, NYC_PINS, VISIBILITY_LAYERS,
  createFreeRoamState, despawnBot, focusPin, freeRoamCoverage,
  bandIndex, pinGroupsForBand, pinsByBorough, setTeamFormation,
  setZoomBand, spawnTeam, switchActiveBot,
  type Borough, type FreeRoamBot, type FreeRoamPin, type TeamFormation,
} from '../world-engine-free-roam';
import {
  BLUEPRINT_MAIN_BOT, TRIBE_PRINCIPAL_AVATARS, VISIBILITY_CATEGORIES,
  WORLD_PRESETS, resolveCategoryToggles,
  type VisibilityCategoryId, type WorldPresetId,
} from '../world-engine-blueprint';
import { NYC_LANDMARKS, PUBLIC_FEED_ENTRIES } from '../world-landmarks-feeds';
import { WorldFeedsPanel } from './WorldFeedsPanel';
import { WorldZoomPanel } from './WorldZoomPanel';
import { UltraHdEarthPanel } from './UltraHdEarthPanel';
import {
  LandmarkCard, LiveFeedCard, PhotoCredit, ReadBtn, bigBtn, cardBox,
  speak, stopSpeaking, verifiedPhoto,
} from './WorldCards';

const defaultRoster = (): FreeRoamBot[] => [
  { id: BLUEPRINT_MAIN_BOT.id, displayName: 'STAR', kind: 'STAR' },
  ...TRIBE_PRINCIPAL_AVATARS.map((p) => ({
    id: p.id, displayName: p.displayName, kind: 'TRIBE' as const,
  })),
];
const nameOf = (roster: FreeRoamBot[], id: string) =>
  roster.find((b) => b.id === id)?.displayName ?? id;

const PinCard: React.FC<{ pin: FreeRoamPin; highlight: boolean }> = ({ pin, highlight }) => {
  const photos = pin.photoIds.map(verifiedPhoto);
  const [sel, setSel] = useState(0);
  const photo = photos[sel] ?? null;
  return (
    <article style={cardBox} aria-label={pin.label}>
      <h4 style={{ fontSize: 24, margin: 0 }}>{pin.label}</h4>
      <p style={{ margin: 0 }}>
        {pin.borough} · {pin.kind} · {pin.area}
        {highlight && pin.highlighted ? ' · ★ BRIDGE/WATER HIGHLIGHT' : ''}
      </p>
      {photo ? (
        <>
          <img src={photo.imageUrl} alt={`${photo.title}, ${photo.area}`}
            loading="lazy" decoding="async"
            style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 10 }} />
          <PhotoCredit photo={photo} />
          {photos.length > 1 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {photos.map((p, i) => p && (
                <button key={p.id} type="button" style={bigBtn(i === sel)}
                  aria-pressed={i === sel} onClick={() => setSel(i)}>
                  Photo {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p style={{ margin: 0 }}><strong>Photo record missing — no picture shown.</strong></p>
      )}
      <p style={{ margin: 0 }}>
        {pin.coordState === 'RECORDED' ? 'Location recorded.' : 'Exact spot UNKNOWN — not guessed.'}{' '}
        {pin.coverageNote}
      </p>
      <ReadBtn text={`${pin.label}. ${pin.borough}, ${pin.area}. ${pin.coverageNote}` +
        (photo ? ` Real photo: ${photo.attribution}, ${photo.license}.` : '')} />
    </article>
  );
};

export const NycFreeRoamPanel: React.FC<{ roster?: FreeRoamBot[] }> = ({ roster }) => {
  const bots = useMemo(() => roster ?? defaultRoster(), [roster]);
  // STAR-start invariant: createFreeRoamState ignores any requested
  // bot; every mount re-proves STAR active + main+5 FOLLOW.
  const [roam, setRoam] = useState(() => createFreeRoamState(bots));
  const [preset, setPreset] = useState<WorldPresetId>('REAL_WORLD');
  const [catToggles, setCatToggles] =
    useState<Partial<Record<VisibilityCategoryId, boolean>>>({});
  const [openBorough, setOpenBorough] = useState<Borough | null>(null);
  const [showToggles, setShowToggles] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [showSpawn, setShowSpawn] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => stopSpeaking, []);
  const cats = resolveCategoryToggles(preset, catToggles);
  // layersForBand() filters OFF layers out, so toggles read state
  // directly — an off layer must stay tappable to turn back on.
  const layerOn = (id: string) => {
    const l = VISIBILITY_LAYERS.find((x) => x.id === id);
    return l ? (roam.layerToggles[id] ?? l.defaultOn) : true;
  };
  const bandLayers = VISIBILITY_LAYERS.filter((l) =>
    bandIndex(l.minBand) <= bandIndex(roam.zoomBand) &&
    bandIndex(roam.zoomBand) <= bandIndex(l.maxBand));
  const coverage = freeRoamCoverage();
  const groups = pinGroupsForBand(roam.zoomBand);
  const say = (msg: string) => { setNotice(msg); };
  const teamWords = roam.spawnedBotIds.map((id) => nameOf(bots, id)).join(', ');
  const summary =
    `New York City free roam. You are ${nameOf(bots, roam.activeBotId)}. ` +
    `Team: ${teamWords}, ${roam.teamFormation.toLowerCase()}. ` +
    `${NYC_PINS.length} places with real photos. ` +
    `${NYC_GAP_CARDS.length} places still need a real photo. Your location is off.`;

  const formation = (f: TeamFormation, words: string) => {
    setRoam((s) => setTeamFormation(s, f)); say(words);
  };
  const toggleLayer = (id: string, on: boolean) =>
    setRoam((s) => ({ ...s, layerToggles: { ...s.layerToggles, [id]: on } }));

  return (
    <section aria-label="World Engine NYC free roam" style={{ display: 'grid', gap: 14 }}>
      <h2 style={{ fontSize: 30, margin: 0 }}>WORLD ENGINE — NYC FREE ROAM</h2>
      <p style={{ fontSize: 20, margin: 0 }}>
        You are <strong>{nameOf(bots, roam.activeBotId)}{roam.activeBotId === MAIN_BOT_ID ? ' ★' : ''}</strong>
        {' '}· Team: STAR + {roam.spawnedBotIds.length - 1} · {roam.teamFormation}
      </p>
      <p style={{ margin: 0 }}>
        Explorer · satellite far / streets close · grouped pins · bridges+water
        highlighted · big labels · read-to-me ON · location OFF.
        Streets base NOT_CONNECTED — no tiles yet, no fake map.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" style={{ ...bigBtn(true), flex: 1 }}
          onClick={() => { if (!speak(summary)) say('Read-to-me not available on this device.'); }}>
          ▶ READ TO ME
        </button>
        <button type="button" style={{ ...bigBtn(), flex: 1 }} onClick={stopSpeaking}>
          ■ STOP
        </button>
      </div>
      <p role="status" aria-live="polite" style={{ margin: 0, minHeight: 24 }}>{notice}</p>

      {/* Presets: never turn location on, never change active bot,
          never hide attribution. */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="World preset">
        {WORLD_PRESETS.map((p) => (
          <button key={p.id} type="button" style={{ ...bigBtn(preset === p.id), flex: 1 }}
            aria-pressed={preset === p.id}
            onClick={() => {
              setPreset(p.id); setCatToggles({});
              say(p.id === 'IMMERSIVE_WORLD'
                ? 'Immersive: 3D and simulation NOT_CONNECTED yet — labels only, photos stay real.'
                : p.id === 'COMMAND_WORLD' ? 'Command: team and overlays.'
                : 'Real World: real photos, truth labels on.');
            }}>
            {p.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }} role="group" aria-label="Zoom band">
        {(['city', 'street'] as const).map((band) => (
          <button key={band} type="button" style={{ ...bigBtn(roam.zoomBand === band), flex: 1 }}
            aria-pressed={roam.zoomBand === band}
            onClick={() => setRoam((s) => setZoomBand(s, band))}>
            {band === 'city' ? 'CITY — grouped pins' : 'STREET — every pin'}
          </button>
        ))}
      </div>

      {/* Team: STAR protected, switch spawned-only (data layer). */}
      {layerOn('bot-team') && (
        <div style={{ display: 'grid', gap: 10 }}>
          <h3 style={{ fontSize: 24, margin: 0 }}>Your team — starting five, tap to change</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {roam.spawnedBotIds.map((id) => (
              <span key={id} style={{ display: 'inline-flex', gap: 4 }}>
                <button type="button"
                  style={bigBtn(roam.activeBotId === id, id === MAIN_BOT_ID)}
                  aria-pressed={roam.activeBotId === id}
                  onClick={() => {
                    setRoam((s) => switchActiveBot(s, id));
                    say(`You are now ${nameOf(bots, id)}. Team ${roam.teamFormation.toLowerCase()}.`);
                  }}>
                  {nameOf(bots, id)}{roam.activeBotId === id ? ' — YOU' : ''}
                </button>
                {id !== MAIN_BOT_ID && (
                  <button type="button" style={bigBtn()} aria-label={`Despawn ${nameOf(bots, id)}`}
                    onClick={() => {
                      setRoam((s) => despawnBot(s, id));
                      say(`${nameOf(bots, id)} despawned.`);
                    }}>✕</button>
                )}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" style={{ ...bigBtn(roam.teamFormation === 'FOLLOW'), flex: 1 }}
              onClick={() => formation('FOLLOW', 'Team following you.')}>FOLLOW ME</button>
            <button type="button" style={{ ...bigBtn(roam.teamFormation === 'ANCHOR'), flex: 1 }}
              onClick={() => formation('ANCHOR', 'Team holding position.')}>HOLD POSITION</button>
            <button type="button" style={{ ...bigBtn(roam.teamFormation === 'SPREAD'), flex: 1 }}
              onClick={() => formation('SPREAD', 'Team spread out.')}>SPREAD OUT</button>
            <button type="button" style={{ ...bigBtn(), flex: 1 }}
              onClick={() => formation('FOLLOW', 'Team recalled to you.')}>RETURN</button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" style={{ ...bigBtn(showSpawn), flex: 1 }}
              aria-expanded={showSpawn} onClick={() => setShowSpawn((v) => !v)}>
              SPAWN TRIBE
            </button>
            <button type="button" style={{ ...bigBtn(false, true), flex: 1 }}
              onClick={() => { setRoam(createFreeRoamState(bots)); say('Team reset: you are STAR, STAR + 5 following.'); }}>
              ★ SPAWN TEAM (STAR + 5)
            </button>
          </div>
          {showSpawn && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {bots.filter((b) => !roam.spawnedBotIds.includes(b.id)).map((b) => (
                <button key={b.id} type="button" style={bigBtn()}
                  onClick={() => { setRoam((s) => spawnTeam(s, bots, [b.id])); say(`${b.displayName} spawned.`); }}>
                  + {b.displayName}
                </button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" style={{ ...bigBtn(), flex: 1 }} disabled>
              EXPLORE AREA — NOT_CONNECTED
            </button>
            <button type="button" style={{ ...bigBtn(), flex: 1 }} disabled>
              TEAM CAMERA — NOT_CONNECTED
            </button>
          </div>
          <p style={{ margin: 0 }}>
            Spawned = character here. AI worker status: UNMEASURED.
            Voice talk NOT_CONNECTED in this panel yet.
          </p>
        </div>
      )}

      {/* Borough groups: one open at a time, counts computed. */}
      {layerOn('real-photo-pins') && (
        <div style={{ display: 'grid', gap: 10 }}>
          <h3 style={{ fontSize: 24, margin: 0 }}>Places by borough</h3>
          {BOROUGHS.map((borough) => {
            const pins = pinsByBorough(borough)
              .filter((p) => roam.zoomBand === 'street' || p.minBand !== 'street')
              .filter((p) => layerOn(p.kind === 'bridge' ? 'bridges'
                : p.kind === 'water' ? 'water'
                : p.kind === 'transit' ? 'transit'
                : p.kind === 'street' ? 'roads' : 'landmarks'));
            const photoCount = pins.reduce((n, p) => n + p.photoIds.length, 0);
            const open = openBorough === borough;
            return (
              <div key={borough} style={{ display: 'grid', gap: 10 }}>
                <button type="button" style={{ ...bigBtn(open), width: '100%' }}
                  aria-expanded={open}
                  onClick={() => setOpenBorough(open ? null : borough)}>
                  {borough} — {pins.length} places · {photoCount} real photos {open ? '▲' : '▼'}
                </button>
                {open && pins.map((pin) => (
                  <div key={pin.id} onClick={() => setRoam((s) => focusPin(s, pin.id))}>
                    <PinCard pin={pin} highlight={layerOn('bridges-water-highlight')} />
                  </div>
                ))}
              </div>
            );
          })}
          <p style={{ margin: 0 }}>
            Grouped view: {groups.length} groups at {roam.zoomBand} band.
          </p>
        </div>
      )}

      {/* GAP cards: dashed, no image ever, amber/silver not red. */}
      {layerOn('gap-cards') && (
        <div style={{ display: 'grid', gap: 10 }}>
          <h3 style={{ fontSize: 24, margin: 0 }}>Places still needing a real photo</h3>
          {NYC_GAP_CARDS
            .filter((g) => !openBorough || g.borough === openBorough)
            .map((g) => (
              <article key={g.id} style={{ ...cardBox, borderStyle: 'dashed' }} aria-label={g.label}>
                <strong style={{ fontSize: 22 }}>No real photo here yet</strong>
                <span>{g.label} · {g.area} · {g.borough}</span>
                <span>Needs: {g.neededPhoto}</span>
                <ReadBtn text={`${g.label}, ${g.area}. No real photo here yet. Needs: ${g.neededPhoto}`} />
              </article>
            ))}
        </div>
      )}

      {/* Landmark + feed cards, collapsed: seed render only, no
          gateway call in this slice. BLOCKED/link-out zero-media
          is enforced inside LiveFeedCard. */}
      <button type="button" style={{ ...bigBtn(showCards), width: '100%' }}
        aria-expanded={showCards} onClick={() => setShowCards((v) => !v)}>
        LANDMARKS + LIVE FEEDS {showCards ? '▲' : '▼'}
      </button>
      {showCards && (
        <div style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0 }}>
            Feeds truth: NYC DOT BLOCKED until agreement · 511NY waiting on
            your tap · EarthCam link-out only · Windy needs your key tap.
            No private cameras. No face recognition. No tracking.
          </p>
          {cats.LANDMARKS && NYC_LANDMARKS.map((e) => (
            <LandmarkCard key={e.id} entry={e} />
          ))}
          {cats.LIVE_FEEDS && PUBLIC_FEED_ENTRIES.map((e) => (
            <LiveFeedCard key={e.id} entry={e} />
          ))}
          <LiveFeedCard entry={null} />
          <WorldFeedsPanel />
          <UltraHdEarthPanel />
          <WorldZoomPanel />
        </div>
      )}

      {/* Visibility: blueprint categories + free-roam layers.
          Credits/labels can never be toggled off. */}
      <button type="button" style={{ ...bigBtn(showToggles), width: '100%' }}
        aria-expanded={showToggles} onClick={() => setShowToggles((v) => !v)}>
        WHAT I SEE {showToggles ? '▲' : '▼'}
      </button>
      {showToggles && (
        <div style={{ display: 'grid', gap: 8 }}>
          {VISIBILITY_CATEGORIES.map((c) => (
            <button key={c.id} type="button" style={{ ...bigBtn(cats[c.id]), width: '100%' }}
              aria-pressed={cats[c.id]}
              onClick={() => setCatToggles((t) => ({ ...t, [c.id]: !cats[c.id] }))}>
              {cats[c.id] ? '●' : '○'} {c.label} — {c.state}
            </button>
          ))}
          {bandLayers.map((l) => {
            const on = layerOn(l.id);
            const locked = l.id === 'labels';
            return (
              <button key={l.id} type="button" disabled={locked}
                style={{ ...bigBtn(on), width: '100%' }} aria-pressed={on}
                onClick={() => {
                  if (l.state === 'NOT_CONNECTED') {
                    say(`${l.label}: NOT_CONNECTED. Toggling does not turn it on.`);
                  }
                  toggleLayer(l.id, !on);
                }}>
                {on ? '●' : '○'} {l.label} — {l.state}
                {locked ? ' (big labels always on for Daniel)' : ''}
              </button>
            );
          })}
        </div>
      )}

      <footer style={{ fontSize: 17 }}>
        <p style={{ margin: 0 }}>
          Coverage: {coverage.pins} pins · {coverage.photosReferenced} real photos ·{' '}
          {coverage.gapCards} GAP places. Real photo / 3D / simulation always
          labeled. Your location: OFF. No recording.
        </p>
      </footer>
    </section>
  );
};
