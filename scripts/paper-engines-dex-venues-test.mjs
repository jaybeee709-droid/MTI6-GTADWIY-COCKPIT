/* Paper engines + DEX venues (owner Dec 26 03:14 EST). */
import { readFileSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('paper-engines-dex-venues');
const pe = readFileSync('src/paper-engines.ts', 'utf8');
const dv = readFileSync('src/dex-venues-data.ts', 'utf8');
const sw = readFileSync('src/screen-ways-data.ts', 'utf8');
const mw = readFileSync('src/worlds/MarketsWorld.tsx', 'utf8');
for (const k of ['perps','futures','options','prediction','yield-lending','yield-vault','yield-lp','staking','liquid-staking','restaking','swap-quote','bridge-quote','infra-tracker','nft-watch'])
  check(`engine ${k}`, pe.includes(`'${k}'`));
check('verified-only fill', pe.includes('PENDING_NO_DATA') && pe.includes('fresh('));
check('caps', pe.includes('perTradeUsd: 10') && pe.includes('perDayUsd: 25') && pe.includes('maxLeverage: 5'));
check('liquidation floor', pe.includes('Math.max(raw, -p.stakeUsd)'));
check('pnl NO_DATA null', pe.includes('return null; // quote/watch'));
check('paper simulated labelled', pe.includes('PAPER_SIMULATED') && pe.includes('NOT_CONNECTED'));
check('venues seeded >=20', (dv.match(/V\('/g) || []).length >= 20);
for (const v of ['Uniswap','Jupiter','Hyperliquid','Aave','Polymarket','Curve','Aerodrome'])
  check(`venue ${v}`, dv.includes(v));
check('venues DISCOVERED', dv.includes("status: 'DISCOVERED'") && dv.includes('CAN_EXECUTE=false'));
check('ways paper engines', sw.includes('PAPER_SIMULATED engine on verified spot'));
check('markets panel engines+venues', mw.includes('Paper engines') && mw.includes('DEX venues seeded'));
check('paper real faded honest', mw.includes('paper simulated · real faded OFF'));
const core = readFileSync('src/app-core.tsx', 'utf8');
const settings = readFileSync('src/worlds/OtherWorlds-settings.tsx', 'utf8');
check('MAPS/GPS top-right only Free-Roam/Drone', core.includes("activeWorld === 'gtadwiy'") && core.includes('MAPS/GPS ON the map edge in Free-Roam/Drone, never screen top-right'));
check('MAPS switch view label', core.includes('MAPS: switch map view'));
check('GPS guide label', core.includes('GPS: guide and navigate to places'));
check('huge 64px targets', core.includes('min-h-[64px] min-w-[64px]'));
check('settings MAPS/GPS entries', settings.includes('MAPS — switch map view') && settings.includes('GPS — guide me to places'));
finish(report);
