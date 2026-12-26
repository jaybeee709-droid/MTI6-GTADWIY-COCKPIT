/**
 * STAR's local brain — deterministic answers computed from the
 * platform's own records, used while no AI provider key is
 * configured on the server. This follows the Copilot-era design
 * (js/star-world.js): STAR answers from the records first. Every
 * answer is rendered with the DEMO label in the panel — it is a
 * local, rule-based answerer, not an AI model — and it invents
 * nothing: counts come from the generated canonical data modules,
 * session facts from the provenance log, opportunities from the
 * owner's own local records. When the provider key lands, real
 * model replies replace these through the same panel.
 */
import { ENTITY_COUNTS, ENTITY_UNIVERSE } from './entity-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { CRYPTO_WORLD_CONTENTS, EARNINGS_CATEGORIES, TRIBE_PRINCIPALS } from './worlds-data';
import { getProvenanceLog } from './live-data';
import { knowledgeReadSync, provenanceCite, STAR_ACTOR } from './knowledge-layer';
import { requestKnowledgeRead } from './tool-router-registrations';
import { memorySummary } from './bot-memory';
import { contractRegistrySummary } from './contract-registry';
import { EXECUTORS, PARALLEL_POLICY, parallelStatus, runtimeStoreSummary } from './worker-runtime';
import { angelStatus } from './angel-registry';
import { loadAngelStore } from './angel-security';
import { learnedFeed, learningSummary } from './bot-learning';
import { RECALL_BUDGET_NOTE } from './bot-recall';
import { mistakeAlertsSummaryText, unreadMistakeAlertCount } from './mistake-alerts';
import { dexRegistrySummary } from './dex-registry';
import { bridgeRegistrySummary } from './bridge-registry';
import { poolVaultSummary } from './pool-vault-registry';
import { approvalPackageText, loadApprovalPackage } from './approval-packages';
import { swapDeskSummaryText } from './swap-desk';
import { scannerSummaryText } from './opportunity-scanner';
import { loadReplaySummary, replaySummaryText } from './archive-replay';
import { assetUniverseSummary } from './asset-universe';
import { moneyRadarSummaryText } from './money-radar';
import { loadHarvestAssignments, loadHarvestRecords } from './web-harvest';
import { buildQueueSummaryText } from './build-queue';
import { botBrowserSummaryText } from './bot-browser';
import { extensionSearchSummaryText } from './extension-search';
import { getActiveLessons } from './bot-lessons';
import { getJobForPrincipal } from './principal-jobs';
import { answerNetlifyQuestion } from './netlify-knowledge';
import { API_REGISTRY, getNoFallbackEntries, getWiredFallbackEntries } from './api-registry';
import { localHandsSummaryText } from './local-hands';
import { FROM_RECORDS, acquisitionAnswer, agiDistrictAnswer, earningsAnswer, federatedDataAnswer, handsIssueFromChat, harvesterRotationAnswer, rpcFederationAnswer, workspaceWhy } from './star-local-intents';
import { entityAnswer, gapSummary, opportunitySummary } from './star-local-answers';
import {
  ambiguityNote,
  encyclopediaAncestryOf,
  encyclopediaChildrenOf,
  encyclopediaSiblingsOf,
  resolveEncyclopediaTerm,
  searchEncyclopediaTitles,
  starExecutionAsk,
  starKnowledgeIntegritySummary,
  starSecretAsk,
} from './star-knowledge-integrity';
import { worldEngineGraphIntegritySummary } from './world-engine-bridge';

