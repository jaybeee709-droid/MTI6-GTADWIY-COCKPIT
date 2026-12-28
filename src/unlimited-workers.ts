/* Unlimited Workers (owner Dec 28, 2026): Daniel ruled
 * "Make them unlimited".
 *
 * DESIGN = UNLIMITED. There is no roster cap, no fixed
 * worker count, and no spawn quota in the design. STAR,
 * the 12 Tribes, the 7 Angels (oversight), and every
 * worker can spawn workers, and those workers can spawn
 * sub-workers, recursively, with no design ceiling on
 * total workers or spawn depth. The registry/queue is
 * open-ended: a requested worker is never refused for
 * "roster full" and never dropped — it queues.
 *
 * HONEST CAPS = EXECUTION WINDOW, NOT ROSTER. What is
 * finite in the real world is how many can RUN AT THE
 * SAME SECOND: phone CPU/RAM/battery, browser tab,
 * provider free quotas, function timeouts, the $0 free
 * ceiling, and Daniel's approvals. So the scheduler
 * runs a window and queues the rest in waves. Unlimited
 * total, honest concurrency. Galaxy A14 5G window is
 * UNMEASURED until Daniel's device proof; no number
 * here is claimed as measured on his phone.
 *
 * Runtime stays OFF and execution DISABLED until
 * Daniel's ruling. This module is the design + a pure
 * spawn planner (simulation). It spawns nothing live,
 * calls no provider, and spends nothing. */

export const UNLIMITED_TRUTH = {
  design: 'UNLIMITED',
  rosterCap: 'NONE',
  spawnDepthCap: 'NONE',
  queueCap: 'NONE — queued, never dropped, never refused for roster full',
  concurrency: 'SCHEDULER WINDOW — finite per second, honest caps below',
  runtime: 'OFF — needs Daniel ruling',
  execution: 'DISABLED',
  galaxyWindow: 'UNMEASURED',
  claim:
    'Unlimited workers in design: no roster cap for STAR, Tribes, Angels oversight, workers, or sub-workers. ' +
    'How many run at the same second is a scheduler window set by device, provider quota, $0 ceiling, and Daniel approvals — the rest queue in waves, none dropped.',
} as const;

export interface SpawnerRow {
  id: string;
  who: string;
  canSpawn: string;
  limit: string;
}

export const SPAWNERS: SpawnerRow[] = [
  { id: 'star', who: 'STAR (top)', canSpawn: 'Unlimited workers + lanes', limit: 'Daniel approvals + scheduler window' },
  { id: 'tribes', who: '12 Tribes (principals)', canSpawn: 'Unlimited workers under each Tribe', limit: 'Scheduler window + free quota' },
  { id: 'angels', who: '7 Angels (oversight)', canSpawn: 'Unlimited observe/record/alert/prepare workers', limit: 'Oversight only — no execution authority' },
  { id: 'workers', who: 'Workers (Trainee → Master)', canSpawn: 'Unlimited sub-workers, recursively', limit: 'Scheduler window + loop/budget guardrails' },
  { id: 'subworkers', who: 'Sub-workers (any depth)', canSpawn: 'Unlimited sub-sub-workers, no depth cap in design', limit: 'Same window; depth is design-unlimited' },
];

export interface HonestCap {
  id: string;
  cap: string;
  truth: string;
  howItScales: string;
}

/* The real caps. None of these is a roster cap; each
 * only sizes the running window. Widen the window by
 * adding hosts/providers — the design never changes. */
export const HONEST_CAPS: HonestCap[] = [
  {
    id: 'device',
    cap: 'Phone / tablet / PC CPU, RAM, battery',
    truth: 'Galaxy A14 5G window UNMEASURED — no invented number',
    howItScales: 'Laptop / PC / tablet later widen the window; queue holds the rest',
  },
  {
    id: 'browser',
    cap: 'Browser tab + in-page runtime',
    truth: 'In-page shell today; runtime OFF until Daniel ruling',
    howItScales: 'Server runtime ruling moves the window off the phone',
  },
  {
    id: 'provider-quota',
    cap: 'Free provider quotas (brains + APIs)',
    truth: '80% switch-down, 429 hard stop + cooldown, UNKNOWN never spent blind',
    howItScales: 'Free Brain Ladder: next free brain answers; local floor never runs out',
  },
  {
    id: 'function-time',
    cap: 'Serverless function timeouts / budgets',
    truth: 'Guard-tiered gateway budgets already in code',
    howItScales: 'Waves: finish a window, roll the next window automatically',
  },
  {
    id: 'cost',
    cap: '$0 free ceiling',
    truth: 'No paid step without Daniel specific yes; money execution DISABLED',
    howItScales: 'Free route first, always; paid only by ruling',
  },
  {
    id: 'approvals',
    cap: 'Daniel taps approvals',
    truth: 'Reserved gates stay: main/production, money, secrets, destructive, runtime',
    howItScales: 'Safe slices roll without asking; gated slices queue for one tap',
  },
  {
    id: 'safety',
    cap: 'Loop / runaway guardrails',
    truth: 'Kill switch, budget ledger, loop detection — safety, not a roster cap',
    howItScales: 'Stops a runaway chain; never refuses a legitimate queued worker',
  },
];

