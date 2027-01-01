/* Universal Connector consumers test (Bot28 retry, Dec 30, 2026):
 * pins the consumer map to the registry and to real src/ seams.
 * Tool Router grants stay disabled/owner-gated: no grant, no bot
 * access, no fetch, no execution — if that changes, this fails on
 * purpose and needs an owner ruling, not a weaker test. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeChecks, loadBundled, WORKTREE, ESBUILD } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Universal Connector consumers');

const m = existsSync(ESBUILD)
  ? await loadBundled('src/connector-consumers.ts', 'connector-consumers')
  : await import(pathToFileURL(path.join(WORKTREE, 'src/connector-consumers.ts')).href);
const reg = existsSync(ESBUILD)
  ? await loadBundled('src/universal-connector-registry.ts', 'universal-connector-registry')
  : await import(pathToFileURL(path.join(WORKTREE, 'src/universal-connector-registry.ts')).href);
const { CONNECTOR_CONSUMERS, CONNECTOR_ROUTER_STATE, connectorBotAccess,
  connectorConsumerCounts, connectorConsumerProblems } = m;

check('14 consumer rows = 14 registry profiles, same order',
  CONNECTOR_CONSUMERS.length === 14 &&
  JSON.stringify(CONNECTOR_CONSUMERS.map((r) => r.profileId)) ===
  JSON.stringify(reg.CONNECTOR_PROFILES.map((p) => p.id)));
check('counts: 4 bright-read + 6 faded-inert + 1 link-out + 1 manual + 2 trap = 14', (() => {
  const c = connectorConsumerCounts();
  return c.total === 14 && c.brightRead === 4 && c.linkOut === 1 &&
    c.manualImport === 1 && c.trapWarningOnly === 2 && c.fadedInert === 6;
})());
check('bright-read = github-api, open-meteo, ethereum-public-rpc, digitraffic-ais-mqtt',
  CONNECTOR_CONSUMERS.filter((r) => r.mode === 'BRIGHT_READ').map((r) => r.profileId).join('|') ===
  'github-api|open-meteo|ethereum-public-rpc|digitraffic-ais-mqtt');
check('trap warning-only = newsapi-org, aisstream (no data path)',
  CONNECTOR_CONSUMERS.filter((r) => r.mode === 'TRAP_WARNING_ONLY').map((r) => r.profileId).join('|') ===
  'newsapi-org|aisstream');
check('no internal problems', connectorConsumerProblems().length === 0);
check('every intended consumer module exists in src/',
  CONNECTOR_CONSUMERS.every((r) => existsSync(path.join(WORKTREE, r.intendedModule))));
check('current consumer honestly counts-only inventory for every row',
  CONNECTOR_CONSUMERS.every((r) =>
    r.currentConsumer === 'src/platform-inventory-completeness.ts (counts only)'));
check('Tool Router grants disabled owner-gated: state + all grants null + 0 grants',
  CONNECTOR_ROUTER_STATE === 'DISABLED_OWNER_GATED' &&
  CONNECTOR_CONSUMERS.every((r) => r.routerGrant === null &&
    r.routerState === 'DISABLED_OWNER_GATED' &&
    r.botAccess === 'NONE_UNTIL_OWNER_GRANT' && r.canExecute === false) &&
  connectorConsumerCounts().routerGrants === 0);
check('bot access denied for every profile incl. bright, and for unknown id',
  CONNECTOR_CONSUMERS.every((r) => connectorBotAccess(r.profileId).allowed === false) &&
  connectorBotAccess('github-api').reason.includes('DISABLED_OWNER_GATED') &&
  connectorBotAccess('newsapi-org').reason.includes('trap') &&
  connectorBotAccess('no-such-profile').allowed === false);
check('module grants/fetches/executes nothing (no grantTool, no fetch, no socket)',
  (() => {
    const src = readFileSync(path.join(WORKTREE, 'src/connector-consumers.ts'), 'utf8');
    return !/grantTool|confirmStarGrants|fetch\(|WebSocket|localStorage/.test(src) &&
      m.CONNECTOR_CONSUMERS_CAN_EXECUTE === false &&
      m.connectorConsumersCanExecute() === false;
  })());

report();
