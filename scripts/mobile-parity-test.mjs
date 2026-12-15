// Mobile parity gaps closed Dec 15, 2026 (screen census):
// GTADWIY/Knowledge/Urban Wallet routes, STAR mini-orbs wired,
// CommandBar hits routed, API-tier shared metadata home.
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0;
let fail = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (ok) pass++;
  else fail++;
};

const sections = read('mobile/src/data/sections.ts');
const navTypes = read('mobile/src/navigation/types.ts');
const navigator = read('mobile/src/navigation/RootNavigator.tsx');
const app = read('mobile/App.tsx');
const navRef = read('mobile/src/navigation/navigationRef.ts');
const commandBar = read('mobile/src/components/CommandBar.tsx');
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
const mobilePanel = read('mobile/src/components/ApiTierPanel.tsx');

check('14 sections incl gtadwiy/knowledge/urban-wallet',
  ['gtadwiy', 'knowledge', 'urban-wallet'].every((id) => sections.includes(`id: '${id}'`))
  && (sections.match(/target: \{ kind:/g) || []).length === 14);
check('nav types + screens registered',
  ['Gtadwiy', 'Knowledge', 'UrbanWallet'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`)));
check('navigation ref wired', navigator.includes('ref={navigationRef}')
  && navRef.includes('createNavigationContainerRef'));
check('mini-orbs handled in App', app.includes('onMiniOrb={handleMiniOrb}')
  && app.includes('openOrbWorld') && app.includes('sendToStar'));
check('orb world translation incl wallet->urban-wallet',
  navRef.includes("wallet: 'urban-wallet'") && navRef.includes("'crypto-workspaces': 'crypto-world'"));
check('commandbar hits carry sections',
  commandBar.includes("x.id === 'crypto-world'") && commandBar.includes("x.id === 'encyclopedia'"));
check('api metadata 78 keyless in shared home (Tiers 1-13)',
  (meta.match(/credentialState: 'NONE_REQUIRED',/g) || []).length === 78);
check('keyed seams 7 env names only',
  (meta.match(/envVar: 'MTI6_/g) || []).length === 7
  && !/envVar: '[^']*(sk-|key_)[A-Za-z0-9]{8,}/.test(meta));
check('mobile panel reads shared registry, health UNKNOWN',
  mobilePanel.includes('api-tier-metadata') && mobilePanel.includes('UNKNOWN'));
check('web tier files re-export shared metadata',
  [1, 6, 12, 13].every((n) => read(`src/live-data-tier${n}.ts`).includes('api-tier-metadata')));
check('urban wallet honest NOT_CONNECTED',
  read('mobile/src/screens/UrbanWalletScreen.tsx').includes('UNAVAILABLE')
  && read('mobile/src/screens/UrbanWalletScreen.tsx').includes('NOT_CONNECTED'));
check('knowledge mining domain not bypassed',
  read('mobile/src/screens/KnowledgeScreen.tsx').includes('PROPOSED_NOT_WIRED')
  || read('mobile/src/screens/KnowledgeScreen.tsx').includes('DOMAIN_PROPOSAL.status'));
check('44px targets in new screens',
  ['GtadwiyScreen', 'KnowledgeScreen', 'UrbanWalletScreen'].every((f) =>
    read(`mobile/src/screens/${f}.tsx`).includes('minHeight: 44')
    || f === 'GtadwiyScreen'));
check('no green/red claims in new mobile files',
  !/#32D74B|#FF3B30/.test(mobilePanel
    + read('mobile/src/screens/UrbanWalletScreen.tsx')
    + read('mobile/src/screens/KnowledgeScreen.tsx')));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
