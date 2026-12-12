// Swap Desk manual defaults + D6 attribution wording guard.
// Defaults must match D3 ($50 boundary) / D6 ($10/trade, Base only):
// network 'base', from USDC, amount '10'. The disputed D6 quote must
// not appear as Daniel's words in code surfaces.
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const panel = readFileSync('src/screens/SwapDeskPanel-core.tsx', 'utf8');
check("network defaults to base", panel.includes("useState<DeskNetwork>('base')"));
check("from defaults to USDC", panel.includes("useState('USDC')"));
check("amount defaults to 10", panel.includes("useState('10')"));
check("amount does not default to 100", !panel.includes("useState('100')"));
for (const f of ['src/decision-board.ts', 'src/executor.ts', 'src/project-knowledge.ts']) {
  const s = readFileSync(f, 'utf8');
  check(`${f} has no disputed quote`, !s.includes('Build d6 now'));
  check(`${f} notes disputed attribution neutrally`, s.includes('attribution wording disputed by Daniel 2026-11-28'));
}
console.log(`${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
