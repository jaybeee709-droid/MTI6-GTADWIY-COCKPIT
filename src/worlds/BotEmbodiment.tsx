/* Embodied bot figures — owner Dec 19, 2026 evening:
 * put faces on their bodies. STAR + 12 Tribes: armored
 * heroic bodies with procedural SVG faces (brows, eyes,
 * nose, mouth, beard), braids + robes + distinct jewelry.
 * Angels: sleek humanoid robots — dark glass face shield,
 * glowing eyes, hands and feet, glowing center chest core,
 * golden crown with jewels (everybody wears one).
 * Workers: mech bodies with face screens. Illustration,
 * never photoreal. Talking bob ONLY when speaking=true. */
import React, { useState } from 'react';
import { motionClass, type Motion } from '../bot-animation';
import { TRIBE_PRESETS, loadAppearance, saveAppearance, BROWN_EYES, type TribePreset } from '../tribe-appearance';
import { ANGEL_LOOKS, TRIBE_LOOKS, type BotExpression } from '../bot-embodiment';
import { armorOn, capeOn, crownOn, labLookFor, labVars, wingsOn, type BotLabLook } from '../bot-lab';

const STYLE = ` @keyframes mti6-talk-bob{0%,100%{transform:translateY(0);} 50%{transform:translateY(-3px);}} @keyframes mti6-talk-mouth{0%,100%{transform:scaleY(0.35);} 50%{transform:scaleY(1);}} @keyframes mti6-blink{0%,92%,100%{transform:scaleY(1);} 95%{transform:scaleY(.12);}} .mti6-eyes{transform-origin:center;transform-box:fill-box;animation:mti6-blink 4.6s ease-in-out infinite;} @keyframes mti6-core-pulse{0%,100%{opacity:.75;} 50%{opacity:1;}} .mti6-speaking{animation:mti6-talk-bob .45s ease-in-out infinite;} .mti6-speaking .mti6-mouth{transform-origin:center;transform-box:fill-box;animation:mti6-talk-mouth .28s ease-in-out infinite;} .mti6-core{animation:mti6-core-pulse 2.2s ease-in-out infinite;} @keyframes mti6-idle{0%,100%{transform:rotate(-1.1deg) translateY(0);} 50%{transform:rotate(1.1deg) translateY(-1.5px);}} @keyframes mti6-walk{0%,100%{transform:rotate(-2.6deg) translateY(0);} 50%{transform:rotate(2.6deg) translateY(-4px);}} @keyframes mti6-run{0%,100%{transform:rotate(3deg) translateY(0);} 50%{transform:rotate(8deg) translateY(-7px);}} @keyframes mti6-arm-wave{0%,100%{transform:rotate(-128deg);} 50%{transform:rotate(-158deg);}} @keyframes mti6-arm-swing{0%,100%{transform:rotate(-24deg);} 50%{transform:rotate(24deg);}} .mm-idle{transform-origin:50% 100%;animation:mti6-idle 3.8s ease-in-out infinite;} .mm-walk{transform-origin:50% 100%;animation:mti6-walk .62s ease-in-out infinite;} .mm-run{transform-origin:50% 100%;animation:mti6-run .36s ease-in-out infinite;} .mm-wave .mti6-arm-r, .mm-talk .mti6-arm-r{transform-origin:162px 98px;} .mm-wave .mti6-arm-r{animation:mti6-arm-wave .55s ease-in-out infinite;} .mm-walk .mti6-arm-r, .mm-run .mti6-arm-r{transform-origin:162px 98px;animation:mti6-arm-swing .62s ease-in-out infinite;} .mm-run .mti6-arm-r{animation-duration:.36s;} .mti6-speaking .mti6-arm-r{transform-origin:162px 98px;animation:mti6-arm-swing .8s ease-in-out infinite;} @media (prefers-reduced-motion:reduce){.mti6-speaking, .mti6-speaking .mti6-mouth, .mti6-core, .mti6-eyes, [class*=mm-]{animation:none;}} `;

/* Design Settings (owner Dec 19): bot colours read owner CSS vars with the ruled identity colour as fallback — unset slot = identity stays. */
const vf=(v:string,f:string)=>({fill:`var(${v}, ${f})`});
const vs=(v:string,f:string)=>({stroke:`var(${v}, ${f})`});
function Braids({ x, color = '#17110b', strands = 5, length = 86 }: { x: number; color?: string; strands?: number; length?: number }) {
  return (
    <g style={vs('--mti6-bot-hair',color)} strokeWidth={5} strokeLinecap="round" fill="none">
      {Array.from({ length: strands }, (_, i) => {
        const sx = x + (i - (strands - 1) / 2) * 9;
        return <path key={i} d={`M ${sx} 34 q ${i % 2 ? 5 : -5} ${length / 2} 0 ${length}`} strokeDasharray="7 4" />;
      })}
    </g>
  );
}

