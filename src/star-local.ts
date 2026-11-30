/* STAR's local brain — barrel (Tier A split, 2026-11-30).
 *
 * star-local.ts was 33,205 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now three files:
 *   star-local-intents.ts   FROM_RECORDS + handsIssueFromChat + workspaceWhy
 *   star-local-answers.ts   opportunitySummary + gapSummary + entityAnswer
 *   star-local-core.ts      answerLocally (the router)
 * Existing importers keep importing from './star-local' — the public
 * API is unchanged: answerLocally, and nothing else.
 */
export { answerLocally } from './star-local-core';
