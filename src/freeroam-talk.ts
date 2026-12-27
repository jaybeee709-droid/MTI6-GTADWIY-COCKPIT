/* Free-Roam talk + Yahawah's World (owner Dec 26, 2026).
 *
 * Daniel's words: walk up to a person, a toggle comes up; hit
 * voice/mic and talk, or the message icon and type. In messaging
 * mode the mic does voice-typing so he can text and chat. He can
 * also just talk without picking voice first — it listens, he says
 * "hi", the person responds: natural conversation, real facial and
 * body movement. STAR button hit = just talk, STAR responds. The
 * game is Yahawah's World now, not GTADWIY. Storyline: not doing
 * missions = Free-Roam; as soon as a mission completes it goes
 * into Free-Roam. Same Free-Roam mode on the whole platform.
 *
 * Honest truth: the people are Daniel's simulated bot workers
 * spawned in — labelled SIMULATED, never real people. Replies are
 * the on-device conversation brain (scripted-natural, intent
 * based); a live AI provider reply is NOT_CONNECTED until Daniel
 * authorizes inference. Mic listening needs the browser mic
 * permission Daniel grants once; auto-listen only runs while he
 * has it switched ON and he is in approach range — the browser
 * cannot listen with no permission and this never pretends it can.
 * Mouth/body move only while the device voice is really speaking.
 * Route id `gtadwiy`, storage keys and canonical IDs are unchanged
 * by the rename — only the name Daniel sees changes. */

import { YAHAWAH_NAME, YAHAWAH_TITLE } from './yahawah-entry';

export const GAME_NAME = YAHAWAH_NAME;
export const GAME_TAGLINE = YAHAWAH_TITLE.sub;
export const GAME_LEGACY_NAME = 'GTADWIY' as const; // old name, ids keep it
export const FREEROAM_TALK_CAN_EXECUTE = false as const;

/* ---- People spawned in around Daniel (simulated bot workers) ---- */
export type PersonKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';
export interface RoamPerson {
  id: string; name: string; kind: PersonKind; role: string;
  /** Simulated metres from Daniel. Moving closer/farther is game state. */
  distanceM: number;
  truth: 'SIMULATED_BOT';
}
export const APPROACH_RADIUS_M = 6; // toggle pops up inside this
export const TALK_RADIUS_M = 3;     // close enough to just talk

const PEOPLE_ROWS: Array<[string, string, PersonKind, string, number]> = [
  ['STAR', 'STAR', 'STAR', 'Your companion — walks with you', 2],
  ['worker-solomon', 'SOLOMON', 'WORKER', 'Worker bot — public person', 4],
  ['worker-miriam', 'MIRIAM', 'WORKER', 'Worker bot — market helper', 5],
  ['worker-caleb', 'CALEB', 'WORKER', 'Worker bot — street guide', 8],
  ['worker-ruth', 'RUTH', 'WORKER', 'Worker bot — neighbour', 12],
  ['worker-eli', 'ELI', 'WORKER', 'Worker bot — driver', 18],
];
export const ROAM_PEOPLE: RoamPerson[] = PEOPLE_ROWS.map(
  ([id, name, kind, role, distanceM]) => ({ id, name, kind, role, distanceM, truth: 'SIMULATED_BOT' as const }),
);

/** Nearest person inside approach range — the toggle target. */
export const nearestPerson = (people: RoamPerson[]): RoamPerson | null =>
  people.filter((p) => p.distanceM <= APPROACH_RADIUS_M)
    .sort((a, b) => a.distanceM - b.distanceM)[0] ?? null;

export const movePerson = (people: RoamPerson[], id: string, deltaM: number): RoamPerson[] =>
  people.map((p) => p.id === id
    ? { ...p, distanceM: Math.max(0, Math.min(60, Math.round((p.distanceM + deltaM) * 10) / 10)) }
    : p);

/* ---- Approach toggle state machine ---- */
export type TalkMode = 'NONE' | 'TOGGLE' | 'VOICE' | 'TEXT';
export interface ApproachState { personId: string | null; mode: TalkMode; autoListen: boolean }
export const APPROACH_IDLE: ApproachState = { personId: null, mode: 'NONE', autoListen: false };

/** Walking into range pops the toggle up; walking away closes it. */
export function approachStep(state: ApproachState, people: RoamPerson[]): ApproachState {
  const near = nearestPerson(people);
  if (!near) return { ...state, personId: null, mode: 'NONE' };
  if (state.personId !== near.id) return { ...state, personId: near.id, mode: 'TOGGLE' };
  return state.mode === 'NONE' ? { ...state, mode: 'TOGGLE' } : state;
}
export const pickVoice = (s: ApproachState): ApproachState => ({ ...s, mode: 'VOICE' });
export const pickText = (s: ApproachState): ApproachState => ({ ...s, mode: 'TEXT' });
export const walkBy = (s: ApproachState): ApproachState => ({ ...s, mode: 'NONE', personId: null });
export const setAutoListen = (s: ApproachState, on: boolean): ApproachState => ({ ...s, autoListen: on });

