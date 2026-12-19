import React from 'react';
import { WORLD_FEED_PROVIDERS, WORLD_FEED_GAPS, worldFeedsCoverage } from '../world-feeds-registry';
/** World feeds: city/town/park/street/waterway. Public only. */
export const WorldFeedsPanel: React.FC = () => {
  const cov = worldFeedsCoverage();
  const say = () => { try { const u = new SpeechSynthesisUtterance(
    `World feeds. ${cov.providers} public providers. NYC first. Blocked feeds stay blocked. No feed means no feed. No private cameras, no face recognition.`);
    window.speechSynthesis.speak(u); } catch { /* read-to-me optional */ } };
  return (
    <section aria-label="World feeds" style={{ display: 'grid', gap: 12 }}>
      <h3 style={{ fontSize: 26, margin: 0 }}>🌍 WORLD FEEDS — PUBLIC ONLY</h3>
      <p style={{ fontSize: 19, margin: 0 }}>
        Every city, town, park, street and waterway. NYC first, then world.
        NO FEED means no verified public camera there yet — never fake.
      </p>
      <button type="button" onClick={say} style={{ fontSize: 20, padding: 14 }}>🔊 READ TO ME</button>
      {WORLD_FEED_PROVIDERS.map((f) => (
        <article key={f.id} style={{ border: '2px solid currentColor', borderRadius: 14, padding: 14 }}>
          <strong style={{ fontSize: 22 }}>{f.label} — {f.truth}</strong>
          <div style={{ fontSize: 18 }}>{f.region} · {f.kinds.join(' · ')}</div>
          <div style={{ fontSize: 17 }}>{f.coverageNote}</div>
          <div style={{ fontSize: 16 }}>Credit: {f.attribution}. {f.termsNote}</div>
        </article>
      ))}
      {WORLD_FEED_GAPS.map((g) => (
        <article key={g.id} style={{ border: '2px dashed currentColor', borderRadius: 14, padding: 14 }}>
          <strong style={{ fontSize: 22 }}>{g.label} — {g.truth}</strong>
          <div style={{ fontSize: 17 }}>{g.reason}</div>
        </article>
      ))}
    </section>
  );
};
export default WorldFeedsPanel;
