// NYC boroughs + Union Square/14th media (lane A, 2027-01-02). Plain node.
import { readFileSync } from 'node:fs';
import * as M from '../src/nyc-unionsquare-media-20270102.ts';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', M.nycUsProblems().length === 0);
const s = M.nycUsSummary();
check('7 nodes = 5 boroughs + Harlem + Union Square/14th',
  s.nodes === 7 && s.boroughs === 5 && s.neighborhoods === 2
  && M.NYCUS_NODES.map((n) => n.id).join(',')
    === 'bronx,queens,brooklyn,manhattan,harlem,staten-island,union-square-14th');
check('picker paths USA > New York > NYC > borough (> neighborhood)',
  M.NYCUS_NODES.every((n) => n.pickerPath.slice(0, 3).join('>')
    === 'United States of America>New York>New York City')
  && M.NYCUS_NODES.find((n) => n.id === 'union-square-14th').pickerPath.join('>')
    === 'United States of America>New York>New York City>Manhattan>Union Square / 14th Street'
  && M.NYCUS_NODES.find((n) => n.id === 'harlem').parentId === 'manhattan');
check('counts wired 3 + catalog 5 + faded 2 + gap 5 = 15 unique rows',
  s.media.wired === 3 && s.media.catalog === 5 && s.media.faded === 2
  && s.media.gap === 5 && s.media.total === 15
  && s.media.wired + s.media.catalog + s.media.faded + s.media.gap === s.media.total
  && new Set(M.NYCUS_MEDIA.map((r) => r.id)).size === 15);
check('credited pics 25 boroughs-only (10+2+4+6+3), Harlem/Union Square measured 0',
  s.creditedPicsInPack === 25
  && M.NYCUS_NODES.find((n) => n.id === 'bronx').creditedPicsInPack === 10
  && M.NYCUS_NODES.find((n) => n.id === 'harlem').creditedPicsInPack === 0
  && M.NYCUS_NODES.find((n) => n.id === 'union-square-14th').creditedPicsInPack === 0);
check('per-node derived counts sum internally, citywide not double-counted in total',
  M.NYCUS_NODES.every((n) => {
    const c = M.nycUsNodeCounts(n.id);
    return c.wired + c.catalog + c.faded + c.gap === c.total;
  })
  && M.nycUsNodeCounts('union-square-14th').total === 13
  && M.nycUsNodeCounts('bronx').total === 10);
const byId = (id) => M.NYCUS_MEDIA.find((r) => r.id === id);
check('NYCDOT BLOCKED_AGREEMENT faded, 511NY BLOCKED_APPROVAL do-not-re-apply faded',
  byId('nycdot').bucket === 'faded' && /BLOCKED_AGREEMENT/.test(byId('nycdot').status)
  && byId('511ny').bucket === 'faded' && /BLOCKED_APPROVAL/.test(byId('511ny').status)
  && /do not re-apply/.test(byId('511ny').status + byId('511ny').turnsOn));
check('EarthCam catalog link-out, official https links only',
  byId('earthcam').bucket === 'catalog' && byId('earthcam').link === 'https://www.earthcam.com/'
  && M.NYCUS_MEDIA.every((r) => r.link === null || r.link.startsWith('https://')));
check('Union Square official catalog rows present',
  byId('union-square-partnership').link === 'https://www.unionsquarenyc.org/'
  && byId('nyc-cecm-union-square').link === 'https://www.nyc.gov/site/cecm/permitting/union-square.page');
check('every row credited, homeRef dedupe note, fallback ends NO_DATA',
  M.NYCUS_MEDIA.every((r) => r.credit && r.homeRef && r.turnsOn
    && r.fallback.at(-1) === 'NO_DATA' && r.canExecute === false)
  && /pirate/.test(M.NYCUS_EXCLUSIONS) && /private CCTV/.test(M.NYCUS_EXCLUSIONS));
check('canExecute false, execution DISABLED, connected/live 0, nothing LIVE',
  M.nycUsCanExecute() === false && s.execution === 'DISABLED'
  && s.connected === 0 && s.live === 0
  && M.NYCUS_MEDIA.every((r) => !/\bLIVE\b/.test(r.status) || /never LIVE|never live/.test(r.status)));
const src = readFileSync(new URL('../src/nyc-unionsquare-media-20270102.ts', import.meta.url), 'utf8');
check('no network/secrets/signup in module',
  !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));

console.log(`\nnyc-unionsquare-media-20270102: ${pass} pass, ${fail} fail`);
console.log('counts', JSON.stringify(s.media), 'pics', s.creditedPicsInPack,
  'perNode', JSON.stringify(s.perNode));
process.exit(fail ? 1 : 0);