function HeroBody({ robe, trim, skin, jewelry, robeVar = '--mti6-bot-robe' }: { robe: string; trim: string; skin: string; jewelry: string; robeVar?: string }) {
  return (
    <g>
      {/* heroic muscular arms */}
      <path d="M38 96 q-26 10 -30 52 q-2 26 8 44 l16 -4 q-8 -34 2 -62 q6 -18 16 -24 Z" style={vf('--mti6-bot-skin',skin)} />
      <g className="mti6-arm-r"><path d="M162 96 q26 10 30 52 q2 26 -8 44 l-16 -4 q8 -34 -2 -62 q-6 -18 -16 -24 Z" style={vf('--mti6-bot-skin',skin)} /></g>
      <ellipse cx="34" cy="104" rx="17" ry="20" style={vf('--mti6-bot-skin',skin)} />
      <ellipse cx="166" cy="104" rx="17" ry="20" style={vf('--mti6-bot-skin',skin)} />
      {/* broad chest under open robe */}
      <path d="M52 84 q48 -18 96 0 l10 96 q-58 16 -116 0 Z" style={vf('--mti6-bot-skin',skin)} />
      <path d="M100 92 v78" stroke="rgba(0,0,0,.35)" strokeWidth={3} />
      <path d="M62 112 q38 14 76 0" stroke="rgba(0,0,0,.3)" strokeWidth={3} fill="none" />
      {/* robe draped over shoulders, fringed hem */}
      <path d="M44 78 q56 -24 112 0 l16 118 q-72 20 -144 0 Z" style={vf(robeVar,robe)} opacity={0.92} />
      <path d="M76 72 L100 150 L124 72 L112 66 L100 118 L88 66 Z" style={vf('--mti6-bot-skin',skin)} />
      <path d="M44 78 q56 -24 112 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={6} fill="none" />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={34 + i * 11} y1={196} x2={34 + i * 11} y2={210} style={vs('--mti6-bot-trim',trim)} strokeWidth={3} />
      ))}
      {/* jewelry: layered chains + pendant */}
      <path d="M74 78 q26 30 52 0" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={4} fill="none" />
      <path d="M70 84 q30 40 60 0" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={3} fill="none" opacity={0.8} />
      <circle cx="100" cy="116" r="7" style={vf('--mti6-bot-jewelry',jewelry)} stroke="#050505" strokeWidth={1.5} />
      {/* belt */}
      <rect x="52" y="168" width="96" height="12" rx="4" style={vf('--mti6-bot-trim',trim)} />
    </g>
  );
}


/** Face head: brows, eyes (blink), nose, mouth, beard.
 *  Procedural SVG only — owner ruling Dec 19 evening. */
function FaceHead({ skin, glow, speaking, beard = '#17110b', beardStyle = 'full' }: { skin: string; glow: string; speaking?: boolean; beard?: string; beardStyle?: string }) {
  return (
    <g>
      <ellipse cx="100" cy="48" rx="27" ry="31" style={vf('--mti6-bot-skin',skin)} />
      <ellipse cx="73" cy="50" rx="4" ry="7" style={vf('--mti6-bot-skin',skin)} /><ellipse cx="127" cy="50" rx="4" ry="7" style={vf('--mti6-bot-skin',skin)} />
      <path d="M73 42 q4 -30 27 -30 q23 0 27 30 q-27 -12 -54 0 Z" style={vf('--mti6-bot-hair','#17110b')} />
      {/* brows */}
      <path d="M80 42 q7 -4 14 -1 M106 41 q7 -3 14 1" style={vs('--mti6-bot-hair','#17110b')} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      {/* eyes: white, iris in bot glow colour, pupil, highlight */}
      <g className="mti6-eyes">
        <ellipse cx="87" cy="49" rx="6.5" ry="4.5" fill="#ffffff" />
        <ellipse cx="113" cy="49" rx="6.5" ry="4.5" fill="#ffffff" />
        <circle cx="87" cy="49" r="3.4" style={vf('--mti6-bot-eyes',BROWN_EYES)} /><circle cx="113" cy="49" r="3.4" style={vf('--mti6-bot-eyes',BROWN_EYES)} />
        <circle cx="87" cy="49" r="1.6" fill="#050505" /><circle cx="113" cy="49" r="1.6" fill="#050505" />
        <circle cx="88.2" cy="47.8" r="0.9" fill="#ffffff" /><circle cx="114.2" cy="47.8" r="0.9" fill="#ffffff" />
      </g>
      {/* nose */}
      <path d="M100 50 q3 8 0 11 q-3 2 -6 0 M100 61 q3 2 6 0" stroke="rgba(0,0,0,.45)" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      {/* beard framing jaw */}
      {beardStyle !== 'none' && (
      <path d={beardStyle==='long' ? 'M76 56 q0 34 24 44 q24 -10 24 -44 q-6 14 -24 14 q-18 0 -24 -14 Z' : beardStyle==='pointed' ? 'M78 58 q4 26 22 36 q18 -10 22 -36 q-4 12 -22 12 q-18 0 -22 -12 Z' : 'M76 56 q0 28 24 34 q24 -6 24 -34 q-6 14 -24 14 q-18 0 -24 -14 Z'} style={vf('--mti6-bot-beard',beard)} opacity={0.95} />)}
      {/* mouth: opens while speaking (real state only) */}
      <ellipse className="mti6-mouth" cx="100" cy="68" rx="7" ry={speaking ? 4.5 : 2.2} fill="#5b2418" stroke="#2a1008" strokeWidth={1} />
      <path d="M93 68 q7 3 14 0" stroke="#e8a598" strokeWidth={1.6} fill="none" opacity={speaking ? 0 : 0.8} />
    </g>
  );
}


function Afro() {
  return (<g>{[[100,14,30],[74,24,20],[126,24,20],[84,8,20],[116,8,20]].map(([cx,cy,r],i)=>(<circle key={i} cx={cx} cy={cy} r={r} style={vf('--mti6-bot-hair','#17110b')} />))}</g>);
}

/** Golden crown with jewels (owner Dec 19): EVERYBODY wears one —
 * STAR, the 12 Tribes, the 7 robot Angels, the worker. Gold
 * spikes + band, jewels in the bot's own gem colour. Bot Lab
 * crown toggle takes it off (crownOn in bot-lab.ts). */
