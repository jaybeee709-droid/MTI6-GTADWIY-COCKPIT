/* Bot Operations — state core / composer (split from BotOperations.tsx, v263).
 *
 * The old component's state/handlers live in two sub-hooks:
 *   BotOperations-state-a.tsx  assignments/tasks/runtime/discovery half
 *   BotOperations-state-b.tsx  harvest/build/browser/takeovers/console half
 * This file only composes them (A then B, the original hook order) and
 * merges the two state objects into one BotOpsState, which the JSX
 * section modules receive as `ops`. ConsoleTab/CONSOLE_TABS are
 * re-exported here from state A.
 */
import { useBotOpsStateA, type BotOpsStateA } from './BotOperations-state-a';
import { useBotOpsStateB, type BotOpsStateB } from './BotOperations-state-b';
import { useBotOpsStateMissions, type BotOpsStateMissions } from './BotOperations-missions';
import { useBotOpsStateRegistry, type BotOpsStateRegistry } from './BotOperations-registry';

export { CONSOLE_TABS, type ConsoleTab } from './BotOperations-state-a';

export function useBotOperationsState(): BotOpsStateA &
  BotOpsStateB &
  BotOpsStateMissions &
  BotOpsStateRegistry {
  const a = useBotOpsStateA();
  const b = useBotOpsStateB(a);
  const m = useBotOpsStateMissions(a);
  const r = useBotOpsStateRegistry(a, m);
  return { ...a, ...b, ...m, ...r };
}

export type BotOpsState = ReturnType<typeof useBotOperationsState>;
