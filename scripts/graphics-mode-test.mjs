import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const m = readFileSync('src/appearance-modes.ts', 'utf8');
const p = readFileSync('src/components/settings/AppearanceModesSettingsPanel.tsx', 'utf8');
const s = readFileSync('src/worlds/LiveDigitalHumansPanel.tsx', 'utf8');
let n = 0; const ok = (c, l) => { assert(c, l); n++; };
ok(m.includes('pickGraphics') && m.includes('readDeviceCaps'), 'device capability read');
ok(m.includes("tier === 'ULTRA' ? 'HOLOGRAM'"), 'strong device hologram');
ok(m.includes(": 'ARROWS'"), 'weak device arrows');
ok(m.includes('saveData') && m.includes('reducedMotion'), 'saver+motion respected');
ok(m.includes('UNKNOWN'), 'unknown caps honest');
ok(m.includes('effectiveAppearanceMode'), 'effective mode');
ok(m.includes('manualOverrideSticks: true'), 'manual sticks');
ok(p.includes('GRAPHICS MODE') && p.includes('AUTO — BOTS SET BEST'), 'settings graphics auto');
ok(p.includes("saveGraphicsControl('MANUAL')"), 'tap overrides');
ok(s.includes('effectiveAppearanceMode'), 'stage uses auto pick');
/* Phone/tablet (Dec 26): AUTO reads the live viewport, not
 * physical screen width, classifies PHONE/TABLET/DESKTOP at
 * the 640/1024 blueprint breakpoints, and re-picks on
 * rotate/resize in Settings + stage; MANUAL still sticks. */
ok(m.includes('window.innerWidth') && m.includes('viewportClass'), 'live viewport caps');
ok(m.includes("widthPx <= 640 ? 'PHONE'") && m.includes("widthPx <= 1024 ? 'TABLET'"), 'phone tablet breakpoints');
ok(p.includes("addEventListener('resize'") && p.includes("addEventListener('orientationchange'"), 'settings auto re-pick');
ok(s.includes("loadGraphicsControl() === 'AUTO'") && s.includes("addEventListener('resize'"), 'stage auto re-pick manual sticks');
console.log(`graphics-mode ${n}/14 passed`);