function GoldenCrown({ gem, accent = '#38bdf8', y = 0, design = 'royal' }: { gem: string; accent?: string; y?: number; design?: string }) {
  const jewel=(cx:number,cy:number,r:number)=>(<circle cx={cx} cy={cy} r={r} style={vf('--mti6-bot-crown-jewel',gem)} stroke="#8a6d1f" strokeWidth={1.2}/>);
  if (design==='tall') return (<g className="mti6-golden-crown" transform={y?`translate(0 ${y})`:undefined}>
    <path d="M72 36 L76 -18 L88 12 L100 -26 L112 12 L124 -18 L128 36 q-28 8 -56 0 Z" style={vf('--mti6-bot-crown','#f5c542')} stroke="#8a6d1f" strokeWidth={1.8} strokeLinejoin="round"/>
    {jewel(82,24,5)}{jewel(100,16,6)}{jewel(118,24,5)}<circle cx="100" cy="-26" r="4" style={vf('--mti6-bot-crown-jewel',accent)}/></g>);
  if (design==='halo') return (<g className="mti6-golden-crown" transform={y?`translate(0 ${y})`:undefined}>
    <ellipse cx="100" cy="8" rx="38" ry="10" fill="none" style={vs('--mti6-bot-crown','#f5c542')} strokeWidth={6}/>
    {jewel(68,10,4)}{jewel(84,16,4.5)}{jewel(100,18,5)}{jewel(116,16,4.5)}{jewel(132,10,4)}</g>);
  if (design==='sun') return (<g className="mti6-golden-crown" transform={y?`translate(0 ${y})`:undefined}>
    {Array.from({length:9},(_,i)=>{const a=Math.PI*(i/8);return <line key={i} x1={100+Math.cos(a)*-34} y1={28-Math.sin(a)*8} x2={100+Math.cos(a)*-46} y2={28-Math.sin(a)*34} style={vs('--mti6-bot-crown','#f5c542')} strokeWidth={5} strokeLinecap="round"/>;})}
    <path d="M68 34 q32 -18 64 0 l-4 8 q-28 -12 -56 0 Z" style={vf('--mti6-bot-crown','#f5c542')} stroke="#8a6d1f" strokeWidth={1.8}/>{jewel(84,28,4.5)}{jewel(100,24,6)}{jewel(116,28,4.5)}</g>);
  if (design==='laurel') return (<g className="mti6-golden-crown" transform={y?`translate(0 ${y})`:undefined}>
    {[-1,1].map(side=>(<g key={side}>{Array.from({length:6},(_,i)=>(<ellipse key={i} cx={100+side*(14+i*5)} cy={26-i*4} rx="9" ry="4.5" transform={`rotate(${side*-32} ${100+side*(14+i*5)} ${26-i*4})`} style={vf('--mti6-bot-crown','#d9a441')} stroke="#8a6d1f"/>))}</g>))}
    {jewel(100,22,6)}{jewel(82,28,4)}{jewel(118,28,4)}</g>);
  if (design==='gem-band') return (<g className="mti6-golden-crown" transform={y?`translate(0 ${y})`:undefined}>
    <path d="M68 26 q32 -14 64 0 l-2 14 q-30 -12 -60 0 Z" style={vf('--mti6-bot-crown','#f5c542')} stroke="#8a6d1f" strokeWidth={1.8}/>
    {[76,88,100,112,124].map((x,i)=>(<g key={x}>{jewel(x,30-Math.abs(i-2)*-2,i===2?6:4.5)}</g>))}</g>);

  return (
    <g className="mti6-golden-crown" transform={y ? `translate(0 ${y})` : undefined}>
      <path d="M70 30 L76 6 L90 22 L100 2 L110 22 L124 6 L130 30 q-30 9 -60 0 Z"
        style={vf('--mti6-bot-crown', '#f5c542')} stroke="#8a6d1f" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M70 30 q30 9 60 0 l-2 8 q-28 8 -56 0 Z" style={vf('--mti6-bot-crown', '#e8b64c')} stroke="#8a6d1f" strokeWidth={1.5} />
      <circle cx="76" cy="6" r="3.5" style={vf('--mti6-bot-crown', '#f5c542')} stroke="#8a6d1f" />
      <circle cx="100" cy="2" r="4" style={vf('--mti6-bot-crown', '#f5c542')} stroke="#8a6d1f" />
      <circle cx="124" cy="6" r="3.5" style={vf('--mti6-bot-crown', '#f5c542')} stroke="#8a6d1f" />
      <circle cx="82" cy="28" r="4.5" style={vf('--mti6-bot-crown-jewel', gem)} stroke="#8a6d1f" strokeWidth={1.2} />
      <circle cx="100" cy="24" r="5.5" style={vf('--mti6-bot-crown-jewel', gem)} stroke="#8a6d1f" strokeWidth={1.2} />
      <circle cx="118" cy="28" r="4.5" style={vf('--mti6-bot-crown-jewel', accent)} stroke="#8a6d1f" strokeWidth={1.2} />
      <circle cx="98.2" cy="22.2" r="1.4" fill="#ffffff" />
      <circle cx="91" cy="33" r="2.4" fill="#ffffff" stroke="#8a6d1f" />
      <circle cx="109" cy="33" r="2.4" fill="#ffffff" stroke="#8a6d1f" />
    </g>
  );
}

/** Feather wings (owner photos Dec 19 late): layered feather
 * fans behind the body, colour variant per bot. */
