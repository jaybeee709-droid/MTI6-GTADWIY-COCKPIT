// Inventory dashboard — every registry, one honest view (owner
// Dec 19: "inventories full, bots handle anything"). Summary
// constants only (bundle discipline); scripts/inventory-
// dashboard-test.mjs re-derives each count from its canonical
// source so drift fails the test, never ships stale. Universes
// are never summed; each keeps its own status words.
// DISCOVERED != VERIFIED != LIVE. CAN_EXECUTE=false.
export const INVENTORY_CAN_EXECUTE = false;
export const INVENTORY_AS_OF = '2026-12-19';
export interface InventorySection {
  id: string; label: string; total: string; breakdown: string;
  truth: string; source: string; assignedBot: string;
}
export const INVENTORY_SECTIONS: InventorySection[] = [
  { id: 'providers', label: 'Providers / cloud', total: '175 records · 35 categories', breakdown: 'LIVE_VERIFIED 56 · PARTIALLY_CONNECTED 10 · NOT_CONNECTED 69 · PLANNED 22 · CONFIGURED_UNTESTED 15 · ERROR 2 · DISABLED 1; cloud slice 7, VPS PLANNED', truth: 'Recorded statuses, not re-probed', source: 'src/master-network-registry.ts', assignedBot: 'STAR (monitor/prepare)' },
  { id: 'connections', label: 'Connection Control Center', total: '48 seed rows', breakdown: 'LIVE 17 · NOT_CONNECTED 18 · NO_DATA 9 · DELAYED/STALE/DISCONNECTED/ERROR 1 each (docs said 57 — drift flagged in gap queue)', truth: 'Recorded 2026-12-18/19; stale LIVE downgraded at read', source: 'src/connection-control-center.ts', assignedBot: 'STAR (monitor/prepare)' },
  { id: 'apis', label: 'API panel', total: '84 keyless + 7 keyed seams', breakdown: '14 tiers x 6 keyless; keyed seams NOT_CONFIGURED until owner places keys; Tier 15-28: 84 candidates NOT_CONNECTED outside panel', truth: 'Seams are pipelines, not connections', source: 'packages/knowledge-data/src/api-tier-metadata.ts', assignedBot: 'ISSACHAR (research/prepare)' },
  { id: 'api-registry', label: 'Assigned-principal API registry', total: '91 entries · 82 wired', breakdown: '19+49+23 entries, 19+43+20 wired — different universe from panel (84+7=91 is coincidence)', truth: 'Wired != verified live', source: 'packages/knowledge-data/src/api-registry-core.ts', assignedBot: 'ISSACHAR (research/prepare)' },
  { id: 'dex', label: 'DEX workspaces (DEX58)', total: '53+2+3+0 = 58', breakdown: '53 live-leg · 2 structured (globe, encyclopedia) · 3 gated/no-feed shells · 0 no-live-leg; modes 31', truth: 'Render-derived; flips flagged only', source: 'src/dex58-immersive.ts', assignedBot: 'JUDAH (monitor/prepare)' },
  { id: 'earning', label: 'Earning sources', total: '101 sources · 16 categories', breakdown: 'Joinable by owner 94 DISCOVERED · closed/do-not-join 5 · unconfirmed 2 · verified 0; walkthroughs 19 built', truth: 'DISCOVERED, checked 2026-12-14; joining is owner-only', source: 'packages/knowledge-data/src/earning-sources.ts', assignedBot: 'JOSEPH (prepare walkthroughs)' },
  { id: 'mining', label: 'Mining sources', total: '61 sources + 16 gift overlay', breakdown: 'LIVE_PROBED 19 (2026-12-14) · DISCOVERED 21 · KEY_REQUIRED 12 · NOT_MOUNTED 6 · UNREACHABLE 3; cloud-mining catalogued 0', truth: 'Dated probe evidence, not live now', source: 'packages/knowledge-data/src/mining-sources.ts', assignedBot: 'ISSACHAR (research/prepare)' },
  { id: 'knowledge', label: 'Knowledge', total: '2,784 encyclopedia · 32 mining concepts / 8 categories', breakdown: 'Encyclopedia: 28 families + 60 majors + 334 types + 404 strategies + 1,014 actions + 944 sub-actions, ALL UNVERIFIED; KL domains 6 (2 LIVE, 2 PARTIAL, 1 NOT_CONNECTED, 1 RESERVED)', truth: 'UNVERIFIED; mining/entity domains PROPOSED_NOT_WIRED', source: 'packages/knowledge-data/src/encyclopedia-core.ts', assignedBot: 'LEVI (curate/prepare)' },
  { id: 'tools', label: 'Tools / Tool Router', total: '16 registered · 23 classes', breakdown: '12 WIRED · 3 STRUCTURED · 1 NOT_CONNECTED (wallet-watch); all DISABLED, grant null, availability 0 until owner confirms', truth: 'Capability != permission; financial tools UNAVAILABLE', source: 'src/tool-router.ts', assignedBot: 'STAR (grant proposals only)' },
  { id: 'strategies', label: 'Strategies / intelligence', total: '404 strategy records · 60 canonical majors', breakdown: 'Intel fabric ranks by 5 shown components, no single score, UNKNOWN last; paper only', truth: '60 = majors, not strategies; CAN_EXECUTE=false', source: 'packages/knowledge-data/src/intel-fabric.ts', assignedBot: 'JUDAH (prepare, caps/stops)' },
  { id: 'bots', label: 'Bots / roster', total: '20 roster · 58 presenters', breakdown: '1 STAR + 12 Tribes (MANASSEH canonical) + 7 Angels APPROVED; 58 bots are presentation only, never live; workers 0 fresh heartbeats', truth: 'Approval/assignment != activity', source: 'packages/knowledge-data/src/principal-registry.ts', assignedBot: 'STAR (command/prepare)' },
  { id: 'worlds', label: 'Worlds / screens', total: '25 web screens · 25 mobile sections', breakdown: 'Mobile parity 25/25 structural (4 tab + 21 stack); device proof UNMEASURED; sweep 524 test suites discovered', truth: 'Structure != device proof; discovered != passed', source: 'src/app-types.tsx', assignedBot: 'BENJAMIN (verify/prepare)' },
];
export interface InventoryGap {
  id: string; gap: string; ownerStep: string | null;
  assignment: string; state: 'PROPOSED_NOT_ASSIGNED';
}
const gap = (id: string, g: string, ownerStep: string | null, assignment: string): InventoryGap =>
  ({ id, gap: g, ownerStep, assignment, state: 'PROPOSED_NOT_ASSIGNED' });
