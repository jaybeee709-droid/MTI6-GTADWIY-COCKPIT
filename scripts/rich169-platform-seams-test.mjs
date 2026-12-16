/* Danieljrich169 platform seams (lane rich169-seams, base 3206abf).
 * Catalog only — no network, no keys, no accounts, no money.
 * Pins: exactly the eight audited platforms, all NOT_CONNECTED /
 * UNMEASURED / UNVERIFIED with execution DISABLED, Coinbase
 * read-only candidate, MetaMask watch-only candidate with no
 * address recorded, overlap honesty vs pre-existing legs (OSM
 * tiles ACTIVE_CHAIN, Mapbox PLANNED, Coinbase public ticker,
 * MetaMask detection, NVIDIA via OpenRouter), proposed env names
 * are names only, and DeepSeek absent as a seam. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/rich169-platform-seams.ts', 'rich169-platform-seams');
const { check, report } = makeChecks('Rich169 platform seams');
const seams = M.RICH169_PLATFORM_SEAMS;
const byId = Object.fromEntries(seams.map((s) => [s.id, s]));

check('exactly 8 seams, count derived', seams.length === 8 && M.RICH169_SEAM_COUNT === 8);
check('seam ids exact and ordered', seams.map((s) => s.id).join(',') ===
  'rich169.assemblyai-voice,rich169.ollama-llm,rich169.mapbox-maps,rich169.nvidia-ai,' +
  'rich169.coinbase-readonly,rich169.metamask-watchonly,rich169.edenai-aggregator,rich169.openstreetmap-geo');
check('platforms exact', seams.map((s) => s.platform).join(',') ===
  'AssemblyAI,Ollama,Mapbox,NVIDIA,Coinbase,MetaMask,Eden AI,OpenStreetMap');
check('all NOT_CONNECTED / UNMEASURED / UNVERIFIED / execution DISABLED',
  seams.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'
    && s.verificationState === 'UNVERIFIED' && s.execution === 'DISABLED'
    && M.rich169SeamLabel(s) === 'NOT_CONNECTED'));
check('validator clean on shipped catalog', M.rich169SeamProblems().length === 0);
check('validator catches a promoted seam', (() => {
  const bad = seams.map((s) => ({ ...s }));
  bad[0].status = 'CONNECTED';
  return M.rich169SeamProblems(bad).length > 0;
})());
check('Coinbase is read-only candidate, key not placed',
  byId['rich169.coinbase-readonly'].accessMode === 'READ_ONLY_CANDIDATE'
  && byId['rich169.coinbase-readonly'].credentialState === 'KEY_NOT_PLACED'
  && /READ-ONLY ONLY/.test(byId['rich169.coinbase-readonly'].boundary)
  && /public ticker/.test(byId['rich169.coinbase-readonly'].existingOverlap));
check('MetaMask is watch-only, no address, no key seam',
  byId['rich169.metamask-watchonly'].accessMode === 'WATCH_ONLY_CANDIDATE'
  && byId['rich169.metamask-watchonly'].credentialState === 'PUBLIC_ADDRESS_NOT_RECORDED'
  && byId['rich169.metamask-watchonly'].proposedKeyEnvName === null
  && /never seed/.test(byId['rich169.metamask-watchonly'].boundary));
check('voice/llm/maps/ai seams keyed-not-placed with MTI6_* names only',
  ['rich169.assemblyai-voice', 'rich169.ollama-llm', 'rich169.mapbox-maps',
   'rich169.nvidia-ai', 'rich169.edenai-aggregator']
    .every((id) => byId[id].credentialState === 'KEY_NOT_PLACED'
      && /^MTI6_[A-Z0-9_]+$/.test(byId[id].proposedKeyEnvName)));
check('OSM seam keyless, overlap names ACTIVE_CHAIN tile leg unchanged',
  byId['rich169.openstreetmap-geo'].credentialState === 'NONE_REQUIRED'
  && byId['rich169.openstreetmap-geo'].proposedKeyEnvName === null
  && /ACTIVE_CHAIN/.test(byId['rich169.openstreetmap-geo'].existingOverlap));
check('Mapbox overlap names PLANNED adapter / D1, not activated',
  /PLANNED/.test(byId['rich169.mapbox-maps'].existingOverlap)
  && /does not activate/.test(byId['rich169.mapbox-maps'].existingOverlap));
check('NVIDIA overlap: OpenRouter model is not NVIDIA API connection',
  /OpenRouter/.test(byId['rich169.nvidia-ai'].existingOverlap)
  && /does not prove API access/.test(byId['rich169.nvidia-ai'].boundary));
check('every seam carries evidence/overlap/boundary/nextStep, no LIVE claim',
  seams.every((s) => s.accountEvidence && s.existingOverlap && s.boundary && s.nextStep
    && !/\bLIVE\b/.test(s.status)));
check('DeepSeek absent as a seam/platform',
  !seams.some((s) => /deepseek/i.test(s.id) || /deepseek/i.test(s.platform)));

const src = readFileSync(path.join(WORKTREE, 'src/rich169-platform-seams.ts'), 'utf8');
check('module makes no network/env access and holds no key value',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9])/.test(src));

finish(report);