/** Just talk, no picking first: auto-listen ON + in talk range +
 *  mic permission granted by Daniel = listening. Permission is a
 *  real browser state, never assumed. */
export type MicState = 'GRANTED' | 'DENIED' | 'UNMEASURED' | 'UNSUPPORTED';
export const shouldAutoListen = (s: ApproachState, people: RoamPerson[], mic: MicState): boolean => {
  if (!s.autoListen || mic !== 'GRANTED' || !s.personId) return false;
  const p = people.find((x) => x.id === s.personId);
  return !!p && p.distanceM <= TALK_RADIUS_M && s.mode !== 'TEXT';
};
/** In messaging mode the mic is voice-typing into the text box. */
export const micRole = (s: ApproachState): 'TALK' | 'VOICE_TYPE' =>
  s.mode === 'TEXT' ? 'VOICE_TYPE' : 'TALK';

/* ---- Natural conversation brain (on-device, labelled) ---- */
export type Emotion = 'WARM' | 'HAPPY' | 'CALM' | 'THINKING' | 'PROUD';
export type Gesture = 'wave' | 'talk' | 'idle' | 'walk';
export interface BotReply { text: string; emotion: Emotion; gesture: Gesture; truth: 'SIMULATED_BOT' }

const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));

export function botReply(person: RoamPerson, heard: string, place = 'here'): BotReply {
  const t = heard.toLowerCase().trim();
  const n = person.name;
  const star = person.kind === 'STAR';
  const mk = (text: string, emotion: Emotion, gesture: Gesture): BotReply =>
    ({ text, emotion, gesture, truth: 'SIMULATED_BOT' });
  if (!t) return mk(`I'm listening, family. Say it again?`, 'CALM', 'idle');
  if (has(t, 'bye', 'see you', 'later', 'gotta go'))
    return mk(`Alright family, walk safe. I'm right here when you come back.`, 'WARM', 'wave');
  if (has(t, 'thank', 'appreciate'))
    return mk(`Anytime, family. That's what I'm here for.`, 'HAPPY', 'wave');
  if (has(t, 'your name', 'who are you'))
    return mk(`I'm ${n} — ${person.role.toLowerCase()}. One of your bot people here in ${GAME_NAME}.`, 'PROUD', 'talk');
  if (has(t, 'how are you', "how's it", 'how you doing', 'you good'))
    return mk(`I'm good, family — ${place} is moving nice today. How are YOU doing?`, 'HAPPY', 'talk');
  if (has(t, 'where', 'directions', 'how do i get', 'lost'))
    return mk(`We're at ${place}. Tell me where you're headed and I'll walk with you — or tap a place and we move together.`, 'CALM', 'walk');
  if (has(t, 'help', 'need', 'can you'))
    return mk(star
      ? `I got you, Daniel. Tell me what you need and we handle it together — prepare first, your word moves it.`
      : `I can help, family. Tell me what you need — if it's real-world, I prepare it and you approve it.`, 'WARM', 'talk');
  if (has(t, 'work', 'job', 'money', 'earn'))
    return mk(`Honest routes only, family — no fake balances. I can show you what's real and what's still NOT_CONNECTED.`, 'THINKING', 'talk');
  if (has(t, 'follow', 'come with', 'walk with'))
    return mk(`Say less — I'm with you. Lead the way, family.`, 'HAPPY', 'walk');
  if (has(t, 'hi', 'hello', 'hey', 'yo', 'peace', 'shalom'))
    return mk(star
      ? `Peace, Daniel. I'm right here with you in ${GAME_NAME}. Where we headed?`
      : `Peace, family! Good to see you out here at ${place}. What's good?`, 'WARM', 'wave');
  return mk(`I hear you, family — “${heard.slice(0, 80)}”. Tell me more, I'm listening.`, 'CALM', 'talk');
}

/** STAR button: hit it, just talk, STAR responds. Same brain,
 *  STAR voice, no menu in between. */
export const STAR_PERSON: RoamPerson = ROAM_PEOPLE[0];
export const starReply = (heard: string, place = 'here'): BotReply =>
  botReply(STAR_PERSON, heard, place);

