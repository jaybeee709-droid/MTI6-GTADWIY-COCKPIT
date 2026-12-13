/* Shared XP level curve (single home: packages/knowledge-data,
 * web + Expo mobile/tablet). XP is a progress marker for
 * recorded work only — never earnings, never a score. Moved
 * verbatim from src/crypto-progress.ts (2026-12-13 mobile/
 * tablet parity) so Earnings + Crypto progress share one curve
 * instead of copying it. */
export function levelForXp(xp: number): { level: number; xpIntoLevel: number; xpForNextLevel: number } {
  let level = 1; let floor = 0; let step = 100;
  while (xp >= floor + step) { floor += step; step += 50; level += 1; }
  return { level, xpIntoLevel: xp - floor, xpForNextLevel: step };
}
