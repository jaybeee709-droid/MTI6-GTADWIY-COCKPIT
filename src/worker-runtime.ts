/* Worker Runtime — barrel (v260 split).
 *
 * worker-runtime.ts was 65,463 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now four files, each
 * readable on its own:
 *   worker-runtime-core.ts          the registry, policy, task runner (~25 KB)
 *   worker-runtime-executors-1.ts   Phase 2/3 + digest + Contract + Opportunity + Radar
 *   worker-runtime-executors-2.ts   D6 / Build / DEX / placement / Approval / Archive / Swap / coverage
 *   mission-executors.ts            the four mission executors (already separate)
 * Existing importers keep importing from './worker-runtime' — the public
 * API is unchanged; everything is re-exported from the core below.
 */
import { EXECUTORS } from './worker-runtime-core';
import './worker-runtime-executors-1';
import './worker-runtime-executors-2';
import { MISSION_EXECUTORS } from './mission-executors';

EXECUTORS.push(...MISSION_EXECUTORS);

export * from './worker-runtime-core';
