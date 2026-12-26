/* Embodied bot figures — owner Dec 19, 2026 evening faces on
 * bodies; Dec 22: "as real as it gets like real people" —
 * richly shaded realistic rendering: dimensional skin (light,
 * shadow, cheekbones), detailed brown eyes with lids/lashes,
 * sculpted nose/lips, textured beard/braids/afro, muscle and
 * fabric-fold shading, metallic armor/crown glints, hands with
 * fingers, ground shadow. STAR + 12 Tribes in robes + jewelry
 * + golden jewel crowns; Angels sleek robots, dark glass face
 * shield, glowing eyes/hands/feet, glowing center chest core;
 * workers mech + face screen. Realistic illustration rendered
 * in-app — never claimed to be a photograph of a real person.
 * Talking bob ONLY when speaking=true. */
import React, { useState } from 'react';
import { motionClass, type Motion } from '../bot-animation';
import { TRIBE_PRESETS, loadAppearance, saveAppearance, BROWN_EYES, type TribePreset } from '../tribe-appearance';
import { ANGEL_LOOKS, TRIBE_LOOKS, type BotExpression } from '../bot-embodiment';
import { armorOn, BOT_FORMS, capeOn, crownOn, labLookFor, labVars, type BotLabLook } from '../bot-lab';

const STYLE = `@keyframes mti6-talk-bob{0%,100%{transform:translateY(0);} 50%{transform:translateY(-3px);}} @keyframes mti6-talk-mouth{0%,100%{transform:scaleY(0.35);} 50%{transform:scaleY(1);}} @keyframes mti6-blink{0%,92%,100%{transform:scaleY(1);} 95%{transform:scaleY(.12);}} .mti6-eyes{transform-origin:center;transform-box:fill-box;animation:mti6-blink 4.6s ease-in-out infinite;} @keyframes mti6-core-pulse{0%,100%{opacity:.75;} 50%{opacity:1;}} .mti6-speaking{animation:mti6-talk-bob .45s ease-in-out infinite;} .mti6-speaking .mti6-mouth{transform-origin:center;transform-box:fill-box;animation:mti6-talk-mouth .28s ease-in-out infinite;} .mti6-core{animation:mti6-core-pulse 2.2s ease-in-out infinite;} @keyframes mti6-idle{0%,100%{transform:rotate(-1.1deg) translateY(0);} 50%{transform:rotate(1.1deg) translateY(-1.5px);}} @keyframes mti6-walk{0%,100%{transform:rotate(-2.6deg) translateY(0);} 50%{transform:rotate(2.6deg) translateY(-4px);}} @keyframes mti6-run{0%,100%{transform:rotate(3deg) translateY(0);} 50%{transform:rotate(8deg) translateY(-7px);}} @keyframes mti6-arm-wave{0%,100%{transform:rotate(-128deg);} 50%{transform:rotate(-158deg);}} @keyframes mti6-arm-swing{0%,100%{transform:rotate(-24deg);} 50%{transform:rotate(24deg);}} .mm-idle{transform-origin:50% 100%;animation:mti6-idle 3.8s ease-in-out infinite;} .mm-walk{transform-origin:50% 100%;animation:mti6-walk .62s ease-in-out infinite;} .mm-run{transform-origin:50% 100%;animation:mti6-run .36s ease-in-out infinite;} .mm-wave .mti6-arm-r,.mm-talk .mti6-arm-r{transform-origin:162px 98px;} .mm-wave .mti6-arm-r{animation:mti6-arm-wave .55s ease-in-out infinite;} .mm-walk .mti6-arm-r,.mm-run .mti6-arm-r{transform-origin:162px 98px;animation:mti6-arm-swing .62s ease-in-out infinite;} .mm-run .mti6-arm-r{animation-duration:.36s;} .mti6-speaking .mti6-arm-r{transform-origin:162px 98px;animation:mti6-arm-swing .8s ease-in-out infinite;} @media (prefers-reduced-motion:reduce){.mti6-speaking,.mti6-speaking .mti6-mouth,.mti6-core,.mti6-eyes,[class*=mm-]{animation:none;}}`;

/* Design Settings (owner Dec 19): bot colours read owner CSS vars with the ruled identity colour as fallback — unset slot = identity stays. */
const vf=(v:string,f:string)=>({fill:`var(${v}, ${f})`});
const vs=(v:string,f:string)=>({stroke:`var(${v}, ${f})`});
/* Realism shading primitives (Dec 22): translucent light/shadow
 * overlays read as volume on any skin/robe/armor colour and on
 * owner-picked Bot Lab colours, no gradient-id collisions. */