export type HostProfile = 'galaxy-phone' | 'tablet' | 'laptop-pc' | 'server-runtime';

/* Planning windows are DESIGN DEFAULTS for the
 * simulation, labelled as such — not measurements.
 * Galaxy is UNMEASURED; server needs Daniel ruling. */
export const HOST_WINDOWS: Record<HostProfile, { label: string; window: number; truth: string }> = {
  'galaxy-phone': { label: 'Galaxy A14 5G (phone)', window: 4, truth: 'UNMEASURED planning default — device proof owed' },
  tablet: { label: 'Tablet (later)', window: 8, truth: 'PLANNING default — not owned/measured yet' },
  'laptop-pc': { label: 'Laptop / PC (later)', window: 20, truth: 'PLANNING default — not owned/measured yet' },
  'server-runtime': { label: 'Server runtime (ruling owed)', window: 50, truth: 'GATED — runtime OFF until Daniel ruling' },
};

export interface SpawnPlan {
  requested: number;
  designCap: 'NONE';
  window: number;
  waves: number;
  runningFirstWave: number;
  queuedAfterFirstWave: number;
  dropped: 0;
  refused: 0;
  state: 'QUEUED_DESIGN_RUNTIME_OFF';
  note: string;
}

/** Pure planner: unlimited total, windowed running.
 *  Never drops, never refuses. Simulation only —
 *  runtime OFF, so every plan is QUEUED design. */
export function planSpawn(requested: number, host: HostProfile): SpawnPlan {
  const total = Math.max(0, Math.floor(requested));
  const window = HOST_WINDOWS[host].window;
  const waves = total === 0 ? 0 : Math.ceil(total / window);
  const runningFirstWave = Math.min(total, window);
  return {
    requested: total,
    designCap: 'NONE',
    window,
    waves,
    runningFirstWave,
    queuedAfterFirstWave: total - runningFirstWave,
    dropped: 0,
    refused: 0,
    state: 'QUEUED_DESIGN_RUNTIME_OFF',
    note:
      total === 0
        ? 'No workers requested.'
        : `${total} workers accepted — design cap NONE. ${runningFirstWave} in the first window, ` +
          `${total - runningFirstWave} queued, ${waves} wave${waves === 1 ? '' : 's'} total, 0 dropped, 0 refused. ` +
          'Runtime OFF: this is the plan, not live running.',
  };
}

export const UNLIMITED_RULES: { id: string; title: string; rule: string }[] = [
  { id: 'no-roster-cap', title: 'No roster cap', rule: 'Total workers design-unlimited. No fixed count anywhere in the design.' },
  { id: 'recursive', title: 'Recursive spawning', rule: 'Workers spawn sub-workers at any depth. No spawn-depth cap in design.' },
  { id: 'never-drop', title: 'Queue, never drop', rule: 'Over the window = queued in waves. Never refused for roster full, never silently dropped.' },
  { id: 'window-honest', title: 'Honest window', rule: 'Concurrency is capped by device, quota, $0 ceiling, approvals — labelled, never hidden.' },
  { id: 'unmeasured', title: 'UNMEASURED stays UNMEASURED', rule: 'Galaxy window is UNMEASURED until device proof. Planning defaults are not measurements.' },
  { id: 'gates', title: 'Gates unchanged', rule: 'Unlimited spawning never widens authority: money, main, secrets, destructive stay Daniel-yes.' },
  { id: 'kill-switch', title: 'Kill switch + ledger', rule: 'Daniel can stop any chain; every spawn is ledgered. Safety stops runaways, not the roster.' },
  { id: 'scale-hosts', title: 'Scale by hosts', rule: 'More devices/hosts/providers widen the window. The unlimited design never needs a rewrite.' },
];
