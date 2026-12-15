import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import CommandBar from '../components/CommandBar';
import SectionCard from '../components/SectionCard';
import StatusPill from '../components/StatusPill';
import { sections, sectionById } from '../data/sections';
import { useOpenSection } from '../navigation/useOpenSection';
import { shellLayers } from '../components/BubbleRail';
import LivingWorldPanel, { EDGE_TABS_LEFT, EDGE_TABS_RIGHT } from '../components/LivingWorldPanel';
import AgiDistrictsPanel from '../components/AgiDistrictsPanel';
import WorldGlobeXPanel from '../components/WorldGlobeXPanel';
import MeaningStarsPanel from '../components/MeaningStarsPanel';
import GtadwiyCard from '../components/GtadwiyCard';
import GlobeViewModesPanel from '../components/GlobeViewModesPanel';
import PlanetaryControlPanel from '../components/PlanetaryControlPanel';
import { useResponsive } from '../theme/useResponsive';
import { cellWidth } from '../theme/responsive';

type GlobeSheet = 'layers' | 'deck' | 'living' | 'districts' | 'explore' | 'globex' | 'stars' | 'modes' | null;

const TRANSPORT_MODES = [
  'Driving', 'Walking', 'Boat / Ferry', 'Flight', 'Rail', 'Transit', 'Drone',
] as const;

/**
 * World Globe — mobile/tablet home, one viewport like web:
 * the globe fills the surface, controls live INSIDE it as small
 * auto-collapsing edge toggles (left Layers/Intelligence/
 * Earnings/Bot Activity/Alerts; right Data Sources/Filters/
 * View Modes/Analytics/Missions), and the deck / layers /
 * Living World open as overlay sheets instead of scrolling
 * below the fold. No terrain/map engine is connected on mobile
 * yet: zoom magnifies the shell honestly, tap-place reads
 * NOT_CONNECTED, routing reads NOT_CONNECTED — nothing is
 * fabricated, unavailable is "—", never zero.
 */
