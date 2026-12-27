/* Universal bot intelligence/expression engine (owner Dec 26).
 * Angels same engine, security gated. */
import { readFileSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('universal-bot-expression');
const core = readFileSync('src/universal-bot-expression.ts', 'utf8');
const panel = readFileSync('src/components/settings/UniversalBotExpressionPanel.tsx', 'utf8');
const hooks = readFileSync('src/components/settings/FunctionHooksPanel.tsx', 'utf8');
const fig = readFileSync('src/worlds/BotEmbodiment.tsx', 'utf8');
const doc = readFileSync('docs/UNIVERSAL-BOT-INTELLIGENCE-EXPRESSION-2026-12-26.md', 'utf8');

check('cast derived from live-digital 21', core.includes('DIGITAL_HUMANS.map') && core.includes("c.cast !== 21"));
check('angels security gated authority NONE', core.includes("securityGated: h.kind === 'ANGEL'") && core.includes("'NONE'"));
check('dynamic worker spawn same engine', core.includes('spawnWorkerIdentity'));
check('14 capability modules', (core.match(/angelRule:/g) || []).length >= 14);
check('router local first', core.includes('freeFirstRank') && core.includes('ALLOW_LOCAL'));
check('429 hard stop', core.includes('429 is a hard stop'));
check('near limit 80 switch', core.includes('quotaUsed >= 0.8'));
check('execution refused', core.includes('REFUSE_EXECUTION') && core.includes('canExecute: false'));
check('angel enforce refused', core.includes('REFUSE_ANGEL_GATE'));
check('key stored not connected', core.includes('KEY_STORED is not connected') || core.includes('keyStoredIsConnected: false'));
check('bots never raw keys', core.includes('botsTouchRawKeys: false'));
check('deepseek excluded', /DeepSeek[\s\S]{0,200}EXCLUDED/.test(core));
check('claude lapsed excluded', core.includes('lapsed 2026-12-18'));
check('ready player me dead', core.includes('DEAD') && core.includes('2026-01-31'));
check('openai gated paused', core.includes('$5 prepaid step paused'));
check('expressions performance only', core.includes('performanceOnly: true') && core.includes('not felt emotions') === false || core.includes('never proof'));
check('alert only verified', core.includes('alert-verified') && core.includes('Unverified concern is concerned, never alarm/red'));
check('mouth only speaking', core.includes('mouth moves only while real speech speaks'));
check('screen catalog', core.includes('SCREEN_API_CATALOG') && core.includes('Earnings World') && core.includes('Urban Wallet'));
check('taxonomy earnings non-crypto', core.includes('Non-crypto money = Earnings'));
check('panel wired in settings hooks', hooks.includes('UniversalBotExpressionPanel'));
check('panel angel gate words', panel.includes('SECURITY-GATED') && panel.includes('Execution DISABLED'));
check('angel figure expression prop', fig.includes("expression?: BotExpression") && fig.includes('expression brow'));
check('doc honest states', doc.includes('KEY_STORED') && doc.includes('Execution DISABLED'));
check('Dec 26 evening voice/avatar KEY_STORED, no inference/credits',
  ['simli','tavus','anam','elevenlabs','deepgram','cartesia'].every(id =>
    new RegExp(`P\\('${id}',[^\\n]*'KEY_STORED'`).test(core))
  && core.includes('2026-12-26 evening, not connected/tested'));
check('no secret values shape', !/sk-[A-Za-z0-9]{16,}/.test(core + panel + doc));
finish(report());