export const INVENTORY_GAP_QUEUE: InventoryGap[] = [
  gap('ccc-docs-drift', 'CCC seed is 48 rows in code; living docs said 57', null, 'BENJAMIN: correct docs to derived 48'),
  gap('kl-domains', 'miningKnowledge + entityUniverse domains PROPOSED_NOT_WIRED', 'Owner ruling to wire KL domains', 'LEVI: prepare ruling packet'),
  gap('tool-grants', '16 tools DISABLED, grants null, availability 0', 'Owner confirms STAR grants one by one', 'STAR: prepare grant cards'),
  gap('keyed-seams', '7 keyed API seams NOT_CONFIGURED; 22 key-name registry gaps', 'Owner places keys in Netlify env (never chat)', 'ISSACHAR: prepare owner key cards'),
  gap('dex-shells', '3 DEX gated/no-feed shells not rendered', 'Owner flip ruling', 'JUDAH: keep evidence packet current'),
  gap('encyclopedia', '2,784 records all UNVERIFIED; promotion unruled', 'Owner per-class promotion ruling', 'LEVI: prepare promotion classes'),
  gap('earning-verified', 'Earning verified 0; joining unconfirmed', 'Owner joins walkthroughs one by one', 'JOSEPH: prepare next walkthrough'),
  gap('rq5-angel', 'Angel Tool Router actor denied (RQ5 open)', 'Owner RQ5 ruling', 'MICHAEL: proposal only, no execution'),
  gap('mobile-proof', 'Mobile parity structural; device proof UNMEASURED', 'Owner device check when ready', 'BENJAMIN: prepare 360px checklist'),
  gap('providers-cloud', 'Cloud/VPS providers PLANNED/NOT_CONNECTED, no single registry', 'Owner approves each provider sign-up', 'STAR: prepare provider cards, $0-first'),
];
export function validateInventoryDashboard(): string[] {
  const bad: string[] = [];
  if (INVENTORY_CAN_EXECUTE !== false) bad.push('can-execute');
  if (INVENTORY_SECTIONS.length !== 12) bad.push('sections');
  const ids = new Set(INVENTORY_SECTIONS.map((s) => s.id));
  if (ids.size !== INVENTORY_SECTIONS.length) bad.push('dup-ids');
  for (const s of INVENTORY_SECTIONS) {
    if (!s.total || !s.truth || !s.source || !s.assignedBot) bad.push(`incomplete:${s.id}`);
    if (/verified live|guaranteed|never losing/i.test(s.breakdown)) bad.push(`overclaim:${s.id}`);
  }
  for (const g of INVENTORY_GAP_QUEUE) {
    if (g.state !== 'PROPOSED_NOT_ASSIGNED') bad.push(`gap-state:${g.id}`);
  }
  return bad;
}
