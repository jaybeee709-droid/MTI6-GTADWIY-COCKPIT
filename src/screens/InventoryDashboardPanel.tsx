// Inventory dashboard panel — nested lazy inside Cockpit Status
// (screens stay 25). Presentation only; data + honesty in
// ../inventory-dashboard. One-tap, big text labels, status as
// text never colour alone. No actions, no execution.
import { INVENTORY_AS_OF, INVENTORY_GAP_QUEUE, INVENTORY_SECTIONS } from '../inventory-dashboard';
import { Panel } from './shared';

export function InventoryDashboardPanel() {
  return (
    <Panel title={`Inventories — every registry, honest counts (as of ${INVENTORY_AS_OF})`}>
      <p className="text-sm text-[#B8B8B8]">
        Universes are never added together. DISCOVERED is not VERIFIED, wired is not live,
        UNKNOWN is never shown as zero. Bots prepare; owner approves. CAN_EXECUTE=false.
      </p>
      <ul className="mt-3 space-y-3">
        {INVENTORY_SECTIONS.map((s) => (
          <li key={s.id} className="rounded-xl border border-white/15 p-3">
            <p className="text-base font-bold">{s.label}: {s.total}</p>
            <p className="mt-1 text-sm">{s.breakdown}</p>
            <p className="mt-1 text-sm text-[#FFB020]">Truth: {s.truth}</p>
            <p className="mt-1 text-sm text-[#B8B8B8]">Source: {s.source} · Bot: {s.assignedBot}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-4 text-base font-bold">Gap queue — bots prepare, owner rules</h3>
      <ul className="mt-2 space-y-2">
        {INVENTORY_GAP_QUEUE.map((g) => (
          <li key={g.id} className="rounded-xl border border-white/15 p-3 text-sm">
            <p>{g.gap}</p>
            <p className="mt-1 text-[#B8B8B8]">{g.assignment} · {g.state}
              {g.ownerStep ? ` · Owner step: ${g.ownerStep}` : ''}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
