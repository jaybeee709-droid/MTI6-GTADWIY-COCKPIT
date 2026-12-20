/* Sidebar PAPER scoreboard pins (Daniel 2026-12-19). */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const sb = readFileSync(new URL('../src/SidebarScoreboard.tsx', import.meta.url), 'utf8');
const top = readFileSync(new URL('../src/app-topbar.tsx', import.meta.url), 'utf8');
assert.ok(sb.includes("action: 'paper.arenaStatus'"), 'reads live server board');
assert.ok(!sb.includes('arenaTick'), 'read-only, never ticks/trades');
assert.ok(sb.includes('PAPER ONLY') && sb.includes('NO REAL MONEY'), 'PAPER labeled');
assert.ok(sb.includes('STAR referee, 12 Tribe teams') && sb.includes('$60 PAPER'), 'Arena A fair board');
assert.ok(sb.includes('Arena B Academy') && sb.includes('never vs Arena A'), 'Arena B separate');
assert.ok(sb.includes('READ TO ME') && sb.includes('speechSynthesis'), 'read-to-me');
assert.ok(sb.includes('NO_DATA') && sb.includes('nothing invented'), 'honest NO_DATA');
assert.ok(sb.includes('text-lg font-black'), 'big readable rows');
assert.ok(top.includes('SidebarScoreboard') && top.includes('menuOpen &&'), 'mounted in sidebar drawer when open');
assert.ok(top.includes('React.lazy'), 'lazy, bundle-safe');
console.log('sidebar-scoreboard-test: 9/9 PASS');