const SH='rgba(0,0,0,.22)',SH2='rgba(0,0,0,.38)',HI='rgba(255,255,255,.20)',HI2='rgba(255,255,255,.42)';
const L=({d,c,w=2,o=1,da}:{d:string;c:string;w?:number;o?:number;da?:string})=>(<path d={d} stroke={c} strokeWidth={w} opacity={o} strokeDasharray={da} fill="none" strokeLinecap="round"/>);
const F=({d,c,o=1}:{d:string;c:string;o?:number})=>(<path d={d} fill={c} opacity={o}/>);
const E=(cx:number,cy:number,rx:number,ry:number,c:string,o=1)=>(<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c} opacity={o}/>);
const C=(cx:number,cy:number,r:number,c:string,o=1)=>(<circle cx={cx} cy={cy} r={r} fill={c} opacity={o}/>);
const Ground=()=>(<g>{E(100,214,64,6,'"#000"',0.5)}{E(100,213,42,4,'"#000"',0.45)}</g>);
function Braids({ x, color = '#17110b', strands = 5, length = 86 }: { x: number; color?: string; strands?: number; length?: number }) {
  return (
    <g>
      <g style={vs('--mti6-bot-hair',color)} strokeWidth={6} strokeLinecap="round" fill="none">
        {Array.from({ length: strands }, (_, i) => {
          const sx = x + (i - (strands - 1) / 2) * 9;
          return <path key={i} d={`M ${sx} 34 q ${i % 2 ? 5 : -5} ${length / 2} 0 ${length}`} strokeDasharray="7 4" />;
        })}
      </g>
      {/* braid sheen + gold end beads: hair reads as real strands */}
      <g stroke={HI} strokeWidth={1.6} strokeLinecap="round" fill="none">
        {Array.from({ length: strands }, (_, i) => {
          const sx = x + (i - (strands - 1) / 2) * 9 - 1.6;
          return <path key={i} d={`M ${sx} 38 q ${i % 2 ? 5 : -5} ${length / 2} 0 ${length - 10}`} strokeDasharray="7 4" />;
        })}
      </g>
      {Array.from({ length: strands }, (_, i) => (
        <circle key={i} cx={x + (i - (strands - 1) / 2) * 9} cy={38 + length} r="3.4" fill="#e8b64c" stroke="#8a6d1f" />
      ))}
    </g>
  );
}

