/* Yahawah's World Story Time — new game, story + mission generator,
 * direction pointer, free-roam link. Fictional game story only:
 * game coins/paper rewards, no real earnings, CAN_EXECUTE=false.
 * Deterministic seeded generator: same seed = same story. */
export const STORY_CAN_EXECUTE = false as const;
export const STORY_KEY = 'mti6_story_time_v1';
export const STORY_HEROES = 'STAR JUDAH REUBEN GAD ASHER NAPHTALI MANASSEH SIMEON LEVI ISSACHAR ZEBULUN JOSEPH BENJAMIN'.split(' ');
export const STORY_TONES = [
 {id:'gritty',label:'🥊 Gritty realistic'},{id:'heroic',label:'👑 Heroic royal'},
 {id:'mystery',label:'🔎 City mystery'},{id:'family',label:'❤️ Family & building'}] as const;
export type StoryTone = typeof STORY_TONES[number]['id'];
const PLACES=['Fordham','Harlem','Brooklyn Bridge','Queens','the Bronx River','Manhattan','Coney Island','Washington Heights','the Grand Concourse','City Island','Jamaica Bay','the High Line'];
const BEATS=['A stranger asks for help','A lost delivery must be found','A rival crew challenges you','An old friend returns','A storm rolls over the city','A shopkeeper needs protection','A race across the borough','A secret meeting at dusk','A broken vehicle blocks the road','A celebration needs a hero','A missing crown jewel','A final showdown at dawn'];
const MISSIONS=['Escort','Deliver','Rescue','Race','Guard','Investigate','Repair','Negotiate','Train','Celebrate'];
const CHOICES=[['Help now','Ask STAR first'],['Take the shortcut','Take the safe road'],['Call the Tribes','Go alone'],['Share the reward','Save for the family']];
export interface StoryObjective{label:string;bearing:number;distanceM:number}
export interface StoryChapter{title:string;place:string;beat:string;mission:string;objectives:StoryObjective[];choices:string[];rewardCoins:number}
export interface Story{seed:number;hero:string;tone:StoryTone;title:string;chapters:StoryChapter[]}
const rng=(seed:number)=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
export function generateStory(seed:number,hero='STAR',tone:StoryTone='gritty'):Story{
 const r=rng(Math.floor(Math.abs(seed))||1),pick=<T,>(a:readonly T[])=>a[Math.floor(r()*a.length)];
 const chapters=Array.from({length:8},(_,i)=>{
  const place=pick(PLACES),mission=pick(MISSIONS);
  return{title:`Chapter ${i+1}: ${pick(BEATS)}`,place,beat:pick(BEATS),mission,
   objectives:['Reach the marker','Complete the task','Return to STAR'].map(label=>({
    label:`${label} — ${place}`,bearing:Math.floor(r()*360),distanceM:100+Math.floor(r()*1900)})),
   choices:[...pick(CHOICES)],rewardCoins:50*(i+1)};});
 return{seed,hero:STORY_HEROES.includes(hero)?hero:'STAR',tone,
  title:`${hero} — ${tone==='family'?'Building for the Family':tone==='mystery'?'City of Secrets':tone==='heroic'?'Crown of the Tribes':'Streets of Honor'}`,chapters};}
export const directionLabel=(bearing:number):string=>
 ['North','North-east','East','South-east','South','South-west','West','North-west'][Math.round(((bearing%360)+360)%360/45)%8];
export interface StorySave{slot:number;seed:number;hero:string;tone:StoryTone;chapter:number;objective:number;choices:string[];coins:number;started:boolean}
export const newSave=(slot=1,seed=1,hero='STAR',tone:StoryTone='gritty'):StorySave=>
 ({slot:Math.max(1,Math.min(3,slot)),seed,hero,tone,chapter:0,objective:0,choices:[],coins:0,started:true});
