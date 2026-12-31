/* Universal Connector registry: audit counts pinned against the real
 * already-in modules (live import, Node TS stripping — no install),
 * six families / 20 categories / auth A-G, profile validator incl.
 * secret-value refusal, repo-not-live-API, no-API paths, traps. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const M = await import(path.join(ROOT, 'src/universal-connector-registry.ts'));
let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const byId = (id) => M.CONNECTOR_PROFILES.find((p) => p.id === id);
const audit = (id) => M.ALREADY_IN.find((a) => a.id === id);

/* --- repo-first audit counts vs the real modules --- */
const [wireless, sockets, hookups, rpc, wirelessLive, feeds, gateway, plan] =
  await Promise.all([
    import(path.join(ROOT, 'src/wireless-connectors.ts')),
    import(path.join(ROOT, 'src/live-connections.ts')),
    import(path.join(ROOT, 'src/hookups-full.ts')),
    import(path.join(ROOT, 'src/rpc-api-catalog.ts')),
    import(path.join(ROOT, 'src/wireless-live.ts')),
    import(path.join(ROOT, 'src/live-feeds-keyless.ts')),
    import(path.join(ROOT, 'src/gateway-action-census.ts')),
    import(path.join(ROOT, 'src/wireless-socket-rpc-https-plan.ts')),
  ]);
check('audit wireless 15 = WIRELESS_CONNECTORS',
  audit('wireless-connectors').count === 15
  && wireless.WIRELESS_CONNECTORS.length === 15);
check('audit sockets 20 = PUBLIC_SOCKETS',
  audit('public-sockets').count === 20 && sockets.PUBLIC_SOCKETS.length === 20);
check('audit MQTT 5 = MQTT_FEEDS',
  audit('mqtt-feeds').count === 5 && hookups.MQTT_FEEDS.length === 5);
check('audit RPC catalog 15 chains (14 EVM + Solana) / 21 endpoints',
  audit('rpc-catalog').count === 15 && rpc.RPC_CHAINS.length === 15
  && rpc.RPC_CHAINS.filter((c) => c.kind === 'evm').length === 14
  && rpc.catalogCounts().rpcEndpoints === 21);
check('audit wireless-live RPC 14 chains / 35 legs, separate denominator',
  audit('rpc-wireless-legs').count === 14
  && wirelessLive.wirelessLiveCounts().rpcChains === 14
  && wirelessLive.wirelessLiveCounts().rpcLegs === 35);
check('audit HTTPS keyless 32 feeds + 26 wireless tap feeds',
  audit('https-keyless-feeds').count === 32 && feeds.KEYLESS_FEEDS.length === 32
  && audit('https-wireless-tap-feeds').count === 26
  && wirelessLive.WIRELESS_FEEDS.length === 26);
check('audit connectors 47 = 1 KEYLESS_LIVE GitHub + 46 NOT_CONNECTED',
  audit('connector-catalog').count === 47
  && hookups.hookupsCounts().connectors === 47
  && hookups.hookupsCounts().connectorsKeylessLive === 1
  && hookups.hookupsCounts().connectorsNotConnected === 46
  && hookups.CONNECTORS.find((c) => c.status === 'KEYLESS_LIVE').id === 'github');
check('audit gateway 207 actions / 140 families',
  audit('gateway-census').count === 207
  && gateway.GATEWAY_CENSUS_COUNTS.actions === 207
  && gateway.GATEWAY_CENSUS_COUNTS.families === 140);
check('audit plan 19 rows; every evidence path exists; all DO_NOT_REBUILD',
  audit('wireless-socket-rpc-https-plan').count === 19
  && plan.WIRELESS_SOCKET_RPC_HTTPS_PLAN.length === 19
  && M.ALREADY_IN.every((a) => a.disposition === 'ALREADY_IN_DO_NOT_REBUILD'
    && existsSync(path.join(ROOT, a.evidence))));