function HeroBody({ robe, trim, skin, jewelry, robeVar = '--mti6-bot-robe' }: { robe: string; trim: string; skin: string; jewelry: string; robeVar?: string }) {
  const hand=(cx:number)=>(<g><ellipse cx={cx} cy="192" rx="9" ry="11" style={vf('--mti6-bot-skin',skin)}/><ellipse cx={cx-2} cy="188" rx="4" ry="6" fill={HI}/><L d={`M${cx-5} 198 v7 M${cx-1} 200 v8 M${cx+3} 200 v7 M${cx+7} 196 q5 3 4 8`} c={SH2} w={1.8}/></g>);
  return (
    <g>
      {/* neck + traps under the head */}
      <path d="M88 62 h24 l4 26 q-16 8 -32 0 Z" style={vf('--mti6-bot-skin',skin)} />
      <F d="M88 62 h24 l1 10 q-13 6 -26 0 Z" c={SH2} />
      {/* heroic muscular arms, shaded: deltoid, bicep, forearm */}
      <path d="M38 96 q-26 10 -30 52 q-2 26 8 44 l16 -4 q-8 -34 2 -62 q6 -18 16 -24 Z" style={vf('--mti6-bot-skin',skin)} />
      <g className="mti6-arm-r"><path d="M162 96 q26 10 30 52 q2 26 -8 44 l-16 -4 q8 -34 -2 -62 q-6 -18 -16 -24 Z" style={vf('--mti6-bot-skin',skin)} />
        <L d="M176 108 q12 34 6 76" c={SH} w={5}/><L d="M164 104 q16 6 22 24" c={HI} w={3}/>{hand(176)}</g>
      <L d="M24 108 q-12 34 -6 76" c={SH} w={5}/><L d="M36 104 q-16 6 -22 24" c={HI} w={3}/>
      <L d="M20 140 q10 4 14 12 M180 140 q-10 4 -14 12" c={SH} w={2.4}/>
      {hand(24)}
      <ellipse cx="34" cy="104" rx="17" ry="20" style={vf('--mti6-bot-skin',skin)} />
      <ellipse cx="166" cy="104" rx="17" ry="20" style={vf('--mti6-bot-skin',skin)} />
      {E(28,96,9,11,HI)}{E(160,96,9,11,HI)}
      {/* broad chest under open robe: pecs, sternum, collarbones */}
      <path d="M52 84 q48 -18 96 0 l10 96 q-58 16 -116 0 Z" style={vf('--mti6-bot-skin',skin)} />
      <F d="M52 84 q-6 50 2 96 l14 3 q-10 -52 -6 -96 Z" c={SH} /><F d="M148 84 q6 50 -2 96 l-14 3 q10 -52 6 -96 Z" c={SH} />
      {E(82,104,17,12,HI)}{E(118,104,17,12,HI)}
      <L d="M100 92 v78" c={SH2} w={3}/><L d="M62 112 q38 14 76 0" c={SH} w={3}/>
      <L d="M70 84 q14 7 28 3 M130 84 q-14 7 -28 3" c={SH} w={2.4}/>
      <L d="M84 132 h32 M86 148 h28" c={SH} w={2.2}/>
      {/* robe draped over shoulders: fabric folds + sheen, fringed hem */}
      <path d="M44 78 q56 -24 112 0 l16 118 q-72 20 -144 0 Z" style={vf(robeVar,robe)} opacity={0.94} />
      <F d="M44 78 q20 -9 40 -11 l-6 130 q-26 -1 -50 -5 Z" c={SH} /><F d="M156 78 q-20 -9 -40 -11 l6 130 q26 -1 50 -5 Z" c={SH} />
      <F d="M58 74 L118 70 L84 198 L44 194 Z" c="rgba(255,255,255,.07)" />
      <L d="M60 92 q-6 54 -2 102 M140 92 q6 54 2 102" c={SH2} w={3.4}/>
      <L d="M70 96 q-4 48 -1 96 M130 96 q4 48 1 96" c={HI} w={2.2}/>
      <path d="M76 72 L100 150 L124 72 L112 66 L100 118 L88 66 Z" style={vf('--mti6-bot-skin',skin)} />
      <F d="M88 66 L100 118 L100 150 L76 72 Z" c={SH} />
      <L d="M82 96 q8 8 18 8 q10 0 18 -8" c={SH} w={2.4}/>
      <path d="M44 78 q56 -24 112 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={6} fill="none" />
      <L d="M76 72 L100 150 L124 72" c="rgba(0,0,0,.3)" w={2}/>
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={34 + i * 11} y1={196} x2={34 + i * 11} y2={210} style={vs('--mti6-bot-trim',trim)} strokeWidth={3} />
      ))}
      {/* jewelry: layered chains + pendant with glint */}
      <path d="M74 78 q26 30 52 0" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={4} fill="none" />
      <path d="M70 84 q30 40 60 0" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={3} fill="none" opacity={0.8} />
      <circle cx="100" cy="116" r="7" style={vf('--mti6-bot-jewelry',jewelry)} stroke="#050505" strokeWidth={1.5} />
      {C(97.5,113,2,HI2)}
      {/* belt */}
      <rect x="52" y="168" width="96" height="12" rx="4" style={vf('--mti6-bot-trim',trim)} />
      <rect x="52" y="168" width="96" height="4" rx="2" fill={HI} />
    </g>
  );
}


/** Face head: brows, eyes (blink), nose, mouth, beard.
 *  Procedural SVG only — owner ruling Dec 19 evening. */
