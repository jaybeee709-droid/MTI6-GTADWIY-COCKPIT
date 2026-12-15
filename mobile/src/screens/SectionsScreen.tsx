import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fontSize, spacing } from '../theme/tokens';
import SectionCard from '../components/SectionCard';
import { sections } from '../data/sections';
import { useOpenSection } from '../navigation/useOpenSection';
import { useResponsive } from '../theme/useResponsive';
import { cellWidth } from '../theme/responsive';

/**
 * The full command deck: all canonical sections (count derived).
 *
 * Tablet gets the same setup as mobile, widened by the shared
 * responsive contract (packages/knowledge-data parity-surface):
 * 1 column phone, 2 compact, 3 tablet, 4 large, content capped
 * and centred — the same bands SectionShell uses, so the deck
 * and the section screens cannot drift apart.
 */
export default function SectionsScreen() {
  const openSection = useOpenSection();
  const layout = useResponsive();
  const gap = spacing.s3;
  const cardWidth = cellWidth(layout, gap);
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            padding: layout.contentPadding,
            paddingBottom: spacing.s6 + 64,
            maxWidth: layout.contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
      >
        <Text style={styles.title} accessibilityRole="header">
          All Sections
        </Text>
        <Text style={styles.caption}>
          The {sections.length} canonical MTI6 sections, shared with the web cockpit. States shown are
          honest shell states — a section claims a live connection only when one is
          actually wired and measured.
        </Text>
        <View style={[styles.list, { gap }]}>
          {sections.map((section) => (
            <View key={section.id} style={{ width: cardWidth }}>
              <SectionCard section={section} onPress={openSection} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgVoid,
  },
  content: {
    padding: spacing.s4,
    gap: spacing.s3,
    paddingBottom: spacing.s6 + 64, // clear the floating STAR launcher
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.display,
    fontWeight: '800',
  },
  caption: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    lineHeight: 17,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
