// Inventory dashboard panel — nested lazy inside Cockpit Status
// (screens stay 25). Presentation only; data + honesty in
// ../inventory-dashboard. One-tap, big text labels, status as
// text never colour alone. No actions, no execution.
import { INVENTORY_AS_OF, INVENTORY_GAP_QUEUE, INVENTORY_SECTIONS } from '../inventory-dashboard';
import { INVENTORY_AZ, inventoryAzCounts } from '../inventory-az';
import { INVENTORY_BOX_PLAYBOOKS } from '../inventory-box-playbooks';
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
            <p className="mt-1 text-sm">Next smart action: {INVENTORY_BOX_PLAYBOOKS.find((b) => b.sectionId === s.id)?.nextSmartAction ?? 'UNKNOWN'}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-4 text-base font-bold">
        A-Z boxes — every letter filled ({inventoryAzCounts().letters}/26), bots know what to do
      </h3>
      <ul className="mt-2 space-y-2">
        {INVENTORY_AZ.map((b) => (
          <li key={b.letter} className="rounded-xl border border-white/15 p-3 text-sm">
            <p className="text-base font-bold">{b.letter} — {b.topic}</p>
            <p className="mt-1">Bot job: {b.botJob}</p>
            <p className="mt-1 text-[#B8B8B8]">First smart step: {b.smartSteps[0]}</p>
            <p className="mt-1 text-[#FFB020]">State: {b.honestState} · execution DISABLED</p>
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
