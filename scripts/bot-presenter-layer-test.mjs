// AGI presenter layer: bot on all 58 screens, canonical only.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { presenterFor, presenterLines, presenterExpression, presenterLayerViolations, AGI_VISUAL_PHASES } =
  await loadBundled('src/bot-presenter-layer.ts', 'bot-presenter-layer');
const { CRYPTO_WORKSPACES } = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data');
const { check, report } = makeChecks('Bot presenter layer');

check('58 workspaces', CRYPTO_WORKSPACES.length === 58, String(CRYPTO_WORKSPACES.length));
check('every screen has a presenter, STAR supervises',
  CRYPTO_WORKSPACES.every((w) => { const p = presenterFor(w.id); return p.name && p.supervisor === 'STAR' && p.presentationOnly; }));
check('STAR presents home + bot-ops',
  presenterFor('home').name === 'STAR' && presenterFor('bot-ops').name === 'STAR');
const tribe = new Set(CRYPTO_WORKSPACES.map((w) => presenterFor(w.id)).filter((p) => p.kind === 'TRIBE').map((p) => p.name));
check('all 12 canonical Tribe present somewhere', tribe.size === 12, [...tribe].join(','));
check('no invented personas',
  CRYPTO_WORKSPACES.every((w) => !/Atlas|Forge|Sentinel|Mercury|Vanguard|Aegis/.test(presenterFor(w.id).name)));
check('Angel support only approved seven',
  CRYPTO_WORKSPACES.every((w) => {
    const a = presenterFor(w.id).supportAngelName;
    return !a || ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL', 'RAGUEL', 'SARIEL', 'REMIEL'].includes(a);
  }));
check('security screen has Angel support', !!presenterFor('security').supportAngelName);
check('lines: execution disabled + photoreal planned, all screens/modes',
  CRYPTO_WORKSPACES.every((w) => ['AUTOMATIC', 'MANUAL', 'MANUAL_BOT_ASSIST'].every((m) => {
    const t = presenterLines(w.id, m).join(' ');
    return /execution DISABLED/.test(t) && /PLANNED \/ NOT_CONNECTED/.test(t) && !/guaranteed|will profit/.test(t);
  })));
check('expression: gated thinks, high-risk manual alert',
  presenterExpression('ai-compute', 'MANUAL') === 'thinking' && presenterExpression('identity', 'MANUAL') !== 'thinking' &&
  presenterExpression('flash-loans', 'MANUAL') === 'alert');
check('phases honest', AGI_VISUAL_PHASES[0].state === 'LIVE' && AGI_VISUAL_PHASES[1].state === 'PLANNED_NOT_CONNECTED');
check('violations clean', presenterLayerViolations().length === 0, presenterLayerViolations().join(','));

const detail = readFileSync('src/screens/CryptoWorkspaces-detail.tsx', 'utf8');
check('presenter mounted in workspace detail (all 58 paths)',
  detail.includes('<WorkspaceBotPresenter id={id} />'));
check('mode bar mounted for generic suitable screens too',
  detail.includes('<WorkspaceModeBar id={id} />'));
const comp = readFileSync('src/screens/WorkspaceBotPresenter.tsx', 'utf8');
check('talking only from real speech state',
  comp.includes('speakLines(lines, setSpeaking)') && comp.includes('NOT SPEAKING'));
const emb = readFileSync('src/worlds/BotEmbodiment.tsx', 'utf8');
check('blink animation + reduced-motion guard',
  emb.includes('mti6-blink') && emb.includes('prefers-reduced-motion'));

report();
