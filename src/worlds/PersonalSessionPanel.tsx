import React, { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { checkLockStatus, type LockStatusResult } from '../owner-lock';
import {
  COMPARTMENTS,
  IDENTITY_FIELDS,
  IDENTITY_FIELD_LABELS,
  SEALED_STATE,
  botProjection,
  personalSessionSeal,
} from '../personal-session';

/* Owner Personal Session — Settings > Owner (Lane D, 2026-12-29).
 * Sealed vault shell only: compartments + field labels, no inputs,
 * no values, no recording. Fill/record unlocks only after (1) Daniel
 * activates the owner lock and (2) the encrypted device-local store
 * (WebCrypto AES-GCM in existing IndexedDB v3, no migration) lands.
 * No SSN / card / password / seed / private-key field ever exists
 * here. Bots/STAR/workers see existence only (SAVED/NOT_SAVED). */

export function PersonalSessionPanel() {
  const [lock, setLock] = useState<LockStatusResult>({
    state: 'checking',
    configured: null,
    unreachable: false,
  });

  useEffect(() => {
    let live = true;
    checkLockStatus().then((r) => {
      if (live) setLock(r);
    });
    return () => {
      live = false;
    };
  }, []);

  const view = personalSessionSeal(lock);
  const projection = botProjection(SEALED_STATE);

  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <LockKeyhole className="h-4 w-4 text-[#00B7FF]" />
        <h4 className="text-sm font-semibold uppercase tracking-wider">
          Owner — Personal Session
        </h4>
        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-[#B8B8B8]">
          {view.seal}
        </span>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-[#B8B8B8]">{view.line}</p>
      <p className="mb-3 text-xs leading-relaxed text-[#B8B8B8]">
        Your personal information, ID documents, photos/videos, voice and
        presence clips will live here, encrypted on this device only.
        STAR and the bots see only whether each compartment is saved —
        never the values, images, or recordings. There is no SSN, card,
        password, or seed-phrase field in MTI6, ever.
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {COMPARTMENTS.map((c) => {
          const p = projection.find((x) => x.compartment === c.id);
          return (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2"
            >
              <span className="min-w-0 text-xs text-white">{c.label}</span>
              <span className="shrink-0 text-[11px] uppercase tracking-wide text-[#B8B8B8]">
                {p?.status ?? 'NOT_SAVED'}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mb-1 mt-3 text-[11px] uppercase tracking-wider text-[#B8B8B8]">
        Personal information fields (labels only — sealed)
      </p>
      <div className="flex flex-wrap gap-1.5">
        {IDENTITY_FIELDS.map((f) => (
          <span
            key={f}
            className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-[#B8B8B8]"
          >
            {IDENTITY_FIELD_LABELS[f]}
          </span>
        ))}
      </div>

      <button
        type="button"
        disabled
        className="mt-3 min-h-[44px] w-full cursor-not-allowed rounded-lg border border-white/10 px-3 py-2 text-xs text-[#B8B8B8] opacity-70 sm:w-auto"
        aria-disabled="true"
      >
        Add / record — sealed until owner lock + encrypted store
      </button>
    </div>
  );
}
