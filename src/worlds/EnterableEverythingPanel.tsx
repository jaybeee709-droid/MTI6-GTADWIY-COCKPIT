import React, { useMemo, useState } from 'react';
import {
  ENTERABLE_PLACES, GAME_SIM_LABEL, GAME_TOOLS, SIM_AREAS,
  attemptEntry, enterablePlace, gameTool, leavePlace, loadPlayer,
  moveInside, payFine, restTurn, savePlayer, simArea,
  type AreaLevel, type PlayerState, type ToolId,
} from '../enterable-everything';

/* Everything enterable in Free-Roam (owner Dec 26): houses, cars,
 * restaurants, churches, everywhere — legal entry where open/yours,
 * game break-in with the right game tool where locked, and real
 * game consequences by simulated area: low-crime SIM areas call
 * police fast; high-crime SIM areas confront and may shoot, so
 * messing with SIM people or their stuff can get the character
 * hurt, wanted, fined (fake credits) or jailed (game turns).
 * TRUTH on screen: GAME SIMULATION only — real crime/interior data
 * NOT_CONNECTED. Big 56px targets, plain words. */
export function EnterableEverythingPanel() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayer());
  const [placeId, setPlaceId] = useState('house');
  const [areaLevel, setAreaLevel] = useState<AreaLevel>('MEDIUM');
  const [toolId, setToolId] = useState<ToolId>('none');
  const [attemptNo, setAttemptNo] = useState(1);
  const [notice, setNotice] = useState(
    'Pick a place, an area, and a tool — then try the door.');
  const place = useMemo(() => enterablePlace(placeId) ?? ENTERABLE_PLACES[0], [placeId]);
  const inside = player.insidePlaceId ? enterablePlace(player.insidePlaceId) : null;

  const apply = (next: PlayerState) => setPlayer(savePlayer(next));
  const tryEntry = (entryId: string) => {
    const entry = place.entries.find((e) => e.id === entryId);
    if (!entry) return;
    const r = attemptEntry(
      player, place, entry, gameTool(toolId), simArea(areaLevel), attemptNo);
    setAttemptNo((n) => n + 1);
    apply(r.player);
    setNotice(`${r.headline} ${r.detail}`);
  };
  const btn = 'min-h-[56px] rounded-lg border px-3 py-2 text-left text-xs font-bold';
  const chip = (on: boolean) =>
    `${btn} ${on ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
      : 'border-slate-600 bg-slate-800/60 text-slate-200'}`;

  return (
    <section aria-label="Everything enterable" className="rounded-xl border border-amber-500/40 bg-black/60 p-4">
      <h4 className="text-sm font-bold text-amber-200">
        🚪 Everything enterable — houses, cars, restaurants, churches, everywhere
      </h4>
      <p className="mt-1 text-[11px] font-semibold text-amber-300">{GAME_SIM_LABEL}</p>
      <p role="status" className="mt-2 text-xs font-bold text-cyan-100">
        ❤️ Health {player.health}/100 · ⭐ Wanted {player.wanted}/5 · 🪙 {player.credits} fake credits
        {player.jailTurns > 0 ? ` · 🔒 Jail ${player.jailTurns} turn(s)` : ''}
        {inside ? ` · Inside: ${inside.label} — ${player.room ?? ''}` : ''}
      </p>
      <p role="status" aria-live="polite" className="mt-1 text-xs text-slate-200">{notice}</p>

      {inside ? (
        <div className="mt-3">
          <p className="text-[11px] font-bold text-slate-300">Rooms — tap to walk:</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {inside.rooms.map((room) => (
              <button key={room} type="button" className={chip(player.room === room)}
                onClick={() => { apply(moveInside(player, inside, room)); setNotice(`You are in: ${room} (SIM).`); }}>
                {room}
              </button>
            ))}
            <button type="button" className={chip(false)}
              onClick={() => { apply(leavePlace(player)); setNotice('Back outside in Free-Roam.'); }}>
              🚶 Leave
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-3 text-[11px] font-bold text-slate-300">1 · Pick a place:</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {ENTERABLE_PLACES.map((p) => (
              <button key={p.id} type="button" className={chip(placeId === p.id)}
                aria-pressed={placeId === p.id} onClick={() => setPlaceId(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">{place.note} Rooms: {place.rooms.join(' · ')}</p>

          <p className="mt-3 text-[11px] font-bold text-slate-300">2 · Pick the SIM area:</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {SIM_AREAS.map((a) => (
              <button key={a.level} type="button" className={chip(areaLevel === a.level)}
                aria-pressed={areaLevel === a.level} onClick={() => setAreaLevel(a.level)}>
                {a.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{simArea(areaLevel).note}</p>

          <p className="mt-3 text-[11px] font-bold text-slate-300">3 · Pick your game tool:</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {GAME_TOOLS.map((t) => (
              <button key={t.id} type="button" className={chip(toolId === t.id)}
                aria-pressed={toolId === t.id} onClick={() => setToolId(t.id)}>
                {t.label}{t.priceCredits ? ` · ${t.priceCredits}🪙` : ''}
              </button>
            ))}
          </div>

          <p className="mt-3 text-[11px] font-bold text-slate-300">4 · Try an entry:</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {place.entries.map((e) => (
              <button key={e.id} type="button" className={chip(false)}
                onClick={() => tryEntry(e.id)}>
                {e.legal || e.lockLevel === 0
                  ? `🚪 ${e.label} — open, legal`
                  : `🔒 ${e.label} — lock level ${e.lockLevel}`}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={chip(false)}
          onClick={() => { apply(restTurn(player)); setNotice('You rested / laid low: +20 health, wanted −1, jail turn passed.'); }}>
          🌙 Rest / lie low
        </button>
        <button type="button" className={chip(false)}
          onClick={() => {
            const next = payFine(player);
            apply(next);
            setNotice(next.wanted === 0 && player.wanted > 0
              ? 'Fake fine paid — wanted cleared.'
              : 'No fine to pay, or not enough fake credits.');
          }}>
          🪙 Pay fine, clear wanted
        </button>
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        Game only: tools are game items, fines are fake credits, jail is game turns.
        Nothing here is real crime data or real instructions.
      </p>
    </section>
  );
}
