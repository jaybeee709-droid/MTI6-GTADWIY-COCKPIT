/* Fork tool readiness: report only, installs nothing, no RPC spend.
   Suitable fork sim needs anvil/forge or hardhat + archive RPC. */
import { execFileSync } from 'node:child_process';
const probe=(c)=>{try{return execFileSync(c,['--version'],{encoding:'utf8',timeout:3000}).split('\n')[0]}catch{return null}};
const tools={forge:probe('forge'),anvil:probe('anvil'),solc:probe('solc'),hardhat:probe('hardhat')};
const ready=Boolean((tools.forge||tools.hardhat)&&tools.anvil);
console.log(JSON.stringify({label:ready?'FORK_TOOL_PRESENT_UNMEASURED':'FORK_TOOL_NOT_CONNECTED',tools,executed:false},null,2));
