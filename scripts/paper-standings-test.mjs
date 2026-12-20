/* Paper Standings honesty: NO_DATA P&L, no fake winner, prepare-only. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
// inline tribe-arena dependency stub via transform of both files
const arena = transformSync(read('src/tribe-arena.ts'), { loader: 'ts', format: 'esm' }).code;
const arenaUrl = `data:text/javascript,${encodeURIComponent(arena)}`;
const js = transformSync(read('src/paper-standings.ts'), { loader: 'ts', format: 'esm' }).code
  .replace(/from\s*['"]\.\/tribe-arena['"]/, `from '${arenaUrl}'`);
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);
const d = m.defaultPaperState();
check('12 teams STAR referee, P&L NO_DATA (null), CAN_EXECUTE false',
  d.bots.length === 12 && m.PAPER_REFEREE==='STAR' && m.PAPER_START_USD===60 && m.PAPER_GOAL_USD===2000 &&
  d.bots.every((b) => b.paperPnlUsd === null) && m.PAPER_CAN_EXECUTE === false && m.validatePaper().length === 0);
check('no fake winner when all NO_DATA', m.winningTeam(d) === 'NO_WINNER_YET');
const s2 = m.parsePaperState(JSON.stringify({ bots: [
  { name: 'JUDAH', paperPnlUsd: 12.5, distinct: 5, records: 9, task: 'DEX paper' },
  { name: 'GAD', paperPnlUsd: null, distinct: 60, records: 99 },
  { name: 'EVIL', paperPnlUsd: 9999 }], commands: [] }));
check('recorded P&L wins, NO_DATA never outranks, unknown bot dropped',
  m.winningTeam(s2) === 'JUDAH' && m.standings(s2)[0].name === 'JUDAH' && s2.bots.length === 12);
check('corrupt state falls back honest', m.winningTeam(m.parsePaperState('{bad')) === 'NO_WINNER_YET');
const s3 = m.ownerCommand(d, 'JUDAH research DEX swaps');
check('owner command assigned PREPARE_ONLY to named bot',
  s3.bots.find((b) => b.name === 'JUDAH').task.includes('PREPARE_ONLY') && s3.commands.length === 1);
const ui = read('src/PaperStandingsPanel.tsx');
check('UI: winning team, NO_DATA, 56px, aria-live, prepare only',
  ui.includes('Winning team') && ui.includes('P&L NO_DATA') && ui.includes('min-h-[56px]') &&
  ui.includes('aria-live') && ui.includes('prepare only') && !/fetch\(|type="password"/.test(ui));
const core = read('src/app-core.tsx');
check('shell: Paper Standings button + lazy panel',
  core.includes('Paper Standings') && core.includes("import('./PaperStandingsPanel')"));
console.log(`\npaper-standings: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
