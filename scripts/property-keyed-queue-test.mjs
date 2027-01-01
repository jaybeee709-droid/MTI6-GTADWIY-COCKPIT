/* Property keyed/partner/global tap-queue prep (Bot 8/30):
 * prep only — secure destination named before screens, owner
 * tap sequences, no signup, no key. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('property-keyed-queue');
const m = await loadBundled('src/property-keyed-queue.ts', 'property-keyed-queue');
const pp = await loadBundled('src/property-platforms.ts', 'property-platforms-pkq');
const q = m.PROPERTY_KEYED_QUEUE;
const byId = (id) => q.find((i) => i.id === id);

check('validator clean', m.validatePropertyKeyedQueue().length === 0);
check('prep only: no signup, no key held, execution disabled',
  m.PROPERTY_KEYED_QUEUE_SIGNUP_PERFORMED === false
  && m.PROPERTY_KEYED_QUEUE_KEY_HELD === false
  && m.PROPERTY_KEYED_QUEUE_CAN_EXECUTE === false
  && q.every((i) => i.signupPerformed === false && i.keyHeld === false && i.screensOpened === false));
check('derived exactly from faded + global rows of property-platforms (no re-typed rows)',
  q.length === pp.PROPERTY_PLATFORMS_ALL.filter(
    (p) => p.state === 'FADED' || (p.country === 'Global' && p.access === 'LINK_OUT')).length
  && q.every((i) => pp.PROPERTY_PLATFORMS_ALL.some(
    (p) => p.id === i.id && p.officialUrl === i.officialUrl && p.name === i.name)));
check('counts: 12 = 2 keyed + 5 partner + 5 global; gates 5 ready / 6 ruling / 1 review; wired 0',
  JSON.stringify(m.PROPERTY_KEYED_QUEUE_COUNTS) === JSON.stringify({
    total: 12, keyed: 2, partner: 5, globalLinkOut: 5,
    readyNoKey: 5, holdOwnerRuling: 6, holdReview: 1, wired: 0 }));
check('keyed lane = Rentometer + HouseCanary (keyed-or-partner), faded + held',
  ['rentometer', 'housecanary'].every((id) => byId(id)?.lane === 'KEYED'
    && byId(id).state === 'FADED' && byId(id).gate === 'HOLD_OWNER_RULING'));
check('partner lane = Bridge/RESO/CoreLogic/CoStar held for ruling, Divar held for review',
  ['bridge-interactive', 'reso', 'corelogic', 'costar'].every(
    (id) => byId(id)?.lane === 'PARTNER' && byId(id).gate === 'HOLD_OWNER_RULING')
  && byId('divar')?.lane === 'PARTNER' && byId('divar').gate === 'HOLD_REVIEW');
check('global lane = 5 link-outs, catalog, ready with no key/destination',
  ['properstar', 'listglobally', 'mansion-global',
   'christie-s-international-real-estate', 'sotheby-s-international-realty']
    .every((id) => byId(id)?.lane === 'GLOBAL_LINK_OUT' && byId(id).state === 'CATALOG'
      && byId(id).gate === 'READY_LINK_OUT_NO_KEY'
      && byId(id).secureDestination.envName === null
      && byId(id).secureDestination.kind === 'NO_KEY_NO_DESTINATION_NEEDED'));
check('secure destination named BEFORE screens: first field + step 0 of every sequence',
  q.every((i) => Object.keys(i)[0] === 'secureDestination'
    && i.secureDestination.namedBeforeScreens === true
    && i.ownerTapSequence[0].startsWith('0 destination')));
check('keyed/partner env names unique MTI6_PROPERTY_*_KEY, named in sequence, value nowhere',
  q.filter((i) => i.lane !== 'GLOBAL_LINK_OUT').every((i) =>
    /^MTI6_PROPERTY_[A-Z0-9_]+_KEY$/.test(i.secureDestination.envName)
    && i.secureDestination.kind === 'NETLIFY_ENV_VIA_SECURE_VAULT_BOX'
    && i.ownerTapSequence[0].includes(i.secureDestination.envName)
    && i.ownerTapSequence.some((s) => s.includes('secure vault box')))
  && new Set(q.map((i) => i.secureDestination.envName).filter(Boolean)).size === 7);
check('owner tap sequences: ruling before Register, owner Copy/paste, dated TEST LIVE after',
  q.filter((i) => i.lane !== 'GLOBAL_LINK_OUT').every((i) => {
    const s = i.ownerTapSequence.join('\n');
    return s.indexOf('rule go / no-go') < s.indexOf('Register')
      && s.includes('owner tap: Copy') && s.includes('dated TEST LIVE')
      && s.includes('NOT_CONNECTED/FADED until it passes');
  }));
check('stop conditions: charge/ID/hard captcha/scraping all STOP (free only)',
  q.filter((i) => i.lane !== 'GLOBAL_LINK_OUT').every((i) =>
    ['card charge', 'ID documents', 'hard captcha', 'never scrape']
      .every((w) => i.stopConditions.some((s) => s.startsWith('STOP') && s.includes(w)))));
check('next ready tap is a global link-out, never a held keyed/partner item',
  m.nextReadyPropertyTap()?.lane === 'GLOBAL_LINK_OUT');
const src = readFileSync('src/property-keyed-queue.ts', 'utf8');
check('source: imports owner module, no fetch, no key/password values',
  src.includes("from './property-platforms'") && !src.includes('fetch(')
  && !JSON.stringify(q).match(/sk-[a-z0-9]|password\s*[:=]/i));
console.log('counts', JSON.stringify(m.PROPERTY_KEYED_QUEUE_COUNTS),
  'queue', q.map((i) => `${i.id}:${i.lane}:${i.gate}`).join(' '));
finish(report);
