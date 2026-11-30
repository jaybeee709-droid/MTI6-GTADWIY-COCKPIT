/* Crypto Workspaces index — barrel (Tier A split, 2026-11-30).
 *
 * CryptoWorkspacesScreen.tsx was 30,771 bytes — too large for the other
 * chat's tools (reads truncated, saves never persisted). It is now
 * three files:
 *   CryptoWorkspaces-detail.tsx   WorkspaceDetail + shared lookups
 *   CryptoWorkspaces-compare.tsx  WorkspaceCompare (§68 side-by-side)
 *   CryptoWorkspaces-index.tsx    CryptoWorkspacesScreen (the index)
 * Existing importers keep importing from './CryptoWorkspacesScreen' —
 * the public API is unchanged: CryptoWorkspacesScreen, and nothing else.
 */
export { CryptoWorkspacesScreen } from './CryptoWorkspaces-index';
