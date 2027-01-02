import React, { useEffect } from 'react';
/** Owner logo (Dec 25 2026): compass ring, blue-top Tribe M shield,
 * purple centre/STAR, water-glow edge. Flowing water light moves
 * around the edge and spills into the black around it (owner:
 * "flowing water around the edge of the globe to the black part").
 * CSS is TS-injected (stylesheet is at its ceiling). Eye Comfort
 * (html[data-eye-comfort]) pauses + dims it; reduced-motion and
 * small sizes stay static. One animated instance per screen. */
const CSS = `
.mlw{position:relative;display:inline-block;line-height:0}
.mlw img{position:relative;z-index:2;display:block;width:100%;height:auto;border-radius:50%}
.mlw i{position:absolute;border-radius:50%;pointer-events:none}
.mlw .halo{inset:-14%;z-index:0;background:radial-gradient(circle,transparent 52%,rgba(0,90,200,.34) 64%,rgba(0,40,110,.16) 76%,transparent 88%);filter:blur(10px);animation:mlwPulse 9s ease-in-out infinite}
.mlw .cur{inset:-3.5%;z-index:1;background:conic-gradient(from 0deg,transparent 0 12%,rgba(80,200,255,.55) 20%,transparent 30% 55%,rgba(0,120,255,.45) 65%,transparent 78% 100%);-webkit-mask:radial-gradient(circle,transparent 63%,#000 66%,#000 72%,transparent 76%);mask:radial-gradient(circle,transparent 63%,#000 66%,#000 72%,transparent 76%);animation:mlwSpin 26s linear infinite}
.mlw .cur2{inset:-6%;z-index:1;background:conic-gradient(from 180deg,transparent 0 18%,rgba(0,160,255,.35) 28%,transparent 42% 70%,rgba(120,220,255,.3) 80%,transparent 92%);-webkit-mask:radial-gradient(circle,transparent 64%,#000 67%,#000 71%,transparent 75%);mask:radial-gradient(circle,transparent 64%,#000 67%,#000 71%,transparent 75%);animation:mlwSpinR 38s linear infinite}
@keyframes mlwSpin{to{transform:rotate(360deg)}}
@keyframes mlwSpinR{to{transform:rotate(-360deg)}}
@keyframes mlwPulse{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.035)}}
html[data-eye-comfort] .mlw i{animation-play-state:paused;opacity:.16}
html[data-eye-comfort='late'] .mlw i{opacity:.1}
html[data-eye-comfort='day'] .mlw i{opacity:.07}
@media (prefers-reduced-motion:reduce){.mlw i{animation:none}}
@media print{.mlw i{display:none}}`;
let injected = false;
export const Mti6LogoWater: React.FC<{ size?: number; animated?: boolean }> = ({ size = 240, animated = true }) => {
  useEffect(() => {
    if (injected || typeof document === 'undefined') return;
    injected = true;
    const s = document.createElement('style');
    s.dataset.mti6LogoWater = '1';
    s.textContent = CSS;
    document.head.appendChild(s);
  }, []);
  const flow = animated && size >= 96;
  return (
    <span className="mlw" style={{ width: size, maxWidth: '86vw' }} role="img" aria-label="MTI6 logo">
      {flow && <><i className="halo" /><i className="cur" /><i className="cur2" /></>}
      <img decoding="async" src="./logo-768.webp" srcSet="./logo-512.webp 512w, ./logo-768.webp 768w"
        sizes={`${size}px`} width={size} height={size} alt="" draggable={false} />
    </span>
  );
};
export default Mti6LogoWater;
