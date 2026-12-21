import {useState} from 'react';
import {CHARACTERS,EVOLUTIONS,FUSIONS,SEPARATION,moveSlots} from '../special-moves';
const btn={minHeight:56,borderRadius:12,padding:'10px 14px',fontWeight:800} as const;
export function SpecialMovesPanel(){const [who,setWho]=useState<string>('STAR');const [evo,setEvo]=useState(0);const [log,setLog]=useState('Pick a character, tap a move.');
 return <section aria-label="Character special moves game" style={{marginTop:16,border:'1px solid #FFC94D',borderRadius:16,padding:12}}>
 <h4>🥊 Character Special Moves — GAME ONLY</h4><p>{SEPARATION}</p>
 <div>{CHARACTERS.map(c=><button key={c} style={btn} aria-pressed={who===c} onClick={()=>setWho(c)}>{c}</button>)}</div>
 <p>Evolution: {EVOLUTIONS[evo]} <button style={btn} onClick={()=>setEvo(e=>Math.min(EVOLUTIONS.length-1,e+1))}>Evolve</button></p>
 <div>{moveSlots(who).map(m=><button key={m.slot} style={btn} onClick={()=>setLog(`${who} slot ${m.slot} ${m.kind}: ${m.name} (${m.input}) — game simulation`)}>{m.slot}. {m.kind}: {m.name}</button>)}</div>
 <h5>Fusion</h5>{FUSIONS.map(([a,b,n])=><button key={n} style={btn} onClick={()=>setLog(`Fusion ${a}+${b} = ${n} — game simulation`)}>{a}+{b} → {n}</button>)}
 <p role="status">{log}</p></section>}
