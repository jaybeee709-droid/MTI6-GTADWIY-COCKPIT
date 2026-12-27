import { FIFTY_E_LANES, FIFTY_E_COUNTS } from '../../fifty-e-lanes41-50';

export function FiftyELanesPanel() {
  return (
    <section aria-label="Fifty lanes 41 to 50" style={{ border: '1px solid #355', borderRadius: 12, padding: 12, margin: '12px 0' }}>
      <h3>Lanes 41–50 — depth queues &amp; checklists</h3>
      <p>
        {FIFTY_E_COUNTS.lanes} lanes, {FIFTY_E_COUNTS.queueItems} owed queue items.
        Wallet watch-only, address NO_DATA; dated is not live; listed is not connected;
        execution disabled.
      </p>
      <ol start={41}>
        {FIFTY_E_LANES.map((l) => (
          <li key={l.id}>
            <strong>{l.label}</strong> — {l.state}. {l.truth}
            {' '}Queue: {l.queue.length} owed. Probe owed: {l.probeOwed}
          </li>
        ))}
      </ol>
    </section>
  );
}
export default FiftyELanesPanel;
