/* Function Hooks (Lane B): pick a hook family, see every
 * function hook in it, flip the ones that can flip. Plain
 * and big — every button is at least 56px tall with large
 * text, one tap does the thing, choices save on this device.
 *
 * Data is the real audit: FUNCTION_HOOKS_AUDIT from
 * '../../function-hooks-audit' (Lane A). Hook PRESENT /
 * PARTIAL / MISSING describes code in this repo, never a
 * live connection, and the panel says so in plain words.
 *
 * Honest switches: a toggle is a saved preference only. It
 * does not connect a provider, open a socket, sign in, or
 * run anything — execution stays DISABLED. MISSING hooks
 * stay visible, disabled, and labelled NOT BUILT, and are
 * forced off on load and save. */
import { useMemo, useState } from 'react';
import {
  FUNCTION_HOOKS_AUDIT,
  HOOK_CATEGORIES,
  type FunctionHookRow,
  type HookCategory,
} from '../../function-hooks-audit';

export const FUNCTION_HOOKS_STORAGE_KEY = 'mti6.function-hooks.v1';
/** Hook toggles are local preferences; they affect no canonical state. */
export const FUNCTION_HOOKS_AFFECTS_CANONICAL = false as const;

export type FunctionHooksState = Record<string, boolean>;

/* A hook can hold a preference only if its code exists.
 * MISSING hooks are always off, whatever was stored. */
const flippable = (row: FunctionHookRow): boolean => row.hook !== 'MISSING';
const defaultOn = (row: FunctionHookRow): boolean => row.hook === 'PRESENT';

function cleanState(raw: unknown): FunctionHooksState {
  const out: FunctionHooksState = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const row of FUNCTION_HOOKS_AUDIT) {
    if (!flippable(row)) continue;
    const v = (raw as Record<string, unknown>)[row.id];
    if (typeof v === 'boolean') out[row.id] = v;
  }
  return out;
}

export function loadFunctionHooks(): FunctionHooksState {
  try {
    const raw = localStorage.getItem(FUNCTION_HOOKS_STORAGE_KEY);
    return cleanState(raw ? JSON.parse(raw) : null);
  } catch {
    return {};
  }
}

export function saveFunctionHooks(state: FunctionHooksState): void {
  localStorage.setItem(FUNCTION_HOOKS_STORAGE_KEY, JSON.stringify(cleanState(state)));
}

/* Audit words, said plainly. */
function hookWord(row: FunctionHookRow): string {
  if (row.hook === 'PRESENT') return 'HOOK BUILT';
  if (row.hook === 'PARTIAL') return 'HOOK PART BUILT';
  return 'NOT BUILT';
}
function connectionWord(row: FunctionHookRow): string {
  if (row.connection === 'LOCAL_ONLY') return 'ON THIS DEVICE ONLY';
  if (row.connection === 'RECORDED_LIVE_NOT_REMEASURED') return 'WORKED BEFORE — NOT RECHECKED';
  return 'NOT CONNECTED';
}

const BG = '#101010';
const ACCENT = '#00B7FF';
const WHITE = '#FFFFFF';

const bigButton: React.CSSProperties = {
  minHeight: 56,
  minWidth: 56,
  padding: '14px 20px',
  fontSize: 20,
  fontWeight: 700,
  lineHeight: 1.25,
  borderRadius: 14,
  border: `2px solid ${ACCENT}`,
  background: BG,
  color: WHITE,
  cursor: 'pointer',
  textAlign: 'left',
};
const chosenButton: React.CSSProperties = { ...bigButton, background: ACCENT, color: BG };

export function FunctionHooksPanel() {
  const [choices, setChoices] = useState<FunctionHooksState>(() => loadFunctionHooks());
  const [category, setCategory] = useState<HookCategory>(HOOK_CATEGORIES[0]);
  const [saved, setSaved] = useState(false);

  const rows = useMemo(
    () => FUNCTION_HOOKS_AUDIT.filter((r) => r.category === category),
    [category],
  );
  const hookOn = (row: FunctionHookRow): boolean =>
    flippable(row) && (choices[row.id] ?? defaultOn(row));
  const onCount = rows.filter(hookOn).length;

  const flipHook = (row: FunctionHookRow) => {
    if (!flippable(row)) return;
    const next = { ...choices, [row.id]: !hookOn(row) };
    setChoices(next);
    try {
      saveFunctionHooks(next);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  return (
    <section aria-label="Function hooks" style={{ background: BG, color: WHITE, padding: 20, borderRadius: 16 }}>
      <h2 style={{ fontSize: 28, margin: '0 0 8px' }}>Function Hooks</h2>
      <p style={{ fontSize: 18, margin: '0 0 16px' }}>
        Every hook the app has, family by family. A switch saves your choice on this
        device only — it does not connect anything or run anything. Built does not mean
        connected.
      </p>

      {/* Pick a hook family: big buttons in a sideways-scrolling row. */}
      <div
        role="group"
        aria-label="Choose a hook family"
        style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12, WebkitOverflowScrolling: 'touch' }}
      >
        {HOOK_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
            style={{ ...(c === category ? chosenButton : bigButton), flex: '0 0 auto', textAlign: 'center' }}
          >
            {c}
          </button>
        ))}
      </div>

      <p aria-live="polite" style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 20px' }}>
        NOW: {category} · {onCount} of {rows.length} hooks on{saved ? ' · Saved' : ''}
      </p>

      <h3 style={{ fontSize: 24, margin: '0 0 12px' }}>{category} hooks</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((row) => {
          const blocked = !flippable(row);
          const on = hookOn(row);
          return (
            <button
              key={row.id}
              type="button"
              aria-pressed={on}
              disabled={blocked}
              onClick={() => flipHook(row)}
              style={{
                ...bigButton,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                opacity: blocked ? 0.55 : 1,
                cursor: blocked ? 'not-allowed' : 'pointer',
              }}
            >
              <span>
                <span style={{ display: 'block' }}>{row.fn}</span>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 400, color: blocked ? ACCENT : WHITE }}>
                  {hookWord(row)} · {connectionWord(row)}
                </span>
                {row.missing ? (
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 400 }}>
                    Still missing: {row.missing}
                  </span>
                ) : null}
              </span>
              <span
                aria-hidden="true"
                style={{
                  flex: '0 0 auto',
                  minWidth: 72,
                  textAlign: 'center',
                  padding: '10px 14px',
                  borderRadius: 999,
                  border: `2px solid ${ACCENT}`,
                  background: on ? ACCENT : BG,
                  color: on ? BG : WHITE,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {blocked ? '—' : on ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
        {rows.length === 0 ? (
          <p style={{ fontSize: 20, margin: 0 }}>No hooks in this family yet.</p>
        ) : null}
      </div>
    </section>
  );
}

export default FunctionHooksPanel;