/* --- families / layers / auth / categories --- */
check('six families exact',
  M.CONNECTION_FAMILIES.map((f) => f.id).join(',') ===
  'PUBLIC_API_FEED,STREAMING_SOCKET,FILE_DATASET,REPOSITORY_CODE,DEVICE_LOCAL,MANUAL_IMPORT');
check('network vs application layers both present, rules separate states',
  M.LAYER_EXAMPLES.some((e) => e.layer === 'NETWORK')
  && M.LAYER_EXAMPLES.some((e) => e.layer === 'APPLICATION')
  && M.LAYER_RULES.join(' ').includes('separately')
  && M.CONNECTOR_PROFILES.every((p) => p.networkState && p.applicationState
    && p.networkState !== p.applicationState));
check('auth classes A-G with owner steps; B/C/D env-name, A/E/F/G none',
  M.AUTH_CLASSES.map((a) => a.id).join('') === 'ABCDEFG'
  && M.AUTH_CLASSES.filter((a) => a.envNameRequired).map((a) => a.id).join('') === 'BCD'
  && M.AUTH_CLASSES.every((a) => a.ownerStep.length > 20 && a.fadedUntil.length > 10));
check('20 provider categories, unique, families valid',
  M.PROVIDER_CATEGORIES.length === 20
  && new Set(M.PROVIDER_CATEGORIES.map((c) => c.id)).size === 20
  && M.PROVIDER_CATEGORIES.every((c) => c.families.length > 0));
check('GitHub repo rule: discovery/code, not live-API substitute',
  M.GITHUB_REPO_RULE.includes('discovery/code')
  && M.GITHUB_REPO_RULE.includes('NOT a live-API substitute'));
check('no-API rule: link-out/manual/catalog/embed, rejection only for traps',
  ['LINK_OUT', 'MANUAL_IMPORT', 'CATALOG_ONLY', 'OFFICIAL_EMBED']
    .every((s) => M.NO_API_RULE.includes(s))
  && M.NO_API_RULE.includes('does not mean rejected'));

/* --- profiles + traps honest --- */
const c = M.universalConnectorCounts();
check('validator clean on shipped profiles', M.universalConnectorProblems().length === 0,
  M.universalConnectorProblems().join('; '));
check('counts derived: 14 profiles, bright 4, faded 10, traps 2',
  c.profiles === 14 && c.bright === 4 && c.faded === 10 && c.traps === 2
  && c.families === 6 && c.categories === 20 && c.authClasses === 7);
check('every family and auth class exercised by a profile',
  M.CONNECTION_FAMILIES.every((f) => c.byFamily[f.id] >= 1)
  && M.AUTH_CLASSES.every((a) => c.byAuthClass[a.id] >= 1));
check('profile fields complete (17 named fields + layer/env/gate)',
  M.CONNECTOR_PROFILES.every((p) =>
    ['provider', 'officialSite', 'docs', 'repo', 'category', 'capabilities',
     'coverage', 'authClass', 'licence', 'commercialUse', 'rateLimits',
     'freshness', 'permissions', 'fallbacks', 'health', 'securityNotes',
     'status', 'networkState', 'applicationState', 'envName', 'gateNote']
      .every((k) => k in p)));
check('NewsAPI trap: DO_NOT_GET, dev-only, never claims live, fallback named',
  byId('newsapi-org').status === 'DO_NOT_GET'
  && byId('newsapi-org').licence === 'DEV_ONLY_NO_PRODUCTION'
  && byId('newsapi-org').claimsLiveApi === false
  && byId('newsapi-org').gateNote.includes('DO NOT GET'));
check('AISStream trap: DEAD_ENDING Dec 31 2026, Digitraffic fallback',
  byId('aisstream').status === 'DEAD_ENDING'
  && byId('aisstream').health === 'DEAD'
  && byId('aisstream').coverage.includes('2026-12-31')
  && byId('aisstream').fallbacks.join(' ').includes('Digitraffic'));
