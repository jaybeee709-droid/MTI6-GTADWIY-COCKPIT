/* Browser Stage 0 shadow cross-check depth (Wave21).
 * Second pass over shadow verdict records + URL allowlist
 * probes: allowed is never true, no live fetch, execution
 * withheld/refused, Stage 1/2 vocabulary absent, main-tree
 * URLs refused while development shape passes. Shadow only —
 * bots do not browse, sign in, click, or submit forms. */
import {
  BROWSER_FETCH_ALLOWED_BRANCH, BROWSER_FETCH_REPO, STAGE_1_2_ABSENT,
  auditBrowserShadowRecords, checkBrowserFetchUrl,
  getBrowserFetchClassState,
} from './workforce/browser-manager';

export interface BrowserCrosscheck {
  checked: number; wouldAllow: number; wouldDeny: number;
  liveFetch: false; mode: string; execution: string;
  stage12Absent: readonly string[];
}

export function crosscheckShadowRecords(
  records: readonly unknown[],
): BrowserCrosscheck {
  let wouldAllow = 0; let wouldDeny = 0;
  for (const r of records) {
    if (r && typeof r === 'object') {
      const v = (r as Record<string, unknown>).verdict;
      if (v === 'WOULD_ALLOW') wouldAllow += 1;
      else if (v === 'WOULD_DENY') wouldDeny += 1;
    }
  }
  const state = getBrowserFetchClassState();
  return {
    checked: records.length, wouldAllow, wouldDeny,
    liveFetch: false, mode: state.mode, execution: state.execution,
    stage12Absent: STAGE_1_2_ABSENT,
  };
}

export function browserCrosscheckViolations(
  records: readonly unknown[],
): string[] {
  const c = crosscheckShadowRecords(records);
  const audit = auditBrowserShadowRecords(records);
  const bad: string[] = [];
  if (audit.liveFetch !== false) bad.push('live-fetch-claimed');
  if (c.mode !== 'SHADOW_OBSERVE' && c.mode !== 'DISABLED') bad.push(`mode:${c.mode}`);
  for (const absent of ['NAVIGATE', 'CLICK', 'SIGN_IN', 'SUBMIT_FORM'])
    if (!(STAGE_1_2_ABSENT as readonly string[]).includes(absent))
      bad.push(`stage12-not-absent:${absent}`);
  const dev = checkBrowserFetchUrl(
    `https://github.com/${BROWSER_FETCH_REPO}/tree/${BROWSER_FETCH_ALLOWED_BRANCH}/README.md`);
  if (!dev.ok) bad.push('development-shape-refused');
  const main = checkBrowserFetchUrl(
    `https://github.com/${BROWSER_FETCH_REPO}/tree/main/README.md`);
  if (main.ok) bad.push('main-shape-allowed');
  bad.push(...audit.violations.map((v) => `shadow:${v}`));
  return bad;
}
