// Bot Expansion Engine + doctrine (Track D, 2026-12-13).
// Run: node scripts/bot-expansion-engine-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/bot-expansion-engine.ts', 'bot-expansion-engine');
const { check, report } = makeChecks('Bot Expansion Engine + Earnings Expansion doctrine');

check('honesty guard clean', m.botExpansionHonestyViolations().length === 0,
  m.botExpansionHonestyViolations().join(','));
check('chain exact 8 stages in order', m.EXPANSION_STAGES.join('>') ===
  'CATEGORY_DISCOVERED>BUSINESS_DATABASE>OPPORTUNITY_ENGINE>WORLD_ENGINE_MAP_LAYER>KNOWLEDGE_BASE>IMMERSIVE_STORE>BOT_ASSIGNMENT>PRESENT_TO_DANIEL');
check('stage rules cover chain, all FRAMEWORK (no feed claimed live)',
  m.EXPANSION_STAGE_RULES.length === 8 &&
  m.EXPANSION_STAGE_RULES.every((s, i) => s.stage === m.EXPANSION_STAGES[i] && s.readiness === 'FRAMEWORK'));
check('assignees STAR + canonical 12, Angels refused',
  m.EXPANSION_BOTS.length === 13 && m.EXPANSION_BOTS[0] === 'STAR' &&
  ['JUDAH', 'BENJAMIN'].every((n) => m.isExpansionBot(n)) &&
  ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL', 'Research'].every((n) => !m.isExpansionBot(n)));

check('candidate without provenance refused',
  !m.validateCategoryCandidate({ label: 'X', provenance: '', discoveredBy: 'STAR' }).ok);
check('candidate by invented name refused',
  !m.validateCategoryCandidate({ label: 'X', provenance: 'src', discoveredBy: 'Elara' }).ok);
const cand = m.validateCategoryCandidate(
  { label: 'Recorded Category', provenance: 'owner note 2026-12-13', discoveredBy: 'JUDAH' }).candidate;
check('candidate UNVERIFIED / DRAFT_OWNER_REVIEW / no approval',
  cand.truthState === 'UNVERIFIED' && cand.state === 'DRAFT_OWNER_REVIEW' && cand.approval === null);
check('framework LOCKED before recorded Daniel approval',
  !m.generateExpansionFramework(cand).ok);
check('bot self-approval refused',
  !m.recordDanielApproval(cand, { approvedBy: 'STAR', recordedAt: '2026-12-13T21:00:00Z', provenance: 'chat' }).ok);
check('approval without provenance/timestamp refused',
  !m.recordDanielApproval(cand, { approvedBy: 'Daniel', recordedAt: '', provenance: '' }).ok);

const approved = m.recordDanielApproval(cand,
  { approvedBy: 'Daniel', recordedAt: '2026-12-13T21:00:00Z', provenance: 'Daniel proceed 2026-12-13' }).candidate;
const assign = m.proposeBotAssignment(
  { bot: 'REUBEN', role: 'Research assignment', stage: 'BUSINESS_DATABASE', provenance: 'framework draft' });
check('assignment canonical, DRAFT_OWNER_REVIEW, execution DISABLED',
  assign.ok && assign.assignment.state === 'DRAFT_OWNER_REVIEW' && assign.assignment.execution === 'DISABLED');
check('assignment to Angel / role-label name refused',
  !m.proposeBotAssignment({ bot: 'MICHAEL', role: 'x', stage: 'BOT_ASSIGNMENT', provenance: 'p' }).ok &&
  !m.proposeBotAssignment({ bot: 'Research', role: 'x', stage: 'BOT_ASSIGNMENT', provenance: 'p' }).ok);

const fw = m.generateExpansionFramework(approved, [assign.assignment]).framework;
check('framework after approval: empty honest shell',
  fw && fw.state === 'DRAFT_OWNER_REVIEW' && fw.businessDatabase.length === 0 &&
  fw.opportunities.length === 0 && fw.knowledgeBase.length === 0 &&
  fw.mapLayer.pins === 0 && fw.mapLayer.state === 'NO_DATA' &&
  fw.immersiveStore.inventory.length === 0 && fw.immersiveStore.prices.length === 0 &&
  fw.immersiveStore.state === 'DRAFT_OWNER_REVIEW');
check('framework UNKNOWN never zero, discovery NOT_CONNECTED',
  fw.earnings === 'UNKNOWN' && fw.discoveryFeed === 'NOT_CONNECTED');
check('no score / return / APY fields anywhere in framework',
  !/score|apy|expectedReturn/i.test(JSON.stringify(fw)));
const packet = m.presentToDaniel(fw);
check('presentation: measured counts + named unknowns + decisions',
  packet.measured.businesses === 0 && packet.measured.assignments === 1 &&
  packet.unknowns.some((u) => u.includes('UNKNOWN')) && packet.decisionsNeeded.length === 3);
check('empty summary NO_DATA / NOT_CONNECTED / UNKNOWN',
  (() => { const s = m.expansionSummary([]); return s.state === 'NO_DATA' && s.discoveryFeed === 'NOT_CONNECTED' && s.earnings === 'UNKNOWN' && s.stages === 8; })());
check('sitemap LIVE/FRAMEWORK/PLANNED only, expansion FRAMEWORK, discovery PLANNED',
  m.EXPANSION_SITEMAP.every((s) => ['LIVE', 'FRAMEWORK', 'PLANNED'].includes(s.readiness)) &&
  m.EXPANSION_SITEMAP.find((s) => s.surface.includes('Expansion Engine')).readiness === 'FRAMEWORK' &&
  m.EXPANSION_SITEMAP.find((s) => s.surface.includes('Auto-discovery')).readiness === 'PLANNED' &&
  m.EXPANSION_SITEMAP.some((s) => s.note.includes('56/58')));

const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
check('package exports bot-expansion-engine + world-engine-map',
  pkg.exports['./bot-expansion-engine'] === './src/bot-expansion-engine.ts' &&
  pkg.exports['./world-engine-map'] === './src/world-engine-map.ts');
check('web shim re-exports shared contract',
  readFileSync('src/bot-expansion-engine.ts', 'utf8').includes('packages/knowledge-data/src/bot-expansion-engine'));
check('web mounted earnings + bot-ops, 44px',
  readFileSync('src/worlds/EarningsWorld.tsx', 'utf8').includes('<BotExpansionPanel surface="earnings" />') &&
  readFileSync('src/app-worlds.tsx', 'utf8').includes('<BotExpansionPanel surface="bot-ops" />') &&
  readFileSync('src/worlds/BotExpansionPanel.tsx', 'utf8').includes('minHeight: 44'));
const mobilePanel = readFileSync('mobile/src/components/BotExpansionPanel.tsx', 'utf8');
check('mobile panel: shared contract, 44px, phone=tablet',
  mobilePanel.includes('packages/knowledge-data/src/bot-expansion-engine') &&
  mobilePanel.includes('minHeight: 44') && mobilePanel.includes('useResponsive'));
for (const f of ['EarningsScreen', 'BotOperationsScreen'])
  check(`mobile ${f} wired`, readFileSync(`mobile/src/screens/${f}.tsx`, 'utf8').includes('BotExpansionPanel'));
const doc = readFileSync('docs/EARNINGS-EXPANSION.md', 'utf8');
check('doctrine: chain, approval gate, LIVE vs PLANNED, counts distinct',
  /present to Daniel/i.test(doc) && /only after a recorded Daniel/.test(doc) &&
  /LIVE/.test(doc) && /PLANNED/.test(doc) && doc.includes('56/58') && doc.includes('58/58'));

finish(report);
