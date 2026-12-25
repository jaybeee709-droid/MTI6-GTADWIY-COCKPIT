/* World Engine Map + Immersive Business Template UI (2026-12-13).
 * One master map everywhere; Crypto keeps its separate globe-ball.
 * Records start empty: NO_DATA / NOT_CONNECTED said plainly, zero
 * fake pins. Contract: src/world-engine-map.ts (shared package). */
import React, { useMemo, useState } from 'react';
import { CesiumGlobe } from './CesiumGlobe';
import {
  BUSINESS_RELATIONSHIPS, BUSINESS_ROOMS, CATEGORY_SECTIONS,
  FREE_ROAM_LEVELS, ROOM_BLURBS, SPECIALIZED_STORES,
  draftStoreBlueprint, freeRoamBreadcrumb, mapSummary, surfaceRule,
  type BusinessRecord, type BusinessRelationship, type FreeRoamLevel,
  type WorldEngineSurface,
} from '../world-engine-map';
import { REAL_PHOTO_PACK } from '../real-photo-pack';
import { NYC_GAP_CARDS } from '../world-engine-free-roam';

const btn = (on: boolean): React.CSSProperties => ({
  minHeight: 44, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
  border: `1px solid ${on ? '#00B7FF' : 'rgba(255,255,255,.2)'}`,
  background: on ? 'rgba(0,183,255,.15)' : 'transparent',
  color: on ? '#fff' : '#B8B8B8', fontFamily: 'monospace', fontSize: 11,
});

