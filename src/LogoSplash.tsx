import React, { useCallback, useEffect, useRef } from 'react';
import { Mti6LogoWater } from './Mti6LogoWater';

/** Living logo splash (owner, Dec 25 2026): the MTI6 earth-logo
 * pulses like a heart, little stars twinkle in the landmasses,
 * tap / key / 7s enters. Fail-open: onDone fires exactly once.
 * CSS is TS-injected (stylesheet is at its ceiling). */
export const LOGO_SPLASH_MS = 7000;
const CSS = `
.lsp-pulse{animation:lspPulse 2.5s ease-in-out infinite;will-change:transform}
.lsp-pulse .mlw{width:100%!important;max-width:100%!important;flex:none;display:block}
@keyframes lspPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.lsp-star{position:absolute;border-radius:50%;background:currentColor;box-shadow:0 0 6px currentColor;pointer-events:none;animation:lspTwinkle ease-in-out infinite alternate}
@keyframes lspTwinkle{from{opacity:.15;transform:translate(-50%,-50%) scale(.6)}to{opacity:1;transform:translate(-50%,-50%) scale(1.25)}}
html[data-eye-comfort] .lsp-pulse{animation:none}
html[data-eye-comfort] .lsp-star{animation:none;opacity:.25}
html[data-eye-comfort='late'] .lsp-star{opacity:.18}
html[data-eye-comfort='day'] .lsp-star{opacity:.12}
@media (prefers-reduced-motion:reduce){.lsp-pulse,.lsp-star{animation:none}.lsp-star{opacity:.8}}`;
// Star [x%,y%] over landmasses only: Americas x20-35, Europe/Africa
// x64-80, y35-63 — shield (x40-60), M6 (y66-74) and STAR stay clear.
const STARS: [number, number][] = [
  [22, 36], [26, 35], [30, 37], [34, 36], [20, 40], [25, 41], [30, 40],
  [35, 42], [23, 45], [28, 46], [33, 45], [26, 50], [30, 52], [24, 55],
  [28, 57], [32, 58], [26, 61], [30, 63],
  [65, 36], [70, 35], [75, 37], [80, 38], [64, 41], [69, 40], [74, 42],
  [79, 43], [66, 46], [71, 47], [76, 46], [68, 51], [73, 52], [78, 53],
  [67, 56], [72, 58], [70, 62], [75, 61],
];
const COLORS = ['#fff', '#7FE7FF', '#FFD479', '#C9A7FF'];
let injected = false;

export const LogoSplash: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const doneRef = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    cb.current();
  }, []);
  useEffect(() => {
    try {
      if (!injected && typeof document !== 'undefined') {
        injected = true;
        const s = document.createElement('style');
        s.dataset.mti6LogoSplash = '1';
        s.textContent = CSS;
        document.head.appendChild(s);
      }
    } catch { /* logo still shows without animation CSS */ }
    const t = setTimeout(finish, LOGO_SPLASH_MS);
    return () => clearTimeout(t);
  }, [finish]);
  let stars: React.ReactNode = null;
  try {
    stars = STARS.map(([x, y], i) => {
      const size = 3 + ((i * 7) % 4); // 3-6px
      return <i key={i} className="lsp-star" style={{
        left: `${x}%`, top: `${y}%`, width: size, height: size,
        color: COLORS[(i * 3) % 4],
        animationDuration: `${1.4 + ((i * 5) % 8) * 0.2}s`, // 1.4-2.8s
        animationDelay: `${-((i * 7) % 13) * 0.21}s`,
      }} />;
    });
  } catch { stars = null; }
  return (
    <div role="dialog" aria-label="MTI6 logo — tap to enter" tabIndex={-1} autoFocus
      onClick={finish}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') finish(); }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#000', outline: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 18, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
      <div className="lsp-pulse" style={{ position: 'relative', width: 'min(120vw,102vh,720px)',
        aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Mti6LogoWater size={520} />
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{stars}</div>
      </div>
      <div style={{ color: '#FFF3E0', fontSize: 'clamp(22px,5vw,30px)', fontWeight: 600,
        letterSpacing: '.04em', textAlign: 'center', padding: '0 16px' }}>Tap to enter</div>
    </div>
  );
};
export default LogoSplash;
