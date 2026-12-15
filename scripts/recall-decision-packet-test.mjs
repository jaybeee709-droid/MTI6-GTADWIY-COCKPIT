// Recall Q3-Q5 decision packet doc-pin (2026-12-15, Lane 34).
// Proves the packet exists, makes NO ruling, carries Q3/Q4/Q5 exact
// questions with options, records Q1/Q2/Q2a as ruled floor, refreshes
// Comet/Sky/E-Mode/watchlist without forcing taxonomy fit, and keeps
// Phase B dormant. Docs only; no behavior change claimed.
import { makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('recall-decision-packet');
const doc = readFileSync('docs/RECALL-Q3-Q5-DECISION-PACKET-2026-12-15.md', 'utf8');

for (const needle of [
  'DECISION PACKET ONLY. No ruling is made',
  'Q1 RULED (a) Own records only',
  'Q2 RULED (b) Own records only',
  'Q2a RULED (a)',
  'cross-holder ref does NOT',
  'existence-neutrality',
  'DENIED ≠ NO_DATA',
  'Q3 — Worker recall',
  'no lateral visibility to other',
  'Q4 — Angel audit scope',
  'angelReadAuditTrail',
  'angelReadOwnAuditTrail',
  'Q5 — STAR and financial-target records',
  'reading ≠ executing',
  'CAN_EXECUTE=false',
  'Phase B',
  'DORMANT',
  'Comet — partial fit',
  'Do not force the fit',
  'Sky — savings scope',
  'never presented as',
  'E-Mode — Stablecoin E-Mode Borrowing link',
  'Watchlist — D4 revisit',
  'never sky-lending as lending supply',
  'self-read-deferred',
  'MANASSEH is canonical',
  'No ruling made, no build',
]) {
  check(`packet contains: ${needle}`, doc.includes(needle));
}

check('packet does not claim Q3 ruled', !/Q3 RULED/.test(doc));
check('packet does not claim Q4 ruled', !/Q4 RULED/.test(doc));
check('packet does not claim Q5 ruled', !/Q5 RULED/.test(doc));

finish(report);
