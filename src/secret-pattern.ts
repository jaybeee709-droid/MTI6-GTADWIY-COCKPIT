/* MTI6-GTADWIY-COCKPIT — Shared secret pattern (WF-1C Cut 1)
 *
 * The single src authority for SECRET_PATTERN, consolidating the three
 * identical js copies:
 *   - js/bot-ops-model.js:97
 *   - js/worker-engine.js:207
 *   - js/tool-router-vocab.js:154 (NS.SECRET_PATTERN)
 * The three regexes were diffed character-for-character before this
 * consolidation (WF-1C Cut 1) and are identical; no difference was
 * resolved, silently or otherwise.
 *
 * What it matches: keys / passwords / private keys / issued tokens —
 * api keys, secrets, passwords, private keys (including PEM blocks),
 * sk-live- keys, GitHub classic (gh[pousr]_) and fine-grained
 * (github_pat_) tokens, and Slack (xox[baprs]-) tokens. Wave9
 * widened the issued-token shapes that previously passed unrefused:
 * generic long sk- keys, Stripe-style (sk|rk)_(live|test)_, GitLab
 * glpat-, npm_, and AWS ASIA session-key ids. Every widened shape
 * requires a long issued suffix, so ordinary prose naming a prefix
 * is not refused.
 *
 * What it does NOT match: a bare "token" is a legitimate crypto term
 * and is NOT matched. Only issued-token shapes (sk-live-, ghp_,
 * github_pat_, xox[baprs]-) match.
 *
 * The pattern has no /g flag, so repeated .test() calls are stateless
 * (no lastIndex carry-over between scans).
 *
 * findSecretField is the shared helper the engine, the tool registry,
 * and (later) the src bot-ops-model mirror all import. Its shape is
 * the tool-router-helpers shape: it scans string values AND string
 * arrays (a registry tool's `capabilities` is an array). The engine's
 * and bot-ops-model's own scanners only ever passed strings, so their
 * behaviour is unchanged when they call this shared helper.
 */

export const SECRET_PATTERN: RegExp =
  /(api[_-]?key|secret|password|passwd|private[_-]?key|seed phrase|mnemonic|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-(live|ant|proj)-[a-z0-9_-]+|sk-[a-z0-9_-]{20,}|(sk|rk)_(live|test)_[a-z0-9]{16,}|gh[pousr]_[a-z0-9]{6,}|github_pat_[a-z0-9_]+|glpat-[a-z0-9_-]{16,}|npm_[a-z0-9]{16,}|xox[baprs]-[a-z0-9-]+|AIza[a-z0-9_-]{10,}|(AKIA|ASIA)[A-Z0-9]{16}|eyJ[a-z0-9_-]{10,}\.[a-z0-9_-]{10,}\.[a-z0-9_-]+|Bearer\s+[a-z0-9_.-]{16,})/i;

/** True when a value that is about to be RECORDED (ledger title,
 *  audit envelope, verdict detail, scope match) is secret-shaped.
 *  Non-strings are not secret-shaped by this test; callers validate
 *  types separately and fail closed on malformed shapes. */
export function isSecretShapedText(value: unknown): boolean {
  return typeof value === 'string' && SECRET_PATTERN.test(value);
}

/** The only form of a free-text identifier that may be recorded:
 *  the value itself, or a fixed marker when it is secret-shaped.
 *  The matched value is never returned. */
export function recordSafeText(value: string): string {
  return SECRET_PATTERN.test(value) ? '(unrecorded)' : value;
}

// Scans the free-text fields of a record for secret-looking content.
// Returns the offending field name, or null. An array-valued field
// reports as `name[index]`. The `record` argument is unused by the
// scan itself; it is kept so the call shape matches the js helpers
// (findSecretField(record, fields)).
export function findSecretField(
  record: unknown,
  fields: Array<[string, unknown]>,
): string | null {
  void record;
  if (!Array.isArray(fields)) return '(malformed field list)';
  // Wave9: recurse into nested objects/arrays (a secret one level
  // down was invisible to the flat scan) and refuse cyclic or
  // absurdly deep values instead of overflowing the stack — a
  // throw in a refusal check is a fail-open risk at callers that
  // catch broadly.
  const scan = (value: unknown, path: string, depth: number, seen: WeakSet<object>): string | null => {
    if (typeof value === 'string') {
      return SECRET_PATTERN.test(value) ? path : null;
    }
    if (value === null || typeof value !== 'object') return null;
    if (depth > 32 || seen.has(value)) return `${path} (cyclic or over-deep value refused)`;
    seen.add(value);
    try {
      if (Array.isArray(value)) {
        for (let j = 0; j < value.length; j++) {
          const hit = scan(value[j], `${path}[${j}]`, depth + 1, seen);
          if (hit) return hit;
        }
        return null;
      }
      for (const key of Object.keys(value as Record<string, unknown>)) {
        const hit = scan((value as Record<string, unknown>)[key], `${path}.${key}`, depth + 1, seen);
        if (hit) return hit;
      }
      return null;
    } finally {
      // Path-based cycle detection: a shared reference (DAG) is
      // not a cycle and must not refuse a legitimate record.
      seen.delete(value);
    }
  };
  for (let i = 0; i < fields.length; i++) {
    const entry = fields[i];
    if (!Array.isArray(entry) || typeof entry[0] !== 'string') {
      return '(malformed field list)';
    }
    const hit = scan(entry[1], entry[0], 0, new WeakSet());
    if (hit) return hit;
  }
  return null;
}