function FaceHead({ skin, glow, speaking, beard = '#17110b', beardStyle = 'full' }: { skin: string; glow: string; speaking?: boolean; beard?: string; beardStyle?: string }) {
  const eye=(cx:number)=>(<g>
    <ellipse cx={cx} cy="48" rx="8.6" ry="6" fill={SH} />
    <path d={`M${cx-7} 49 q7 -6.4 14 0 q-7 5.4 -14 0 Z`} fill="#f4efe8" />
    <circle cx={cx} cy="48.6" r="3.9" style={vf('--mti6-bot-eyes',BROWN_EYES)} />
    <circle cx={cx} cy="48.6" r="2.5" fill="#2a1608" /><circle cx={cx} cy="48.6" r="1.5" fill="#050505" />
    <circle cx={cx+1.3} cy="47.2" r="1" fill="#fff" /><circle cx={cx-1.6} cy="50" r=".55" fill="#fff" opacity={.8} />
    <L d={`M${cx-7.4} 48.4 q7.4 -7 14.8 0`} c="#140d08" w={2.4}/>
    <L d={`M${cx-6} 51.6 q6 3.6 12 0`} c={SH2} w={1.2}/>
    <L d={`M${cx-7} 47 l-2.4 -1.6 M${cx+7} 47 l2.4 -1.6`} c="#140d08" w={1.4}/>
  </g>);
  const beardD = beardStyle==='long' ? 'M76 54 q-2 36 24 48 q26 -12 24 -48 q-5 16 -24 16 q-19 0 -24 -16 Z'
    : beardStyle==='pointed' ? 'M78 56 q2 28 22 40 q20 -12 22 -40 q-4 14 -22 14 q-18 0 -22 -14 Z'
    : 'M76 54 q-1 30 24 38 q25 -8 24 -38 q-5 16 -24 16 q-19 0 -24 -16 Z';
  return (
    <g>
      {/* ears with inner shadow */}
      <ellipse cx="72.5" cy="50" rx="4.6" ry="7.6" style={vf('--mti6-bot-skin',skin)} /><ellipse cx="127.5" cy="50" rx="4.6" ry="7.6" style={vf('--mti6-bot-skin',skin)} />
      <L d="M72 46 q3 4 0 9 M128 46 q-3 4 0 9" c={SH2} w={1.6}/>
      {/* sculpted face: forehead, cheekbones, tapered jaw */}
      <path d="M100 15 q25 1 27 27 q1.6 22 -9 33 q-9 9 -18 9 q-9 0 -18 -9 q-10.6 -11 -9 -33 q2 -26 27 -27 Z" style={vf('--mti6-bot-skin',skin)} />
      <F d="M73 34 q-2 26 9 41 q-8 -20 -6 -42 Z" c={SH} /><F d="M127 34 q2 26 -9 41 q8 -20 6 -42 Z" c={SH} />
      {E(100,30,15,9,HI)}
      <ellipse cx="83" cy="59" rx="7.5" ry="5" fill={HI} transform="rotate(-18 83 59)" />
      <ellipse cx="117" cy="59" rx="7.5" ry="5" fill={HI} transform="rotate(18 117 59)" />
      <L d="M78 66 q6 10 16 13 M122 66 q-6 10 -16 13" c={SH} w={2}/>
      {/* hairline + strand texture + sideburns */}
      <path d="M72 44 q0 -30 28 -30 q28 0 28 30 q-8 -13 -28 -13 q-20 0 -28 13 Z" style={vf('--mti6-bot-hair','#17110b')} />
      <L d="M80 26 q10 -8 20 -8 M84 32 q8 -6 16 -6 M92 20 q8 -3 16 0" c={HI} w={1.5}/>
      <F d="M72 42 h6 v16 q-6 -4 -6 -16 Z" c="rgba(10,6,3,.85)" /><F d="M122 42 h6 q0 12 -6 16 Z" c="rgba(10,6,3,.85)" />
      {/* brows: textured strokes */}
      <L d="M79 42.5 q7.5 -4.6 15 -1.4 M106 41.1 q7.5 -3.2 15 1.4" c="rgba(12,7,4,.95)" w={3.8}/>
      <L d="M81 41 q6 -3 12 -1 M108 40 q6 -2 12 1" c={HI} w={1.1}/>
      {/* eyes: sockets, lids, lashes, layered brown iris (blink) */}
      <g className="mti6-eyes">{eye(87)}{eye(113)}</g>
      {/* nose: bridge light, nostril curves */}
      <L d="M100 49 v10" c={HI2} w={2.6}/>
      <L d="M96.5 52 q-2.4 6 -3.6 9 M103.5 52 q2.4 6 3.6 9" c={SH} w={2}/>
      <path d="M92 62 q8 4.6 16 0 q-2 5 -8 5 q-6 0 -8 -5 Z" fill={SH} />
      {E(95.6,62.4,1.9,1.3,'"#241109"')}{E(104.4,62.4,1.9,1.3,'"#241109"')}
      <L d="M91.5 60 q-2 3 .6 5 M108.5 60 q2 3 -.6 5" c={SH2} w={1.7}/>
      {/* beard framing jaw, strand texture, mustache */}
      {beardStyle !== 'none' && (<g>
        <path d={beardD} style={vf('--mti6-bot-beard',beard)} opacity={0.97} />
        <L d="M84 72 q1 10 6 16 M92 76 q1 10 5 15 M108 76 q-1 10 -5 15 M116 72 q-1 10 -6 16" c="rgba(255,255,255,.14)" w={1.5}/>
        <L d="M88 74 q1 9 5 14 M112 74 q-1 9 -5 14 M100 78 v12" c="rgba(0,0,0,.5)" w={1.5}/>
        <path d="M88 66.5 q12 -5 24 0 q-4 4.6 -12 4.6 q-8 0 -12 -4.6 Z" style={vf('--mti6-bot-beard',beard)} />
      </g>)}
      {/* lips: upper/lower, mouth opens while speaking (real state) */}
      <F d="M90.5 69.5 q4.6 -3.4 9.5 -1 q4.9 -2.4 9.5 1 q-4.6 2.2 -9.5 2.2 q-4.9 0 -9.5 -2.2 Z" c="#6e3325"/>
      <ellipse className="mti6-mouth" cx="100" cy="71.6" rx="6.8" ry={speaking ? 4.2 : 1.5} fill="#3d150d" />
      <path d="M92 73.4 q8 4.4 16 0 q-3 4 -8 4 q-5 0 -8 -4 Z" fill="#8a4633" opacity={speaking ? .35 : .95} />
      <ellipse cx="100" cy="74.6" rx="4.4" ry="1.3" fill={HI2} opacity={speaking ? 0 : .8} />
    </g>
  );
}


