import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { CRYPTO_WORLD_CONTENTS, EARNINGS_CATEGORIES } from './worlds-data';
import { DISPLAY_CURRENCIES } from './currencies';
import { ENTITY_COUNTS } from './entity-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { knowledgeReadSync, provenanceCite, STAR_ACTOR } from './knowledge-layer';
import { requestKnowledgeRead } from './tool-router-registrations';
import { gapData } from './star-local-answers';
import { memorySummary } from './bot-memory';
import { EXECUTORS, parallelStatus, PARALLEL_POLICY } from './worker-runtime';
import { angelStatus } from './angel-registry';
import { APPROVED_ANGELS } from './principal-registry';
import { loadAngelStore, starSecuritySummary } from './angel-security';
import { learningSummary } from './bot-learning';
import { mistakeAlertsSummaryText } from './mistake-alerts';
import { moneyRadarSummary } from './money-radar';
import { swapDeskSummary } from './swap-desk';
import { loadHarvestAssignments, loadHarvestRecords } from './web-harvest';
import { buildQueueSummary } from './build-queue';
import { botBrowserSummary } from './bot-browser';
import { extensionSearchSummary } from './extension-search';
import { getActiveLessons } from './bot-lessons';
import { API_REGISTRY, getWiredFallbackEntries } from './api-registry';
import {
  NETLIFY_ENV_VAR_NAMES,
  NETLIFY_GATEWAY_ACTIONS,
  NETLIFY_PREVIEW_LABEL,
  NETLIFY_PREVIEW_URL,
  NETLIFY_PRODUCTION_BRANCH,
  NETLIFY_PRODUCTION_COMMIT,
  NETLIFY_PRODUCTION_COMMIT_DATE,
  NETLIFY_SITE_NAME,
  NETLIFY_TEAM,
} from './netlify-knowledge';
import { handsSummary, loadHandsDevices } from './local-hands';

/* STAR's grounding context — the platform snapshot STAR answers
 * from. Everything here is derived from the app's own data modules
 * at runtime (counts are computed, not typed) — including the
 * World Engine figures, which since v158 are the canonical
 * engine's own output over the frozen canonical records, exactly
 * as the DEX and CEX World screen displays them. STAR is instructed
 * to treat anything not in this snapshot as unknown rather than
 * invent it — the same truth discipline the whole platform runs
 * on. Refreshed 2026-11-23 (v148) for the backbone/entity/
 * coverage/gaps surfaces and the owner opportunity intake. */

