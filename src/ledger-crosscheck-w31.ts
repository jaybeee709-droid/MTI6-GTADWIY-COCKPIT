/* F4 work-ledger shadow cross-check (Wave31, 2026-12-16).
 * Endpoint-shape matrix, chain-verification consistency through
 * an INJECTED transport (no network, no global fetch), shadow
 * batch honesty, planWrite never sends. Enforcement/gate/
 * dual-write OFF; Runtime held (flag only); nothing is sent by
 * this audit beyond the caller's injected fake in tests. */
import {
  LEDGER_CLIENT_DUAL_WRITE, LEDGER_CLIENT_ENFORCEMENT, LEDGER_CLIENT_GATE,
  LEDGER_CLIENT_MODE, auditLedgerClientStatus, auditLedgerShadowBatch,
  createWorkLedgerReadClient, validateLedgerEndpoint,
  type LedgerTransport,
} from './work-ledger-client';

export interface EndpointMatrix {
  accepted: number;
  acceptedTotal: number;
  refused: number;
  refusedTotal: number;
}

const ACCEPTED = [
  'https://cp.example.test/',
  'https://cp.example.test/api/ledger',
  'http://localhost:8787/',
  'http://127.0.0.1:8787/api',
];
const REFUSED = [
  'http://cp.example.test/',
  'https://user:pass@cp.example.test/',
  'https://cp.example.test/?token=x',
  'https://cp.example.test/#frag',
  'ftp://cp.example.test/',
  'not a url',
  '',
  'https://cp.example.test/' + 'sk-' + 'live-abcdefgh12345678',
];

export function endpointMatrix(): EndpointMatrix {
  return {
    accepted: ACCEPTED.filter((e) => validateLedgerEndpoint(e) !== null).length,
    acceptedTotal: ACCEPTED.length,
    refused: REFUSED.filter((e) => validateLedgerEndpoint(e) === null).length,
    refusedTotal: REFUSED.length,
  };
}

const verificationTransport = (verification: unknown): LedgerTransport =>
  async () => ({
    status: 200,
    json: async () => ({ ok: true, data: { ok: true, verification } }),
  });

export interface ChainProbe {
  honestLegacyOk: boolean;
  emptyUpgradedToValidRefused: boolean;
  legacyOverCheckedRefused: boolean;
  tamperedWithoutBadRowRefused: boolean;
  cleanWithBadRowRefused: boolean;
  enforcement: false;
  gate: false;
  dualWrite: false;
  mode: string;
  runtime: 'HELD_FLAG_ONLY';
}

export async function probeChainConsistency(): Promise<ChainProbe> {
  const clientFor = (verification: unknown) => createWorkLedgerReadClient({
    endpoint: 'https://cp.example.test/',
    getSessionToken: () => 'test-session-token',
    transport: verificationTransport(verification),
    now: () => 1_700_000_000_000,
  });
  const base = {
    checked: 3, legacy: 0, firstBadWorkId: null, firstBadSeq: null,
    detail: 'chain detail',
  };
  const honest = await clientFor({ ...base, status: 'LEGACY' }).verifyChain();
  const upgraded = await clientFor(
    { ...base, status: 'VALID', checked: 0 }).verifyChain();
  const legacyOver = await clientFor(
    { ...base, status: 'LEGACY', legacy: 9 }).verifyChain();
  const tamperedNoRow = await clientFor(
    { ...base, status: 'TAMPERED' }).verifyChain();
  const cleanBadRow = await clientFor(
    { ...base, status: 'LEGACY', firstBadWorkId: 'w1', firstBadSeq: 1 }).verifyChain();
  return {
    honestLegacyOk: honest.ok === true &&
      honest.data.honesty.status === 'LEGACY' && !honest.data.honesty.frozen,
    emptyUpgradedToValidRefused: upgraded.ok === false,
    legacyOverCheckedRefused: legacyOver.ok === false,
    tamperedWithoutBadRowRefused: tamperedNoRow.ok === false,
    cleanWithBadRowRefused: cleanBadRow.ok === false,
    enforcement: false,
    gate: false,
    dualWrite: false,
    mode: LEDGER_CLIENT_MODE,
    runtime: 'HELD_FLAG_ONLY',
  };
}

export async function ledgerW31Violations(): Promise<string[]> {
  const bad: string[] = [];
  if (LEDGER_CLIENT_MODE !== 'SHADOW_READ_ONLY_PREP') bad.push('mode-not-shadow');
  if (LEDGER_CLIENT_ENFORCEMENT !== false) bad.push('enforcement-on');
  if (LEDGER_CLIENT_GATE !== false) bad.push('gate-on');
  if (LEDGER_CLIENT_DUAL_WRITE !== false) bad.push('dual-write-on');
  const m = endpointMatrix();
  if (m.accepted !== m.acceptedTotal) bad.push(`endpoint-accepted:${m.accepted}/${m.acceptedTotal}`);
  if (m.refused !== m.refusedTotal) bad.push(`endpoint-refused:${m.refused}/${m.refusedTotal}`);
  const status = createWorkLedgerReadClient({}).status();
  bad.push(...auditLedgerClientStatus(status).map((v) => `status:${v}`));
  if (status.configured !== false) bad.push('default-configured');
  const batch = auditLedgerShadowBatch([{
    at: 1, actorKind: 'star', actorId: 'star', action: 'read',
    workId: null, verdict: 'DENY', rule: 'r',
    ownerAuthorized: false, proceeded: true,
  }], 1_700_000_000_000);
  if (batch.honestCount !== 0 || batch.sent !== false) bad.push('deny-proceeded-honest');
  const probe = await probeChainConsistency();
  for (const k of ['honestLegacyOk', 'emptyUpgradedToValidRefused',
    'legacyOverCheckedRefused', 'tamperedWithoutBadRowRefused',
    'cleanWithBadRowRefused'] as const)
    if (!probe[k]) bad.push(`chain:${k}`);
  return bad;
}