function Afro() {
  return (<g>{[[100,14,30],[74,24,20],[126,24,20],[84,8,20],[116,8,20]].map(([cx,cy,r],i)=>(<circle key={i} cx={cx} cy={cy} r={r} style={vf('--mti6-bot-hair','#17110b')} />))}
    {[[86,2],[104,-2],[120,6],[72,14],[132,16],[94,12],[112,16]].map(([cx,cy],i)=>(<circle key={i} cx={cx} cy={cy} r="7" fill={HI} />))}
    <L d="M76 22 q6 -8 14 -9 M104 4 q10 0 16 7 M84 34 q16 7 32 0" c="rgba(0,0,0,.55)" w={2.4}/></g>);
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
      {C(98.2,22.2,1.4,'"#ffffff"')}
      <circle cx="91" cy="33" r="2.4" fill="#ffffff" stroke="#8a6d1f" />
      <circle cx="109" cy="33" r="2.4" fill="#ffffff" stroke="#8a6d1f" />
      <L d="M76 10 L80 28 M100 6 L100 20 M124 10 L120 28" c="rgba(0,0,0,.28)" w={2}/>
      <L d="M78 14 L84 26 M118 14 L114 26" c={HI2} w={2.2}/>
      <L d="M100 15 v7 M96.5 18.5 h7" c="#fff" w={1.6}/>
    </g>
  );
}

/** Luxurious cape behind robe, colour variant per bot. */
function Cape({ color, trim }: { color: string; trim: string }) {
  return (<g className="mti6-cape"><path d="M48 76 q52 -22 104 0 l24 132 q-76 18 -152 0 Z"
    style={vf('--mti6-bot-cape',color)} opacity={0.95}/>
    <path d="M48 76 q52 -22 104 0 M28 200 q72 16 144 0" style={vs('--mti6-bot-trim',trim)} strokeWidth={4} fill="none"/>
    <L d="M62 84 q-10 60 -14 116 M138 84 q10 60 14 116" c={SH2} w={4}/>
    <L d="M78 80 q-6 62 -8 122 M122 80 q6 62 8 122" c={HI} w={2.4}/></g>);
}
/** Ornate gold/silver armor (owner photos): engraved breastplate,
 * pauldrons, faulds, gem medallion — over robe, under jewelry. */
