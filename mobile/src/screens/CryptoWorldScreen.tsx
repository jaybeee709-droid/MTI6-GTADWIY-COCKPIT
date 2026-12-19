import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import Dex58ImmersivePanel, { DEX58_COUNTS } from '../components/Dex58ImmersivePanel';
import MiningAppsPanel from '../components/MiningAppsPanel';
import PaperArenaPanel from '../components/PaperArenaPanel';
import TruthBlock from '../components/TruthBlock';
import PersistenceCaption from '../components/PersistenceCaption';
import { sectionById } from '../data/sections';
import { readLifecycle, readWorkspaceCoverage } from '../data/registry';
import { fetchPrices, type MoneyRadarRead } from '../data/moneyRadar';
import { createSessionStore } from '../storage/adapter';
import { useResponsive } from '../theme/useResponsive';
import { colors } from '../theme/tokens';
import {
  WORKSPACE_MODES,
  assignedMode,
  botAssistPlan,
  modeRationale,
  modeSuitable,
  type ModeStore,
  type WorkspaceMode,
} from '../../../packages/knowledge-data/src/workspace-modes';
import {
  MEV_ROWS,
  TOKENOMICS_ROWS,
  TREASURY_ROWS,
  compareSimulationPaths,
  dependencyForWorkspace,
  type EvidenceRow,
} from '../../../packages/knowledge-data/src/queued-intelligence';
import {
  GATED_SEAT_DEPTH,
  OPPORTUNITY_NO_DATA_LANES,
  OPPORTUNITY_PIPELINE,
  encyclopediaSearch,
  globeRegistrySummary,
  riskEvidenceMatrix,
} from '../../../packages/knowledge-data/src/structured-depth';
import { structuredSeatDossier } from '../../../packages/knowledge-data/src/structured-two-depth';
import {
  DEPTH2_LABELS,
  type Depth2Kind,
} from '../../../packages/knowledge-data/src/live-data-depth2';
import {
  cryptoPopViolations,
  togglePin,
  type CryptoPopState,
} from '../../../packages/knowledge-data/src/parity-surface';

/** Operating modes — same shared contract as web: Automatic /
 *  Manual / Manual + Bot Assist on the 31 suitable screens,
 *  intelligently assigned, owner override persisted on device.
 *  Automatic never trades/signs; assist stops at OWNER APPROVAL. */
const modeStore = createSessionStore<ModeStore>({}, { persistKey: 'workspace-modes-mobile-v1' });

const DEPTH2_FOR_WORKSPACE: Record<string, Depth2Kind> = {
  mining: 'mining',
  'liquid-staking': 'lido-apr',
  staking: 'lido-apr',
  gauges: 'curve-gauges',
};