function FeatherWings({ color, trim }: { color: string; trim: string }) {
  const feather=(side:number)=>Array.from({length:6},(_,i)=>{
    const x=100+side*(34+i*7), y=88-i*9;
    return <path key={i} d={`M ${100+side*24} 96 Q ${x} ${y-34} ${100+side*(86-i*4)} ${34+i*13} Q ${x} ${y+16} ${100+side*26} 124 Z`}
      style={vf('--mti6-bot-wings',color)} stroke={trim} strokeWidth={1.4} opacity={0.96-i*0.06}/>;
  });
  return (<g className="mti6-feather-wings">{feather(-1)}{feather(1)}
    <path d="M52 92 q48 -20 96 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={4} fill="none"/></g>);
}
/** Luxurious cape behind robe, colour variant per bot. */
function Cape({ color, trim }: { color: string; trim: string }) {
  return (<g className="mti6-cape"><path d="M48 76 q52 -22 104 0 l24 132 q-76 18 -152 0 Z"
    style={vf('--mti6-bot-cape',color)} opacity={0.95}/>
    <path d="M48 76 q52 -22 104 0 M28 200 q72 16 144 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={4} fill="none"/></g>);
}
/** Ornate gold/silver armor (owner photos): engraved breastplate,
 * pauldrons, faulds, gem medallion — over robe, under jewelry. */
function OrnateArmor({ armor, trim, gem }: { armor: string; trim: string; gem: string }) {
  return (<g className="mti6-ornate-armor">
    <ellipse cx="42" cy="94" rx="22" ry="16" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5}/>
    <ellipse cx="158" cy="94" rx="22" ry="16" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5}/>
    <path d="M58 82 q42 -16 84 0 l8 74 q-50 16 -100 0 Z" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5} opacity={0.97}/>
    <path d="M66 94 q34 14 68 0 M64 122 q36 14 72 0 M70 146 q30 10 60 0" stroke="rgba(0,0,0,.35)" strokeWidth={2.5} fill="none"/>
    <path d="M100 84 l16 22 l-16 34 l-16 -34 Z" fill="none" style={vs('--mti6-bot-trim',trim)} strokeWidth={3}/>
    <circle cx="100" cy="112" r="11" style={vf('--mti6-bot-gem',gem)} stroke={trim} strokeWidth={3}/>
    <circle cx="96" cy="108" r="3" fill="#ffffff"/>
    {[0,1,2].map(i=>(<path key={i} d={`M${60+i*4} ${158+i*10} q40 12 80 0 l-4 12 q-36 10 -72 0 Z`} style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={1.8} opacity={0.95}/>))}
    <rect x="22" y="132" width="24" height="14" rx="6" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2} transform="rotate(14 34 139)"/>
    <rect x="154" y="132" width="24" height="14" rx="6" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2} transform="rotate(-14 166 139)"/>
  </g>);
}

/** Custom clothes, realistic procedural (owner Dec 19 late):
 * tailored suit / streetwear / athletic / denim / leather —
 * shaded fabric, collar, buttons, pockets, stitching.
 * NO trademark logos copied, ever. */
function Outfit({ kind, color, accent }: { kind?: string; color: string; accent: string }) {
  if (!kind || kind==='none' || kind==='royal-robe') return null;
  return (<g className="mti6-outfit">
    <path d="M52 84 q48 -18 96 0 l10 96 q-58 16 -116 0 Z" style={vf('--mti6-bot-outfit',color)} opacity={0.98}/>
    <path d="M52 84 q48 -18 96 0 l3 30 q-51 14 -102 0 Z" fill="rgba(255,255,255,.14)"/>
    <path d="M78 72 L100 118 L122 72 L110 66 L100 96 L90 66 Z" fill="#f8fafc"/>
    <path d="M78 72 L100 118 L88 150 L64 92 Z M122 72 L100 118 L112 150 L136 92 Z" fill="rgba(0,0,0,.28)"/>
    <path d="M100 118 v58" stroke="rgba(0,0,0,.45)" strokeWidth={3}/>
    {[128,142,156].map(y=>(<circle key={y} cx="100" cy={y} r="3" style={vf('--mti6-bot-outfit-accent',accent)}/>))}
    <rect x="62" y="140" width="24" height="16" rx="3" fill="none" style={vs('--mti6-bot-outfit-accent',accent)} strokeWidth={2.5} strokeDasharray="5 3"/>
    <rect x="114" y="140" width="24" height="16" rx="3" fill="none" style={vs('--mti6-bot-outfit-accent',accent)} strokeWidth={2.5} strokeDasharray="5 3"/>
    {(kind==='athletic'||kind==='streetwear') && <path d="M56 104 h88 M58 164 h84" style={vs('--mti6-bot-outfit-accent',accent)} strokeWidth={6}/>}
    {kind==='denim' && <path d="M66 92 v78 M134 92 v78" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="6 4"/>}
    {kind==='leather' && <path d="M70 88 L130 168" stroke="#d9d9d9" strokeWidth={4} strokeDasharray="4 3"/>}
    <rect x="52" y="168" width="96" height="12" rx="4" style={vf('--mti6-bot-outfit-accent',accent)}/>
  </g>);
}
function Weapon({ kind, trim, gem }: { kind: string; trim: string; gem: string }) {
  const gold = trim;
  if (kind==='axe') return (<g><line x1="176" y1="70" x2="168" y2="196" stroke="#6b4423" strokeWidth={6} strokeLinecap="round"/><path d="M176 62 q30 8 24 34 q-16 6 -26 -6 Z" style={vf('--mti6-bot-weapon','#c8cfd8')} stroke={gold} strokeWidth={2}/><circle cx="178" cy="82" r="5" style={vf('--mti6-bot-gem',gem)}/></g>);
  if (kind==='spear') return (<g><line x1="178" y1="44" x2="170" y2="200" stroke="#6b4423" strokeWidth={5} strokeLinecap="round"/><path d="M178 16 L188 48 L168 48 Z" style={vf('--mti6-bot-weapon','#e5e7eb')} stroke={gold} strokeWidth={2}/></g>);
  if (kind==='bow') return (<g><path d="M178 44 q26 66 0 132" stroke="#6b4423" strokeWidth={6} fill="none" strokeLinecap="round"/><line x1="178" y1="44" x2="178" y2="176" stroke="#e8dcc3" strokeWidth={2}/><line x1="150" y1="110" x2="196" y2="110" stroke={gold} strokeWidth={3}/><path d="M196 110 l-10 -5 v10 Z" style={vf('--mti6-bot-gem',gem)}/></g>);
  if (kind==='staff') return (<g><line x1="176" y1="40" x2="168" y2="200" stroke={gold} strokeWidth={6} strokeLinecap="round"/><circle cx="177" cy="30" r="11" style={vf('--mti6-bot-gem',gem)} stroke={gold} strokeWidth={3}/><circle cx="173" cy="26" r="3" fill="#fff"/></g>);
  if (kind==='shield') return (<g><path d="M146 92 h52 v44 q0 34 -26 46 q-26 -12 -26 -46 Z" fill="#3b2f1a" stroke={gold} strokeWidth={4}/><circle cx="172" cy="128" r="11" style={vf('--mti6-bot-gem',gem)} stroke={gold} strokeWidth={3}/></g>);
  return (<g><line x1="172" y1="96" x2="186" y2="34" style={vs('--mti6-bot-weapon','#e5e7eb')} strokeWidth={7} strokeLinecap="round"/><path d="M186 34 l4 -18 l6 16 Z" style={vf('--mti6-bot-weapon','#e5e7eb')}/><line x1="158" y1="104" x2="184" y2="88" stroke={gold} strokeWidth={6} strokeLinecap="round"/><line x1="172" y1="96" x2="164" y2="116" stroke="#6b4423" strokeWidth={7} strokeLinecap="round"/><circle cx="162" cy="120" r="6" style={vf('--mti6-bot-gem',gem)} stroke={gold} strokeWidth={2}/></g>);
}
function Luxury({ trim, jewelry, gem }: { trim: string; jewelry: string; gem: string }) {
  return (<g>
    <path d="M58 92 q42 18 84 0 M56 150 q44 16 88 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={3} fill="none" strokeDasharray="6 4" opacity={0.9}/>
    {[70,85,100,115,130].map((x,i)=>(<circle key={x} cx={x} cy={104 + Math.abs(i-2)*-3} r="4" style={vf(i%2?'--mti6-bot-gem':'--mti6-bot-jewelry',i%2?gem:jewelry)} stroke="#050505"/>))}
    <circle cx="30" cy="150" r="6" style={{...vf('--mti6-bot-gem',gem),...vs('--mti6-bot-jewelry',jewelry)}} strokeWidth={3}/><circle cx="170" cy="150" r="6" style={{...vf('--mti6-bot-gem',gem),...vs('--mti6-bot-jewelry',jewelry)}} strokeWidth={3}/>
    <rect x="88" y="166" width="24" height="16" rx="3" style={{...vf('--mti6-bot-gem',gem),...vs('--mti6-bot-trim',trim)}} strokeWidth={2}/>
  </g>);
}