function OrnateArmor({ armor, trim, gem }: { armor: string; trim: string; gem: string }) {
  return (<g className="mti6-ornate-armor">
    <ellipse cx="42" cy="94" rx="22" ry="16" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5}/>
    <ellipse cx="158" cy="94" rx="22" ry="16" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5}/>
    <path d="M58 82 q42 -16 84 0 l8 74 q-50 16 -100 0 Z" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2.5} opacity={0.97}/>
    <L d="M66 94 q34 14 68 0 M64 122 q36 14 72 0 M70 146 q30 10 60 0" c="rgba(0,0,0,.35)" w={2.5}/>
    <path d="M100 84 l16 22 l-16 34 l-16 -34 Z" fill="none" style={vs('--mti6-bot-trim',trim)} strokeWidth={3}/>
    <circle cx="100" cy="112" r="11" style={vf('--mti6-bot-gem',gem)} stroke={trim} strokeWidth={3}/>
    {C(96,108,3,'"#ffffff"')}
    {[0,1,2].map(i=>(<path key={i} d={`M${60+i*4} ${158+i*10} q40 12 80 0 l-4 12 q-36 10 -72 0 Z`} style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={1.8} opacity={0.95}/>))}
    <rect x="22" y="132" width="24" height="14" rx="6" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2} transform="rotate(14 34 139)"/>
    <rect x="154" y="132" width="24" height="14" rx="6" style={vf('--mti6-bot-armor',armor)} stroke={trim} strokeWidth={2} transform="rotate(-14 166 139)"/>
    <F d="M64 84 q14 -6 28 -7 l-8 76 q-16 -1 -28 -6 Z" c="rgba(255,255,255,.20)" />
    <L d="M70 90 q-4 30 -2 58 M130 90 q4 30 2 58" c={HI2} w={2.4}/>
    <L d="M30 88 q12 -7 24 -2 M146 86 q12 -5 24 2" c={HI2} w={2.6}/>
    {[66,80,120,134].map(x=>(<circle key={x} cx={x} cy={x<100?96:96} r="2.2" fill={HI2} stroke="rgba(0,0,0,.4)"/>))}
    <L d="M96.5 105 l3.5 -7 l3.5 7 M92 112 h16" c={HI2} w={1.6}/>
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
    <F d="M52 84 q48 -18 96 0 l3 30 q-51 14 -102 0 Z" c="rgba(255,255,255,.14)"/>
    <F d="M78 72 L100 118 L122 72 L110 66 L100 96 L90 66 Z" c="#f8fafc"/>
    <F d="M78 72 L100 118 L88 150 L64 92 Z M122 72 L100 118 L112 150 L136 92 Z" c="rgba(0,0,0,.28)"/>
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
  if (kind==='bow') return (<g><L d="M178 44 q26 66 0 132" c="#6b4423" w={6}/><line x1="178" y1="44" x2="178" y2="176" stroke="#e8dcc3" strokeWidth={2}/><line x1="150" y1="110" x2="196" y2="110" stroke={gold} strokeWidth={3}/><path d="M196 110 l-10 -5 v10 Z" style={vf('--mti6-bot-gem',gem)}/></g>);
  if (kind==='staff') return (<g><line x1="176" y1="40" x2="168" y2="200" stroke={gold} strokeWidth={6} strokeLinecap="round"/><circle cx="177" cy="30" r="11" style={vf('--mti6-bot-gem',gem)} stroke={gold} strokeWidth={3}/>{C(173,26,3,'"#fff"')}</g>);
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
  return (<g fill="rgba(255,255,255,.08)" stroke={color} strokeWidth={2.5}><rect x="74" y="41" width="24" height="16" rx={rx}/><rect x="102" y="41" width="24" height="16" rx={rx}/><F d="M98 47 h4 M74 46 L66 42 M126 46 L134 42" c="none"/></g>);
}
function LabExtras({ lab, jewelry, gem }: { lab: BotLabLook; jewelry: string; gem: string }) {
  return (<g>
    {lab.earrings && <><circle cx="71" cy="60" r="4.5" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={2.5}/><circle cx="129" cy="60" r="4.5" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={2.5}/></>}
    {lab.necklace && <><path d="M72 82 q28 38 56 0" fill="none" style={vs('--mti6-bot-jewelry',jewelry)} strokeWidth={4} strokeDasharray="1 6" strokeLinecap="round"/><circle cx="100" cy="116" r="7" style={vf('--mti6-bot-gem',gem)} stroke={jewelry} strokeWidth={2}/></>}
    <Glasses kind={lab.glasses} color={lab.glassesColor} />
  </g>);
}


/* Bots become everything (owner Dec 25 19:36): vehicle/object/
 * animal/building simulation form, nameplate kept. */
export const FormFigure: React.FC<{ name: string; size?: number; lab: BotLabLook; motion?: Motion }> =
({ name, size = 150, lab, motion = 'idle' }) => {
  const f = BOT_FORMS.find((x) => x.id === lab.form) ?? BOT_FORMS[0];
  const kind = lab.formKind ?? f.kinds[0];
  const icon: Record<string,string> = { car:'🚗',bus:'🚌',truck:'🚚',motorcycle:'🏍️',train:'🚆',plane:'✈️',boat:'⛵',camera:'📹',lamp:'💡',bench:'🪑',sign:'🪧',tree:'🌳',statue:'🗽',dog:'🐕',cat:'🐈',bird:'🐦',horse:'🐎',elephant:'🐘',house:'🏠',tower:'🏢',shop:'🏪',bridge:'🌉',station:'🚉',walker:'🧍',runner:'🏃',cyclist:'🚴',worker:'👷',elder:'🧓' };
  return (
    <span role="img" aria-label={`${name} as ${kind} — simulation form`}
      className={motionClass(motion, false)}
      style={{ display:'inline-grid', placeItems:'center', width:size, height:size*1.1, fontSize:size*0.62, lineHeight:1 }}>
      <span aria-hidden>{icon[kind] ?? f.icon}</span>
      <span style={{ fontSize:13, fontWeight:800, color:'#fff' }}>{name} · {kind} · SIMULATED</span>
    </span>);
};
const formOf = (lab: BotLabLook) => lab.form && lab.form !== 'person' ? lab.form : null;