export const WorldEngineMapPanel: React.FC<{
  surface: WorldEngineSurface;
  records?: BusinessRecord[];
}> = ({ surface, records = [] }) => {
  const rule = surfaceRule(surface);
  const [rels, setRels] = useState<BusinessRelationship[]>([]);
  const [earningsOnly, setEarningsOnly] = useState(surface === 'earnings');
  const [level, setLevel] = useState<FreeRoamLevel>('World');
  const [storeId, setStoreId] = useState(SPECIALIZED_STORES[0].id);
  const [room, setRoom] = useState<(typeof BUSINESS_ROOMS)[number]>('Lobby');
  const [draft, setDraft] = useState<string | null>(null);
  const summary = useMemo(
    () => mapSummary(records, { relationships: rels, earningsOnly }),
    [records, rels, earningsOnly]);
  const store = SPECIALIZED_STORES.find((s) => s.id === storeId) ?? SPECIALIZED_STORES[0];

  if (rule.mapKind === 'crypto-globe-ball') {
    return (
      <section aria-label="Crypto Globe separation" className="rounded-xl border border-white/15 bg-[#101010] p-4">
        <p className="font-mono text-xs font-bold tracking-widest text-white">CRYPTO GLOBE — SEPARATE, CRYPTO-ONLY</p>
        <p className="mt-1 text-sm text-[#B8B8B8]">{rule.note} Local businesses live on the World Engine Map, never here.</p>
      </section>
    );
  }

  return (
    <section aria-label="World Engine Map" className="space-y-3 rounded-xl border border-[#00B7FF]/30 bg-[#101010] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          WORLD ENGINE MAP — {rule.label.toUpperCase()}
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {summary.state} · ENGINE {summary.engine} · {summary.pins} PIN{summary.pins === 1 ? '' : 'S'} · {summary.recorded} RECORDED
        </span>
      </div>
      {/* Owner Dec 25: map first in this section, auto-opened free
          Earth. earnings/hard-assets excluded here — EarningsWorld
          renders its own autoOpen Cesium (no double CDN/quota). */}
      {surface!=='earnings'&&surface!=='hard-assets'&&<CesiumGlobe surface="WORLD MAP ENGINE" autoOpen/>}
      <p className="text-sm text-[#B8B8B8]">
        The one master world map — same map on Home, World, Earnings, Opportunities, Hard Assets,
        Positions and Bot Ops. {rule.note} Pins come only from recorded businesses with recorded
        coordinates + provenance; nothing is invented to fill the map.
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Business relationship filter">
        {BUSINESS_RELATIONSHIPS.map((r) => (
          <button key={r.id} type="button" style={btn(rels.includes(r.id))} title={r.blurb}
            aria-pressed={rels.includes(r.id)}
            onClick={() => setRels(rels.includes(r.id) ? rels.filter((x) => x !== r.id) : [...rels, r.id])}>
            {r.label.toUpperCase()}
          </button>
        ))}
        <button type="button" style={btn(earningsOnly)} aria-pressed={earningsOnly}
          onClick={() => setEarningsOnly(!earningsOnly)}>
          EARNINGS FILTER {earningsOnly ? 'ON' : 'OFF'}
        </button>
      </div>

      <div>
        <p className="font-mono text-[11px] tracking-widest text-white">FREE ROAM</p>
        <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label="Free Roam level">
          {FREE_ROAM_LEVELS.map((l) => (
            <button key={l} type="button" style={btn(level === l)} aria-pressed={level === l}
              onClick={() => setLevel(l)}>{l}</button>
          ))}
        </div>
        <p className="mt-1 font-mono text-xs text-[#B8B8B8]">
          {freeRoamBreadcrumb({ level, labels: {} })} — unrecorded levels stay UNKNOWN.
        </p>
      </div>

      {summary.recorded === 0 ? (
        <p className="text-sm text-[#B8B8B8]">
          NO_DATA — no recorded businesses yet, so zero pins. Discovery records a real business
          (relationship + provenance + recorded coordinates) before anything appears here.
        </p>
      ) : (
        <ul className="space-y-1 text-sm text-[#B8B8B8]">
          {records.map((b) => (
            <li key={b.id}>• {b.name} — {b.relationship} · {b.truthState} · source: {b.provenance}</li>
          ))}
        </ul>
      )}

      <div className="border-t border-white/10 pt-3">
        <p className="font-mono text-xs font-bold tracking-widest text-white">
          REAL PLACE PHOTOS — NEW YORK, ALL FIVE BOROUGHS
        </p>
        <p className="mt-1 text-sm text-[#B8B8B8]">
          Real photographs only, never AI-made-up. Remote Wikimedia
          renditions; full credits in docs/REAL-PHOTO-CREDITS.md.
          Offline, a photo that cannot load leaves its title and
          credit visible — never a fake placeholder.
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {REAL_PHOTO_PACK.map((photo) => (
            <figure key={photo.id} className="min-w-0">
              <img
                src={photo.imageUrl}
                alt={`${photo.title} — ${photo.area}`}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded border border-white/15 object-cover"
              />
              <figcaption className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                {photo.title} · {photo.area}
                <br />
                {photo.attribution}{' '}
                <a
                  href={photo.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
                >
                  SOURCE
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {NYC_GAP_CARDS.map((gap) => (
            <div key={gap.id} className="rounded border border-dashed border-white/25 p-2">
              <p className="text-base font-bold text-white">{gap.label}</p>
              <p className="text-sm text-[#B8B8B8]">{gap.area}</p>
              <p className="mt-1 text-base font-semibold text-white">{gap.message}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 pt-3">
        <p className="font-mono text-xs font-bold tracking-widest text-white">IMMERSIVE BUSINESS TEMPLATE</p>
        <p className="mt-1 font-mono text-[11px] text-[#B8B8B8]">
          Category &gt; {'{'} {CATEGORY_SECTIONS.join(' · ')} {'}'}
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Specialized store">
          {SPECIALIZED_STORES.map((s) => (
            <button key={s.id} type="button" style={btn(storeId === s.id)} aria-pressed={storeId === s.id}
              onClick={() => setStoreId(s.id)}>{s.label}</button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Business room">
          {BUSINESS_ROOMS.map((r) => (
            <button key={r} type="button" style={btn(room === r)} aria-pressed={room === r}
              onClick={() => setRoom(r)}>{r} Room</button>
          ))}
        </div>
        <p className="mt-2 text-sm text-[#B8B8B8]">
          <strong className="text-white">{store.label} — {room}:</strong> {ROOM_BLURBS[room]} {store.guardrail}
        </p>
        <button type="button" style={btn(false)} className="mt-2"
          onClick={() => {
            const d = draftStoreBlueprint({
              category: store.label, draftedBy: 'STAR',
              provenance: 'Owner template doctrine docs/WORLD-ENGINE-MAP.md (2026-12-13)',
            });
            setDraft(d.blueprint
              ? `Blueprint ${d.blueprint.id}: ${d.blueprint.state} — shell only, 0 inventory, 0 prices, drafted by ${d.blueprint.draftedBy}. Daniel reviews before it becomes a store.`
              : d.errors.join(' '));
          }}>
          DRAFT BOT-DESIGNED STORE SHELL (OWNER REVIEW)
        </button>
        {draft ? <p className="mt-1 text-sm text-[#B8B8B8]">{draft}</p> : null}
      </div>
    </section>
  );
};
