/* MTI6 Creator Studio design (2027-01-01): Daniel screenshots
 * in our section — sidebar 7, Home 8 cards, 6 design screens,
 * 8 colour/layout tokens, 6 security bots (4 Angels),
 * 6 owner rules, gates carried through, illustrative numbers
 * not carried, honest NO_DATA / NOT_CONNECTED, canExecute
 * false, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/creator-studio-design-20270101.ts`, 'utf8');
const creator = readFileSync(`${root}src/creator-studio-20270101.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const sidebarSrc = section('export const CREATOR_SIDEBAR', '/* The 8 Home');
const cardsSrc = section('export const CREATOR_HOME_CARDS', '/* The 6 screenshot');
const screensSrc = section('export const CREATOR_DESIGN_SCREENS', '/* Colour');
const tokensSrc = section('export const CREATOR_DESIGN_TOKENS', '/* Security bots');
const botsSrc = section('export const CREATOR_SECURITY_BOTS', '/* Daniel word');
const rulesSrc = section('export const CREATOR_OWNER_RULES', '/* Owner gates');
const truthSrc = section('export const CREATOR_DESIGN_TRUTH', 'export interface CreatorDesignCounts');

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const sidebarIds = all(sidebarSrc, /id: '([^']+)'/g);
const cardIds = all(cardsSrc, /id: '([^']+)'/g);
const cardRefs = all(cardsSrc, /screenId: '([^']+)'/g);
const screenIds = all(screensSrc, /id: '([^']+)'/g);
const screenRefs = all(screensSrc, /screenId: '([^']+)'/g);
const tokenIds = all(tokensSrc, /id: '([^']+)'/g);
const botIds = all(botsSrc, /id: '([^']+)'/g);
const ruleIds = all(rulesSrc, /id: '([^']+)'/g);
const creatorScreenIds = all(
  creator.slice(creator.indexOf('export const CREATOR_SCREENS'), creator.indexOf('export interface CreatorWorker')),
  /id: '([^']+)'/g,
);
const STATES = ['READY_IN_PAGE', 'PREPARED', 'SHADOW_ONLY', 'NO_DATA', 'NOT_CONNECTED'];
const allStates = all(src, /state: '([A-Z_]+)'/g);
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('extends creator studio, does not duplicate it', () => {
  assert.ok(src.includes("from './creator-studio-20270101'"));
  assert.ok(src.includes('creatorCounts'));
  assert.ok(src.includes('CREATOR_OWNER_GATES'));
  assert.match(src, /never duplicated or recounted as new/);
  assert.ok(!src.includes('export const CREATOR_SCREENS'));
  assert.ok(!src.includes('export const CREATOR_WORKERS'));
});

check('counts: sidebar 7, home cards 8, design screens 6, tokens 8, security bots 6, owner rules 6', () => {
  assert.equal(sidebarIds.length, 7);
  assert.equal(cardIds.length, 8);
  assert.equal(screenIds.length, 6);
  assert.equal(tokenIds.length, 8);
  assert.equal(botIds.length, 6);
  assert.equal(ruleIds.length, 6);
  assert.equal(new Set([...sidebarIds, ...cardIds, ...screenIds]).size, 21);
});

check('sidebar is the screenshot sidebar, Creator Studio selected once', () => {
  assert.deepEqual(sidebarIds, [
    'world-globe', 'crypto-world', 'bot-operations', 'creator-studio',
    'earnings-opportunities', 'gtadwiy-game-world', 'security-settings',
  ]);
  assert.equal(all(sidebarSrc, /(selected: true)/g).length, 1);
  assert.match(sidebarSrc, /id: 'creator-studio'[^}]*selected: true/);
});

check('home 8 cards open the 8 screenshot tools', () => {
  assert.deepEqual(cardRefs, [
    'app-builder', 'coding-workspace', 'visual-design', 'game-development',
    'automation-agent-builder', 'testing-laboratory', 'project-manager',
    'deployment-center',
  ]);
  for (const title of ['AI App Builder', 'AI Coding Workspace', 'Visual Design Studio',
    'Game Development', 'Automation Builder', 'Testing Laboratory',
    'Project Manager', 'Deployment Center']) {
    assert.ok(cardsSrc.includes(title), `missing card ${title}`);
  }
});

check('every card and design screen resolves to a real creator screen', () => {
  for (const ref of [...cardRefs, ...screenRefs]) {
    assert.ok(creatorScreenIds.includes(ref), `unresolved screen ref ${ref}`);
  }
  assert.match(src, /resolvedScreenRefs: refs\.filter/);
});

check('6 design screens are the screenshot screens with panels', () => {
  assert.deepEqual(screenRefs, [
    'creator-home', 'app-builder', 'coding-workspace',
    'visual-design', 'project-manager', 'deployment-center',
  ]);
  for (const panel of ['8 tool cards', 'STAR and Daniel chat', 'file explorer',
    'elements list', 'project rows with status chips', 'deployment options']) {
    assert.ok(screensSrc.includes(panel), `missing panel ${panel}`);
  }
});

check('colours: deep-space blue, purple, globe, MTI6 colour law', () => {
  assert.match(tokensSrc, /#050505/);
  assert.match(tokensSrc, /#8B5CFF/);
  assert.match(tokensSrc, /#00B7FF/);
  assert.match(tokensSrc, /#32D74B/);
  assert.match(tokensSrc, /#FFB020/);
  assert.match(tokensSrc, /absence, NO_DATA, and NOT_CONNECTED never render green/);
  assert.match(tokensSrc, /Red only for confirmed and active/);
  assert.match(truthSrc, /deep-space blue, purple accents, globe, sidebar/);
});

check('security bots: 4 Angels separate no wings, Security Tribe, STAR he/him leads', () => {
  assert.deepEqual(botIds, ['star-lead', 'michael', 'gabriel', 'raphael', 'uriel', 'security-tribe']);
  assert.equal(all(botsSrc, /registry: 'angel'/g).length, 4);
  for (const name of ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL']) {
    assert.ok(botsSrc.includes(name), `missing Angel ${name}`);
  }
  assert.match(botsSrc, /separate from Tribe, no wings/);
  assert.match(botsSrc, /check every build/);
  assert.match(botsSrc, /He\/him, Daniel portrait, above the 12 Tribe/);
  assert.ok(!/STAR[^.]*\bshe\b/i.test(src));
});

check('owner word is rule, every channel, gates locked, personal existence only', () => {
  assert.deepEqual(ruleIds, [
    'word-is-rule', 'every-channel', 'repeat-back',
    'gates-locked', 'personal-existence-only', 'stop-is-stop',
  ]);
  assert.match(rulesSrc, /Daniel word is rule/);
  assert.match(rulesSrc, /voice, text, or sign language through camera/);
  assert.match(rulesSrc, /never watching otherwise/);
  assert.match(rulesSrc, /never handed to bots/);
  assert.match(rulesSrc, /never look inside/);
  assert.match(rulesSrc, /Stop means stop/);
});

check('gates carried through, not redefined', () => {
  assert.ok(src.includes('export const CREATOR_DESIGN_GATES = CREATOR_OWNER_GATES'));
  assert.match(src, /ownerGates: CREATOR_DESIGN_GATES\.length/);
  assert.match(src, /creatorScreens: creator\.screens/);
});

check('illustrative screenshot numbers are not carried as real', () => {
  assert.match(src, /illustrative\s*\n?\s*\*?\s*only and are NOT carried/);
  assert.match(truthSrc, /illustrative only; real screens show NO_DATA or NOT_CONNECTED/);
  assert.ok(!/\$ ?12,?450|2,?856|143 items|24\/24/.test(src));
  assert.match(screensSrc, /never fake active dots/);
});

check('honest states only, nothing claimed live or ready', () => {
  for (const s of allStates) assert.ok(STATES.includes(s), `bad state ${s}`);
  assert.ok(!allStates.includes('READY_IN_PAGE'));
  assert.equal(stateOf(cardsSrc, 'card-testing-laboratory'), 'NO_DATA');
  assert.equal(stateOf(cardsSrc, 'card-deployment-center'), 'NOT_CONNECTED');
  assert.equal(stateOf(screensSrc, 'design-deployment-center'), 'NOT_CONNECTED');
  assert.equal(stateOf(rulesSrc, 'every-channel'), 'NOT_CONNECTED');
});

check('canExecute false on every row, execution DISABLED', () => {
  const rows = sidebarIds.length + cardIds.length + screenIds.length
    + tokenIds.length + botIds.length + ruleIds.length;
  const falses = all(src, /(canExecute: false)/g).length;
  assert.ok(falses >= rows, `canExecute false ${falses} < rows ${rows}`);
  assert.ok(!src.includes('canExecute: true'));
  assert.match(src, /Execution is DISABLED/);
});

check('no secret fields, network, env, or storage in source', () => {
  assert.ok(!/process\.env|fetch\(|localStorage|indexedDB|apiKey|password:/.test(src));
});

console.log(`creator-studio-design-20270101: ${pass} pass, 0 fail; sidebar=7 cards=8 screens=6 tokens=8 securityBots=6 angels=4 ownerRules=6`);
