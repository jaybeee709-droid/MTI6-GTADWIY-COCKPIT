/* Six moving HD landscape sections (owner Dec 26): animated
 * generated scenes — cities/vehicles/planes/people/animals,
 * countryside, islands, wild water, monuments, Bible places.
 * Every tile says SIMULATED. Motion respects prefs + reduced
 * motion. Used on the PIN/start screen and the game menu. */
import React, { useEffect, useState } from 'react';
import {
  LANDSCAPE_SECTIONS, LANDSCAPE_TRUTH, loadLandscapePrefs, saveLandscapePrefs,
  sceneAt, sixTiles, type LandscapePrefs, type LandscapeScene,
} from '../entry-landscapes';

const MOVER: Record<LandscapeScene['movers'][number], string> = {
  car: '🚗', plane: '✈️', person: '🚶', animal: '🐎', boat: '⛵', bird: '🦅',
};
const CSS = `
@keyframes mti6Drift{from{transform:translateX(-18%)}to{transform:translateX(118%)}}
@keyframes mti6Bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes mti6SceneIn{from{opacity:.25;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}
.mti6-mover{position:absolute;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55))}
.mti6-scene{animation:mti6SceneIn 1.2s ease both}
@media (prefers-reduced-motion:reduce){.mti6-mover,.mti6-scene{animation:none!important}}`;
let injected = false;
function injectCss(): void {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const s = document.createElement('style');
  s.dataset.mti6Landscapes = '1'; s.textContent = CSS;
  document.head.appendChild(s);
}

export const LandscapeTiles: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const [prefs, setPrefs] = useState<LandscapePrefs>(loadLandscapePrefs);
  const [step, setStep] = useState(0);
  useEffect(() => {
    injectCss();
    const on = () => setPrefs(loadLandscapePrefs());
    window.addEventListener('mti6-landscapes', on);
    return () => window.removeEventListener('mti6-landscapes', on);
  }, []);
  useEffect(() => {
    if (!prefs.motion) return;
    const t = setInterval(() => setStep((s) => s + 1), prefs.rotateMs);
    return () => clearInterval(t);
  }, [prefs.motion, prefs.rotateMs]);
  const tiles = sixTiles(prefs);
  return (
    <div aria-label="Six moving landscape sections — simulated generated artwork">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 0 }}>
        {tiles.map((section, i) => {
          const scene = sceneAt(section, step + i);
          return (
            <div key={`${section.id}-${scene.place}`} className="mti6-scene"
              style={{ position: 'relative', overflow: 'hidden',
                minHeight: compact ? 110 : 170, padding: 12,
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                background: `linear-gradient(180deg,${scene.sky[0]} 0%,${scene.sky[1]} 58%,${scene.ground} 58.5%,${scene.ground} 100%)` }}>
              <div aria-hidden style={{ position: 'absolute', top: '12%', right: '10%',
                width: 34, height: 34, borderRadius: '50%', background: scene.accent,
                boxShadow: `0 0 26px ${scene.accent}`, opacity: .9 }} />
              <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: '34%',
                height: '24%', opacity: .5,
                background: `repeating-linear-gradient(90deg,transparent 0 26px,rgba(0,0,0,.55) 26px 44px)` }} />
              {scene.movers.map((m, j) => (
                <span key={j} aria-hidden className="mti6-mover"
                  style={{ left: 0, bottom: `${8 + j * 13}%`,
                    fontSize: m === 'plane' || m === 'bird' ? 26 : 30,
                    animation: prefs.motion
                      ? `mti6Drift ${9 + j * 3.5}s linear ${-j * 2.7}s infinite, mti6Bob ${1.6 + j * .4}s ease-in-out infinite`
                      : 'none',
                    transform: prefs.motion ? undefined : `translateX(${18 + j * 22}%)` }}>
                  {MOVER[m]}
                </span>
              ))}
              {/* SIMULATED stays on-tile even when labels are off. */}
              {!prefs.labels && (
                <div style={{ position: 'relative', color: '#fff', fontSize: 11,
                  fontWeight: 800, letterSpacing: 1, textShadow: '1px 1px 0 #000' }}>
                  SIMULATED
                </div>
              )}
              {prefs.labels && (
                <div style={{ position: 'relative', color: '#fff' }}>
                  <strong style={{ fontSize: compact ? 16 : 21, textShadow: '2px 2px 0 #000' }}>
                    {section.icon} {scene.place}
                  </strong>
                  <div style={{ fontSize: 13, textShadow: '1px 1px 0 #000' }}>
                    {section.name} · {scene.detail}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>
                    SIMULATED · generated moving artwork
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 12, margin: '6px 10px', opacity: .85 }}>{LANDSCAPE_TRUTH}</p>
    </div>
  );
};

/** Customize the six sections — Settings + game menu share this. */
export const LandscapePrefsPanel: React.FC = () => {
  const [prefs, setPrefs] = useState<LandscapePrefs>(loadLandscapePrefs);
  const apply = (p: LandscapePrefs) => setPrefs(saveLandscapePrefs(p));
  const toggle = (id: LandscapePrefs['enabled'][number]) => {
    const has = prefs.enabled.includes(id);
    const enabled = has ? prefs.enabled.filter((x) => x !== id) : [...prefs.enabled, id];
    if (enabled.length) apply({ ...prefs, enabled });
  };
  const btn = (on: boolean): React.CSSProperties => ({
    minHeight: 56, padding: '10px 14px', borderRadius: 14, fontSize: 16, fontWeight: 800,
    border: `2px solid ${on ? '#32D74B' : '#555'}`, cursor: 'pointer',
    background: on ? 'rgba(50,215,75,.16)' : 'rgba(255,255,255,.05)', color: '#fff',
  });
  return (
    <section aria-label="Entry landscape photo setup" style={{ display: 'grid', gap: 10 }}>
      <strong style={{ fontSize: 19 }}>🖼️ Landscape sections — photo setup</strong>
      <p style={{ fontSize: 14, margin: 0 }}>
        Six moving sections after sign-in/PIN and on the game menu. Tap sections on/off
        (order = tap order). Generated SIMULATED artwork, never live.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {LANDSCAPE_SECTIONS.map((s) => (
          <button key={s.id} type="button" aria-pressed={prefs.enabled.includes(s.id)}
            style={btn(prefs.enabled.includes(s.id))} onClick={() => toggle(s.id)}>
            {s.icon} {s.name} {prefs.enabled.includes(s.id) ? 'ON' : 'OFF'}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button type="button" aria-pressed={prefs.motion} style={btn(prefs.motion)}
          onClick={() => apply({ ...prefs, motion: !prefs.motion })}>
          🎬 Motion {prefs.motion ? 'ON' : 'OFF'}
        </button>
        <button type="button" aria-pressed={prefs.labels} style={btn(prefs.labels)}
          onClick={() => apply({ ...prefs, labels: !prefs.labels })}>
          🏷️ Labels {prefs.labels ? 'ON' : 'OFF'}
        </button>
        {[4000, 6000, 10000, 15000].map((ms) => (
          <button key={ms} type="button" aria-pressed={prefs.rotateMs === ms}
            style={btn(prefs.rotateMs === ms)} onClick={() => apply({ ...prefs, rotateMs: ms })}>
            ⏱️ {ms / 1000}s
          </button>
        ))}
      </div>
      <LandscapeTiles compact />
    </section>
  );
};