check('Windy keyed faded: auth B, env NAME only, NEAR-LIVE stills, link-back',
  byId('windy-webcams').status === 'WAITING_OWNER_TAP'
  && byId('windy-webcams').authClass === 'B'
  && byId('windy-webcams').envName === 'MTI6_WINDY_API_KEY'
  && byId('windy-webcams').freshness === 'NEAR_LIVE'
  && byId('windy-webcams').gateNote.includes('never live video')
  && !M.isBright(byId('windy-webcams').status));
check('GitHub split: API bright recorded vs repo catalog discovery-only',
  byId('github-api').status === 'CONNECTED_MEASURED'
  && byId('github-repo-discovery').family === 'REPOSITORY_CODE'
  && byId('github-repo-discovery').status === 'CATALOG_ONLY'
  && byId('github-repo-discovery').claimsLiveApi === false);
check('bright only CONNECTED_MEASURED; faded gate notes name the turn-on',
  M.CONNECTOR_PROFILES.filter((p) => !M.isBright(p.status))
    .every((p) => p.gateNote.length > 30));

/* --- validator negative cases --- */
const clone = (id, over) => ({ ...byId(id), ...over });
check('secret value in a field refused',
  M.profileProblems(clone('windy-webcams', { securityNotes: 'key sk-1234567890abcdef' })).length > 0
  && M.refuseSecretValue('ghp_1234567890abcdef') !== null
  && M.refuseSecretValue('a'.repeat(64)) !== null
  && M.refuseSecretValue('MTI6_WINDY_API_KEY') === null);
check('secret field present refused even if empty-ish',
  M.profileProblems({ ...byId('windy-webcams'), apiKeyValue: 'x' })
    .some((s) => s.includes('forbidden secret field')));
check('env value instead of NAME refused; auth A with env name refused',
  M.profileProblems(clone('windy-webcams', { envName: 'abc123secret' })).length > 0
  && M.profileProblems(clone('open-meteo', { envName: 'MTI6_X_API_KEY' })).length > 0
  && M.profileProblems(clone('windy-webcams', { envName: null })).length > 0);
check('repo claiming live API / connected refused',
  M.profileProblems(clone('github-repo-discovery', { claimsLiveApi: true })).length > 0
  && M.profileProblems(clone('github-repo-discovery',
    { status: 'CONNECTED_MEASURED', health: 'MEASURED', healthCheckedAt: '2026-12-30' })).length > 0);
check('LIVE without dated measurement refused',
  M.profileProblems(clone('kraken-ws', { status: 'CONNECTED_MEASURED' })).length > 0);
check('no-API status without path refused; unknown category refused',
  M.profileProblems(clone('spotify-oauth', { noApiPath: null })).length > 0
  && M.profileProblems(clone('open-meteo', { category: 'nope' })).length > 0);
check('dev-only licence queued as waiting refused (must be DO_NOT_GET)',
  M.profileProblems(clone('newsapi-org', { status: 'WAITING_OWNER_TAP' })).length > 0);
check('secret rules name GitHub/client JS/localStorage wall',
  M.SECRET_RULES.join(' ').includes('GitHub')
  && M.SECRET_RULES.join(' ').includes('client JS')
  && M.SECRET_RULES.join(' ').includes('localStorage')
  && M.universalConnectorCanExecute() === false
  && M.UNIVERSAL_CONNECTOR_EXECUTION === 'DISABLED');

/* --- doc + no wiring claim --- */
const doc = readFileSync(path.join(ROOT, 'docs/UNIVERSAL-CONNECTOR-2026-12-30.md'), 'utf8');
check('doc records audit, families, auth A-G, traps, wiring owed',
  ['207', '47', 'NewsAPI', 'AISStream', 'Windy', 'REPOSITORY_CODE',
   'not wired'].every((s) => doc.includes(s)));
const src = readFileSync(path.join(ROOT, 'src/universal-connector-registry.ts'), 'utf8');
check('module fetches/connects nothing, reads no env value',
  !/fetch\(|new WebSocket|process\.env|localStorage\.(get|set|remove)Item/.test(src));

console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