export default function GlobeScreen() {
  const layout = useResponsive();
  const openSection = useOpenSection();
  const deckSections = sections.filter((s) => s.id !== 'globe');
  const [sheet, setSheet] = useState<GlobeSheet>(null);
  const [edgeNote, setEdgeNote] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [transport, setTransport] = useState<string>('Driving');
  const globeSize = Math.round(layout.globeSize * zoom);

  const toggleSheet = (next: GlobeSheet) =>
    setSheet((cur) => (cur === next ? null : next));

  const edgeButton = (tab: { id: string; icon: string; label: string; note: string }) => (
    <Pressable
      key={tab.id}
      accessibilityRole="button"
      accessibilityLabel={`Globe ${tab.label}`}
      onPress={() => {
        setEdgeNote(`${tab.label}: ${tab.note}`);
        // Lane Y: the View Modes edge tab opens the real modes sheet.
        setSheet(tab.id === 'views' ? 'modes' : 'living');
      }}
      style={styles.edgeBtn}
    >
      <Text style={styles.edgeIcon}>{tab.icon}</Text>
      {layout.edgeTabs === 'rails' ? <Text style={styles.edgeLabel}>{tab.label}</Text> : null}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <CommandBar
        title="World Globe"
        onAccounts={() => openSection(sectionById('accounts'))}
        onOpenSection={openSection}
      />
      <View style={styles.stage}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Globe — place identification not connected"
          onPress={() =>
            setEdgeNote(
              'Place identification NOT_CONNECTED — no map engine/geocoder on mobile yet, so no place, state, or capital is claimed from a tap.',
            )
          }
          style={[
            styles.globe,
            {
              width: globeSize,
              height: globeSize,
              borderRadius: globeSize / 2,
            },
          ]}
        >
          <View style={[styles.meridian, { width: globeSize * 0.62, height: globeSize, borderRadius: globeSize / 2 }]} />
          <View style={[styles.meridian, { width: globeSize * 0.28, height: globeSize, borderRadius: globeSize / 2 }]} />
          <View style={[styles.parallel, { width: globeSize, height: globeSize * 0.62, borderRadius: globeSize / 2 }]} />
          <View style={[styles.parallel, { width: globeSize, height: globeSize * 0.28, borderRadius: globeSize / 2 }]} />
          <View style={styles.core} />
        </Pressable>
        <Text style={styles.globeCaption}>
          WORLD GLOBE · {layout.band} · deck {layout.globeDeck} · terrain/map engine NOT_CONNECTED · zoom {Math.round(zoom * 100)}%
        </Text>

        <View style={[styles.edgeRail, styles.edgeLeft]}>{EDGE_TABS_LEFT.map(edgeButton)}</View>
        <View style={[styles.edgeRail, styles.edgeRight]}>{EDGE_TABS_RIGHT.map(edgeButton)}</View>

        <View style={styles.zoomRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zoom globe out"
            onPress={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.2) * 10) / 10))}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomText}>−</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset globe zoom"
            onPress={() => setZoom(1)}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomText}>⌂</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zoom globe in"
            onPress={() => setZoom((z) => Math.min(2.2, Math.round((z + 0.2) * 10) / 10))}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomText}>+</Text>
          </Pressable>
        </View>

        <View style={styles.sheetTabs}>
          {(
            [
              ['layers', 'Layers'],
              ['deck', 'Command deck'],
              ['living', 'Living World'],
              ['districts', 'AGI Districts'],
              ['explore', 'Explore'],
              ['globex', 'Globe X'],
              ['stars', 'Meaning Stars'],
              ['modes', 'View Modes'],
            ] as [GlobeSheet, string][]
          ).map(([id, label]) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${label} sheet`}
              accessibilityState={{ selected: sheet === id }}
              onPress={() => toggleSheet(id)}
              style={[styles.sheetTab, sheet === id && styles.sheetTabActive]}
            >
              <Text style={styles.sheetTabText}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {edgeNote ? <Text style={styles.edgeNote}>{edgeNote}</Text> : null}

        {sheet ? (
          <View style={[styles.sheet, layout.globeDeck === 'overlay' && styles.sheetTablet]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close globe sheet"
              onPress={() => setSheet(null)}
              style={styles.sheetClose}
            >
              <Text style={styles.sheetCloseText}>✕ Close</Text>
            </Pressable>
            <ScrollView contentContainerStyle={styles.sheetBody}>
              {sheet === 'layers' ? (
                <>
                  <Text style={styles.heading}>World layers</Text>
                  {shellLayers.map((layer) => (
                    <View key={layer.id} style={styles.layerRow}>
                      <Text style={styles.layerName}>{layer.short}</Text>
                      <View style={styles.layerRight}>
                        <Text style={styles.layerCount}>{layer.count === null ? '—' : layer.count}</Text>
                        <StatusPill state={layer.state} alarm={layer.alarm} />
                      </View>
                    </View>
                  ))}
                  <Text style={styles.caption}>
                    Counts show "—" where no governed source is connected. Unavailable is not zero.
                    Crypto stays sphere-only (D6) — no crypto pins on this globe.
                  </Text>
                </>
              ) : null}
              {sheet === 'deck' ? (
                <>
                  <Text style={styles.heading}>Command deck</Text>
                  <View style={[styles.deck, layout.columns > 1 && styles.deckGrid]}>
                    {deckSections.map((section) => (
                      <View
                        key={section.id}
                        style={layout.columns > 1 ? { width: cellWidth(layout, spacing.s3) } : undefined}
                      >
                        <SectionCard section={section} onPress={openSection} />
                      </View>
                    ))}
                  </View>
                  <GtadwiyCard />
                </>
              ) : null}
              {sheet === 'living' ? <LivingWorldPanel /> : null}
              {sheet === 'districts' ? <AgiDistrictsPanel /> : null}
              {sheet === 'globex' ? <WorldGlobeXPanel /> : null}
              {sheet === 'stars' ? <MeaningStarsPanel /> : null}
              {sheet === 'modes' ? <GlobeViewModesPanel /> : null}
              {sheet === 'layers' ? <PlanetaryControlPanel /> : null}
              {sheet === 'explore' ? (
                <>
                  <Text style={styles.heading}>Explore</Text>
                  <Text style={styles.caption}>
                    Transportation routes selector — every mode, everywhere. Routing provider
                    NOT_CONNECTED on mobile, so no route line is drawn and no travel time is claimed.
                    The chosen mode stays as travel context for STAR.
                  </Text>
                  <View style={styles.chipRow}>
                    {TRANSPORT_MODES.map((mode) => (
                      <Pressable
                        key={mode}
                        accessibilityRole="button"
                        accessibilityLabel={`Travel mode ${mode}`}
                        accessibilityState={{ selected: transport === mode }}
                        onPress={() => setTransport(mode)}
                        style={[styles.chip, transport === mode && styles.chipActive]}
                      >
                        <Text style={styles.chipText}>{mode}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <Text style={styles.caption}>
                    Travel context: {transport} · route NOT_CONNECTED · live cam / pics
                    NOT_CONNECTED until a provider connects.
                  </Text>
                </>
              ) : null}
            </ScrollView>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgVoid },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingBottom: 76,
  },
  globe: {
    borderWidth: 2,
    borderColor: colors.blueDim,
    backgroundColor: colors.panelRaised,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meridian: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.blueDeep,
  },
  parallel: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.blueDeep,
  },
  core: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.blueElectric,
  },
  globeCaption: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginTop: spacing.s3,
    paddingHorizontal: 64,
  },
  edgeRail: {
    position: 'absolute',
    top: spacing.s3,
    gap: spacing.s2,
  },
  edgeLeft: { left: spacing.s2 },
  edgeRight: { right: spacing.s2 },
  edgeBtn: {
    minWidth: 44,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s2,
    opacity: 0.92,
  },
  edgeIcon: { fontSize: 17 },
  edgeLabel: { color: colors.textMuted, fontSize: fontSize.floor, fontWeight: '700' },
  zoomRow: {
    position: 'absolute',
    right: spacing.s3,
    bottom: 128,
    gap: spacing.s2,
  },
  zoomBtn: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomText: { color: colors.blueElectric, fontSize: fontSize.title, fontWeight: '800' },
  sheetTabs: {
    position: 'absolute',
    left: spacing.s3,
    right: 76,
    bottom: 84,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s2,
  },
  sheetTab: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.panel,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    justifyContent: 'center',
  },
  sheetTabActive: { borderColor: colors.blueElectric },
  sheetTabText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
  edgeNote: {
    position: 'absolute',
    left: 64,
    right: 64,
    top: spacing.s3,
    color: colors.textSecondary,
    fontSize: fontSize.caption,
    lineHeight: 17,
    textAlign: 'center',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.s2,
    overflow: 'hidden',
  },
  sheet: {
    position: 'absolute',
    left: spacing.s3,
    right: spacing.s3,
    bottom: 136,
    maxHeight: '62%',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.borderActive,
    borderRadius: radius.card,
  },
  sheetTablet: { left: undefined, width: 520, right: spacing.s4 },
  sheetClose: {
    alignSelf: 'flex-end', minHeight: 44, minWidth: 44,
    justifyContent: 'center', paddingHorizontal: spacing.s3,
  },
  sheetCloseText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
  sheetBody: { padding: spacing.s4, gap: spacing.s3 },
  heading: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700' },
  layerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s3,
    minHeight: 44,
  },
  layerName: { color: colors.textSecondary, fontSize: fontSize.body, fontWeight: '600' },
  layerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  layerCount: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  deck: { gap: spacing.s3 },
  deckGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  chipActive: { borderColor: colors.blueElectric },
  chipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
});