export const TribeFigure: React.FC<{
  principalId: string; size?: number; expression?: BotExpression; speaking?: boolean; preset?: TribePreset; motion?: Motion;
}> = ({ principalId, size = 150, expression = 'idle', speaking = false, preset, motion = 'idle' }) => {
  const look = TRIBE_LOOKS.find((l) => l.principalId === principalId) ?? TRIBE_LOOKS[0];
  const effPreset: TribePreset = preset ?? loadAppearance().overrides[look.name] ?? loadAppearance().global;
  const lab = labLookFor(look.principalId);
  if (formOf(lab)) return <FormFigure name={look.name} size={size} lab={lab} motion={motion} />;
  const hairKind = lab.hairStyle ?? (effPreset==='afro' ? 'afro' : effPreset==='braided' ? 'braids' : look.hair);
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} of the 12 Tribes — face — eyes, nose and mouth, ${hairKind} hair, beard, robes, golden crown with jewels, ${look.weapon} (realistic illustration)`}
      className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
      <style>{STYLE}</style><Ground/>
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
}> = ({ size = 170, speaking = false, motion = 'idle' }) => { const lab = labLookFor('STAR'); if (formOf(lab)) return <FormFigure name="STAR" size={size} lab={lab} motion={motion} />; return (
  <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
    aria-label="STAR — violet armor, cape, face, braids (realistic illustration)"
    className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
    <style>{STYLE}</style><Ground/>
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
  /* Same expression engine as STAR/Tribes. 'alert' must only be
   * passed from a verified active alert record — never theme. */
  expression?: BotExpression;
}> = ({ angelId, size = 130, active = false, speaking = false, motion = 'idle', expression = 'idle' }) => {
  const look = ANGEL_LOOKS.find((a) => a.id === angelId) ?? ANGEL_LOOKS[0];
  const glow = look.glow; const lab = labLookFor(look.id);
  if (formOf(lab)) return <FormFigure name={look.name} size={size} lab={lab} motion={motion} />;
  const metal = `url(#metal-${look.id})`;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} — robot Angel, dark glass shield, glowing chest core, ${expression} expression (realistic illustration)`}
      className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
      <style>{STYLE}</style><Ground/>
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
      <circle cx="100" cy="114" r="26" style={vf('--mti6-bot-angel-glow',glow)} opacity={0.14} />
      <circle cx="100" cy="114" r="20" style={vf('--mti6-bot-angel-glow',glow)} opacity={0.16} />
      {/* glowing CENTER chest core */}
      <circle cx="100" cy="114" r={active ? 17 : 14} fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2.5} />
      <circle className="mti6-core" cx="100" cy="114" r={active ? 11 : 9} style={vf('--mti6-bot-angel-glow',glow)} opacity={0.95} />
      {C(100,114,4,'"#ffffff"',0.95)}
      {/* arms: shoulder pauldrons, segmented, hands with fingers */}
      <ellipse cx="54" cy="90" rx="14" ry="11" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      <ellipse cx="146" cy="90" rx="14" ry="11" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      <path d="M48 98 q-10 24 -12 52 l14 3 q4 -28 10 -48 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M152 98 q10 24 12 52 l-14 3 q-4 -28 -10 -48 Z" fill={metal} stroke="#6b7280" strokeWidth={1.5} />
      <circle cx="42" cy="126" r="5.5" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <circle cx="158" cy="126" r="5.5" fill="#030712" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.5} />
      <g className="mti6-angel-hand" stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round">
        {E(42,158,8,9,metal)}
        <F d="M36 165 v10 M41 167 v11 M46 166 v10 M50 162 q6 3 5 9" c="none"/>
        {E(158,158,8,9,metal)}
        <F d="M164 165 v10 M159 167 v11 M154 166 v10 M150 162 q-6 3 -5 9" c="none"/>
      </g>
      {/* neck + sleek helm */}
      <rect x="92" y="72" width="16" height="14" rx="4" fill={metal} stroke="#6b7280" />
      <ellipse cx="100" cy="48" rx="27" ry="31" fill={metal} stroke="#94a3b8" strokeWidth={1.5} />
      {/* DARK GLASS FACE SHIELD: glossy black shield over the face */}
      <path d="M77 32 q23 -13 46 0 q5 27 -7 42 q-16 11 -32 0 q-12 -15 -7 -42 Z"
        fill={`url(#glass-${look.id})`} style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.8} />
      <L d="M84 30 q-4 20 2 36" c="#ffffff" w={4} o={0.22}/>
      <L d="M116 28 q5 14 2 28" c="#ffffff" w={2.5} o={0.14}/>
      {/* glowing eyes behind the glass */}
      <g className="mti6-eyes">
        <path d="M80 54 q7 -6 15 -1 q-7 6 -15 1 Z" style={vf('--mti6-bot-angel-glow',glow)} className="mti6-core" />
        <path d="M105 53 q8 -5 15 1 q-8 5 -15 -1 Z" style={vf('--mti6-bot-angel-glow',glow)} className="mti6-core" />
        {C(87.5,53.5,1.8,'"#ffffff"')}{C(112.5,53.5,1.8,'"#ffffff"')}
      </g>
      {/* expression brow: thinking/concerned slant, alert steep.
          Red is never used here; alert glow stays identity colour
          and the red law lives on globe/orb verified state. */}
      {expression !== 'idle' && expression !== 'talking' && (
        <g style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={2.4} strokeLinecap="round" fill="none">
          <path d={expression === 'alert' ? 'M79 45 L96 50' : expression === 'thinking' ? 'M79 47 L96 45' : 'M79 46 L96 48'} />
          <path d={expression === 'alert' ? 'M121 45 L104 50' : expression === 'thinking' ? 'M121 47 L104 45' : 'M121 46 L104 48'} />
        </g>
      )}
      {/* nose sensor + mouth light (opens while speaking) */}
      <path d="M100 56 l-2.5 7 h5 Z" fill="none" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={1.6} opacity={0.9} />
      <ellipse className="mti6-mouth" cx="100" cy="69" rx="8" ry={speaking ? 3.6 : 1.6} style={vf('--mti6-bot-angel-glow',glow)} opacity={0.9} />
      <L d="M64 96 q-4 24 2 44 M136 96 q4 24 -2 44" c={HI2} w={2.2}/>
      <L d="M82 152 q-2 26 -3 48 M118 152 q2 26 3 48" c={HI} w={2}/>
      <L d="M74 138 h52 M70 156 h60" c="rgba(0,0,0,.5)" w={2}/>
      <Glasses kind={lab.glasses} color={lab.glassesColor} />
      <ellipse cx="100" cy="9" rx="33" ry="6.5" fill="none" style={vs('--mti6-bot-angel-glow',glow)} strokeWidth={3} strokeDasharray="10 6" className="mti6-core" /><circle cx="133" cy="9" r="4" style={vf('--mti6-bot-angel-glow',glow)} />
      {crownOn(lab) && <GoldenCrown gem={glow} design={lab.crownDesign} y={2} />}
    </svg>
  );
};