function EvidenceRows({ title, rows }: { title: string; rows: EvidenceRow[] }) {
  const [open, setOpen] = useState(false);
  const shown = open ? rows : rows.slice(0, 3);
  return (
    <View style={{ gap: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title} evidence ${open ? 'collapse' : 'expand'}`}
        onPress={() => setOpen((v) => !v)}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={shellStyles.rowLabel}>
          {title} — evidence checklist ({rows.length}) {open ? '▾' : '▸'}
        </Text>
      </Pressable>
      {shown.map((r) => (
        <Text key={r.item} style={shellStyles.caption}>
          • {r.item}: {r.state} — {r.evidenceNeeded}
        </Text>
      ))}
      {!open && rows.length > shown.length ? (
        <Text style={shellStyles.caption}>+{rows.length - shown.length} more rows — tap to expand.</Text>
      ) : null}
    </View>
  );
}

/** Queued + structured intelligence for the selected workspace,
 *  from the shared single-home contracts (same as web):
 *  dependency/cascade map, tokenomics/treasury/MEV evidence,
 *  gated-seat checklists (record empty since identity/gamefi/
 *  socialfi opened 2026-12-14 — rendered honestly, no seat is
 *  invented), risk matrix, opportunity pipeline,
 *  encyclopedia/globe registry summaries, depth-2 NO_DATA.
 *  Everything unmeasured reads UNKNOWN/UNMEASURED/NO_DATA. */
function WorkspaceIntelligence({ workspaceId }: { workspaceId: string }) {
  const dep = dependencyForWorkspace(workspaceId);
  const gated = GATED_SEAT_DEPTH[workspaceId];
  const depth2Kind = DEPTH2_FOR_WORKSPACE[workspaceId];
  const showTokenomics = ['markets-assets', 'protocols', 'governance'].includes(workspaceId);
  const showTreasury = ['governance', 'protocols', 'vaults'].includes(workspaceId);
  const showMev = ['trading', 'swap', 'dex-aggregation', 'liquidations'].includes(workspaceId);
  return (
    <View style={{ gap: 6 }}>
      <Text style={shellStyles.heading}>Intelligence</Text>
      {dep.nodes.length > 0 ? (
        <>
          <Text style={shellStyles.rowLabel}>Dependencies watched here (UNMEASURED)</Text>
          {dep.nodes.map((n) => (
            <Text key={n.id} style={shellStyles.caption}>
              • {n.label}: breaks — {n.breaks}
            </Text>
          ))}
        </>
      ) : (
        <Text style={shellStyles.caption}>
          No dependency node is recorded as watched in this workspace — UNKNOWN, not none.
        </Text>
      )}
      {dep.cascades.map((c) => (
        <Text key={c.id} style={shellStyles.caption}>
          Cascade — {c.name}: {c.trigger}. Owner check: {c.ownerCheck}
        </Text>
      ))}
      {showTokenomics ? <EvidenceRows title="Tokenomics" rows={TOKENOMICS_ROWS} /> : null}
      {showTreasury ? <EvidenceRows title="Treasury" rows={TREASURY_ROWS} /> : null}
      {showMev ? <EvidenceRows title="MEV" rows={MEV_ROWS} /> : null}
      {workspaceId === 'markets-assets' ? (
        <Text style={shellStyles.caption}>
          Per-token surface: contract catalogue is not yet in the shared package, so no token
          contract is claimed on mobile — CONTRACT UNKNOWN here until it moves. Price NO_DATA
          on that surface by law.
        </Text>
      ) : null}
      {gated ? (
        <>
          <Text style={shellStyles.rowLabel}>OWNER_GATED seat — mounted: no</Text>
          {gated.checklist.length > 0 ? (
            gated.checklist.map((item) => (
              <Text key={item.item} style={shellStyles.caption}>
                • {item.item}: {item.state} — {item.evidenceNeeded}
              </Text>
            ))
          ) : (
            <Text style={shellStyles.caption}>
              Checklist NO_DATA — no evidence rows are recorded for this seat; none are invented.
            </Text>
          )}
        </>
      ) : ['identity', 'gamefi', 'socialfi'].includes(workspaceId) ? (
        <Text style={shellStyles.caption}>
          Gate opened by owner ruling 2026-12-14 — no OWNER_GATED seat record remains for this
          workspace in the shared contract. Honest-live surface; execution DISABLED, and
          unmeasured reads UNKNOWN / NO_DATA, never zero.
        </Text>
      ) : null}
      {workspaceId === 'risk' ? (
        <>
          <Text style={shellStyles.rowLabel}>
            Risk evidence matrix — {riskEvidenceMatrix().length} dimensions, no single score
          </Text>
          {riskEvidenceMatrix().slice(0, 6).map((r) => (
            <Text key={r.dimension} style={shellStyles.caption}>
              • {r.dimension}: {r.state}
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            +{riskEvidenceMatrix().length - 6} more dimensions, all UNKNOWN until evidence is
            recorded per dimension.
          </Text>
        </>
      ) : null}
      {workspaceId === 'opportunities' ? (
        <>
          <Text style={shellStyles.rowLabel}>Pipeline (ends PREPARED, never EXECUTED)</Text>
          <Text style={shellStyles.caption}>{OPPORTUNITY_PIPELINE.join(' → ')}</Text>
          <Text style={shellStyles.caption}>
            NO_DATA lanes: {OPPORTUNITY_NO_DATA_LANES.join(', ')}.
          </Text>
          <Text style={shellStyles.caption}>{compareSimulationPaths([]).note}</Text>
        </>
      ) : null}
      {workspaceId === 'encyclopedia' ? (
        <Text style={shellStyles.caption}>
          Canonical-60: {encyclopediaSearch('', 'ALL').total} records, all UNVERIFIED imports.
          {' '}{encyclopediaSearch('', 'ALL').note}
        </Text>
      ) : null}
      {workspaceId === 'globe' ? (
        <Text style={shellStyles.caption}>
          Registry: {globeRegistrySummary().total} workspaces, {globeRegistrySummary().gatedSeats}{' '}
          gated seats, verified crypto locations NONE_RECORDED. Panel split{' '}
          {DEX58_COUNTS.livePanels}/{DEX58_COUNTS.total} live + {DEX58_COUNTS.structured}{' '}
          structured (identity/gamefi/socialfi opened 2026-12-14).{' '}
          {globeRegistrySummary().d6}
        </Text>
      ) : null}
      {workspaceId === 'encyclopedia' || workspaceId === 'globe' ? (
        <Text style={shellStyles.caption}>
          Flip criteria: {structuredSeatDossier(workspaceId).criteria
            .map((c) => `${c.criterion} [${c.state.replace(/_/g, ' ')}]`).join(' · ')}.{' '}
          {structuredSeatDossier(workspaceId).countLine}
        </Text>
      ) : null}
      {depth2Kind ? (
        <Text style={shellStyles.caption}>
          {DEPTH2_LABELS[depth2Kind].label}: NO_DATA on mobile — parser is shared with web
          ({DEPTH2_LABELS[depth2Kind].source}), governed mobile fetch not wired yet. No figure
          is claimed.
        </Text>
      ) : null}
    </View>
  );
}

/** Crypto World — Money Radar price strip (observation only)
 *  above the canonical 58-workspace registry. Tablet gets a
 *  two-pane list/detail; phone stacks detail above the list.
 *  Coverage is frozen/UNVERIFIED; execution DISABLED. */
export default function CryptoWorldScreen() {
  const section = sectionById('crypto-world');
  const layout = useResponsive();
  const coverage = readWorkspaceCoverage();
  const lifecycle = readLifecycle();
  const [radar, setRadar] = useState<MoneyRadarRead | null>(null);
  const [modes, setModes] = useState<ModeStore>(modeStore.get());
  const [selectedId, setSelectedId] = useState<string>('swap');
  // Crypto Globe pop/pin (shared parity-surface contract):
  // selected pops large, sub-layers pin in-session only —
  // never persisted, never fake XP/mastery.
  const [pop, setPop] = useState<CryptoPopState>({ selectedId: 'swap', pinnedIds: [] });
  const selectWorkspace = (id: string) => {
    setSelectedId(id);
    setPop((cur) => ({ ...cur, selectedId: id }));
  };
  useEffect(() => modeStore.subscribe(setModes), []);
  const [loading, setLoading] = useState(false);
  const loadPrices = (forceRefresh: boolean) => {
    setLoading(true);
    fetchPrices({ forceRefresh })
      .then(setRadar)
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    loadPrices(false);
    // Manual/visible-screen only: one read on open, refresh by tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detail = (() => {
    if (!coverage.ok || !coverage.data) return null;
    const row = coverage.data.rows.find((r) => r.id === selectedId);
    if (!row) return null;
    const suitable = modeSuitable(row.id);
    const mode: WorkspaceMode = modes[row.id] ?? assignedMode(row.id);
    return (
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={[shellStyles.heading, { flex: 1 }]}>{row.title}</Text>
          <Pressable
            onPress={() => setPop((cur) => togglePin(cur, row.id))}
            accessibilityRole="button"
            accessibilityLabel={`${pop.pinnedIds.includes(row.id) ? 'Unpin' : 'Pin'} ${row.title}`}
            accessibilityState={{ selected: pop.pinnedIds.includes(row.id) }}
            style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center' }]}
          >
            <Text style={shellStyles.chipText}>
              {pop.pinnedIds.includes(row.id) ? '📌 PINNED' : 'PIN'}
            </Text>
          </Pressable>
        </View>
        <Text style={shellStyles.caption}>
          {row.status} · ladder top {row.ladderTop} · execution DISABLED
        </Text>
        {suitable ? (
          <>
            <View style={shellStyles.chipRow}>
              {WORKSPACE_MODES.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => modeStore.set({ ...modeStore.get(), [row.id]: m.id })}
                  accessibilityRole="button"
                  accessibilityLabel={`${row.title} mode ${m.label}`}
                  style={[shellStyles.chip, mode === m.id && { borderColor: colors.blueElectric }]}
                >
                  <Text style={shellStyles.chipText}>{m.label}</Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => {
                  const next = { ...modeStore.get() };
                  delete next[row.id];
                  modeStore.set(next);
                }}
                accessibilityRole="button"
                style={shellStyles.chip}
              >
                <Text style={shellStyles.chipText}>RESET TO RECOMMENDED</Text>
              </Pressable>
            </View>
            <Text style={shellStyles.caption}>
              {WORKSPACE_MODES.find((m) => m.id === mode)?.blurb} Recommended:{' '}
              {assignedMode(row.id)} — {modeRationale(row.id)}
            </Text>
            {botAssistPlan(row.id, mode).map((step) => (
              <Text key={step} style={shellStyles.bodyText}>• {step}</Text>
            ))}
          </>
        ) : (
          <Text style={shellStyles.bodyText}>
            No operating-mode buttons on this screen — knowledge, gated and pure-record
            screens deliberately get none, same as web.
          </Text>
        )}
        <WorkspaceIntelligence workspaceId={row.id} />
      </View>
    );
  })();

  const list = coverage.ok && coverage.data ? (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>Workspaces — tap one of the 58</Text>
      {coverage.data.rows.map((r) => (
        <Pressable
          key={r.id}
          onPress={() => selectWorkspace(r.id)}
          accessibilityRole="button"
          accessibilityLabel={`Open workspace ${r.title}`}
          accessibilityState={{ selected: selectedId === r.id }}
          style={[shellStyles.rowBetween, { minHeight: 44 }]}
        >
          <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
            {selectedId === r.id ? '▸ ' : ''}{pop.pinnedIds.includes(r.id) ? '📌 ' : ''}{r.title}
          </Text>
          <Text style={shellStyles.caption}>
            {r.status} · {r.ladderTop}
            {modeSuitable(r.id) ? ` · ${modes[r.id] ?? assignedMode(r.id)}` : ''}
          </Text>
        </Pressable>
      ))}
    </View>
  ) : null;

  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.heading}>Money Radar prices</Text>
          <Text style={shellStyles.caption}>{radar ? radar.freshness : 'NO_DATA'}</Text>
        </View>
        {radar && radar.prices.length > 0 ? (
          radar.prices.map((p) => (
            <View key={p.symbol} style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{p.symbol}</Text>
              <Text style={shellStyles.rowValue}>
                ${p.priceUsd.toLocaleString('en-US', { maximumFractionDigits: p.priceUsd < 1 ? 4 : 2 })}
                {p.change24h !== null ? `  ${p.change24h >= 0 ? '+' : ''}${p.change24h.toFixed(2)}%` : ''}
              </Text>
            </View>
          ))
        ) : (
          <Text style={shellStyles.bodyText}>
            {loading ? 'Reading prices through the preview proxy…' : 'NO_DATA — no price observation yet.'}
          </Text>
        )}
        <Text style={shellStyles.caption}>
          {radar
            ? `${radar.note}${radar.fetchedAt ? ` Fetched ${new Date(radar.fetchedAt).toLocaleTimeString()}.` : ''} ${radar.attribution}. Cache ${radar.storageState}. Observation only — execution DISABLED.`
            : 'Observation only — execution DISABLED.'}
        </Text>
        <Pressable
          onPress={() => loadPrices(true)}
          disabled={loading}
          style={shellStyles.chip}
          accessibilityRole="button"
        >
          <Text style={shellStyles.chipText}>{loading ? 'READING…' : 'REFRESH PRICES'}</Text>
        </Pressable>
      </View>
      {!coverage.ok || !coverage.data ? (
        <TruthBlock state="UNAVAILABLE" note={coverage.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock
            state="UNVERIFIED"
            note={`${coverage.data.total} canonical workspaces, coverage as recorded — frozen registry data, not live status. ${coverage.data.gated} owner-gated seats. Execution DISABLED on every row.`}
          />
          <PersistenceCaption subject="Workspace mode overrides" state={modeStore.state} />
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by group</Text>
            {coverage.data.byGroup.map((g) => (
              <View key={g.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{g.label}</Text>
                <Text style={shellStyles.rowValue}>{g.count}</Text>
              </View>
            ))}
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by status</Text>
            {coverage.data.byStatus.map((s) => (
              <View key={s.status} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{s.status}</Text>
                <Text style={shellStyles.rowValue}>{s.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.caption}>Source: {coverage.provenance}. Freshness FROZEN · truth UNVERIFIED.</Text>
          </View>
          {pop.pinnedIds.length > 0 ? (
            <View style={shellStyles.card}>
              <Text style={shellStyles.heading}>Pinned this session ({pop.pinnedIds.length})</Text>
              <View style={shellStyles.chipRow}>
                {pop.pinnedIds.map((id) => {
                  const pinnedRow = coverage.data?.rows.find((r) => r.id === id);
                  return (
                    <Pressable
                      key={id}
                      onPress={() => selectWorkspace(id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Open pinned workspace ${pinnedRow?.title ?? id}`}
                      style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center' }]}
                    >
                      <Text style={shellStyles.chipText}>📌 {pinnedRow?.title ?? id}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={shellStyles.caption}>
                Pins live in this session only — not persisted, no XP or mastery is claimed.
              </Text>
            </View>
          ) : null}
          {cryptoPopViolations((coverage.data?.rows ?? []).map((r) => r.id), pop).map((v) => (
            <TruthBlock key={v} state="UNVERIFIED" note={`Crypto pop/pin contract: ${v}`} />
          ))}
          {layout.cryptoPanes === 'two-pane' ? (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>{list}</View>
              <View style={{ flex: 1.2 }}>{detail}</View>
            </View>
          ) : (
            <>
              {detail}
              {list}
            </>
          )}
          {/* DEX58 immersive parity (Track D): same stage/dock/
              resize setup phone = tablet; doctrine
              docs/DEX58-IMMERSIVE.md. In-session layout only. */}
          <Dex58ImmersivePanel />
          <MiningAppsPanel surface="crypto" />
          <PaperArenaPanel />
        </>
      )}
      {lifecycle.ok && lifecycle.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Lifecycle</Text>
          <View style={shellStyles.chipRow}>
            {lifecycle.data.stages.map((s) => (
              <View key={s.id} style={shellStyles.chip}>
                <Text style={shellStyles.chipText}>{s.label}{s.disabled ? ' · DISABLED' : ''}</Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            {lifecycle.data.counts.mappedMajors} Major-Activity links resolve; {lifecycle.data.counts.unmappedWorkspaces.length} workspace(s) map to none and say so. The lifecycle records position — it runs nothing.
          </Text>
        </View>
      ) : null}
    </SectionShell>
  );
}