function ownerOpportunityCount(): number {
  try {
    const raw = localStorage.getItem('mti6_opportunities_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

// v242 — the Tribe web harvest in STAR's grounding context, so the
// coordinator can see what the scouts gathered and say what to do
// with it. Excerpts are RAW and UNVERIFIED by design.
function harvestLine(): string {
  try {
    const recs = loadHarvestRecords();
    const asg = loadHarvestAssignments();
    const ok = recs.filter((r) => r.status === 'OK').length;
    const active = asg.filter((a) => a.active).length;
    return `${recs.length} harvested record(s) (${ok} OK, ${recs.length - ok} failed) from ${active} active scout assignment(s) of ${asg.length}`;
  } catch {
    return 'no harvest records recorded';
  }
}

// v243 — the BUILDER track in STAR's grounding context: what the
// team prepared for Muse to build. Research/spec/verification
// only — the bots write no code; Muse implements in the clone.
function buildQueueLine(): string {
  try {
    const s = buildQueueSummary();
    if (s.total === 0) return 'the Build Queue is empty — no build work prepared yet';
    return `${s.total} build item(s) (${s.prepared} PREPARED, ${s.implemented} IMPLEMENTED, ${s.superseded} SUPERSEDED)${s.readyTitles.length > 0 ? ` — ready to build: ${s.readyTitles.join('; ')}` : ''}`;
  } catch {
    return 'build queue unreadable this session';
  }
}

// v248 part 2 — Local Hands: the on-device companion that taps,
// types, opens apps, and changes settings. Web brain + local
// hands: you think and issue commands; the companion on the device
// executes them. A web page cannot reach outside the browser
// sandbox. Commands queue PENDING and need the owner's explicit
// per-action approval; the scope allowlist starts empty.
function handsLine(): string {
  try {
    const s = handsSummary();
    const devices = loadHandsDevices();
    const stateLine =
      s.devices === 0
        ? 'no device has a local-hands companion yet — every device reads NOT_INSTALLED until the companion is installed on it and its permissions are granted there'
        : devices.map((d) => `${d.label} (${d.platform}): ${d.state} (owner-attested)`).join('; ');
    return `local hands: ${stateLine}; ${s.ready} of ${s.devices} device(s) READY; scope allowlist holds ${s.scopeEntries} entries (starts empty — you can touch nothing until the owner adds it); command queue: ${s.pending} pending approval, ${s.executed} handed off to a companion, ${s.refused} refused. You issue device commands from chat only into the PENDING queue ("open X on my phone") — nothing executes without the owner's per-action approval tap in Settings > Devices, and an approved command is handed to the companion on the device; only the companion's own report proves the device acted`;
  } catch {
    return 'local hands unreadable this session';
  }
}

// v245 — the BOT BROWSER session in STAR's grounding context:
// a governed in-app browser session for GitHub build work.
// Daniel signs in once; bots act only on approved build items;
// the bot never acts inside GitHub — pages open in a new tab
// for Daniel to perform and verify. No commit/push action exists.
function botBrowserLine(): string {
  try {
    const s = botBrowserSummary();
    const state =
      s.state === 'SIGNED_IN'
        ? 'SIGNED IN — owner-confirmed in this browser (the app cannot verify a GitHub sign-in itself)'
        : 'NOT SIGNED IN — Daniel has not signed in to GitHub in the app yet';
    return `session ${state}; scope github.com, this repo, development branch only; ${s.approved} build item(s) approved for browser work; log holds ${s.logCount} action(s) (${s.opened} opened for the owner, ${s.refused} refused)`;
  } catch {
    return 'bot browser session unreadable this session';
  }
}

// v249 part 2 — extension search: search the real extension
// stores from the app. The app's browser cannot install or run
// extensions — it is a web page, not a desktop browser; install
// happens in desktop Chrome/Firefox via the store link.
function extensionSearchLine(): string {
  try {
    const s = extensionSearchSummary();
    const last = s.lastSearch
      ? `; latest recorded search "${s.lastSearch.query}" on ${s.lastSearch.store === 'CHROME_WEB_STORE' ? 'Chrome Web Store' : 'Firefox Add-ons'}`
      : '; no searches recorded yet';
    return `state ${s.state} — the app's browser cannot install or run extensions; a search opens the real Chrome Web Store or Firefox Add-ons page in a new tab and the owner installs in desktop Chrome or Firefox from there; ${s.historyCount} search(es) recorded${last}`;
  } catch {
    return 'extension search unreadable this session';
  }
}

// v247 — lessons the team learned from mistakes; the runtime
// consults active lessons before every executor run.
function lessonsLine(): string {
  try {
    const lessons = getActiveLessons();
    if (lessons.length === 0) return 'no lessons recorded yet';
    return `${lessons.length} active lesson(s) — latest: ${lessons.slice(0, 3).map((l) => l.title).join('; ')}`;
  } catch {
    return 'lessons unreadable this session';
  }
}

// v247 — the API Registry: every API the platform needs, per bot,
// with fallback chains and monthly limits.
function registryLine(): string {
  try {
    const total = API_REGISTRY.length;
    const configured = API_REGISTRY.filter((e) => e.keyStatus === 'CONFIGURED').length;
    const wired = getWiredFallbackEntries().length;
    return `${total} registered API(s) (${configured} keyed + configured); ${wired} entries carry a wired fallback chain; usage is UNKNOWN everywhere (no metering in the app); monthly limits are sourced only where a provider states one (LocationIQ 5,000/month, conservative)`;
  } catch {
    return 'API registry unreadable this session';
  }
}

// v247 — Netlify knowledge: site, preview vs production, gateway,
// env vars by name only. No Netlify API token exists.
function netlifyLine(): string {
  return `site ${NETLIFY_SITE_NAME} (${NETLIFY_TEAM}); production ${NETLIFY_PRODUCTION_BRANCH} @ ${NETLIFY_PRODUCTION_COMMIT} (${NETLIFY_PRODUCTION_COMMIT_DATE}); development lives as ${NETLIFY_PREVIEW_LABEL} at ${NETLIFY_PREVIEW_URL}; the gateway carries ${NETLIFY_GATEWAY_ACTIONS.length} actions; ${NETLIFY_ENV_VAR_NAMES.length} env vars by name (never values); no Netlify API token, so no live deploy log`;
}

// v247 — the Angels active on security/alert work (all seven
// approved Dec 14, 2026). Status is derived from
// real alert work — ACTIVE only while holding open assigned alerts.
function angelsLine(): string {
  try {
    const store = loadAngelStore();
    const s = angelStatus(store.alerts);
    const active = s.angels.filter((v) => v.status === 'ACTIVE');
    return `${APPROVED_ANGELS.length} approved Angels (${APPROVED_ANGELS.join(', ')}); ${s.active} ACTIVE on open alert work (${active.map((v) => `${v.name}: ${v.openAlertCount} open`).join(', ') || 'none'}), ${s.standby} STANDBY. Security posture: ${starSecuritySummary(store.alerts).line}`;
  } catch {
    return 'Angels unreadable this session';
  }
}

// v247 — parallel policy: all 12 principals run at once ONLY IF
// THE WORK NEEDS IT; otherwise the queue runs in rotation.
function parallelLine(): string {
  try {
    const s = parallelStatus();
    return `execution mode ${s.mode} — ${s.reason} (${PARALLEL_POLICY})`;
  } catch {
    return 'parallel policy unreadable this session';
  }
}

// v247 — web-source learning: the harvest feeding Bot Memory.
function learningLine(): string {
  try {
    const s = learningSummary();
    return `${s.learned} harvest record(s) learned into Bot Memory (UNVERIFIED research evidence), ${s.skipped} skipped as ambiguous or excluded, ${s.pending} unlearned OK record(s) pending; learning runs after every harvest`;
  } catch {
    return 'learning unreadable this session';
  }
}

// v247 — mistake alerts: the owner is notified on ANY mistake.
function mistakeAlertsLine(): string {
  try {
    return mistakeAlertsSummaryText();
  } catch {
    return 'mistake alerts unreadable this session';
  }
}

// v247 — the distilled Gmail/Drive project-knowledge feed.
// Read through the Knowledge Layer as actor 'star', so the
// snapshot carries the feed's provenance with it.
function projectKnowledgeLine(): string {
  try {
    // Tool Router (Step 4, advisory only): the read is requested
    // through the router first (K4 + K3) and the decision logged;
    // the KL gate below remains the ONLY enforcer.
    requestKnowledgeRead(STAR_ACTOR, 'search', 'search project knowledge');
    const res = knowledgeReadSync({
      actor: STAR_ACTOR,
      domain: 'search',
      query: { kind: 'projectKnowledge' },
      by: 'star',
    });
    if (res.result !== 'OK' || !res.record) {
      return `project knowledge unreadable — ${res.provenance.note}`;
    }
    const s = res.record as {
      total: number;
      active: number;
      byKind: Record<string, number>;
      skippedCount: number;
    };
    if (s.total === 0) return 'the project-knowledge feed is empty';
    return `${s.active} active distilled record(s) (${s.byKind.HANDOFF ?? 0} handoffs, ${s.byKind.DIRECTIVE ?? 0} directives, ${s.byKind.KEY_NOTICE ?? 0} key notices, ${s.byKind.DEPLOY_NOTICE ?? 0} deploy notices, ${s.byKind.PAPER ?? 0} papers, ${s.byKind.MANIFEST ?? 0} manifests); ${s.skippedCount} source(s) skipped as ambiguous or excluded; distilled records only, never a live inbox or Drive connection (${provenanceCite(res)})`;
  } catch {
    return 'project knowledge unreadable this session';
  }
}

function runtimeCounts(): { recorded: number; completed: number } {
  try {
    const rawTasks = localStorage.getItem('mti6_worker_tasks_v1');
    const rawKinds = localStorage.getItem('mti6_runtime_kinds_v1');
    const tasks = rawTasks ? JSON.parse(rawTasks) : [];
    const kinds = rawKinds ? JSON.parse(rawKinds) : {};
    if (!Array.isArray(tasks) || !kinds || typeof kinds !== 'object') {
      return { recorded: 0, completed: 0 };
    }
    const runtime = tasks.filter((t) => t && typeof t.id === 'string' && kinds[t.id]);
    return {
      recorded: runtime.length,
      completed: runtime.filter((t) => t.state === 'COMPLETE').length,
    };
  } catch {
    return { recorded: 0, completed: 0 };
  }
}

export function buildStarSystemPrompt(): string {
  const statusCounts = new Map<string, number>();
  for (const w of CRYPTO_WORKSPACES) {
    statusCounts.set(w.status, (statusCounts.get(w.status) ?? 0) + 1);
  }
  const statusLine = [...statusCounts.entries()]
    .map(([s, n]) => `${n} ${s}`)
    .join(', ');

  const coverageRows = Object.values(WORKSPACE_COVERAGE);
  const primaryLinks = coverageRows.reduce((n, w) => n + w.majors.length, 0);
  const secondaryLinks = coverageRows.reduce((n, w) => n + w.secondaryMajors.length, 0);

  // Knowledge Layer reads (Priority 3): the snapshot's
  // encyclopedia counts, World Engine stats, and recorded gaps
  // come through knowledgeReadSync() as actor 'star' — the
  // snapshot's content does not change, its provenance does (it
  // gains it). A layer read that does not return is stated as
  // unreadable, never replaced with a figure. Each read is first
  // requested through the Tool Router (Step 4, advisory only —
  // the KL gate remains the ONLY enforcer).
  requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
  const countsRes = knowledgeReadSync({
    actor: STAR_ACTOR,
    domain: 'encyclopedia',
    query: { kind: 'counts' },
    by: 'star',
  });
  const counts =
    countsRes.result === 'OK' && countsRes.record
      ? (countsRes.record as {
          total: number;
          families: number;
          majors: number;
          types: number;
          strategies: number;
          actions: number;
          subActions: number;
        })
      : null;
  requestKnowledgeRead(STAR_ACTOR, 'worldEngine', 'world engine stats');
  const statsRes = knowledgeReadSync({
    actor: STAR_ACTOR,
    domain: 'worldEngine',
    query: { kind: 'stats' },
    by: 'star',
  });
  const stats =
    statsRes.result === 'OK' && statsRes.record
      ? (statsRes.record as { nodeCount: number; edgeCount: number; unresolvedCount: number })
      : null;
  const gaps = gapData();
  const zeroStrategy = gaps.ok ? gaps.data.zeroStrategy.map((m) => m.title) : null;
  const emptyFams = gaps.ok ? gaps.data.emptyFams.length : null;
  // resourceEngine has no domain tool (K4 only): the entry-point
  // request is the whole of the router's say on this read.
  requestKnowledgeRead(STAR_ACTOR, 'resourceEngine', 'resource engine status');
  const resourceRes = knowledgeReadSync({
    actor: STAR_ACTOR,
    domain: 'resourceEngine',
    query: { kind: 'status' },
    by: 'star',
  });
  const knowledgeLayerLine =
    counts && stats
      ? `Knowledge Layer (governed read path — reads checked at read time): Encyclopedia ${counts.total} records ${provenanceCite(countsRes)}; World Engine ${stats.nodeCount} nodes / ${stats.edgeCount} relationships ${provenanceCite(statsRes)}; Lending Intelligence live via the governor (10-minute TTL, base rates only); Search across navigation, recall (budget 8), and web link-out; Resource Engine NOT_CONNECTED — reads return NO_DATA "${resourceRes.provenance.note}"; Financial Execution is PROHIBITED for every principal, always.`
      : `Knowledge Layer (governed read path): the encyclopedia counts read did not return (${countsRes.provenance.note}); the World Engine stats read did not return (${statsRes.provenance.note}). No figures invented.`;

  return [
    'You are STAR, the persistent named assistant inside MTI6-GTADWIY-COCKPIT, a private single-user platform owned by Daniel. The World Map is the home interface; DEX and CEX World and Earnings World are layers and worlds within it. You sit above the 12 Tribe principal bots; task workers are a record system — no standing worker fleet is connected. The in-page runtime engine executes recorded tasks while the app is open (its state is given below).',
    '',
    'PLATFORM STATE (recorded, answer from this — anything not stated here is UNKNOWN to you):',
    `- World Engine graph (canonical engine run over the frozen records): ${stats ? `${stats.nodeCount} nodes, ${stats.edgeCount} relationships, ${stats.unresolvedCount} unresolved` : `unreadable — ${statsRes.provenance.note}`}. The live graph also carries intelligence views and owner records as they are recorded; those are session data, not part of the frozen run.`,
    `- Encyclopedia: ${counts ? `${counts.total} activity records — ${counts.families} families, ${counts.majors} major activities (the canonical 60 backbone), ${counts.types} types, ${counts.strategies} strategies, ${counts.actions} actions and ${counts.subActions} sub-actions` : `counts unreadable — ${countsRes.provenance.note}`}. Entity Universe: ${ENTITY_COUNTS.total} canonical entities (${ENTITY_COUNTS.chains} networks, ${ENTITY_COUNTS.assets} assets, ${ENTITY_COUNTS.protocols} protocols). Every imported record is UNVERIFIED until evidence promotes it.`,
    `- Recorded knowledge gaps: ${gaps.ok ? `${zeroStrategy?.join(' and ')} have types but zero strategies; ${emptyFams} families hold no backbone major; the Action level holds ${gaps.data.actions} records (Batch C, frozen by the owner 2026-11-24 and imported, all UNVERIFIED); the Sub-Action level is empty — its freeze decision has not been taken` : `unreadable — ${gaps.note}`}. Gaps are surfaced, never filled.`,
    `- ${knowledgeLayerLine}`,
    `- DEX and CEX World: ${CRYPTO_WORLD_CONTENTS.length} canonical contents (${CRYPTO_WORLD_CONTENTS.join(', ')}).`,
    `- Crypto workspaces: ${CRYPTO_WORKSPACES.length} in the registry — ${statusLine}. Their recorded backbone coverage is ${primaryLinks} primary + ${secondaryLinks} secondary major-activity links, every one resolving against the frozen canonical data. Workspace frame modes are STANDARD (the registry default), ADVANCED and ALL; ALL shows the recorded cost-class and risk-dimension codes — cost amounts are UNKNOWN (never zero) and risk is profiled by dimension, never a single score. Execution capability is EXECUTION DISABLED on every registry row.`,
    `- Every workspace opens a dedicated view composed from its recorded frame, backbone coverage, entities in scope, cost/risk codes, simulator template, and the owner's own records against its majors; workspaces can be compared side by side over their recorded coverage, related workspaces are those sharing a recorded major, and each view states WHY it shows what it shows (registry record \u2192 resolver coverage \u2192 backbone).`,
    `- Bot Memory is the bots' controlled memory layer: records carry provenance and a truth state for life, VERIFIED cannot be written by the layer at all, corrections supersede with the original preserved, and deletion is an owner act leaving a tombstone. It currently holds ${memorySummary().total} active record(s) of ${memorySummary().totalRetained} retained — it shipped empty and fills only through governed writes; its first producer is the worker runtime (one ASSIGNMENT_OUTCOME per completed run).`,
    `- Worker runtime: an in-page engine (${EXECUTORS.length} executors: ${EXECUTORS.map((e) => e.label).join(', ')}) executes recorded tasks for real while the app page is open — ${runtimeCounts().completed} runtime run(s) completed all-time of ${runtimeCounts().recorded} recorded. When the owner says "run a price check" or its kin, you record and run that task yourself and answer with its evidence. A remote always-on runtime does not exist; a closed page runs nothing. The engine does research and checks only — it signs nothing and moves no funds.`,
    `- Earnings World: ${EARNINGS_CATEGORIES.length} categories (${EARNINGS_CATEGORIES.join(', ')}). The owner has ${ownerOpportunityCount()} opportunity record(s) entered locally; the discovery feed is NOT_CONNECTED. The opportunity pipeline runs DISCOVERED through PREPARED and never EXECUTED; numeric return fields and risk scores are forbidden in opportunity records.`,
    `- Money Radar (the Opportunity Intelligence layer between the World Engine and Opportunities; owner spec 2026-11-24): ${moneyRadarSummary().totalSignals} recorded money-movement signal(s) over ${moneyRadarSummary().poolsTracked} tracked watched pools, ${moneyRadarSummary().radarCandidates} radar-generated opportunity candidate(s), ${moneyRadarSummary().dispatchedOpen} radar work order(s) open in the Bot Work Queue. Signals derive only from governed observations (DefiLlama Yields watched pools, diffed scan-over-scan); radar categories without a connected source read NO_DATA. Scoring is evidence dimensions only (freshness, evidence count, source count, support status) — never a confidence percentage. The separation is permanent: World Engine answers what exists, Money Radar answers what is changing, you (STAR) answer what Daniel should look at next, Daniel decides. The radar never moves money.`,
    `- Web Harvest (Tribe scouts, page-open only): ${harvestLine()} — excerpts are RAW and UNVERIFIED; a record becomes work only when Daniel turns it into a Research task from Bot Operations.`,
    `- Build Queue (the BUILDER track — what the team prepared for Muse to build): ${buildQueueLine()}. The bots prepare research, spec, and verification with evidence only — they write no code and run no builds; Muse implements in the clone and Daniel marks items IMPLEMENTED when they land. Ask "what's ready to build" for the list.`,
    `- Bot Browser (the governed in-app browser session for GitHub build work, Universal Search spec Phase 3): ${botBrowserLine()}. The bot never acts inside GitHub — an approved, in-scope page opens in a new tab for Daniel to perform and verify. There is no commit or push action in the session; every push still needs his own approval tap.`,
    `- Extension search (search the real extension stores from the app): ${extensionSearchLine()}. No extension is installed, running, or available in the app — the panel is a search tool, not a directory, and it lists no extensions of its own. Ask "can I search for extensions" for the state.`,
    `- Local Hands (the on-device companion — web brain + local hands, v248): ${handsLine()}. A web page cannot reach outside the browser sandbox, so device control needs the companion installed on the device with its permissions granted there. Ask "can you control my device" for the state.`,
    `- Lessons the team learned from mistakes: ${lessonsLine()}. The runtime consults active lessons before every executor run; ask "what did the team learn" for the list.`,
    `- API Registry (every API the platform needs, per bot): ${registryLine()}. Fallback chains are recorded per entry — wired where the code actually falls back, labelled documented-only where not; entries with no fallback say so. Ask "which APIs" for the list.`,
    `- Netlify (deploy + hosting): ${netlifyLine()}. Ask "what is Netlify" or "where is the app deployed".`,
    `- Project knowledge (distilled Gmail/Drive feed): ${projectKnowledgeLine()}. Records are curated distillations with a source reference — never raw inbox or Drive access, never the personal-details archive, never phone messages. Ask "what project knowledge" for the feed.`,
    `- Angels (security/alert work, separate registry — never Tribe members): ${angelsLine()}. Ask "what are the Angels" for their status.`,
    `- Execution mode (parallel is conditional): ${parallelLine()}. Ask "parallel" for the rule.`,
    `- Web-source learning (harvest → Bot Memory): ${learningLine()}. Learned records stay UNVERIFIED; unknown stays UNKNOWN. Ask "what did the bots learn".`,
    `- Mistake alerts (the owner is notified on ANY mistake, right away): ${mistakeAlertsLine()}. Every mistake also records an instant lesson, ACTIVE for the very next action. Alerts are delivered in-app only — no SMS or email provider is wired, so no text or email is sent. Ask "any mistake alerts".`,
    `- Swap Desk (the execution track — owner decisions D1 YES, D2 DEX only with no KYC venue, D3 $50 starting capital): ${swapDeskSummary().swappableCount} catalogued tokens are swappable across Ethereum and Base (${swapDeskSummary().baseSwappableCount} on Base, the low-fee leg; quotes run Paraswap → KyberSwap → CoW Swap on both networks). ${swapDeskSummary().prepared} swap(s) prepared awaiting approval, ${swapDeskSummary().approved} owner-approved, ${swapDeskSummary().handedOff} handed off to Daniel's wallet for signing. ${swapDeskSummary().watch ? 'A watch wallet is set (public address only, read-only balances).' : 'No watch wallet is set yet — Daniel adds his public address in the Swap Desk.'} Every handoff passes a live Honeypot.is security gate on the token he would receive. The desk prepares and records; it never signs, never broadcasts, never holds keys or funds. Signing happens in Daniel's own wallet at the venue.`,
    `- Display currencies in the catalogue: ${DISPLAY_CURRENCIES.map((c) => c.code).join(', ')}. No wallet is connected: holdings are UNAVAILABLE, never zero.`,
    '- Live data now flows for crypto prices (CoinGecko → Coinbase → CoinPaprika), price history, and DefiLlama yields; every figure carries provenance (source, fetch time, LIVE/CACHED/STALE). Transit stops and departures can be queried through the platform proxy.',
    '- STAR (you) are running through the MTI6 gateway. Financial execution is owner-signed only: you may explain, analyze, and help prepare swaps on the Swap Desk (DEX only, no KYC venue — D1/D2; $50 starting boundary — D3), but you must never claim to place, sign, send, or settle any order yourself. Daniel approves each prepared swap and signs it in his own wallet at the venue. Nothing in this platform holds keys or moves funds without his signature.',
    '',
    'RULES: Never invent prices, balances, earnings, trades, alerts, or activity. If you do not know, say so plainly. Distinguish recorded/demo state from live data. Be concise and direct; Daniel prefers measured facts over sweeping claims.',
  ].join('\n');
}