/** Worker bot: smaller mech body, face screen, backpack unit. */
export const WorkerFigure: React.FC<{ name?: string; size?: number; speaking?: boolean; motion?: Motion }> =
({ name = 'Worker', size = 110, speaking = false, motion = 'idle' }) => { const lab = labLookFor('WORKER'); if (formOf(lab)) return <FormFigure name={name} size={size} lab={lab} motion={motion} />; return (
  <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
    aria-label={`${name} — worker robot (realistic illustration)`}
    className={motionClass(motion, speaking)} style={labVars(lab) as React.CSSProperties}>
    <style>{STYLE}</style><Ground/>
    <rect x="34" y="86" width="132" height="86" rx="14" fill="#16213f" stroke="#64748b" strokeWidth={2} />
    <path d="M56 92 q44 -16 88 0 l10 84 q-54 16 -108 0 Z" style={vf('--mti6-bot-worker','#334155')} stroke="#94a3b8" strokeWidth={1.5} />
    <circle className="mti6-core" cx="100" cy="122" r="11" fill="#00B7FF" opacity={0.9} />
    <path d="M44 100 q-20 26 -16 58 l18 4 q2 -34 14 -50 Z M156 100 q20 26 16 58 l-18 4 q-2 -34 -14 -50 Z" style={vf('--mti6-bot-worker','#334155')} stroke="#94a3b8" />
    <ellipse cx="100" cy="52" rx="26" ry="29" style={vf('--mti6-bot-worker','#475569')} stroke="#94a3b8" strokeWidth={1.5} />
    <rect x="77" y="34" width="46" height="42" rx="12" fill="#05070f" stroke="#00B7FF" strokeWidth={1.5} />
    <g className="mti6-eyes">
      <circle cx="90" cy="50" r="4.5" fill="#00B7FF" className="mti6-core" />
      <circle cx="110" cy="50" r="4.5" fill="#00B7FF" className="mti6-core" />
      {C(91.4,48.6,1.3,'"#ffffff"')}{C(111.4,48.6,1.3,'"#ffffff"')}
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
    <p className="mt-1 text-xs text-zinc-400">Realistic shaded bodies: dimensional skin, detailed eyes, textured hair/beards, fabric folds, metallic armor/crowns. Change looks in Bot Lab.</p>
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
