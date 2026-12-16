// Wave 9 mobile/device prep checker (base e2056f6): pins
// docs/WAVE9-MOBILE-DEVICE-PREP-2026-12-15.md to the code so the
// Galaxy owner steps can never drift from the labels Daniel will
// actually see. PREP ONLY: no development-build install decision,
// no MMKV install (already in repo since Daniel's 2026-12-11 GO),
// no EAS build/install/restart proof claimed anywhere. Pure file
// reads — runs without node_modules; the Node slice harnesses
// (mobile-lane-b-slice1/2) prove the honest fallback separately.
import { readFileSync, readdirSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';

const read = (p) => readFileSync(p, 'utf8');
// Whitespace/case-insensitive phrase match: docs wrap lines,
// code does not; the words must still agree verbatim.
const flat = (t) => t.replace(/\s+/g, ' ').toLowerCase();
const has = (t, phrase) => flat(t).includes(flat(phrase));
const { check, report } = makeChecks('wave9-mobile-device-prep');
const doc = read('docs/WAVE9-MOBILE-DEVICE-PREP-2026-12-15.md');
const galaxyDoc = read('docs/GALAXY-PERSISTENCE-PROOF-PREP-2026-12-15.md');
const slice2Doc = read('docs/mobile-lane-b-slice-2.md');
const readme = read('mobile/README.md');
const adapter = read('mobile/src/storage/adapter.ts');
const settings = read('mobile/src/screens/SettingsScreen.tsx');
const status = read('mobile/src/screens/CockpitStatusScreen.tsx');
const star = read('mobile/src/components/StarPanel.tsx');
const nav = read('mobile/src/navigation/RootNavigator.tsx');

// Non-decisions are stated, not implied.
check('doc states PREP ONLY, nothing proven/installed/decided',
  doc.includes('PREP ONLY. Nothing here is proven, installed, or decided.'));
check('doc makes no development-build install decision',
  doc.includes('No development-build install decision'));
check('doc makes no MMKV install (already in repo, 2026-12-11 GO)',
  doc.includes('No MMKV install in Wave 9') && doc.includes('2026-12-11'));
check('doc keeps execution DISABLED and keys off device',
  doc.includes('execution stays **DISABLED**') && doc.includes('no provider key lives on'));
check('doc names base e2056f6', doc.includes('`e2056f6`'));

// Config reality the steps depend on.
const pkg = JSON.parse(read('mobile/package.json'));
check('MMKV + nitro peer + dev-client + crypto already declared (no new install)',
  ['react-native-mmkv', 'react-native-nitro-modules', 'expo-dev-client', 'expo-crypto']
    .every((d) => typeof pkg.dependencies[d] === 'string'));
const app = JSON.parse(read('mobile/app.json')).expo;
check('app name + ids match doc (MTI6 Mobile Cockpit, com.mti6.cockpit)',
  app.name === 'MTI6 Mobile Cockpit' &&
  app.android.package === 'com.mti6.cockpit' &&
  app.ios.bundleIdentifier === 'com.mti6.cockpit' &&
  doc.includes('com.mti6.cockpit'));
check('no EAS projectId faked', !app.extra?.eas?.projectId && doc.includes('No EAS `projectId`'));
const eas = JSON.parse(read('mobile/eas.json'));
check('eas has exactly the development profile (no preview/production)',
  JSON.stringify(Object.keys(eas.build)) === '["development"]' &&
  eas.build.development.developmentClient === true &&
  eas.build.development.distribution === 'internal' &&
  eas.build.development.android.buildType === 'apk' &&
  doc.includes('eas build --profile development --platform android'));

// Exact labels Daniel reads: code and doc must agree verbatim.
for (const label of [
  'Storage · kv (MMKV encrypted)',
  'Storage · records (expo-sqlite)',
  'Storage · secrets (expo-secure-store)',
]) {
  check(`Settings row "${label}" in code and doc`,
    settings.includes(`'${label}'`) && doc.includes(label));
}
for (const label of [
  'kv (MMKV encrypted)',
  'records (expo-sqlite)',
  'secrets (expo-secure-store)',
  'Reactive store (Zustand)',
]) {
  check(`Cockpit Status row "${label}" in code and doc`,
    (status.includes(`'${label}'`) || status.includes(`>${label}<`)) && has(doc, label));
}
check('Cockpit Status heading exact in code and doc',
  status.includes('Storage — measured on this device') &&
  doc.includes('Storage — measured on this device'));
check('Deck tab title in nav and doc steps',
  nav.includes("title: 'Deck'") && doc.includes('**Deck** tab'));
check('Settings + Cockpit Status are stack screens named in doc',
  nav.includes('name="Settings"') && nav.includes('name="CockpitStatus"') &&
  doc.includes('**Settings**') && doc.includes('**Cockpit Status**'));

// STAR proof value path: persistKey + exact captions.
check('STAR thread persistKey star-thread-v1 in code and doc',
  star.includes("persistKey: 'star-thread-v1'") && doc.includes('star-thread-v1'));
check('STAR persisted caption exact in code and doc',
  star.includes('persists in encrypted MMKV on this device (restart proof pending).') &&
  has(doc, 'persists in encrypted MMKV on this device (restart proof pending)'));
check('STAR session-only caption exact in code and doc',
  star.includes('is session-only here, not persisted (development build required).') &&
  has(doc, 'is session-only here, not persisted (development build'));

// Adapter honesty contract the proof relies on.
check('adapter: PERSISTED_NATIVE only after measured probe',
  adapter.includes('MEASURED STATE, NOT ASSUMED STATE') &&
  adapter.includes('__meta:probe'));
check('adapter: no unencrypted downgrade without SecureStore custody',
  adapter.includes('NO unencrypted MMKV fallback') &&
  has(doc, 'no unencrypted MMKV downgrade'));
check('adapter: MMKV key SecureStore tenant name matches doc',
  adapter.includes('mti6.mmkv.kv.encryptionKey.v1') &&
  doc.includes('mti6.mmkv.kv.encryptionKey.v1'));
check('adapter: Galaxy restart proof pending, not claimed',
  adapter.includes('Galaxy restart proof still pending') &&
  adapter.includes('restart proof are still pending'));

// Owner-step completeness: force-stop, evidence, never-send list.
check('doc requires force-stop (swipe-away explicitly insufficient)',
  doc.includes('Force stop') && doc.includes('Swiping the card away is not enough'));
check('doc has fill-in evidence template', doc.includes('Evidence template') &&
  doc.includes('STAR proof turn present: yes/no'));
check('doc never-send list covers password/keys/SecureStore',
  doc.includes('Never send: Expo password, any key/token, SecureStore contents'));
check('doc failure readings cover session-only + unavailable + disagreement',
  doc.includes('UNAVAILABLE_NATIVE_MODULE') && doc.includes('label defect'));

// No overclaim anywhere in the mobile proof surface. Negated
// mentions ("no ... proof is claimed") are the honest form and
// must stay; positive claims fail.
const surface = { doc, galaxyDoc, slice2Doc, readme };
const overclaims = [
  /persistence (is )?proven/i,
  /restart proof (is )?(done|complete|passed)/i,
  /installed on (the|his|Daniel's) Galaxy/i,
  /EAS build (has run|succeeded|complete)/i,
  /MMKV (is )?running on (the|his) (Galaxy|device)/i,
];
for (const [name, text] of Object.entries(surface)) {
  check(`no positive device-proof overclaim in ${name}`,
    overclaims.every((re) => !re.test(text
      .replace(/no EAS build has run/gi, '')
      // Quoted examples of forbidden phrases (checker description)
      // and the conditional future reading are not claims.
      .replace(/"[^"]*"/g, '')
      .replace(/That is kv persistence proven for that value/g, ''))));
}
check('README still claims no native build/Galaxy install/proof',
  readme.includes('no native build,') && readme.includes('restart-persistence proof is claimed'));
check('earlier Galaxy prep still PREP ONLY (not silently upgraded)',
  galaxyDoc.includes('PREP ONLY. Nothing here is proven.'));
check('slice-2 record still pending Daniel (not silently upgraded)',
  slice2Doc.includes('restart\nproof PENDING Daniel') ||
  slice2Doc.includes('proof PENDING Daniel'));

// No provider-key material or execution path sneaks into mobile
// config during prep (env names in explanatory text are fine;
// assignments/values are not).
const mobileConfig = read('mobile/app.json') + read('mobile/eas.json') + read('mobile/package.json');
check('mobile config carries no key/token values',
  !/(api[_-]?key|secret|token|password)\s*["']?\s*[:=]\s*["'][^"']+/i.test(mobileConfig));
const mobileSrcFiles = readdirSync('mobile/src', { recursive: true })
  .filter((f) => /\.(ts|tsx)$/.test(f));
check('mobile src has no canExecuteTransaction true path',
  mobileSrcFiles.every((f) => !/canExecuteTransaction\s*\([^)]*\)\s*\{[^}]*return true/.test(
    read(`mobile/src/${f}`))));

finish(report());
