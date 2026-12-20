// Bot Practice / Training Arena drills (owner Dec 19: "Keep my bots
// practicing after all the tools and stuff they need to perform").
// PAPER ONLY. CAN_EXECUTE=false. Drills rehearse toolbox tools,
// strategy playbooks and inventory knowledge. Scores are honest:
// a bot with no recorded drill completion is NO_DATA, never 0.
import { TOOLBOX_TOOLS } from './toolbox.ts';
import { PLAYBOOKS } from './strategy-box.ts';
import { INVENTORY_SECTIONS } from './inventory-dashboard.ts';
export const PRACTICE_CAN_EXECUTE = false as const;
export const PRACTICE_MODE = 'PAPER_PRACTICE' as const;
export const PRACTICE_TRIBES = ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
export const PRACTICE_ANGELS = ['MICHAEL','GABRIEL','RAPHAEL','URIEL','RAGUEL','SARIEL','REMIEL'] as const;
export type PracticeGroup = 'STAR_REFEREE'|'TRIBE'|'ANGEL'|'WORKER';
export interface PracticeBot { id:string; name:string; group:PracticeGroup; role:string }
export const PRACTICE_ROSTER: PracticeBot[] = [
  { id:'star', name:'STAR', group:'STAR_REFEREE', role:'Referee: assigns drills, checks evidence, crowns paper winner' },
  ...PRACTICE_TRIBES.map((n)=>({ id:`tribe-${n.toLowerCase()}`, name:n, group:'TRIBE' as const, role:'Paper team: $60 start, small increments, race to $2,000' })),
  ...PRACTICE_ANGELS.map((n)=>({ id:`angel-${n.toLowerCase()}`, name:n, group:'ANGEL' as const, role:'Robot Angel: guardrail, security and recovery drills' })),
  { id:'worker-solomon', name:'SOLOMON (worker)', group:'WORKER', role:'Worker drills: research, verify, prepare — spawn needs owner approval' },
];
export type DrillKind = 'toolbox'|'strategy'|'inventory'|'paper-competition';
export interface Drill { id:string; kind:DrillKind; title:string; bot:string;
  steps:string[]; pass:string; cap:string; stop:string; source:string }
const botFor = (name:string) => PRACTICE_ROSTER.some((b)=>b.name===name) ? name : 'STAR';
export const PRACTICE_DRILLS: Drill[] = [
  ...TOOLBOX_TOOLS.map((t):Drill=>({ id:`drill-tool-${t.id}`, kind:'toolbox',
    title:`Tool drill: ${t.label}`, bot:botFor(t.assignedBot.replace(' (Angel)','')),
    steps:[`Open ${t.label} (${t.category})`,`State status honestly: ${t.status}, permission ${t.permission}`,`Prepare: ${t.prepare}`,`Name the risk: ${t.risk}`],
    pass:'Status + permission + risk stated, nothing executed', cap:'Prepare-only, $0', stop:'Stop at login/credential/execution', source:`toolbox:${t.id}` })),
  ...PLAYBOOKS.map((p):Drill=>({ id:`drill-strategy-${p.id.toLowerCase()}`, kind:'strategy',
    title:`Strategy drill: ${p.name}`, bot:botFor(p.bot.replace(' (Angel)','')),
    steps:[`When: ${p.when}`,...p.steps,`Cap: ${p.cap}`,`Stop: ${p.stop}`,`Diversify: ${p.diversify}`],
    pass:'Playbook walked paper-only, cap/stop named', cap:p.cap, stop:p.stop, source:`strategy:${p.id}` })),
  ...INVENTORY_SECTIONS.map((s):Drill=>({ id:`drill-inventory-${s.id}`, kind:'inventory',
    title:`Inventory drill: ${s.label}`, bot:'STAR',
    steps:[`Read the ${s.label} inventory from its canonical source`,'State total + truth state, DISCOVERED is not VERIFIED','Name the gap queue item','Assign prepare-only follow-up'],
    pass:'Counts derived, gaps named, nothing fabricated', cap:'Read-only', stop:'Stop on unverified claim', source:`inventory:${s.id}` })),
  ...PRACTICE_TRIBES.map((n):Drill=>({ id:`drill-paper-${n.toLowerCase()}`, kind:'paper-competition',
    title:`Paper race drill: ${n} $60 → $2,000`, bot:n,
    steps:['Start $60 paper, STAR referees','Small increments only, caps + 20% loss stop','Trade/swap/earn paper with honest prices, NO_DATA if none','Record every paper move in the ledger','Review with STAR before next increment'],
    pass:'Ledger recorded, caps held, no real money', cap:'$60 paper start, small increments', stop:'20% loss stop ends session', source:'paper-competition' })),
];
export interface PracticeRecord { drillId:string; bot:string; doneAt:string; note:string }
export const PRACTICE_STORAGE_KEY = 'mti6_bot_practice_v1';
export function practiceScore(bot:string, records:PracticeRecord[]) {
  const mine = records.filter((r)=>r.bot===bot);
  const assigned = PRACTICE_DRILLS.filter((d)=>d.bot===bot).length;
  if (mine.length===0) return { bot, assigned, completed:0, score:null as number|null, state:'NO_DATA' as const };
  return { bot, assigned, completed:mine.length,
    score: assigned ? Math.round((mine.length/assigned)*100) : null, state:'RECORDED' as const };
}
export const PRACTICE_SCHEDULE = [
  { slot:'Daily warm-up', what:'Each Tribe: 1 toolbox drill + 1 strategy drill, STAR referees', state:'DESIGN_LOCAL' },
  { slot:'Paper race session', what:'12 teams, $60 paper, small increments toward $2,000, ledger recorded', state:'DESIGN_LOCAL' },
  { slot:'Angel guardrail drill', what:'7 Angels: scam shield, secret wall, recovery, outage honesty', state:'DESIGN_LOCAL' },
  { slot:'Worker drill', what:'Research/verify/prepare tasks, spawn still owner-approved', state:'DESIGN_LOCAL' },
  { slot:'Weekly review', what:'STAR reads standings + practice scores, gaps become queue', state:'DESIGN_LOCAL' },
] as const;
export function validatePractice(): string[] {
  const e:string[]=[]; const ids=new Set<string>();
  for (const d of PRACTICE_DRILLS){ if(ids.has(d.id))e.push(`dup ${d.id}`); ids.add(d.id);
    if(!d.steps.length||!d.pass||!d.cap||!d.stop)e.push(`incomplete ${d.id}`); }
  if (PRACTICE_ROSTER.length!==21) e.push('roster 1+12+7+1');
  if (PRACTICE_CAN_EXECUTE!==false) e.push('canExecute');
  return e;
}
export const practiceSummary=()=>({ roster:PRACTICE_ROSTER.length, tribes:12, angels:7,
  drills:PRACTICE_DRILLS.length,
  byKind:{ toolbox:PRACTICE_DRILLS.filter(d=>d.kind==='toolbox').length,
    strategy:PRACTICE_DRILLS.filter(d=>d.kind==='strategy').length,
    inventory:PRACTICE_DRILLS.filter(d=>d.kind==='inventory').length,
    paper:PRACTICE_DRILLS.filter(d=>d.kind==='paper-competition').length },
  mode:PRACTICE_MODE, canExecute:PRACTICE_CAN_EXECUTE });