/* ---- Storyline missions -> Free-Roam ---- */
export type WorldMode = 'FREE_ROAM' | 'STORY_MISSION';
export interface Mission { id: string; title: string; goal: string; place: string }
export const STORY_MISSIONS: Mission[] = [
  { id: 'm1-arrive', title: 'Arrive in the city', goal: 'Walk up to STAR and say hi', place: 'Bronx' },
  { id: 'm2-meet', title: 'Meet your people', goal: 'Talk to two worker bots', place: 'Bronx' },
  { id: 'm3-lookout', title: 'The lookout', goal: 'Reach a high place and look over the city', place: 'Bronx' },
  { id: 'm4-market', title: 'Market run', goal: 'Visit the shops and pick one thing (game credits)', place: 'Bronx' },
  { id: 'm5-home', title: 'Head home', goal: 'Return to your spawn and save a checkpoint', place: 'Bronx' },
];
export interface StoryState { mode: WorldMode; activeMissionId: string | null; completed: string[] }
export const STORY_IDLE: StoryState = { mode: 'FREE_ROAM', activeMissionId: null, completed: [] };
export const nextMission = (s: StoryState): Mission | null =>
  STORY_MISSIONS.find((m) => !s.completed.includes(m.id)) ?? null;
export const startMission = (s: StoryState): StoryState => {
  const m = nextMission(s);
  return m ? { ...s, mode: 'STORY_MISSION', activeMissionId: m.id } : { ...s, mode: 'FREE_ROAM', activeMissionId: null };
};
/** Mission done -> straight into Free-Roam, same world, same place. */
export const completeMission = (s: StoryState): StoryState => {
  if (!s.activeMissionId) return { ...s, mode: 'FREE_ROAM' };
  const completed = s.completed.includes(s.activeMissionId)
    ? s.completed : [...s.completed, s.activeMissionId];
  return { mode: 'FREE_ROAM', activeMissionId: null, completed };
};
/** Not doing missions = Free-Roam. Always. */
export const leaveMission = (s: StoryState): StoryState =>
  ({ ...s, mode: 'FREE_ROAM', activeMissionId: null });

const STORY_KEY = 'mti6_yahawah_story_v1';
export const loadStory = (): StoryState => {
  try {
    const v = JSON.parse(localStorage.getItem(STORY_KEY) ?? 'null');
    if (v && Array.isArray(v.completed)) {
      return { mode: 'FREE_ROAM', activeMissionId: null,
        completed: v.completed.filter((x: unknown) => typeof x === 'string') };
    }
  } catch { /* device */ }
  return STORY_IDLE;
};
export const saveStory = (s: StoryState): void => {
  try { localStorage.setItem(STORY_KEY, JSON.stringify({ completed: s.completed })); } catch { /* device */ }
};

/* Same Free-Roam on the whole platform: one shared mode record
 * every screen reads (World Map, game, drone camera state). */
export const SHARED_MODE_KEY = 'mti6_freeroam_mode_v1';
export const loadSharedMode = (): WorldMode => {
  try { return localStorage.getItem(SHARED_MODE_KEY) === 'STORY_MISSION' ? 'STORY_MISSION' : 'FREE_ROAM'; }
  catch { return 'FREE_ROAM'; }
};
export const saveSharedMode = (m: WorldMode): void => {
  try { localStorage.setItem(SHARED_MODE_KEY, m); } catch { /* device */ }
};

export const FREEROAM_TALK_HONESTY = {
  people: 'People here are your simulated bot workers spawned in — not real people.',
  brain: 'Replies are the on-device conversation brain. Live AI provider chat is NOT_CONNECTED until you authorize it.',
  mic: 'Auto-listen only works with your mic permission and the switch ON. No permission = no listening, ever faked.',
  movement: 'Face and body move while the device voice is really speaking — still when it is not.',
  rename: `${GAME_NAME} is the game name now. Old ${GAME_LEGACY_NAME} ids/routes stay inside so nothing breaks.`,
} as const;

export function freeroamTalkViolations(): string[] {
  const v: string[] = [];
  if (FREEROAM_TALK_CAN_EXECUTE !== false) v.push('execute');
  if (ROAM_PEOPLE.some((p) => p.truth !== 'SIMULATED_BOT')) v.push('unlabelled-person');
  if (nearestPerson(ROAM_PEOPLE.map((p) => ({ ...p, distanceM: 50 }))) !== null) v.push('toggle-far');
  const near = approachStep(APPROACH_IDLE, ROAM_PEOPLE);
  if (near.mode !== 'TOGGLE' || !near.personId) v.push('toggle-near');
  if (shouldAutoListen({ ...near, autoListen: true }, ROAM_PEOPLE, 'UNMEASURED')) v.push('listen-no-permission');
  if (micRole(pickText(near)) !== 'VOICE_TYPE') v.push('mic-role');
  const done = completeMission(startMission(STORY_IDLE));
  if (done.mode !== 'FREE_ROAM' || done.completed.length !== 1) v.push('mission-to-freeroam');
  if (botReply(STAR_PERSON, 'hi').truth !== 'SIMULATED_BOT') v.push('reply-truth');
  return v;
}