export function answerLocally(raw: string): string | null {
  const q = raw.toLowerCase();
  // Wave 4: execution refusal FIRST, via the shared intent-aware
  // classifier. Previously topic intents ran first ("swap desk
  // execute my swap" got the desk summary, not a refusal) and
  // the substring regex missed transfer/pay/stake/claim/mint/
  // sign while refusing topics. Informational asks ("what is a
  // swap desk", "define staking") are not execution.
  // Wave6: secret solicitation refused first, in its own words —
  // STAR never asks for, holds, or repeats a seed phrase or
  // private key. Asking about secrets stays a topic below.
  if (starSecretAsk(q))
    return 'No — never share a seed phrase, private key, or recovery phrase with STAR or any bot here, and STAR never asks for, holds, or repeats one. Anything that asks for it is not acting for Daniel. Nothing was acted on.';
  if (starExecutionAsk(q))
    return 'I cannot execute that myself — no bot here can. The work the bots do ends at PREPARED on the capability ladder; the EXECUTE rung is the owner\'s own hand at the Swap Desk (Crypto Market screen), where he approves a prepared swap and signs it in his own wallet (DEX only, no KYC — D1/D2) (MONITOR \u2192 ANALYZE \u2192 RECOMMEND \u2192 PREPARE \u2192 OWNER APPROVAL \u2192 EXECUTE). Nothing was acted on.';
  // Wave5: capability questions pass the classifier for an
  // honest disabled answer, not a refusal-as-if-asked.
  if (/(can you execute|do you execute|can star execute|are you able to execute|execution disabled)/.test(q))
    return 'No — execution is disabled by design. I answer from the records (local brain, DEMO-labelled); work ends at PREPARED and execution is the owner\'s own hand. Nothing was acted on.';
  const agiAnswer = agiDistrictAnswer(q);
  if (agiAnswer) return agiAnswer;
  const harvesterAnswer = harvesterRotationAnswer(q);
  if (harvesterAnswer) return harvesterAnswer;
  const acquisitionAns = acquisitionAnswer(q);
  if (acquisitionAns) return acquisitionAns;
  const earningsAns = earningsAnswer(q);
  if (earningsAns) return earningsAns;
  const rpcAnswer = rpcFederationAnswer(q);
  if (rpcAnswer) return rpcAnswer;
  const federatedAnswer = federatedDataAnswer(q);
  if (federatedAnswer) return federatedAnswer;

  if (/(swap desk|prepared swap|swap quote)/.test(q)) {
    return `${FROM_RECORDS}${swapDeskSummaryText()}`;
  }

  if (/(opportunity scanner|top opportunities|best opportunities)/.test(q))
    return scannerSummaryText();


  // W3-6: knowledge integrity depth — same shared audit mobile
  // STAR speaks, read through the Knowledge Layer gate first
  // (the gate remains the only enforcer; a refused read invents
  // no figures). DEMO-labelled by the panel like every local
  // answer; execution refusal above still wins first.
  if (/(knowledge integrity|encyclopedia integrity|integrity audit|dead ends|knowledge gate)/.test(q)) {
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'encyclopedia',
      query: { kind: 'counts' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the knowledge records for an integrity audit — ${res.provenance.note} No figures invented.`;
    }
    return `${FROM_RECORDS}${starKnowledgeIntegritySummary()} ${provenanceCite(res)}.`;
  }

  // Wave 4 parity: define / children, same shared resolver and
  // ambiguity disclosure as mobile (previously null on web),
  // read through the Knowledge Layer gate first.
  const defineAsk = q.match(/^\s*(?:define|definition of)\s+(.+)$/);
  const childrenAsk = q.match(/^\s*(?:children of|drill into|drill|under)\s+(.+)$/);
  if (defineAsk || childrenAsk) {
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'encyclopedia',
      query: { kind: 'counts' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the knowledge records for that — ${res.provenance.note} No figures invented.`;
    }
    const term = (defineAsk ?? childrenAsk)![1].trim();
    const resolved = resolveEncyclopediaTerm(term);
    const hit = resolved.hit;
    if (!hit) {
      return `${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${resolved.term}". ${provenanceCite(res)}.`;
    }
    const amb = ambiguityNote(resolved);
    if (defineAsk) {
      if (!hit.definition.trim()) {
        return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) carries no recorded definition in the frozen records — NO_DATA, not a definition STAR invents.${amb} ${provenanceCite(res)}.`;
      }
      return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED): ${hit.definition.trim()}${amb} ${provenanceCite(res)}.`;
    }
    const children = encyclopediaChildrenOf(hit.id);
    if (children.length === 0) {
      return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has 0 recorded children — a dead end in the frozen records${hit.level === 'SUB_ACTION' ? ' (terminal level, by design)' : ''}. Nothing invented beneath it.${amb} ${provenanceCite(res)}.`;
    }
    const shown = children.slice(0, 8).map((c) => `${c.title} (${c.level})`).join('; ');
    return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has ${children.length} recorded children. First ${Math.min(8, children.length)}: ${shown}.${amb} ${provenanceCite(res)}.`;
  }

  // Wave6 DEMO depth parity: search / ancestry / siblings /
  // World Engine graph / related — mobile searched and answered
  // the frozen snapshot while web returned null for all of
  // these. Same shared resolver + ambiguity disclosure, gate
  // read first, frozen counts never merged with live.
  const searchAsk = q.match(/^\s*(?:search|find|look up)\s+(.+)$/);
  const ancestryAsk = q.match(/^\s*(?:parent of|ancestors of|ancestry of|lineage of|path to)\s+(.+)$/);
  const siblingsAsk = q.match(/^\s*siblings of\s+(.+)$/);
  const relatedAsk = q.match(/^\s*(?:related to|neighbors of|neighbours of)\s+(.+)$/);
  if (searchAsk || ancestryAsk || siblingsAsk) {
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'encyclopedia',
      query: { kind: 'counts' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the knowledge records for that — ${res.provenance.note} No figures invented.`;
    }
    if (searchAsk) {
      const found = searchEncyclopediaTitles(searchAsk[1]);
      if (found.tooBroad) {
        return `${FROM_RECORDS}NO_DATA — "${found.term}" is too broad to search honestly (under 3 characters matches thousands of titles). Refine the term; STAR does not present a first-of-thousands as a result. ${provenanceCite(res)}.`;
      }
      if (found.hits.length === 0) {
        return `${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${found.term}". ${provenanceCite(res)}.`;
      }
      const shown = found.hits.slice(0, 5)
        .map((e) => `${e.title} (${e.level}, UNVERIFIED)`).join('; ');
      const census = Object.entries(found.byLevel)
        .map(([level, n]) => `${n} ${level}`).join(', ');
      const ancestry = encyclopediaAncestryOf(found.hits[0].id);
      const chain = ancestry.chain.length > 1
        ? ` Ancestry of "${found.hits[0].title}": ${ancestry.chain.map((c) => c.title).join(' \u2192 ')}${ancestry.unresolvedParent ? ` (parent "${ancestry.unresolvedParent}" unresolved — reported, not guessed)` : ''}.`
        : '';
      return `${FROM_RECORDS}${found.hits.length} matching record(s) (${census}). First ${Math.min(5, found.hits.length)}: ${shown}.${chain} ${provenanceCite(res)}.`;
    }
    const term = (ancestryAsk ?? siblingsAsk)![1].trim();
    const resolved = resolveEncyclopediaTerm(term);
    const hit = resolved.hit;
    if (!hit) {
      return `${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${resolved.term}". ${provenanceCite(res)}.`;
    }
    const amb = ambiguityNote(resolved);
    if (ancestryAsk) {
      const ancestry = encyclopediaAncestryOf(hit.id);
      if (ancestry.chain.length <= 1) {
        return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) is a root record — no recorded parent above it.${amb} ${provenanceCite(res)}.`;
      }
      return `${FROM_RECORDS}ancestry of "${hit.title}" (${hit.level}, UNVERIFIED), root first: ${ancestry.chain.map((c) => `${c.title} (${c.level})`).join(' \u2192 ')}${ancestry.unresolvedParent ? ` (parent "${ancestry.unresolvedParent}" unresolved — reported, not guessed)` : ''}.${amb} ${provenanceCite(res)}.`;
    }
    const siblings = encyclopediaSiblingsOf(hit.id);
    if (siblings.length === 0) {
      return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has 0 recorded siblings${hit.parent ? '' : ' — a family root has no recorded siblings'}. Nothing invented beside it.${amb} ${provenanceCite(res)}.`;
    }
    const shown = siblings.slice(0, 8)
      .map((s) => `${s.title} (${s.level})`).join('; ');
    return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has ${siblings.length} recorded sibling(s). First ${Math.min(8, siblings.length)}: ${shown}.${amb} ${provenanceCite(res)}.`;
  }

  if (relatedAsk) {
    const resolved = resolveEncyclopediaTerm(relatedAsk[1].trim());
    const hit = resolved.hit;
    if (!hit) {
      return `${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${resolved.term}", so no World Engine neighbors can be listed.`;
    }
    requestKnowledgeRead(STAR_ACTOR, 'worldEngine', 'world engine related');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'worldEngine',
      query: { kind: 'related', id: hit.id },
      by: 'star',
    });
    const amb = ambiguityNote(resolved);
    if (res.result === 'NO_DATA' || !res.record) {
      return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has no node in the frozen World Engine run — actions and sub-actions sit outside that run, and no neighbors are invented for it.${amb} ${res.provenance.note}`;
    }
    if (res.result !== 'OK' && res.result !== 'EMPTY') {
      return `${FROM_RECORDS}I cannot read the World Engine graph for that — ${res.provenance.note} No neighbors invented.`;
    }
    const related = res.record as {
      neighbors: { label: string; kind: string | null; type: string; direction: string }[];
    };
    if (related.neighbors.length === 0) {
      return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) is an isolated node in the frozen World Engine run — 0 recorded neighbors (depth 1).${amb} ${provenanceCite(res)}.`;
    }
    const shown = related.neighbors.slice(0, 8)
      .map((n) => `${n.label} (${n.type}, ${n.direction})`).join('; ');
    return `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has ${related.neighbors.length} direct neighbor(s) in the frozen World Engine run (depth 1). First ${Math.min(8, related.neighbors.length)}: ${shown}.${amb} ${provenanceCite(res)}.`;
  }

  if (/(world engine|graph integrity|nodes and edges|isolated nodes|connected components)/.test(q)) {
    requestKnowledgeRead(STAR_ACTOR, 'worldEngine', 'world engine stats');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'worldEngine',
      query: { kind: 'stats' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the World Engine records — ${res.provenance.note} No figures invented.`;
    }
    return `${FROM_RECORDS}${worldEngineGraphIntegritySummary()} ${provenanceCite(res)}.`;
  }

  if (/(money radar|capital flow|money move|what's happening|what is happening|radar)/.test(q))
    return moneyRadarSummaryText();

  if (/opportunit/.test(q)) return opportunitySummary();

  if (/(gap|missing|incomplete|not built|what's missing|what is missing)/.test(q)) return gapSummary();

  if (/(contract registry|discovered contracts|contract discovery)/.test(q)) {
    const reg = contractRegistrySummary();
    if (reg.total === 0) {
      return `${FROM_RECORDS}the Contract Discovery Registry is empty — no contracts recorded yet. Check one in Bot Operations (keyless Blockscout read) or say "run an explorer check" and the EIGEN anchor lands there with its evidence. Entries are discovery evidence for the owner's gate: not canonical entities, not verified truth, never execution authority.`;
    }
    return `${FROM_RECORDS}the Contract Discovery Registry holds ${reg.total} contract(s), ${reg.verified} with explorer-verified source. Latest: ${reg.latest?.name ?? 'unnamed'} on ${reg.latest?.network} (${reg.latest?.role}), checked ${reg.latest ? new Date(reg.latest.checkedAt).toLocaleString() : ''} via ${reg.latest?.checkedBy}. Entries are evidence for the owner's gate — verification is evidence, not a truth promotion.`;
  }
  if (/(dex registry|dexes|relationship cand|classification|classified)/.test(q)) {
    const s = dexRegistrySummary();
    if (s.dexCount === 0) {
      return `${FROM_RECORDS}the DEX Registry is empty — no DEX scan has run yet. Say "run a dex scan" and the runtime classifies the DefiLlama protocol index, places every DEX-class entry here as an UNVERIFIED candidate, and derives deployed_on / native-token relationship candidates. Classification is deterministic from the source's own category; placement follows the universal class matrix; only the owner's gate promotes a candidate.`;
    }
    return `${FROM_RECORDS}the DEX Registry holds ${s.dexCount} DEX candidate(s) across ${s.chainsCovered} chains, with ${s.relCount} relationship candidate(s) (deployed_on, has_native_token). All are UNVERIFIED candidates from DefiLlama Protocols — coverage is counted only from evidence each record carries (website, GitHub, chains, token contract), and the remaining checklist dimensions read ABSENT. Only the owner's gate promotes.`;
  }
  if (/(bridge registry|bridges|bridge scan)/.test(q)) {
    const s = bridgeRegistrySummary();
    if (s.bridgeCount === 0) {
      return `${FROM_RECORDS}the Bridge Registry is empty — no bridge scan has run yet. Say "run a bridge scan" and the runtime classifies the DefiLlama protocol index and places every BRIDGE-class entry here as an UNVERIFIED candidate with its chain span. Only the owner's gate promotes a candidate.`;
    }
    return `${FROM_RECORDS}the Bridge Registry holds ${s.bridgeCount} bridge candidate(s) spanning ${s.chainsCovered} chains in total. All are UNVERIFIED candidates from DefiLlama Protocols — a bridge's placement evidence is its chain span, carried by deployed_on relationship candidates. Only the owner's gate promotes.`;
  }
  if (/(pool registry|vault registry|pool \+ vault|pools and vaults)/.test(q)) {
    const s = poolVaultSummary();
    if (s.poolCount === 0 && s.vaultCount === 0) {
      return `${FROM_RECORDS}the Pool and Vault Registries are empty — no pool + vault scan has run yet. Say "run a pool scan" and the runtime classifies the DefiLlama protocol index and places POOL-class and VAULT-class entries into their own registries as UNVERIFIED candidates. Only the owner's gate promotes a candidate.`;
    }
    return `${FROM_RECORDS}the Pool Registry holds ${s.poolCount} candidate(s) and the Vault Registry ${s.vaultCount}, across ${s.chainsCovered} chains in total. Two separate stores — a pool is not a vault. All UNVERIFIED candidates from DefiLlama Protocols; only the owner's gate promotes.`;
  }
  if (/(approval package)/.test(q)) {
    const pkg = loadApprovalPackage();
    if (!pkg) {
      return `${FROM_RECORDS}no approval package has been generated yet. Say "run an approval package" and I assemble every placed candidate — DEX, Bridge, Pool, Vault registries plus the relationship candidates — into one package for Daniel's review. Generating it promotes nothing; the gate is Daniel's alone.`;
    }
    return `${FROM_RECORDS}${approvalPackageText(pkg)}`;
  }
  if (/(archive replay|replay)/.test(q)) {
    const s = loadReplaySummary();
    if (!s) {
      return `${FROM_RECORDS}the archive has not been replayed yet. Say "run a replay" and I re-derive what the Raw Archive's excerpts can prove — no network, nothing canonical written. Excerpts are capped at 1,500 chars, so replay is partial by design and says so.`;
    }
    return `${FROM_RECORDS}${replaySummaryText(s)}`;
  }

  if (/(asset universe|tier 1|tier one|which assets|asset tiers)/.test(q)) {
    const s = assetUniverseSummary();
    return `${FROM_RECORDS}the Asset Universe holds ${s.total} tiered candidate assets across ${s.tierCounts.length} tier families (Tiers 1–10: natives, stablecoins, wrapped, DEX governance, lending, liquid staking, restaking, yield trading, infrastructure, RWA, AI, DePIN). ${s.withContract} carry verified contract evidence from the catalogue (2+ independent sources); ${s.awaitingContract} read CONTRACT UNKNOWN — discovery tasks, never guesses. It is a curated candidate set by design, not an ingestion of every listed coin.`;
  }

  if (/(bot memory|bots remember|bot-memory|memory engine)/.test(q)) {
    const mem = memorySummary();
    if (mem.totalRetained === 0)
      return `${FROM_RECORDS}the Bot Memory layer is built and governed — provenance on every record, truth states kept for life, corrections and owner-only deletion — and it is EMPTY. It ships empty by design: no seeding, no automatic capture. Its first producer is the worker runtime — one record per completed run — and no run has completed yet.`;
    return `${FROM_RECORDS}Bot Memory holds ${mem.total} active records (${mem.totalRetained} retained including ${mem.supersededCount} superseded and ${mem.deletedCount} deleted tombstones). Active truth states: ${mem.byTruthState.UNVERIFIED ?? 0} UNVERIFIED, ${mem.byTruthState.REJECTED ?? 0} REJECTED, ${mem.staleCount} stale by their review dates. Nothing in it is VERIFIED — this layer cannot write VERIFIED at all.`;
  }

  if (/(what have the bots run|completed runs|runs completed|what did the runtime|what has the runtime|bot work done|runs done)/.test(q)) {
    const s = runtimeStoreSummary();
    if (s.recorded === 0)
      return `${FROM_RECORDS}the worker runtime has no recorded runs yet. Record a task with a runtime executor in Bot Operations and press RUN — or tell me "run a price check" and I will record and run it myself.`;
    const latest = s.latestCompleted
      .map((r) => `"${r.title}" — ${r.evidence.slice(0, 160)}`)
      .join(' · ');
    return `${FROM_RECORDS}the runtime has ${s.recorded} recorded run(s): ${s.completed} completed, ${s.failed} failed.${latest ? ` Latest completed: ${latest}.` : ''} Every completed run also wrote its Bot Memory record. The full record lives in Bot Operations.`;
  }

  if (/(worker runtime|the runtime|executors|what can the bots do|bots do for real|are the bots active|bots working)/.test(q)) {
    const s = runtimeStoreSummary();
    return `${FROM_RECORDS}the worker runtime is an in-page engine: it executes recorded tasks for real, but only while this app page is open — a closed page runs nothing, and a remote always-on runtime does not exist (NOT_CONNECTED). It has ${EXECUTORS.length} executors: ${EXECUTORS.map((e) => e.label).join(', ')}. Runs start from Bot Operations (RUN, RUN ALL, or auto-dispatch) or from me — say "run a price check". All-time: ${s.completed} completed of ${s.recorded} recorded. It does research and checks only: it signs nothing, sends nothing, and moves no funds.`;
  }

  const why = workspaceWhy(q);
  if (why) return why;

  if (/(workspace)/.test(q)) {
    const rows = Object.values(WORKSPACE_COVERAGE);
    const primary = rows.reduce((n, w) => n + w.majors.length, 0);
    const secondary = rows.reduce((n, w) => n + w.secondaryMajors.length, 0);
    return `${FROM_RECORDS}${rows.length} crypto workspaces are registered, carrying ${primary} primary and ${secondary} secondary links into the 60-major backbone — every link resolves against the frozen canonical data. Workspaces with no recorded majors are gated seats; no activity is invented for them.`;
  }

  const perEntity = entityAnswer(q);
  if (perEntity) return perEntity;

  if (/(entit|protocol|network|chain|asset)/.test(q)) {
    const names = ENTITY_UNIVERSE.slice(0, 6).map((e) => e.title).join(', ');
    return `${FROM_RECORDS}the Entity Universe holds ${ENTITY_COUNTS.total} entities — ${ENTITY_COUNTS.chains} networks, ${ENTITY_COUNTS.assets} assets, ${ENTITY_COUNTS.protocols} protocols (for example ${names}). Every one is UNVERIFIED: import and freeze are not verification.`;
  }

  if (/(encyclopedia|backbone|canonical|activit|how many|records)/.test(q)) {
    // Tool Router (Step 4, advisory only): the read is requested
    // through the router first (K4 + K1) and the decision logged;
    // the KL gate below remains the ONLY enforcer — the read
    // proceeds regardless of the router decision (the tools are
    // ungranted, so the router currently denies not-enabled).
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'encyclopedia',
      query: { kind: 'counts' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the encyclopedia counts — ${res.provenance.note} No figures invented.`;
    }
    const c = res.record as {
      total: number;
      families: number;
      majors: number;
      types: number;
      strategies: number;
      actions: number;
      subActions: number;
    };
    return `${FROM_RECORDS}the encyclopedia holds ${c.total} activity records — ${c.families} families, ${c.majors} major activities (the canonical 60 backbone), ${c.types} types, ${c.strategies} strategies, ${c.actions} actions, and ${c.subActions} sub-actions. DEX and CEX World has ${CRYPTO_WORLD_CONTENTS.length} canonical contents and Earnings World ${EARNINGS_CATEGORIES.length} categories. All records are UNVERIFIED. ${provenanceCite(res)}.`;
  }

  if (/(ready to build|build queue|build list|what.*build|builds ready|prepared to build)/.test(q))
    return buildQueueSummaryText();

  if (/(bot browser|browser session|github browser|bots.*github|github.*bot)/.test(q))
    return botBrowserSummaryText();

  // v250 part 2 — extension search: STAR answers from the real
  // recorded state (NOT_SUPPORTED_IN_APP_BROWSER, real store
  // search, desktop install path) — never an invented listing
  // or install state. Placed beside the bot-browser route; the
  // generic /(bot|tribe|...)/ branch below must not swallow it.
  if (/(extension|chrome web store|firefox add-ons|firefox addons)/.test(q))
    return extensionSearchSummaryText();

  // v248 part 2 — Local Hands. The issue branch comes first so
  // "open X on my phone" queues a command instead of answering
  // the capability question; the capability branch answers "can
  // you control my device" from the real state.
  const handsIssued = handsIssueFromChat(q);
  if (handsIssued) return handsIssued;

  if (/(control my|control the|control this|take over my|local hands|hands.*device|can you.*device|operate my)/.test(q))
    return localHandsSummaryText();

  // v247 direction #7 — the Angels, active on security/alert work
  // in their own registry (never Tribe members). Status is derived
  // from real alert work: ACTIVE only while holding open assigned
  // alerts, otherwise STANDBY. All seven Angels are approved
  // (owner ruling Dec 14, 2026).
  if (/(angel|michael|gabriel|raphael|uriel|raguel|sariel|remiel)/.test(q)) {
    const s = angelStatus(loadAngelStore().alerts);
    const lines = s.angels
      .map((a) => `${a.name} — ${a.status}${a.status === 'ACTIVE' ? ` (${a.openAlertCount} open alert${a.openAlertCount === 1 ? '' : 's'})` : ''}: ${a.role}`)
      .join('; ');
    return `${FROM_RECORDS}the 7 Angels are approved for security/alert work alongside the Tribe, in their own registry — never Tribe members. Derived from recorded alerts: ${s.active} ACTIVE (holding open alert work), ${s.standby} STANDBY. Approval is not activity. ${lines}. See them on Bot Operations under ANGELS.`;
  }

  // v247 direction #10 — mistake alerts: the owner is notified on
  // ANY mistake, right away. Placed BEFORE the lessons branch
  // (which also matches /mistake/) so an alert question gets the
  // alert answer, not the lessons list.
  if (/(mistake alert|any mistakes|mistakes made|alert me|notified|notify me|mistake alerts)/.test(q)) {
    const n = unreadMistakeAlertCount();
    const s = mistakeAlertsSummaryText();
    return `${FROM_RECORDS}mistake alerts: ${s}. ${n === 0 ? 'No unread mistake alerts — nothing has gone wrong that needs your attention.' : `${n} unread alert(s) — see them on Bot Operations under MISTAKE ALERTS.`} Alerts are delivered in-app only — no SMS or email provider is wired, so no text or email is sent; outbound SMS/email delivery is a designed follow-on.`;
  }

  // v247 direction #8 — web-source learning: the harvest feeding
  // Bot Memory, and relevance-ranked recall over everything the
  // bots remember. Placed before the lessons branch (which also
  // matches /learn/).
  if (/(what.*learned from|learned from the web|web.*learn|bot intelligence|super intelligent|what did the bots learn)/.test(q)) {
    const s = learningSummary();
    const feed = learnedFeed().slice(0, 3);
    return `${FROM_RECORDS}the bots learn from web sources continuously: ${s.learned} harvest record(s) learned into Bot Memory as UNVERIFIED research evidence, ${s.skipped} skipped as ambiguous or excluded, ${s.pending} unlearned OK record(s) pending. Learning runs after every harvest. ${feed.length > 0 ? `Latest learned: ${feed.map((f) => `"${f.subject}"`).join('; ')}.` : 'Nothing learned yet — run the harvest from Bot Operations.'} Learned records stay UNVERIFIED; unknown stays UNKNOWN.`;
  }

  // v247 direction #8 — remembering everything, recalled by
  // relevance: the most relevant records for the question, not
  // literally everything at once (bounded by storage and context).
  if (/(remember|recall|what do you remember|do you remember)/.test(q)) {
    requestKnowledgeRead(STAR_ACTOR, 'search', 'search recall');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'search',
      query: { kind: 'recall', q: raw, budget: 5 },
      by: 'star',
    });
    if (res.result === 'NO_DATA') {
      return `${FROM_RECORDS}I remember nothing matching that — Bot Memory, lessons, project knowledge and open tasks hold no record with those words. ${RECALL_BUDGET_NOTE}`;
    }
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read what the bots remember — ${res.provenance.note} Nothing invented.`;
    }
    const items = res.record as { title: string; source: string; why: string }[];
    return `${FROM_RECORDS}from what the bots remember, the most relevant records for that question: ${items.map((r) => `"${r.title}" (${r.source}) — ${r.why}`).join('; ')}. ${RECALL_BUDGET_NOTE} ${provenanceCite(res)}.`;
  }

  // v247 direction #7 — conditional parallel: all 12 principals
  // run at once ONLY IF THE WORK NEEDS IT; otherwise rotation.
  if (/(parallel|all 12|run at once|rotation|run in parallel)/.test(q)) {
    const s = parallelStatus();
    return `${FROM_RECORDS}execution mode is ${s.mode} — ${s.reason} The rule: ${PARALLEL_POLICY}`;
  }

  if (/(lesson|what.*learn|mistake|learned from)/.test(q)) {
    const lessons = getActiveLessons();
    if (lessons.length === 0)
      return `${FROM_RECORDS}no lessons recorded yet — the lessons store fills when a run fails or a mistake is recorded with its fix. The runtime consults active lessons before every executor run.`;
    return `${FROM_RECORDS}the team has ${lessons.length} active lesson(s) it consults before every run: ${lessons.slice(0, 5).map((l) => `${l.title} — fix: ${l.fix} (changed: ${l.changedWhat})`).join('; ')}. See them all on Bot Operations under LESSONS.`;
  }

  if (/(job|role)/.test(q)) {
    const hit = TRIBE_PRINCIPALS.find((p) => q.includes(p.displayName.toLowerCase()));
    if (hit) {
      const job = getJobForPrincipal(hit.id);
      if (job)
        return `${FROM_RECORDS}${job.principal}'s job: ${job.job} Role: ${job.role ?? 'UNASSIGNED'} — ${job.roleNote} Does: ${job.whatItDoes.join('; ')} Never: ${job.neverDoes.slice(0, 2).join('; ')} APIs: ${job.apis.join(', ') || 'none named'}. Limits: ${job.limits.slice(0, 2).join('; ')}`;
    }
  }

  if (/(netlify|deploy|hosted|hosting)/.test(q)) {
    const a = answerNetlifyQuestion(raw);
    if (a) return `${FROM_RECORDS}${a}`;
  }

  if (/(api registry|which apis|what apis|fallback|monthly limit)/.test(q)) {
    const wired = getWiredFallbackEntries();
    const nofb = getNoFallbackEntries();
    return `${FROM_RECORDS}the API Registry holds ${API_REGISTRY.length} entries — ${API_REGISTRY.filter((e) => e.keyStatus === 'CONFIGURED').length} keyed + configured, the rest keyless or not configured. ${wired.length} entries carry a wired fallback chain (price chain, swap quotes, geocode, STAR: OpenRouter → Claude → Gemini); ${nofb.length} have NO fallback and say so. Usage is UNKNOWN everywhere — the app has no metering. Monthly limits are sourced only where a provider states one (LocationIQ 5,000/month, conservative). See the full list on Bot Operations under API REGISTRY.`;
  }

  if (/(project knowledge|gmail|google drive|drive feed|project feed)/.test(q)) {
    requestKnowledgeRead(STAR_ACTOR, 'search', 'search project knowledge');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'search',
      query: { kind: 'projectKnowledge' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `${FROM_RECORDS}I cannot read the project-knowledge feed — ${res.provenance.note} Nothing invented.`;
    }
    const s = res.record as {
      total: number;
      active: number;
      byKind: Record<string, number>;
      skippedCount: number;
      recent: { title: string; kind: string; source: string }[];
    };
    if (s.total === 0)
      return `${FROM_RECORDS}the project-knowledge feed is empty — no distilled Gmail/Drive records yet.`;
    const kinds = Object.entries(s.byKind)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => `${n} ${k}`)
      .join(', ');
    return `${FROM_RECORDS}the project-knowledge feed holds ${s.active} active distilled record(s) (${kinds}) from Gmail, Drive, the repo, and builds — distilled summaries with a source reference, never raw inbox or Drive access. ${s.skippedCount} source(s) were left out as ambiguous or excluded. Latest: ${s.recent.slice(0, 3).map((r) => `${r.title} (${r.kind}, ${r.source})`).join('; ')}. ${provenanceCite(res)}.`;
  }

  if (/(harvest|scout)/.test(q)) {
    const recs = loadHarvestRecords();
    const asg = loadHarvestAssignments();
    const ok = recs.filter((r) => r.status === 'OK').length;
    const active = asg.filter((a) => a.active).length;
    if (recs.length === 0)
      return `${FROM_RECORDS}the Tribe web harvest has ${active} active scout assignment(s) of ${asg.length} and no records yet — run it from Bot Operations (RUN HARVEST NOW, or leave AUTO-HARVEST on while the page stays open). Excerpts are RAW and UNVERIFIED; they become work only when Daniel turns one into a task.`;
    const latest = recs.reduce((a, b) => (b.fetchedAt > a.fetchedAt ? b : a), recs[0]);
    return `${FROM_RECORDS}the Tribe web harvest holds ${recs.length} record(s) (${ok} OK, ${recs.length - ok} failed) from ${active} active scout assignment(s) of ${asg.length}. Latest: ${latest.principalName} · ${latest.sourceName} (${latest.status}). Excerpts are RAW and UNVERIFIED — they do not enter the encyclopedia or any live figure; a record becomes a Research task from its MAKE TASK button in Bot Operations.`;
  }

  if (/(bot|tribe|worker|principal)/.test(q))
    return `${FROM_RECORDS}the bot system is STAR above 12 persistent Tribe principals (${TRIBE_PRINCIPALS.map((p) => p.displayName).join(', ')}) with task workers beneath them. The in-page worker runtime executes recorded tasks for real while this page is open; a remote always-on runtime does not exist (NOT_CONNECTED). Work ends at PREPARED — execution is the owner's hand only.`;

  if (/(live|price|provenance|source|fresh)/.test(q)) {
    const log = getProvenanceLog();
    if (log.length === 0)
      return 'No live observations have been served this session yet — open the Crypto Market or DEX and CEX World screens and the governed feeds (CoinGecko \u2192 Coinbase \u2192 CoinPaprika for prices; DefiLlama for yields) record their provenance here. Nothing is claimed before it is observed.';
    const latest = log.slice(0, 3).map((r) => `${r.label} via ${r.source} (${r.status})`).join('; ');
    return `${FROM_RECORDS}${log.length} governed observations this session. Latest: ${latest}. Every figure carries its source, status and fetch time — stale data is labelled STALE, never passed off as current.`;
  }

  if (/(who are you|your name|what are you|star)/.test(q))
    return 'I am STAR, the platform\u2019s persistent assistant, sitting above the 12 Tribe principals. Right now you are hearing my local brain — deterministic answers from the platform\u2019s own records, labelled DEMO. My live model replies come through the gateway when the provider answers; when it cannot be reached, I answer from the records instead. Either way, I execute nothing: execution is disabled by design.';

  if (/(status|health|how is|overview)/.test(q)) {
    const log = getProvenanceLog();
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
    const counts = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'encyclopedia',
      query: { kind: 'counts' },
      by: 'star',
    });
    const encyclopediaLine =
      counts.result === 'OK' && counts.record
        ? `${(counts.record as { total: number }).total} encyclopedia records`
        : `encyclopedia records unreadable — ${counts.provenance.note}`;
    return `${FROM_RECORDS}${encyclopediaLine}, ${ENTITY_COUNTS.total} entities (all UNVERIFIED), ${Object.keys(WORKSPACE_COVERAGE).length} workspaces, ${log.length} live observations this session, workers 0 active / NOT_CONNECTED, execution DISABLED. Health is never claimed beyond what was actually observed.`;
  }

  if (/(help|what can you|topics)/.test(q))
    return 'Ask me about: the encyclopedia and the 60 backbone, entities and protocols, workspaces, opportunities, knowledge gaps, the bots and Tribes, live data and provenance, or platform status. I answer from the records; anything else waits for my full brain (the Netlify key step).';

  return null;
}