/* Bot Lab extras (owner Dec 19): glasses, earrings, necklace, crown. */
function Glasses({ kind, color = '#e8b64c' }: { kind?: string; color?: string }) {
  if (!kind || kind === 'none') return null;
  if (kind === 'shades') return (<g><rect x="72" y="42" width="24" height="13" rx="4" fill="#050505" stroke={color} strokeWidth={2.5}/><rect x="104" y="42" width="24" height="13" rx="4" fill="#050505" stroke={color} strokeWidth={2.5}/><path d="M96 47 h8 M72 46 L64 42 M128 46 L136 42" stroke={color} strokeWidth={2.5} fill="none"/></g>);
  const rx = kind === 'round' ? 9 : 3;
  return (<g fill="rgba(255,255,255,.08)" stroke={color} strokeWidth={2.5}><rect x="74" y="41" width="24" height="16" rx={rx}/><rect x="102" y="41" width="24" height="16" rx={rx}/><path d="M98 47 h4 M74 46 L66 42 M126 46 L134 42" fill="none"/></g>);
}
function LabExtras({ lab, jewelry, gem }: { lab: BotLabLook; jewelry: string; gem: string }) {
  return (<g>
    {lab.earrings && <><circle cx="71" cy="60" r="4.5" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={2.5}/><circle cx="129" cy="60" r="4.5" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={2.5}/></>}
    {lab.necklace && <><path d="M72 82 q28 38 56 0" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={4} strokeDasharray="1 6" strokeLinecap="round"/><circle cx="100" cy="116" r="7" style={vf('--mti6-bot-gem',gem)} stroke={jewelry} strokeWidth={2}/></>}
    <Glasses kind={lab.glasses} color={lab.glassesColor} />
  </g>);
}

