/* Browser Stage 0 shadow cross-check (Wave31, 2026-12-16).
 * URL-shape matrix: development shapes pass, main/tag/commit/
 * release/archive-ref shapes refuse in BOTH the client checker
 * vocabulary and by construction. Shadow only — allowed is
 * never true, no live fetch, Stage 1/2 vocabulary absent; bots
 * do not browse, sign in, click, or submit forms. */
import {
  BROWSER_FETCH_ALLOWED_BRANCH, BROWSER_FETCH_REPO, STAGE_1_2_ABSENT,
  auditBrowserShadowRecords, checkBrowserFetchUrl,
  getBrowserFetchClassState,
} from './workforce/browser-manager';

const REPO = BROWSER_FETCH_REPO;
const DEV = BROWSER_FETCH_ALLOWED_BRANCH;

export const BROWSER_W31_ALLOWED_SHAPES: readonly string[] = [
  `https://github.com/${REPO}`,
  `https://github.com/${REPO}/tree/${DEV}`,
  `https://github.com/${REPO}/blob/${DEV}/README.md`,
  `https://github.com/${REPO}/archive/refs/heads/${DEV}.zip`,
  `https://github.com/${REPO}/archive/refs/heads/${DEV}.tar.gz`,
  `https://raw.githubusercontent.com/${REPO}/${DEV}/README.md`,
];

export const BROWSER_W31_REFUSED_SHAPES: readonly string[] = [
  `https://github.com/${REPO}/tree/main`,
  `https://github.com/${REPO}/archive/main.zip`,
  `https://github.com/${REPO}/archive/${DEV}.zip`,
  `https://github.com/${REPO}/archive/refs/heads/main.zip`,
  `https://github.com/${REPO}/archive/refs/tags/v1.zip`,
  `https://github.com/${REPO}/archive/refs/heads/${DEV}.zip/extra`,
  `https://github.com/${REPO}/commit/0123456789abcdef0123456789abcdef01234567`,
  `https://github.com/${REPO}/commit/0123456789abcdef.patch`,
  `https://github.com/${REPO}/releases/download/v1/asset.zip`,
  `https://github.com/${REPO}/releases/tag/v1`,
  `https://raw.githubusercontent.com/${REPO}/main/README.md`,
];

export interface BrowserW31Audit {
  allowedShapesPass: number;
  allowedShapesTotal: number;
  refusedShapesRefused: number;
  refusedShapesTotal: number;
  liveFetch: false;
  mode: string;
  execution: string;
  stage12Absent: readonly string[];
}

export function auditBrowserW31(): BrowserW31Audit {
  const state = getBrowserFetchClassState();
  return {
    allowedShapesPass: BROWSER_W31_ALLOWED_SHAPES
      .filter((u) => checkBrowserFetchUrl(u).ok).length,
    allowedShapesTotal: BROWSER_W31_ALLOWED_SHAPES.length,
    refusedShapesRefused: BROWSER_W31_REFUSED_SHAPES
      .filter((u) => !checkBrowserFetchUrl(u).ok).length,
    refusedShapesTotal: BROWSER_W31_REFUSED_SHAPES.length,
    liveFetch: false,
    mode: state.mode,
    execution: state.execution,
    stage12Absent: STAGE_1_2_ABSENT,
  };
}

export function browserW31Violations(records: readonly unknown[] = []): string[] {
  const a = auditBrowserW31();
  const bad: string[] = [];
  if (a.allowedShapesPass !== a.allowedShapesTotal)
    bad.push(`allowed-shapes:${a.allowedShapesPass}/${a.allowedShapesTotal}`);
  if (a.refusedShapesRefused !== a.refusedShapesTotal)
    bad.push(`refused-shapes:${a.refusedShapesRefused}/${a.refusedShapesTotal}`);
  if (a.mode !== 'SHADOW_OBSERVE' && a.mode !== 'DISABLED') bad.push(`mode:${a.mode}`);
  for (const absent of ['NAVIGATE', 'CLICK', 'TYPE', 'SESSION', 'SIGN_IN', 'SUBMIT_FORM'])
    if (!(STAGE_1_2_ABSENT as readonly string[]).includes(absent))
      bad.push(`stage12-not-absent:${absent}`);
  const audit = auditBrowserShadowRecords(records);
  if (audit.liveFetch !== false) bad.push('live-fetch-claimed');
  bad.push(...audit.violations.map((v) => `shadow:${v}`));
  return bad;
}
