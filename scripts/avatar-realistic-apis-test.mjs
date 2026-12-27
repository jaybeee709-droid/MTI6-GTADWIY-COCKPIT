// Realistic bot-character API registry: honest states, signup queue,
// guard refuses inference/credits/STAR routing, no key values, no fetch.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('avatar-realistic-apis');
const m = await loadBundled('src/avatar-realistic-apis.ts', 'avatar-realistic-apis');
const src = readFileSync(path.join(WORKTREE, 'src/avatar-realistic-apis.ts'), 'utf8');
const doc = readFileSync(path.join(WORKTREE, 'docs/REALISTIC-BOT-CHARACTER-APIS-2026-12-26.md'), 'utf8');

const rows = m.AVATAR_REALISTIC_PROVIDERS;
check('20 providers, ranks 1..20 unique, ids unique',
  rows.length === 20
  && new Set(rows.map(r => r.rank)).size === 20
  && new Set(rows.map(r => r.id)).size === 20
  && Math.min(...rows.map(r => r.rank)) === 1 && Math.max(...rows.map(r => r.rank)) === 20);
check('all six layers covered + layer needs documented',
  ['local-open','model-3d','animation','talking-head-live','talking-video','voice-lipsync']
    .every(l => m.avatarProvidersByLayer(l).length >= 1)
  && m.AVATAR_LAYER_NEEDS.length === 6);
check('Ready Player Me DEAD, never in signup queue',
  rows.find(r => r.id === 'ready-player-me').state === 'DEAD'
  && !m.avatarSignupQueue().some(r => r.id === 'ready-player-me'));
check('signup queue: Dec 26 evening six done (KEY_STORED, out of queue), rest exact order',
  m.avatarSignupQueue().map(r => r.id).join() ===
  'avaturn,metaperson,mixamo,d-id,heygen-liveavatar'
  && ['simli','tavus','anam','elevenlabs','deepgram','cartesia']
    .every(id => rows.find(r => r.id === id).signupOrder === null));
check('card/paid/heavy providers excluded from signup queue',
  ['hedra','azure-speech','nvidia-ace','metahuman','character-creator']
    .every(id => rows.find(r => r.id === id).signupOrder === null));
check('env var NAMES only, MTI6_ pattern, no values in source',
  rows.every(r => r.envVar === null || /^MTI6_[A-Z0-9_]+_API_KEY$/.test(r.envVar))
  && !/(sk-|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i.test(src));
check('no network calls in registry module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src));
check('honest states: evening six KEY_STORED, other hosted NOT_CONNECTED, local NOT_INSTALLED',
  ['simli','tavus','anam','elevenlabs','deepgram','cartesia']
    .every(id => rows.find(r => r.id === id).state === 'KEY_STORED')
  && rows.filter(r => r.envVar && !['simli','tavus','anam','elevenlabs','deepgram','cartesia'].includes(r.id))
    .every(r => r.state === 'NOT_CONNECTED')
  && rows.find(r => r.id === 'talkinghead-headtts').state === 'NOT_INSTALLED');
check('KEY_STORED recorded evening census, never connected, never downgraded',
  m.avatarProviderState(rows.find(r => r.id === 'simli'), new Set()) === 'KEY_STORED'
  && m.avatarProviderState(rows.find(r => r.id === 'avaturn'), new Set()) === 'NOT_CONNECTED'
  && m.avatarProviderState(rows.find(r => r.id === 'avaturn'), new Set(['MTI6_AVATURN_API_KEY'])) === 'KEY_STORED'
  && m.avatarProviderState(rows.find(r => r.id === 'ready-player-me'), new Set(['MTI6_SIMLI_API_KEY'])) === 'DEAD');
check('guard refuses inference/credits/STAR routing/execution',
  m.canRunAvatarInference() === false && m.canSpendAvatarCredits() === false
  && m.canRouteStarToAvatarProvider() === false
  && m.avatarActionGuard('start simli session').allowed === false
  && /NOT_AUTHORIZED/.test(m.avatarActionGuard('x').reason));
check('doc carries signup order, dead warning, card trap, sources',
  doc.includes('Ready Player Me is dead') && doc.includes('SKIP card trap')
  && doc.includes('email-only-or-skip') && doc.includes('https://github.com/met4citizen/TalkingHead')
  && doc.includes('Hosted CI: UNMEASURED'));
finish(report);
