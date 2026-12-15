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
 * sk-live- keys, GitHub classic (ghp_) and fine-grained
 * (github_pat_) tokens, and Slack (xox[baprs]-) tokens.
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
  /(api[_-]?key|secret|password|passwd|private[_-]?key|seed phrase|mnemonic|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-(live|ant|proj)-[a-z0-9_-]+|ghp_[a-z0-9]+|github_pat_[a-z0-9_]+|xox[baprs]-[a-z0-9-]+|AIza[a-z0-9_-]{10,}|AKIA[A-Z0-9]{16}|eyJ[a-z0-9_-]{10,}\.[a-z0-9_-]{10,}\.[a-z0-9_-]+|Bearer\s+[a-z0-9_.-]{16,})/i;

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
  for (let i = 0; i < fields.length; i++) {
    const name = fields[i][0];
    const value = fields[i][1];
    if (typeof value === "string" && SECRET_PATTERN.test(value)) {
      return name;
    }
    if (Array.isArray(value)) {
      for (let j = 0; j < value.length; j++) {
        if (typeof value[j] === "string" && SECRET_PATTERN.test(value[j])) {
          return name + "[" + j + "]";
        }
      }
    }
  }
  return null;
}
