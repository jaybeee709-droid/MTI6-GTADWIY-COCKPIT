import { FIFTY_B_LANES } from '../../fifty-b-index';

/* Fifty lanes 11-20 (Dec 27): depth consumers over lanes 5-10.
 * Built/listed is not connected or live; dated probes owed per lane.
 * Camera stills are never live video. Execution disabled. */
export function FiftyBLanesPanel() {
  return (
    <section aria-label="Fifty lanes 11 to 20" style={{ border: '1px solid #355', borderRadius: 12, padding: 12, margin: '12px 0' }}>
      <h3>50 lanes — 11–20 (depth consumers)</h3>
      <p>
        EDGAR, USAspending, Crossref/arXiv/OpenAlex, NYC Socrata, Digitraffic Marine,
        Seattle/King, Finland/HK, Spain/DriveBC and USGS Ashcam stills, Overture themes.
        All NOT_CONNECTED / consumer-ready-untested until a dated probe lands; stills never live video.
      </p>
      <ol start={11}>
        {FIFTY_B_LANES.map((l) => (
          <li key={l.id}>{l.label} — {l.state}. {l.truth} Probe owed: {l.probeOwed}</li>
        ))}
      </ol>
    </section>
  );
}
export default FiftyBLanesPanel;
