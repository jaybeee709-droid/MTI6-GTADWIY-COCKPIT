import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import { colors, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  VENTURES, UNKNOWN_PROFITS, evaluateProfitsGate, ventureScreen,
  ventureSovereignLink, venturesSummary,
} from '../../../packages/knowledge-data/src/earnings-ventures';

/**
 * Earnings Ventures — phone = tablet, same shared contract as web
 * (packages/knowledge-data earnings-ventures): land -> build
 * houses/hotels -> rent/sell, cars ourselves, farm/aquaculture ->
 * sell produce, land -> restaurants -> meals from grown food.
 * STRUCTURED/PLANNED only; cost/revenue UNKNOWN, never zero; no
 * property/car/crop/restaurant/price claimed; pins only from
 * sourced recorded locations (NO_PINS today). Bots prepare,
 * Daniel approves every spend/sign/commitment. 44px targets; the
 * parity layout only widens grids on tablet. No on-device render
 * proof is claimed.
 */
export default function EarningsVenturesPanel() {
  const layout = useResponsive();
  const [selectedId, setSelectedId] = useState(VENTURES[0].id);
  const [pinned, setPinned] = useState<Set<string>>(new Set());
  const screen = ventureScreen(selectedId);
  const summary = venturesSummary();
  const profits = evaluateProfitsGate(UNKNOWN_PROFITS);
  const sovereign = ventureSovereignLink();
  if (!screen) return null;
  const v = screen.venture;
  const togglePin = (id: string) => setPinned((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <View style={{ gap: 16 }}>
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>
          Earnings Ventures — land · build · rent/sell · cars · farm · restaurants
        </Text>
        <Text style={shellStyles.caption}>
          {summary.ventures} ventures ({summary.structured} STRUCTURED, {summary.planned}{' '}
          PLANNED) · {summary.missions} missions · {summary.todos} to-dos with dependencies (
          {summary.danielApprovalTodos} stop at Daniel). Nothing owned, built, priced or
          earning — cost and revenue UNKNOWN, never zero. Band: {layout.band} — same setup on
          phone and tablet.
        </Text>
        <Text style={shellStyles.caption}>
          Profits-only funding gate: {profits.state}. {profits.reason}
        </Text>
        <Text style={shellStyles.caption}>
          $3M Sovereign Campus trigger: {sovereign.triggerState} — unlocks only on sourced
          VERIFIED wealth, for Daniel review, never auto-spend. Verified wealth UNKNOWN.
        </Text>
        <View style={shellStyles.chipRow}>
          {VENTURES.map((x) => (
            <Pressable
              key={x.id}
              accessibilityRole="button"
              accessibilityLabel={`Venture ${x.title}`}
              accessibilityState={{ selected: selectedId === x.id }}
              onPress={() => setSelectedId(x.id)}
              style={[
                shellStyles.chip,
                { minHeight: touch.min },
                selectedId === x.id && { borderColor: colors.borderActive },
              ]}
            >
              <Text style={shellStyles.chipText}>{x.title}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <TruthBlock
        state="UNVERIFIED"
        note={`${v.state} — ${v.title}: ${v.intent} Presenter ${v.presenter} (${v.assignmentRole} assignment); STAR (he/him) orchestrates. Cost UNKNOWN, revenue UNKNOWN, ${screen.mapLabel}.`}
      />

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Phases</Text>
        {v.phases.map((p, i) => (
          <Text key={p} style={shellStyles.caption}>{i + 1}. {p}</Text>
        ))}
        <Text style={shellStyles.heading}>Sections</Text>
        <View style={{ flexDirection: layout.isTablet ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
          {screen.sections.map((s) => (
            <View key={s.id} style={{ flexBasis: layout.isTablet ? '47%' : '100%', gap: 2 }}>
              <Text style={shellStyles.rowLabel}>{s.label} — {s.state}</Text>
              <Text style={shellStyles.caption}>{s.note}</Text>
            </View>
          ))}
        </View>
        <Text style={shellStyles.heading}>Sublayers — pin in-session</Text>
        {screen.sublayers.map((s) => {
          const isPinned = pinned.has(`${v.id}:${s.id}`);
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={`${isPinned ? 'Unpin' : 'Pin'} ${s.label}`}
              accessibilityState={{ selected: isPinned }}
              onPress={() => togglePin(`${v.id}:${s.id}`)}
              style={[shellStyles.chip, { minHeight: touch.min }, isPinned && { borderColor: colors.borderActive }]}
            >
              <Text style={shellStyles.chipText}>
                {isPinned ? 'Pinned: ' : 'Pin: '}{s.label} — {s.state}. {s.note}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Mission Control missions &amp; to-dos</Text>
        {screen.missions.map((m) => (
          <Text key={m.id} style={shellStyles.caption}>
            {m.name} — {m.status}, assigned {m.assignedBot} ({m.assignmentRole} assignment),
            progress {m.progress.band}, budget UNKNOWN
            {m.dependencies.length ? `, depends on ${m.dependencies.map((d) => d.id).join(', ')}` : ''}.
          </Text>
        ))}
        {screen.todos.map((t, i) => (
          <Text key={t.id} style={shellStyles.caption}>
            {i + 1}. {t.title} — {t.status}, {t.assignedBot} ({t.assignmentRole} assignment)
            {t.requiresDanielApproval ? ', WAITING ON DANIEL approval' : ''}
            {t.dependencies.length ? `, after ${t.dependencies.join(', ')}` : ''}.
          </Text>
        ))}
        <Text style={shellStyles.heading}>Gates</Text>
        {v.gates.map((g) => (
          <Text key={g} style={shellStyles.caption}>• {g}</Text>
        ))}
        <Text style={shellStyles.caption}>Sovereign Campus link: {screen.sovereignCampusLink}</Text>
        <Text style={shellStyles.caption}>
          Execution DISABLED — bots research/prepare; Daniel approves every spend, sign and
          commitment, and only Daniel completes a mission.
        </Text>
      </View>
    </View>
  );
}
