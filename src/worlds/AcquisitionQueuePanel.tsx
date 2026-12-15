import React, { useState } from 'react';
import {
  ACQUISITION_QUEUE, KEYLESS_PROBES, acquisitionQueueSummary, parseMeshtasticHardware,
} from '../acquisition-queue';
import { fetchKeyedSeamStatus } from '../live-data-keyed-seams';
import { governed, type Observation } from '../live-data-core';

/* Owner Acquisition Queue (Lane 21): keyless wired directly; owner
 * steps queued one by one with exact instructions. Bots never sign
 * up, fetch keys, or connect wallets. Env var names only. Status
 * UNKNOWN when gateway absent — never assumed pending or done. */

type MeshRead = { devices: number; platforms: number };

function fetchMeshtastic(): Promise<Observation<MeshRead>> {
  return governed<MeshRead>('acquisition:meshtastic-hardware', 3_600_000,
    ['Meshtastic api.meshtastic.org (keyless, probed 2026-12-15)'], async () => {
      const res = await fetch('https://api.meshtastic.org/resource/deviceHardware');
      if (!res.ok) return null;
      const parsed = parseMeshtasticHardware(await res.json().catch(() => null));
      if (!parsed) return null;
      return { value: parsed, source: 'Meshtastic device hardware catalogue',
        note: 'Counts only; device ids dropped. Wireless mesh hardware reference, not live network state.' };
    });
}

const btn = 'min-h-[44px] rounded-lg border border-cyan-400/40 px-3 py-2 text-[12px] font-semibold text-cyan-200';

export function AcquisitionQueuePanel() {
  const s = acquisitionQueueSummary();
  const [open, setOpen] = useState<string | null>(ACQUISITION_QUEUE[0].id);
  const [status, setStatus] = useState<Record<string, boolean | null> | null>(null);
  const [mesh, setMesh] = useState<Observation<MeshRead> | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true);
    const [st, m] = await Promise.all([fetchKeyedSeamStatus(), fetchMeshtastic()]);
    setStatus(st.value?.configured ?? null);
    setMesh(m);
    setBusy(false);
  };

  return (
    <section className="rounded-xl bg-[#101828] p-3 text-slate-100">
      <h3 className="text-[15px] font-bold text-[#FFD76A]">🔑 Owner Acquisition Queue — APIs · Wallets · Wireless · RPCs</h3>
      <p className="mt-1 text-[12px] text-slate-300">
        Keyless endpoints are wired directly ({s.keylessWired} live-probed). Anything needing sign-on is queued
        here one by one ({s.ownerCards} cards) — bots never sign up as you, fetch keys, or connect wallets;
        you do each step yourself, we verify after. {s.probedBlocked} probed endpoints blocked keyless and
        queued behind seams instead of stalling.
      </p>
      <button type="button" className={`${btn} mt-2`} onClick={load} disabled={busy}>
        {busy ? 'Checking…' : 'Check live status + wireless catalogue'}
      </button>
      {mesh?.value ? (
        <p className="mt-2 text-[12px] text-cyan-200">
          📡 Meshtastic wireless catalogue LIVE: {mesh.value.devices} devices · {mesh.value.platforms} platforms
          <span className="text-slate-400"> — {mesh.note}</span>
        </p>
      ) : mesh ? (
        <p className="mt-2 text-[12px] text-[#FFB020]">📡 Meshtastic catalogue NO DATA right now — UNKNOWN, never zero.</p>
      ) : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {ACQUISITION_QUEUE.map((c) => {
          const configured = status ? status[c.id] : null;
          const badge = c.kind === 'WALLET_PUBLIC_ADDRESS'
            ? 'OWNER STEP · public address only'
            : configured === true ? 'KEY PLACED'
            : configured === false ? 'NOT_CONFIGURED · awaiting owner'
            : 'STATUS UNKNOWN · check live';
          return (
            <article key={c.id} className="rounded-lg bg-[#151515] px-3 py-2.5">
              <button type="button" className="min-h-[44px] w-full text-left"
                onClick={() => setOpen(open === c.id ? null : c.id)}
                aria-expanded={open === c.id}>
                <span className="text-[13px] font-semibold">#{c.order} {c.name}</span>
                <span className="block text-[11px] text-[#FFB020]">{badge}{c.envVar ? ` · ${c.envVar}` : ''}</span>
              </button>
              {open === c.id ? (
                <div className="text-[12px] text-slate-300">
                  <p><span className="text-[#FFD76A]">Unlocks:</span> {c.unlocks}</p>
                  <p className="mt-1"><span className="text-cyan-200">Seam:</span> {c.seamState}</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    {c.ownerSteps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                  <a className={`${btn} mt-2 inline-flex items-center`} href={c.officialUrl}
                    target="_blank" rel="noreferrer">Open official site ↗</a>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
      <details className="mt-3">
        <summary className="min-h-[44px] cursor-pointer text-[12px] font-semibold text-cyan-200">
          Keyless probe record 2026-12-15 ({KEYLESS_PROBES.length} endpoints)
        </summary>
        <ul className="mt-1 space-y-1 text-[11px] text-slate-300">
          {KEYLESS_PROBES.map((p) => (
            <li key={p.id}>
              <span className={p.state === 'WIRED_KEYLESS' ? 'text-cyan-200' : 'text-[#FFB020]'}>{p.state}</span>
              {' '}{p.name} — {p.result}. {p.note}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
