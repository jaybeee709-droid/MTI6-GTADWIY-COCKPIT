/* Circle icon selectors (Daniel Dec 31 2026: app icon in a
 * circle like the news selection — assets in CEX/DEX World,
 * earning apps in Earnings World).
 * No copied logos/trademark images: asset symbol or app
 * initials as text inside a coloured circle. Colour is
 * identity only, deterministic from the name/symbol; palette
 * carries no status meaning — no profit green, no alert red,
 * absence is never green. Selected ring is violet #8B5CFF
 * (STAR/AI/bots colour, never a status). Right-side meta is
 * passed in by callers from real data already shown; this
 * module invents no price, state, or earnings. */
export const CIRCLE_SELECTED_RING = '#8B5CFF';
export const CIRCLE_ICON_EXECUTION = 'DISABLED' as const;
export function circleIconCanExecute(): false { return false; }

/* Identity palette only — deliberately excludes #32D74B
 * (profits/verified) and alert red (confirmed-active only). */
export const CIRCLE_PALETTE = [
  '#8B5CFF', '#00B7FF', '#D9A441', '#FF8A3D',
  '#3D7BFF', '#00C2A8', '#E35CA8', '#6C7BFF',
  '#B7791F', '#0091C7', '#7A4FD0', '#C75B39',
] as const;

export function circleColorFor(seed: string): string {
  let h = 0;
  const s = (seed || '?').toUpperCase();
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return CIRCLE_PALETTE[h % CIRCLE_PALETTE.length];
}

/* Symbol wins for assets (BTC, ETH… capped 4 chars so it fits
 * the circle); otherwise app initials: first letters of the
 * first two words, or first two letters of one word. */
export function circleLabelFor(name: string, symbol?: string | null): string {
  const sym = (symbol ?? '').trim().toUpperCase();
  if (sym) return sym.slice(0, 4);
  const words = (name || '?').trim().split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function circleIconProblems(): string[] {
  const out: string[] = [];
  if (CIRCLE_SELECTED_RING !== '#8B5CFF') out.push('selected ring not violet');
  if ((CIRCLE_PALETTE as readonly string[]).includes('#32D74B')) out.push('palette has profit green');
  if (CIRCLE_PALETTE.some((c) => /^#(FF3B30|FF0000|E53935)$/i.test(c))) out.push('palette has alert red');
  if (circleLabelFor('Bitcoin', 'BTC') !== 'BTC') out.push('symbol label broken');
  if (circleLabelFor('Swagbucks') !== 'SW') out.push('one-word initials broken');
  if (circleLabelFor('Investor Business Daily') !== 'IB') out.push('two-word initials broken');
  if (circleColorFor('BTC') !== circleColorFor('btc')) out.push('colour not deterministic');
  return out;
}