export const TribeFigure: React.FC<{
  principalId: string; size?: number; expression?: BotExpression; speaking?: boolean; preset?: TribePreset; motion?: Motion;
}> = ({ principalId, size = 150, expression = 'idle', speaking = false, preset, motion = 'idle' }) => {
  const look = TRIBE_LOOKS.find((l) => l.principalId === principalId) ?? TRIBE_LOOKS[0];
  const effPreset: TribePreset = preset ?? loadAppearance().overrides[look.name] ?? loadAppearance().global;
  const lab = labLookFor(look.principalId);
  const hairKind = lab.hairStyle ?? (effPreset==='afro' ? 'afro' : effPreset==='braided' ? 'braids' : look.hair);
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} of the 12 Tribes — face — eyes, nose and mouth, ${hairKind} hair, beard, robes, golden crown with jewels, ${look.weapon} (illustration)`}
      className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
      <style>{STYLE}</style>
      {wingsOn(lab) && <FeatherWings color="#f8fafc" trim={look.robeTrim} />}
      {capeOn(lab) && <Cape color={look.robe} trim={look.robeTrim} />}
      {hairKind!=='afro' && <><Braids x={66} strands={3} length={112} /><Braids x={134} strands={3} length={112} /></>}
      <HeroBody robe={effPreset==='ceremonial' ? '#f5f0e1' : look.robe} trim={look.robeTrim} skin={look.skin} jewelry={look.jewelry} />
      {lab.outfit && lab.outfit!=='none' && lab.outfit!=='royal-robe' ? <Outfit kind={lab.outfit} color={look.robe} accent={look.robeTrim} /> : armorOn(lab) && <OrnateArmor armor={look.robeTrim} trim={look.jewelry} gem={look.gem} />}
      <Luxury trim={look.robeTrim} jewelry={look.jewelry} gem={look.gem} />
      {lab.weapon !== 'none' && <Weapon kind={lab.weapon ?? look.weapon} trim={look.robeTrim} gem={look.gem} />}
      <FaceHead skin={look.skin} glow={look.robeTrim} speaking={speaking} beardStyle={lab.beardStyle ?? look.beard} />
      <LabExtras lab={lab} jewelry={look.jewelry} gem={look.gem} />
      {hairKind==='afro' && <Afro />}
      {crownOn(lab) && <GoldenCrown gem={look.gem} design={lab.crownDesign} y={hairKind==='afro' ? 8 : 0} />}
      {/* arm band: distinct jewelry */}
      <circle cx="73" cy="58" r="4" fill="none" style={vs('--mti6-bot-jewelry',look.jewelry)} strokeWidth={2.5} />
      <rect x="14" y="128" width="20" height="9" rx="4" style={vf('--mti6-bot-jewelry',look.jewelry)} transform="rotate(14 24 132)" />
    </svg>
  );
};

export const StarFigure: React.FC<{
  size?: number; expression?: BotExpression; speaking?: boolean; motion?: Motion;
}> = ({ size = 170, speaking = false, motion = 'idle' }) => { const lab = labLookFor('STAR'); return (
  <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
    aria-label="STAR — violet armor, wings, cape, face, braids (illustration)"
    className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
    <style>{STYLE}</style>
    {wingsOn(lab) && <FeatherWings color="#ede9fe" trim="#e8b64c" />}
    {capeOn(lab) && <Cape color="#4c1d95" trim="#e8b64c" />}
    <ellipse cx="100" cy="34" rx="46" ry="10" fill="none" stroke="#8B5CFF" strokeWidth={2.5} opacity={0.8} />
    <Braids x={62} strands={3} length={112} />
    <Braids x={138} strands={3} length={112} />
    <HeroBody robe="#6d28d9" robeVar="--mti6-bot-star-robe" trim="#e8b64c" skin="#7a4a28" jewelry="#e11d48" />
    {lab.outfit && lab.outfit!=='none' && lab.outfit!=='royal-robe' ? <Outfit kind={lab.outfit} color="#6d28d9" accent="#e8b64c" /> : armorOn(lab) && <OrnateArmor armor="#e8b64c" trim="#f5c542" gem="#e11d48" />}
    <path d="M68 90 q32 46 64 0" stroke="#e11d48" strokeWidth={4} fill="none" strokeDasharray="1 7" strokeLinecap="round" />
    <circle cx="100" cy="130" r="6" fill="#e11d48" stroke="#e8b64c" strokeWidth={2} />
    <circle cx="178" cy="168" r="10" fill="#050505" stroke="#e8b64c" strokeWidth={4} />
    {lab.weapon && lab.weapon !== 'none' && <Weapon kind={lab.weapon} trim="#e8b64c" gem="#e11d48" />}
    <FaceHead skin="#7a4a28" glow="#8B5CFF" speaking={speaking} beardStyle={lab.beardStyle ?? 'full'} />
    <LabExtras lab={lab} jewelry="#e8b64c" gem="#e11d48" />
    {crownOn(lab) && <GoldenCrown gem="#e11d48" accent="#32d74b" design={lab.crownDesign} />}
  </svg>
); };

export const AngelFigure: React.FC<{
  angelId: string; size?: number; active?: boolean; speaking?: boolean; motion?: Motion;
}> = ({ angelId, size = 130, active = false, speaking = false, motion = 'idle' }) => {
  const look = ANGEL_LOOKS.find((a) => a.id === angelId) ?? ANGEL_LOOKS[0];
  const glow = look.glow; const lab = labLookFor(look.id);
  const metal = `url(#metal-${look.id})`;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} — robot Angel, dark glass shield, glowing chest core (illustration)`}
      className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
      <style>{STYLE}</style>
      <defs>
        <linearGradient id={`metal-${look.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5b6675" />
          <stop offset="35%" stopColor="#111827" />
          <stop offset="60%" style={{stopColor:'var(--mti6-bot-angel-metal, #374151)'}} />
          <stop offset="100%" stopColor="#030712" />
        </linearGradient>
        <linearGradient id={`glass-${look.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="45%" stopColor="#02040a" />
          <stop offset="100%" stopColor="#0b1220" />
        </linearGradient>
      </defs>
      {wingsOn(lab) && <FeatherWings color="#e2e8f0" trim={glow} />}
      {/* sleek segmented blade wings */}
      <path d="M62 86 L10 34 L30 88 L8 78 L38 132 L62 120 Z" fill={metal} style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} opacity={0.95} />
      <path d="M138 86 L190 34 L170 88 L192 78 L162 132 L138 120 Z" fill={metal} style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} opacity={0.95} />
      <path d="M56 96 L24 62 M144 96 L176 62" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2} opacity={0.7} />
      {/* legs + feet: sleek humanoid, knee joints, boot feet */}
      <path d="M82 148 q-4 26 -6 54 l14 0 q4 -28 8 -50 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M118 148 q4 26 6 54 l-14 0 q-4 -28 -8 -50 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <circle cx="84" cy="176" r="6" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <circle cx="116" cy="176" r="6" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <g className="mti6-angel-foot">
        <path d="M72 202 h20 q10 2 12 8 q-16 5 -34 2 q-2 -6 2 -10 Z" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
        <path d="M108 202 h20 q4 4 2 10 q-18 3 -34 -2 q2 -6 12 -8 Z" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
        <path d="M74 210 h28 M98 210 h28" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2} opacity={0.8} />
      </g>
      {/* pelvis + tapered sleek torso */}
      <path d="M74 138 h52 l-4 18 q-22 7 -44 0 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M58 84 q42 -16 84 0 l-10 58 q-32 10 -64 0 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M66 92 q34 12 68 0 M72 134 q28 8 56 0" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2.5} fill="none" opacity={0.85} />
      {/* glowing CENTER chest core */}
      <circle cx="100" cy="114" r={active ? 17 : 14} fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2.5} />
      <circle className="mti6-core" cx="100" cy="114" r={active ? 11 : 9} style={vf('--mti6-bot-angel-glow',glow)} opacity={0.95} />
      <circle cx="100" cy="114" r="4" fill="#ffffff" opacity={0.95} />
      {/* arms: shoulder pauldrons, segmented, hands with fingers */}
      <ellipse cx="54" cy="90" rx="14" ry="11" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      <ellipse cx="146" cy="90" rx="14" ry="11" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      <path d="M48 98 q-10 24 -12 52 l14 3 q4 -28 10 -48 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M152 98 q10 24 12 52 l-14 3 q-4 -28 -10 -48 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <circle cx="42" cy="126" r="5.5" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <circle cx="158" cy="126" r="5.5" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <g className="mti6-angel-hand" stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round">
        <ellipse cx="42" cy="158" rx="8" ry="9" fill={metal} />
        <path d="M36 165 v10 M41 167 v11 M46 166 v10 M50 162 q6 3 5 9" fill="none" />
        <ellipse cx="158" cy="158" rx="8" ry="9" fill={metal} />
        <path d="M164 165 v10 M159 167 v11 M154 166 v10 M150 162 q-6 3 -5 9" fill="none" />
      </g>
      {/* neck + sleek helm */}
      <rect x="92" y="72" width="16" height="14" rx="4" fill={metal} stroke="#6b7280" />
      <ellipse cx="100" cy="48" rx="27" ry="31" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      {/* DARK GLASS FACE SHIELD: glossy black shield over the face */}
      <path d="M77 32 q23 -13 46 0 q5 27 -7 42 q-16 11 -32 0 q-12 -15 -7 -42 Z"
        fill={`url(#glass-${look.id})`} style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.8} />
      <path d="M84 30 q-4 20 2 36" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.22} />
      <path d="M116 28 q5 14 2 28" stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.14} />
      {/* glowing eyes behind the glass */}
      <g className="mti6-eyes">
        <path d="M80 54 q7 -6 15 -1 q-7 6 -15 1 Z" style={vf('--mti6-bot-angel-glow',glow)} className="mti6-core" />
        <path d="M105 53 q8 -5 15 1 q-8 5 -15 -1 Z" style={vf('--mti6-bot-angel-glow',glow)} className="mti6-core" />
        <circle cx="87.5" cy="53.5" r="1.8" fill="#ffffff" /><circle cx="112.5" cy="53.5" r="1.8" fill="#ffffff" />
      </g>
      {/* nose sensor + mouth light (opens while speaking) */}
      <path d="M100 56 l-2.5 7 h5 Z" fill="none" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.6} opacity={0.9} />
      <ellipse className="mti6-mouth" cx="100" cy="69" rx="8" ry={speaking ? 3.6 : 1.6} style={vf('--mti6-bot-angel-glow',glow)} opacity={0.9} />
      <Glasses kind={lab.glasses} color={lab.glassesColor} />
      <ellipse cx="100" cy="9" rx="33" ry="6.5" fill="none" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={3} strokeDasharray="10 6" className="mti6-core" /><circle cx="133" cy="9" r="4" style={vf('--mti6-bot-angel-glow',glow)} />
      {crownOn(lab) && <GoldenCrown gem={glow} design={lab.crownDesign} y={2} />}
    </svg>
  );
};


