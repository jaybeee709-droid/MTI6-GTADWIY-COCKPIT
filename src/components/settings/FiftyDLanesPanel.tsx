import { FIFTY_D_LANES, FIFTY_D_COUNTS } from '../../fifty-d-lanes31-40';

/* Lanes 31-40 depth panel. Integrator mounts this; listing is
 * not connected — dated probes are still owed per lane. */
export function FiftyDLanesPanel() {
  return (
    <section aria-label="Fifty lanes 31 to 40 depth"
      style={{ border: '1px solid #355', borderRadius: 12, padding: 12, margin: '12px 0' }}>
      <h3>Lanes 31–40 — keyless depth</h3>
      <p>
        {FIFTY_D_COUNTS.total} lanes: {FIFTY_D_COUNTS.configuredUntested} configured
        untested, {FIFTY_D_COUNTS.notConnected} not connected. Parsers/planners only;
        a dated probe proves connection. Forecasts, tide predictions, and MTA trip
        updates are predicted, never live. Execution disabled.
      </p>
      <ol>
        {FIFTY_D_LANES.map((r) => (
          <li key={r.id}>
            Lane {r.lane}: {r.label} — {r.state}. Builds on {r.buildsOn}. {r.truth}
          </li>
        ))}
      </ol>
    </section>
  );
}
export default FiftyDLanesPanel;
