import React, { useMemo, useState } from 'react';
import {
  ENTERABLE_BUILDINGS, SIMULATED_INTERIOR_LABEL, buildBuildingInterior,
  enterBuilding, exitBuilding, loadVisits, recordVisit, takeStairs,
  walkToRoom, type InteriorSession, OUTSIDE,
} from '../enterable-buildings';
import { FLOOR_PLAN_SOURCES, resolveFloorPlan } from '../floor-plan-sources';

/* Enterable buildings in Free-Roam (owner Dec 26: "Building are
 * enterable"). Daniel taps a building, walks in the door, room to
 * room through doors, stairs/lift between floors, and exits.
 * TRUTH on screen: every interior is SIMULATED (bot-built) — not
 * the real inside of any real building; real interior data stays
 * NOT_CONNECTED. Big 56px targets, one building at a time. */
export function EnterableBuildingPanel({ placeLabel }: { placeLabel?: string }) {
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [session, setSession] = useState<InteriorSession>(OUTSIDE);
  const [notice, setNotice] = useState('');
  const [visits, setVisits] = useState(() => loadVisits());

  const building = ENTERABLE_BUILDINGS.find((b) => b.id === buildingId) ?? null;
  const interior = useMemo(
    () => (building ? buildBuildingInterior(building) : null), [building]);
  const here = interior?.rooms.find((r) => r.id === session.roomId) ?? null;
  const floorRooms = interior?.rooms.filter((r) => r.floor === session.floor) ?? [];

  const enter = (id: string) => {
    const b = ENTERABLE_BUILDINGS.find((x) => x.id === id);
    if (!b) return;
    const built = buildBuildingInterior(b);
    setBuildingId(id);
    setSession(enterBuilding(built));
    setVisits(recordVisit(id));
    setNotice(`You walked into the ${b.label} — simulated inside.`);
  };
  const exit = () => {
    setSession(exitBuilding());
    setBuildingId(null);
    setNotice('Back outside in Free-Roam.');
  };
  const walk = (roomId: string) => {
    if (!interior) return;
    const r = walkToRoom(interior, session, roomId);
    setSession(r.session);
    setNotice(r.ok
      ? `You are in ${interior.rooms.find((x) => x.id === roomId)?.name ?? 'the room'}.`
      : r.reason);
  };
  const stairs = (dir: 1 | -1) => {
    if (!interior) return;
    const r = takeStairs(interior, session, dir);
    setSession(r.session);
    setNotice(r.ok ? `Floor ${r.session.floor + 1} of ${interior.floors}.` : r.reason);
  };

  return (
    <section aria-label="Enterable buildings" className="rounded-xl border border-cyan-500/40 bg-black/60 p-4">
      <h4 className="text-sm font-bold text-cyan-200">
        🚪 Enterable buildings{placeLabel ? ` — ${placeLabel}` : ''}
      </h4>
      <p className="mt-1 text-[11px] font-semibold text-amber-300">{SIMULATED_INTERIOR_LABEL}</p>
      <p className="mt-1 text-[11px] text-slate-400">
        Floor plans: verified public plan first (OSM indoor / official public maps,
        with credit) — none on record for these buildings yet, so bots generate
        the labelled simulation. Private homes are never fetched (privacy).
      </p>
      {building && (
        <p role="status" className="mt-1 text-[11px] font-semibold text-cyan-200">
          {resolveFloorPlan({ type: building.type }).label}{' '}
          {resolveFloorPlan({ type: building.type }).reason}
        </p>
      )}
      <details className="mt-2">
        <summary className="min-h-[44px] cursor-pointer text-xs font-bold text-slate-300">
          Public floor-plan sources + privacy rules
        </summary>
        <ul className="mt-1 space-y-1 text-[11px] text-slate-400">
          {FLOOR_PLAN_SOURCES.map((s) => (
            <li key={s.id}>
              <span className="font-bold text-slate-200">{s.label}</span>
              {' '}· {s.lawfulUse.replace(/_/g, ' ')} · {s.licence} · {s.note}
              {s.url && <> <a className="text-cyan-300 underline" href={s.url} target="_blank" rel="noreferrer">official page</a></>}
            </li>
          ))}
        </ul>
      </details>

      {!session.inside && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ENTERABLE_BUILDINGS.map((b) => (
            <button key={b.id} type="button" onClick={() => enter(b.id)}
              className="min-h-[56px] rounded-xl border border-slate-600 px-3 py-2 text-left text-sm font-bold text-slate-100">
              {b.label}
              <span className="block text-[10px] font-normal uppercase tracking-wider text-slate-400">
                {b.floors} floor{b.floors > 1 ? 's' : ''} · tap to enter
                {visits.entered[b.id] ? ` · entered ${visits.entered[b.id]}×` : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {session.inside && interior && here && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-white">
              Inside {interior.label} · Floor {session.floor + 1}/{interior.floors} · {here.name}
            </p>
            <button type="button" onClick={exit}
              className="min-h-[56px] rounded-xl border border-[#FFC94D]/60 px-4 py-2 text-sm font-bold text-[#FFC94D]">
              🚪 Exit building
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            In this room: {here.furnishings.join(', ') || 'empty'}
            {here.occupants.length > 0 && <> · {here.occupants.join(', ')} (simulated people)</>}
          </p>

          {/* Floor plan: rooms as blocks, you are the gold room.
              Tap a room with a door from here to walk into it. */}
          <div className="relative mt-3 h-64 w-full overflow-hidden rounded-xl border border-slate-700 bg-[#050505]"
            role="group" aria-label={`Floor ${session.floor + 1} plan`}>
            {floorRooms.map((r) => {
              const reachable = here.doorsTo.includes(r.id);
              const isHere = r.id === here.id;
              return (
                <button key={r.id} type="button" disabled={!reachable && !isHere}
                  onClick={() => walk(r.id)} aria-pressed={isHere}
                  aria-label={`${r.name}${isHere ? ' — you are here' : reachable ? ' — door, tap to walk in' : ' — no door from here'}`}
                  className={`absolute overflow-hidden border p-1 text-left text-[10px] font-bold leading-tight ${
                    isHere
                      ? 'border-[#FFC94D] bg-[#5c3a12] text-white'
                      : reachable
                        ? 'border-cyan-400 text-cyan-100'
                        : 'border-slate-700 text-slate-500'}`}
                  style={{
                    left: `${(r.x / 9) * 100}%`, top: `${(r.y / 9) * 100}%`,
                    width: `${(r.w / 9) * 100}%`, height: `${(r.h / 9) * 100}%`,
                    backgroundColor: isHere ? undefined : r.color,
                    minHeight: 44,
                  }}>
                  {isHere ? '🧍 ' : reachable ? '🚪 ' : ''}{r.name}
                  {r.occupants.length > 0 && <span className="block font-normal">SIM person</span>}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {here.doorsTo.map((id) => {
              const r = interior.rooms.find((x) => x.id === id);
              if (!r) return null;
              return (
                <button key={id} type="button" onClick={() => walk(id)}
                  className="min-h-[56px] rounded-xl border border-cyan-500/60 px-3 py-2 text-sm font-bold text-cyan-100">
                  🚪 {r.name}
                </button>
              );
            })}
            {interior.floors > 1 && (
              <>
                <button type="button" onClick={() => stairs(1)}
                  className="min-h-[56px] rounded-xl border border-[#8B5CFF]/70 px-3 py-2 text-sm font-bold text-[#C4B0FF]">
                  ⬆ Stairs / lift up
                </button>
                <button type="button" onClick={() => stairs(-1)}
                  className="min-h-[56px] rounded-xl border border-[#8B5CFF]/70 px-3 py-2 text-sm font-bold text-[#C4B0FF]">
                  ⬇ Stairs / lift down
                </button>
              </>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Walked: {session.trail.map((id) =>
              interior.rooms.find((r) => r.id === id)?.name ?? id).join(' → ')}
          </p>
        </div>
      )}
      {notice && <p role="status" className="mt-2 text-xs text-amber-300">{notice}</p>}
    </section>
  );
}
