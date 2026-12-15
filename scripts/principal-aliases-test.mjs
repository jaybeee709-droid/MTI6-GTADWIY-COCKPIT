// Principal aliases test — MANASSEH canonical / DAN legacy alias
// (owner ruling 2026-12-14): DAN auto-resolves to MANASSEH
// before permissions/audit; one permission profile, one audit
// trail, no duplicate principals, no permission split.
//
// Run:  node scripts/principal-aliases-test.mjs
// Exit code 0 = every check passed; 1 = at least one failed.

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const aliases = await loadBundled('src/principal-aliases.ts', 'principal-aliases');
const engine = await loadBundled('src/permission-engine.ts', 'permission-engine-alias');
const ledger = await loadBundled('src/work-ledger.ts', 'work-ledger-alias');
const audit = await loadBundled('src/audit-trail.ts', 'audit-trail-alias');
const runtime = await loadBundled('src/runtime-core.ts', 'runtime-core-alias');

const { check, report } = makeChecks('principal-aliases');

// Alias resolution shapes.
check('dan → manasseh', aliases.resolvePrincipalAlias('dan') === 'manasseh');
check('DAN → MANASSEH', aliases.resolvePrincipalAlias('DAN') === 'MANASSEH');
check('tribe-dan → tribe-manasseh', aliases.resolvePrincipalAlias('tribe-dan') === 'tribe-manasseh');
check('manasseh passes through', aliases.resolvePrincipalAlias('manasseh') === 'manasseh');
check('tribe-manasseh passes through', aliases.resolvePrincipalAlias('tribe-manasseh') === 'tribe-manasseh');
check('unknown id not guessed', aliases.resolvePrincipalAlias('tribe-unknown') === 'tribe-unknown');
check('null passes through', aliases.resolvePrincipalAlias(null) === null);
check('isLegacyPrincipalAlias dan/tribe-dan true, manasseh false',
  aliases.isLegacyPrincipalAlias('dan') && aliases.isLegacyPrincipalAlias('tribe-dan') && !aliases.isLegacyPrincipalAlias('manasseh'));
check('samePrincipalId dan ≡ manasseh, tribe-dan ≡ tribe-manasseh, dan ≢ judah',
  aliases.samePrincipalId('dan', 'manasseh') &&
  aliases.samePrincipalId('tribe-dan', 'tribe-manasseh') &&
  !aliases.samePrincipalId('dan', 'judah'));

// Permission engine: no split — a grant recorded for DAN
// applies to MANASSEH and vice versa; envelope canonical.
const NOW = 1796000000000;
const OBSERVE = { mode: 'observe', nowMs: NOW };
function baseCheck(over = {}) {
  return {
    actor: { kind: 'principal', id: 'manasseh' },
    verb: 'READ',
    domain: 'knowledge-systems',
    ...over,
  };
}
function grant(actorId) {
  return {
    grantId: `grant-${actorId}`,
    actor: { kind: 'principal', id: actorId },
    verb: 'WRITE',
    domain: 'knowledge-systems',
    level: 'READ_WRITE',
    grantedBy: 'owner',
    grantedAtMs: NOW - 1000,
    expiresAtMs: null,
    revokedAtMs: null,
  };
}
let v = engine.decide(baseCheck({ verb: 'WRITE', writeCategory: 'knowledge' }), [grant('dan')], OBSERVE);
check('grant recorded for DAN applies to MANASSEH (no split)', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = engine.decide(
  baseCheck({ actor: { kind: 'principal', id: 'dan' }, verb: 'WRITE', writeCategory: 'knowledge' }),
  [grant('manasseh')],
  OBSERVE,
);
check('grant recorded for MANASSEH applies to DAN input, envelope canonical',
  v.verdict === 'ALLOW' && v.envelope.who.id === 'manasseh', `${v.verdict} ${v.envelope.who.id}`);
check('canonical roster contains manasseh, not dan',
  engine.CANONICAL_TRIBE_PRINCIPALS.includes('manasseh') && !engine.CANONICAL_TRIBE_PRINCIPALS.includes('dan'));
check('no manasseh-unreconciled denial remains', !engine.DENIAL_REASONS.includes('manasseh-unreconciled'));

// Ledger: canonical stored, raw alias refused naming canonical.
check('LEDGER_TRIBES contains tribe-manasseh, not tribe-dan',
  ledger.LEDGER_TRIBES.includes('tribe-manasseh') && !ledger.LEDGER_TRIBES.includes('tribe-dan'));
check('Sentinel division under tribe-manasseh', ledger.LEDGER_DIVISIONS['tribe-manasseh']?.includes('Sentinel') === true);
check('LEGACY_ALIAS_TRIBE_ID is tribe-dan', ledger.LEGACY_ALIAS_TRIBE_ID === 'tribe-dan');

// Audit: actor/target canonicalized before recording.
check('audit actor dan → manasseh',
  audit.canonicalAuditActor({ kind: 'principal', principalId: 'tribe-dan' }).principalId === 'tribe-manasseh');
check('audit worker parent dan → manasseh',
  audit.canonicalAuditActor({ kind: 'worker', workerId: 'w1', parentPrincipalId: 'dan' }).parentPrincipalId === 'manasseh');
check('audit target tribe-dan → tribe-manasseh',
  audit.canonicalAuditTarget({ kind: 'principal', principalId: 'tribe-dan' }).principalId === 'tribe-manasseh');

// Runtime: spawn under DAN records MANASSEH parent.
const spawned = runtime.spawnWorker({
  canonicalName: 'Alias Probe',
  parentPrincipalId: 'tribe-dan',
  missionId: 'mission-alias-probe',
  parentPermissions: ['INFORMATIONAL', 'READ_ONLY'],
  now: NOW,
});
check('spawn under tribe-dan records tribe-manasseh parent',
  spawned.ok === true && spawned.value.parentPrincipalId === 'tribe-manasseh',
  JSON.stringify(spawned));

finish(report());
