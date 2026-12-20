/* Bot voices (2026-12-19): STAR deep, Tribes distinct,
 * Angels robot, honest no-speech fallback. Pure logic executed
 * via esbuild bundle; UI wiring pinned statically. */
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const js = buildSync({
  entryPoints: [new URL('../src/voice-profiles.ts', import.meta.url).pathname],
  bundle: true, format: 'esm', write: false, logLevel: 'silent',
}).outputFiles[0].text;
const mod = await import(`data:text/javascript,${encodeURIComponent(js)}`);

check('roster: 1 STAR + 12 Tribes + 7 Angels = 20 voices',
  mod.VOICE_PROFILES.length === 20 &&
  mod.VOICE_PROFILES.filter((p) => p.kind === 'TRIBE').length === 12 &&
  mod.VOICE_PROFILES.filter((p) => p.kind === 'ANGEL').length === 7);
check('STAR deep regular voice (pitch<0.7, measured rate)',
  mod.STAR_VOICE.pitch < 0.7 && mod.STAR_VOICE.rate >= 0.85 && mod.STAR_VOICE.rate <= 1);
check('MANASSEH canonical, DAN not a voice identity',
  !!mod.VOICE_PROFILES.find((p) => p.id === 'MANASSEH') &&
  !mod.VOICE_PROFILES.find((p) => p.id === 'DAN'));
check('every Tribe/Angel pitch+rate distinct enough to tell apart',
  new Set(mod.VOICE_PROFILES.map((p) => `${p.pitch}/${p.rate}`)).size >= 18);
check('unknown bot = worker default, never guessed identity',
  mod.voiceFor('nobody').kind === 'WORKER' && mod.voiceFor('judah').id === 'JUDAH' &&
  mod.voiceFor('tribe-manasseh').id === 'MANASSEH' &&
  mod.voiceFor('angel-michael').kind === 'ANGEL' &&
  mod.voiceFor('star').id === 'STAR');
check('corrupt voice picks fall back to auto (never guessed)',
  JSON.stringify(mod.parseVoicePicks('{bad')) === '{}' &&
  JSON.stringify(mod.parseVoicePicks('{"STAR":7,"ANGEL":"X"}')) === '{"ANGEL":"X"}');
const vs = [{ name: 'A', lang: 'fr-FR' }, { name: 'B', lang: 'en-US' }];
check('pickVoice: owner pick > English > first; empty = undefined',
  mod.pickVoice(vs, 'A').name === 'A' && mod.pickVoice(vs).name === 'B' &&
  mod.pickVoice(vs, 'gone').name === 'B' && mod.pickVoice([]) === undefined);
check('no speech engine in Node: speakAs 0, canSpeak false (honest)',
  mod.canSpeak() === false && mod.speakAs('STAR', 'Hello.') === 0);

const bar = read('src/A11yBar.tsx');
const panel = read('src/VoicePanel.tsx');
check('one-tap wiring: Bot voices toggle, STAR read, lazy panel',
  bar.includes('Bot voices') && bar.includes("speakAs('STAR'") &&
  bar.includes("lazy(() => import('./VoicePanel'))"));
check('panel: test buttons, picker, stop, honest unavailable',
  panel.includes('Hear ${p.name} voice') && panel.includes('Stop voice') &&
  panel.includes('Voice is not available in this browser'));
check('no external TTS / keys anywhere in voice code',
  !/fetch\(|https?:\/\//.test(read('src/voice-profiles.ts') + panel));

console.log(`\nvoice-profiles: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
