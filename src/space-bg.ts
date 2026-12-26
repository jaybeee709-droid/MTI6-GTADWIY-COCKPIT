import type React from 'react';

/** Gemini-adopted background treatment (owner, 2026-11-23): the
 *  concept set's deep-space tint, rendered ONLY in the platform's
 *  own colours (#00B7FF command cyan, #8B5CFF STAR purple) over the
 *  ruled #050505 base. Backgrounds only — no token or status colour
 *  changes.
 *
 *  Lane L (Dec 14, 2026): moved verbatim out of CryptoWorld-core
 *  into this leaf module. Fifteen files imported SPACE_BG from
 *  CryptoWorld, which statically pinned the whole DEX and CEX World
 *  into the entry bundle and defeated lazy world chunks. */
export const SPACE_BG: React.CSSProperties = {
  backgroundImage:
    'radial-gradient(1100px 550px at 85% -10%, rgba(139,92,255,0.16), transparent 60%), radial-gradient(900px 500px at -10% 0%, rgba(0,183,255,0.12), transparent 55%), linear-gradient(#050505, #050505)',
};
