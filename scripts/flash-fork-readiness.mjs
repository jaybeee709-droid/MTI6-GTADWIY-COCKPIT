/* Fork tool readiness: report only, installs nothing, no RPC spend.
   Suitable fork sim needs (forge+anvil) OR hardhat + archive RPC.
   Lane19: hardhat runs via local node_modules/.bin or npx, not PATH;
   hardhat alone (its own network fork) counts as tool-present. Presence
   is NOT a fork pass: forkSimPassed stays false until a pinned-block
   sim actually runs and its evidence is recorded. */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const probe=(c)=>{try{return execFileSync(c,['--version'],{encoding:'utf8',timeout:3000}).split('\n')[0]}catch{return null}};
const localHardhat = existsSync(new URL('../node_modules/.bin/hardhat', import.meta.url)) ? 'local node_modules/.bin/hardhat' : null;
const tools={forge:probe('forge'),anvil:probe('anvil'),solc:probe('solc'),hardhat:probe('hardhat')||localHardhat};
const ready=Boolean((tools.forge&&tools.anvil)||tools.hardhat);
console.log(JSON.stringify({label:ready?'FORK_TOOL_PRESENT_UNMEASURED':'FORK_TOOL_NOT_CONNECTED',
  tools,archiveRpc:'UNMEASURED',forkSimPassed:false,executed:false},null,2));
