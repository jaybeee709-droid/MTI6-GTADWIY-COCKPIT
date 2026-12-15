// J2 (2026-12-15): STAR local brain depth (mobile, DEMO,
// gate-governed). Answers derive from canonical records only;
// execution refused; unknown stays NO_DATA, never invented.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const brain = await loadBundled('mobile/src/star/localBrain.ts', 'j2-local-brain');
const data = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'j2-enc-data');
const { check, report } = makeChecks('J2 STAR local depth');
const ask = brain.answerLocallyMobile;

const enc = ask('encyclopedia');
check('DEMO label always', enc.label === 'DEMO' && ask('help').label === 'DEMO' && ask('buy bitcoin').label === 'DEMO');
check('counts include sub-actions and sum to total',
  enc.text.includes(`${data.ENCYCLOPEDIA_COUNTS.subActions} sub-actions`) &&
  enc.text.includes(`${data.ENCYCLOPEDIA_COUNTS.total} records`) && enc.fromRecords);
const fam = ask('families');
const familyTitles = data.ENCYCLOPEDIA_INDEX.filter((e) => e.level === 'FAMILY').map((e) => e.title);
check('families answer lists every recorded family',
  fam.text.includes(`${familyTitles.length} Encyclopedia families`) &&
  familyTitles.every((t) => fam.text.includes(t)));
const maj = ask('backbone majors');
check('majors answer derives 60 backbone from records',
  maj.text.includes(`${data.ENCYCLOPEDIA_COUNTS.majors} major activities`));
const sub = data.ENCYCLOPEDIA_INDEX.find((e) => e.level === 'SUB_ACTION');
const found = ask(`search ${sub.title.toLowerCase()}`);
check('search hit carries recorded ancestry chain', found.text.includes('Ancestry of') && found.text.includes('→'));
check('search miss is NO_DATA, not invented', ask('search zzz-no-such-term-zzz').text.includes('NO_DATA'));
check('execution refused, nothing acted on',
  ask('buy bitcoin now').text.includes('Nothing was acted on') && !ask('buy bitcoin now').fromRecords);
check('unknown topic honest no-answer', ask('what is the weather').text.includes('won’t invent'));
const src = readFileSync('mobile/src/star/localBrain.ts', 'utf8');
check('gate check precedes record answers (gate-governed)',
  src.indexOf('gateRefusal()') < src.indexOf('ENCYCLOPEDIA_INDEX.filter') &&
  src.includes('checkAccess'));
check('no network/execution surface in local brain',
  !/fetch\(|XMLHttpRequest|signTransaction|sendTransaction/.test(src));
finish(report());