/** Worker bot: smaller mech body, face screen, backpack unit. */
export const WorkerFigure: React.FC<{ name?: string; size?: number; speaking?: boolean; motion?: Motion }> =
({ name = 'Worker', size = 110, speaking = false, motion = 'idle' }) => { const lab = labLookFor('WORKER'); return (
  <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
    aria-label={`${name} — worker robot (illustration)`}
    className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
    <style>{STYLE}</style>
    <rect x="34" y="86" width="132" height="86" rx="14" fill="#16213f" stroke="#64748b" strokeWidth={2} />
    <path d="M56 92 q44 -16 88 0 l10 84 q-54 16 -108 0 Z" style={vf('--mti6-bot-worker','#334155')} stroke="#94a3b8" strokeWidth={1.5} />
    <circle className="mti6-core" cx="100" cy="122" r="11" fill="#00B7FF" opacity={0.9} />
    <path d="M44 100 q-20 26 -16 58 l18 4 q2 -34 14 -50 Z M156 100 q20 26 16 58 l-18 4 q-2 -34 -14 -50 Z" style={vf('--mti6-bot-worker','#334155')} stroke="#94a3b8" />
    <ellipse cx="100" cy="52" rx="26" ry="29" style={vf('--mti6-bot-worker','#475569')} stroke="#94a3b8" strokeWidth={1.5} />
    <rect x="77" y="34" width="46" height="42" rx="12" fill="#05070f" stroke="#00B7FF" strokeWidth={1.5} />
    <g className="mti6-eyes">
      <circle cx="90" cy="50" r="4.5" fill="#00B7FF" className="mti6-core" />
      <circle cx="110" cy="50" r="4.5" fill="#00B7FF" className="mti6-core" />
      <circle cx="91.4" cy="48.6" r="1.3" fill="#ffffff" /><circle cx="111.4" cy="48.6" r="1.3" fill="#ffffff" />
    </g>
    <path d="M100 54 q2 4 0 6" stroke="#00B7FF" strokeWidth={2} strokeLinecap="round" fill="none" />
    <path className="mti6-mouth" d={speaking ? 'M90 66 q10 8 20 0 q-10 4 -20 0 Z' : 'M90 65 q10 7 20 0'} stroke="#00B7FF" strokeWidth={2.5} strokeLinecap="round" fill={speaking ? '#00B7FF' : 'none'} />
    <path d="M100 23 v-14" stroke="#94a3b8" strokeWidth={3} strokeLinecap="round" />
    <circle className="mti6-core" cx="100" cy="7" r="4" fill="#00B7FF" />
    {crownOn(lab) && <GoldenCrown gem="#00B7FF" design={lab.crownDesign} y={4} />}
    <Glasses kind={lab.glasses} color={lab.glassesColor} />
  </svg>
); };