export const emptySave=(slot=1):StorySave=>({...newSave(slot),started:false});
export function normalizeSave(raw:unknown):StorySave{
 if(!raw||typeof raw!=='object')return emptySave();
 const r=raw as Record<string,unknown>,n=(v:unknown,lo:number,hi:number,fb:number)=>
  typeof v==='number'&&Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.floor(v))):fb;
 return{slot:n(r.slot,1,3,1),seed:n(r.seed,0,999999999,1),
  hero:STORY_HEROES.includes(r.hero as string)?r.hero as string:'STAR',
  tone:STORY_TONES.some(t=>t.id===r.tone)?r.tone as StoryTone:'gritty',
  chapter:n(r.chapter,0,8,0),objective:n(r.objective,0,2,0),
  choices:Array.isArray(r.choices)?r.choices.filter(c=>typeof c==='string').slice(0,16):[],
  coins:n(r.coins,0,999999,0),started:r.started===true};}
export const loadSave=():StorySave=>{try{return normalizeSave(JSON.parse(localStorage.getItem(STORY_KEY)??'null'));}catch{return emptySave();}};
export const saveStory=(s:StorySave):void=>{try{localStorage.setItem(STORY_KEY,JSON.stringify(s));}catch{/* in-session */}};
export const currentChapter=(s:StorySave):StoryChapter|null=>
 generateStory(s.seed,s.hero,s.tone).chapters[s.chapter]??null;
export const currentObjective=(s:StorySave):StoryObjective|null=>
 currentChapter(s)?.objectives[s.objective]??null;
/** Complete objective; chapter end pays game coins, story end = complete. */
export function completeObjective(s:StorySave):StorySave{
 const ch=currentChapter(s);if(!ch||!s.started)return s;
 if(s.objective<2)return{...s,objective:s.objective+1};
 return{...s,chapter:Math.min(8,s.chapter+1),objective:0,coins:s.coins+ch.rewardCoins};}
export const choose=(s:StorySave,choice:string):StorySave=>
 ({...s,choices:[...s.choices,choice].slice(0,16)});
export const storyComplete=(s:StorySave):boolean=>s.started&&s.chapter>=8;
/** Shared platform mode for Story Time. Not started / story complete
 *  = Free-Roam. Completing the last objective of a chapter is a
 *  mission completion, so Daniel drops straight into Free-Roam;
 *  earlier objectives stay in the storyline mission. */
export type StoryWorldMode='FREE_ROAM'|'STORY_MISSION';
export const storyWorldMode=(s:StorySave):StoryWorldMode=>
 s.started&&!storyComplete(s)?'STORY_MISSION':'FREE_ROAM';
export const chapterCompleted=(before:StorySave,after:StorySave):boolean=>
 before.started&&after.chapter>before.chapter;
export const modeAfterObjective=(before:StorySave,after:StorySave):StoryWorldMode=>
 chapterCompleted(before,after)?'FREE_ROAM':storyWorldMode(after);
export const STORY_RULES=[
 "Story Time is a fictional Yahawah's World game story — people/places in missions are game content",
 'Rewards are game coins only, never real money or earnings',
 'Chapter mission complete = straight into Free-Roam; Free Roam anytime, progress waits for you',
 'Ultra-HD Earth shows the story place; imagery never live, photorealistic NOT_CONNECTED',
 'CAN_EXECUTE=false'];
export function storyViolations():string[]{
 const bad:string[]=[],a=generateStory(42),b=generateStory(42);
 if(JSON.stringify(a)!==JSON.stringify(b))bad.push('seed-not-deterministic');
 if(a.chapters.length!==8||a.chapters.some(c=>c.objectives.length!==3))bad.push('chapter-shape');
 if(generateStory(43).title===a.title&&JSON.stringify(generateStory(43))===JSON.stringify(a))bad.push('seed-ignored');
 let s=newSave(1,42);for(let i=0;i<24;i++)s=completeObjective(s);
 if(!storyComplete(s)||s.coins!==1800)bad.push('progression');
 const chStart=newSave(1,42),mid=completeObjective(chStart);
 const chEnd=completeObjective(completeObjective(mid));
 if(modeAfterObjective(chStart,mid)!=='STORY_MISSION'
  ||modeAfterObjective(completeObjective(mid),chEnd)!=='FREE_ROAM'
  ||storyWorldMode(emptySave())!=='FREE_ROAM')bad.push('chapter-to-freeroam');
 if(directionLabel(0)!=='North'||directionLabel(90)!=='East')bad.push('direction');
 return bad;}
