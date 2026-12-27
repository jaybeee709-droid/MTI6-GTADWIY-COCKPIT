/* Free-Roam talk + Yahawah's World (owner Dec 26): approach toggle,
 * voice/text/mic roles, auto-listen permission gate, natural replies
 * labelled simulated, missions -> Free-Roam, rename visible only. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/freeroam-talk.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);

check('validator clean', m.freeroamTalkViolations().length === 0, m.freeroamTalkViolations().join('; '));
check("game renamed Yahawah's World, legacy name kept for ids",
  m.GAME_NAME === "Yahawah's World" && m.GAME_LEGACY_NAME === 'GTADWIY');
check('execution disabled', m.FREEROAM_TALK_CAN_EXECUTE === false);
check('people are simulated bot workers, labelled',
  m.ROAM_PEOPLE.length >= 5 && m.ROAM_PEOPLE.every((p) => p.truth === 'SIMULATED_BOT'));
const near = m.approachStep(m.APPROACH_IDLE, m.ROAM_PEOPLE);
check('walk up -> toggle pops up for nearest person',
  near.mode === 'TOGGLE' && near.personId === 'STAR');
const far = m.ROAM_PEOPLE.map((p) => ({ ...p, distanceM: 40 }));
check('nobody close -> no toggle', m.approachStep(m.APPROACH_IDLE, far).mode === 'NONE');
check('walk away closes toggle',
  m.approachStep(near, far).mode === 'NONE' && m.walkBy(near).mode === 'NONE');
check('voice pick = talk, text pick = message with mic voice-typing',
  m.pickVoice(near).mode === 'VOICE' && m.micRole(m.pickVoice(near)) === 'TALK'
  && m.pickText(near).mode === 'TEXT' && m.micRole(m.pickText(near)) === 'VOICE_TYPE');
const armed = m.setAutoListen(near, true);
check('auto-listen needs permission granted, never assumed',
  m.shouldAutoListen(armed, m.ROAM_PEOPLE, 'GRANTED') === true
  && m.shouldAutoListen(armed, m.ROAM_PEOPLE, 'UNMEASURED') === false
  && m.shouldAutoListen(armed, m.ROAM_PEOPLE, 'DENIED') === false
  && m.shouldAutoListen(near, m.ROAM_PEOPLE, 'GRANTED') === false);
check('auto-listen off in text mode (mic is voice-typing there)',
  m.shouldAutoListen(m.pickText(armed), m.ROAM_PEOPLE, 'GRANTED') === false);
check('say hi -> natural warm reply, wave, simulated label',
  /Peace/.test(m.botReply(m.ROAM_PEOPLE[1], 'hi').text)
  && m.botReply(m.ROAM_PEOPLE[1], 'hi').gesture === 'wave'
  && m.botReply(m.ROAM_PEOPLE[1], 'hi').truth === 'SIMULATED_BOT');
check('STAR button reply is STAR, by name',
  /Daniel/.test(m.starReply('hi').text) && m.STAR_PERSON.kind === 'STAR');
check('intents: name / how are you / bye / help differ',
  new Set(['what is your name', 'how are you', 'bye', 'help me']
    .map((t) => m.botReply(m.ROAM_PEOPLE[1], t).text)).size === 4);
check('money talk stays honest, no fake balances',
  /no fake balances/.test(m.botReply(m.ROAM_PEOPLE[1], 'how do I earn money').text));
check('not on mission = Free-Roam',
  m.STORY_IDLE.mode === 'FREE_ROAM' && m.leaveMission(m.startMission(m.STORY_IDLE)).mode === 'FREE_ROAM');
const done = m.completeMission(m.startMission(m.STORY_IDLE));
check('mission complete -> straight into Free-Roam, recorded',
  done.mode === 'FREE_ROAM' && done.activeMissionId === null && done.completed.length === 1);
check('next mission advances, all done -> no mission, Free-Roam',
  m.nextMission(done).id !== m.STORY_MISSIONS[0].id
  && m.nextMission({ mode: 'FREE_ROAM', activeMissionId: null,
    completed: m.STORY_MISSIONS.map((x) => x.id) }) === null);
check('move closer/farther is bounded game distance',
  m.movePerson(m.ROAM_PEOPLE, 'STAR', -99)[0].distanceM === 0
  && m.movePerson(m.ROAM_PEOPLE, 'STAR', 999)[0].distanceM === 60);

const panel = readFileSync(`${root}src/worlds/FreeRoamTalkPanel.tsx`, 'utf8');
check('panel: STAR talk button, toggle, mic in message mode, auto-listen switch',
  panel.includes('TALK TO STAR') && panel.includes('VOICE — talk')
  && panel.includes('MESSAGE — type') && panel.includes('voice-typing')
  && panel.includes('auto-listen') && panel.includes('WALK BY'));
check('panel: mouth/body speaking state from real voice call',
  panel.includes('speakAs') && panel.includes('speakingId'));
const world = readFileSync(`${root}src/worlds/GtadwiyWorld.tsx`, 'utf8');
check("game screen shows Yahawah's World, panel mounted in roam",
  world.includes("YAHAWAH'S WORLD") && world.includes('FreeRoamTalkPanel')
  && !world.includes('>GTADWIY<'));
const types = readFileSync(`${root}src/app-types.tsx`, 'utf8');
check('nav label renamed, route id unchanged',
  types.includes(`label: "Yahawah's World"`) && types.includes("id: 'gtadwiy'"));
const listen = readFileSync(`${root}src/listen-once.ts`, 'utf8');
check('mic helper: interim + final + denied/unsupported honest',
  listen.includes('interimResults = true') && listen.includes("'DENIED'")
  && listen.includes("'UNSUPPORTED'"));

const storyBundle = buildSync({ entryPoints: [`${root}src/story-time.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const st = await import(`data:text/javascript,${encodeURIComponent(storyBundle)}`);
check('story-time validator clean incl chapter -> Free-Roam', st.storyViolations().length === 0,
  st.storyViolations().join('; '));
const chStart = st.newSave(1, 42);
const mid = st.completeObjective(chStart);
const chEnd = st.completeObjective(st.completeObjective(mid));
check('Story Time: mid-chapter stays mission, chapter done -> Free-Roam',
  st.modeAfterObjective(chStart, mid) === 'STORY_MISSION'
  && st.modeAfterObjective(st.completeObjective(mid), chEnd) === 'FREE_ROAM'
  && st.storyWorldMode(st.emptySave()) === 'FREE_ROAM'
  && st.STORY_RULES.join(' ').includes("Yahawah's World"));
const storyPanel = readFileSync(`${root}src/worlds/StoryTimePanel.tsx`, 'utf8');
check('Story Time panel in game menu, completion drops into Free-Roam',
  world.includes('📖 STORY TIME') && world.includes('StoryTimePanel')
  && storyPanel.includes('chapterCompleted') && storyPanel.includes('onFreeRoam')
  && storyPanel.includes("saveSharedMode('FREE_ROAM')"));
const ultra = readFileSync(`${root}src/worlds/UltraHdEarthPanel.tsx`, 'utf8');
check('Ultra-HD Story Time uses same chapter -> Free-Roam transition',
  ultra.includes('modeAfterObjective') && ultra.includes("act('ENTER_FREEROAM')"));
const renameSurfaces = [
  'src/worlds/GlobeUniverseCards.tsx', 'src/worlds/GlobeXPanel.tsx',
  'src/worlds/UniversalMapEdgeBar.tsx', 'src/worlds/FreeRoamToggle.tsx',
  'src/worlds/GlobeMapViewBar.tsx', 'src/worlds/GtadwiyMasterPanel.tsx',
  'src/worlds/RealisticCombatPanel.tsx', 'src/screen-settings.ts',
  'packages/knowledge-data/src/gtadwiy-depth.ts',
  'packages/knowledge-data/src/world-globe-x.ts',
].map((f) => readFileSync(`${root}${f}`, 'utf8')).join('\n');
check("rename surfaces say Yahawah's World, no visible GTADWIY label",
  renameSurfaces.includes("Yahawah's World")
  && !/label: 'GTADWIY'|🎮 GTADWIY|GTADWIY Plaza|GTADWIY Master|GTADWIY Realistic|Game GTADWIY/.test(renameSurfaces));

const orb = readFileSync(`${root}src/app-star-orb.tsx`, 'utf8');
check('STAR button: Talk listens, sends, speaks reply out loud',
  orb.includes('talkToStar') && orb.includes("item.id === 'voice'")
  && orb.includes("speakAs('STAR'") && orb.includes('listenOnce'));
console.log(`\nfreeroam-talk: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