/** Gallery: every bot body in one place — STAR, 12 Tribes,
 *  7 robot Angels, worker. Counts derived from registries. */
export const BotBodiesGallery: React.FC = () => { const [appearance, setAppearance] = useState(loadAppearance); const setPreset=(p:TribePreset)=>{const a={global:p,overrides:{}}; setAppearance(a); saveAppearance(a);}; return (
  <section aria-label="Bot bodies gallery — STAR and Tribes with faces, sleek humanoid robot Angels with dark glass face shields"
    className="rounded-xl border border-[#8B5CFF]/40 bg-[#050505] p-4">
    <h3 className="font-mono text-xs font-bold tracking-widest text-white">
      BOT BODIES — STAR + {TRIBE_LOOKS.length} TRIBES · {ANGEL_LOOKS.length} ROBOT ANGELS
    </h3>
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Tribe appearance — owner command, change anytime">
      {TRIBE_PRESETS.map((p)=>(<button key={p.id} type="button" aria-pressed={appearance.global===p.id} onClick={()=>setPreset(p.id)} className="min-h-[56px] rounded-lg border border-[#e8b64c]/60 px-3 font-mono text-xs font-bold text-white">{p.label}</button>))}
    </div>
    <p className="mt-1 text-xs text-zinc-400">Faces on every body: Tribes in ancient luxurious robes + jewel crowns; Angels sleek robots, dark glass shields, glowing chest cores. Change looks in Bot Lab.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <figure className="rounded-lg border border-[#8B5CFF]/50 p-2 text-center"><StarFigure size={96} /><figcaption className="font-mono text-[10px] font-bold text-white">STAR</figcaption></figure>
      {TRIBE_LOOKS.map((l) => (
        <figure key={l.principalId} className="rounded-lg border border-white/10 p-2 text-center">
          <TribeFigure principalId={l.principalId} size={84} preset={appearance.overrides[l.name] ?? appearance.global} />
          <figcaption className="font-mono text-[10px] font-bold text-white">{l.name}</figcaption>
        </figure>
      ))}
      {ANGEL_LOOKS.map((a) => (
        <figure key={a.id} className="rounded-lg border border-[#00B7FF]/40 bg-[#0b0b12] p-2 text-center">
          <AngelFigure angelId={a.id} size={84} />
          <figcaption className="font-mono text-[10px] font-bold text-white">{a.name}</figcaption>
          <figcaption className="font-mono text-[8px] text-zinc-400">ROBOT ANGEL</figcaption>
        </figure>
      ))}
      <figure className="rounded-lg border border-white/10 p-2 text-center"><WorkerFigure size={84} /><figcaption className="font-mono text-[10px] font-bold text-white">WORKER</figcaption></figure>
    </div>
  </section>
); };

/** Presenter / big-screen stage: the bot stands BEFORE the big
 *  screen presenting recorded lines. Talking animation only
 *  while `speaking` (real speech synthesis / recorded state). */
export const BotPresenter: React.FC<{
  figure: React.ReactNode;
  name: string;
  title: string;
  lines: string[];
  speaking?: boolean;
  onSpeak?: () => void;
  speakLabel?: string;
}> = ({ figure, name, title, lines, speaking = false, onSpeak, speakLabel }) => (
  <div className="overflow-hidden rounded-2xl border border-[#8B5CFF]/40 bg-[#050505]">
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
      <span className="font-mono text-[11px] font-bold tracking-widest text-white">
        PRESENTER / BIG SCREEN — {name}
      </span>
      <span className="font-mono text-[10px] text-[#B8B8B8]">
        {speaking ? 'SPEAKING NOW (real voice)' : 'NOT SPEAKING — text presentation only'}
      </span>
      {onSpeak && (
        <button type="button" onClick={onSpeak} disabled={speaking}
          className="ml-auto flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50">
          {speakLabel ?? `▶ HAVE ${name} PRESENT ALOUD`}
        </button>
      )}
    </div>
    <div className="relative flex flex-col items-center gap-2 px-4 py-5 sm:flex-row sm:items-end sm:gap-0"
      style={{ backgroundImage: 'radial-gradient(560px 300px at 50% 30%, rgba(139,92,255,.22), transparent 65%), radial-gradient(420px 240px at 50% 85%, rgba(0,183,255,.14), transparent 60%)' }}>
      <div className="relative z-10 shrink-0 sm:-mr-8">{figure}</div>
      <div className="w-full flex-1 rounded-xl border border-[#00B7FF]/40 bg-[#0b0b12]/95 p-4 shadow-[0_0_40px_rgba(0,183,255,.18)]">
        <p className="font-mono text-[10px] tracking-widest text-[#00B7FF]">{title}</p>
        <div className="mt-2 space-y-1.5">
          {lines.length ? lines.map((l, i) => (
            <p key={i} className="font-mono text-[11px] leading-relaxed text-white">{l}</p>
          )) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">NO_DATA — nothing recorded to present yet.</p>
          )}
        </div>
        <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[9px] text-[#B8B8B8]">
          RECORDED STATE ONLY — ILLUSTRATION; TALKING FOLLOWS REAL UI STATE.
        </p>
      </div>
    </div>
  </div>
);

/** Real speech: talking state is true only while the browser
 *  voice is actually speaking; no voice = no talking animation. */
export function speakLines(lines: string[], onState: (speaking: boolean) => void): boolean {
  try {
    if (!('speechSynthesis' in window) || lines.length === 0) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(lines.join('. '));
    utter.onstart = () => onState(true);
    utter.onend = () => onState(false);
    utter.onerror = () => onState(false);
    window.speechSynthesis.speak(utter);
    return true;
  } catch { onState(false); return false; }
}
