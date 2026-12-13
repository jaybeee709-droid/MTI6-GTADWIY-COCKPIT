import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import StatusPill from './StatusPill';
import { answerLocallyMobile } from '../star/localBrain';
import { createSessionStore, LANE_B_LAYERS } from '../storage/adapter';
import { useResponsive } from '../theme/useResponsive';
import { BOT_NAMES } from '../../../packages/knowledge-data/src/living-world-2';
import {
  CONVERSATION_LAYOUTS,
  ENTRY_EXIT_STYLES,
  PARTICIPATION_LEVELS,
  canSpeak,
  defaultConversationalPrefs,
  nextLevel,
  priorityLabel,
  responseQueue,
  type ConversationalPrefs,
} from '../../../packages/knowledge-data/src/conversational-v3';

/** Conversational v3, same shared contract as web: STAR + 12
 *  canonical Tribe participants, participation levels (single
 *  lead), layouts, entry/exit styles, response priority.
 *  Observer/muted never speak; lines stay recorded/DEMO. */
const convStore = createSessionStore<ConversationalPrefs>(defaultConversationalPrefs(), {
  persistKey: 'conversational-v3-mobile-v1',
});

interface Props {
  visible: boolean;
  onClose: () => void;
}

interface Turn {
  role: 'owner' | 'star';
  text: string;
}

/** Thread lives in the Lane B reactive store with Zustand
 * persist over the kv seam: it survives restart only inside a
 * development build where encrypted MMKV truly opened
 * (PERSISTED_NATIVE); in Expo Go / web it stays session-only,
 * and the caption below says which, measured. */
const threadStore = createSessionStore<Turn[]>([
  {
    role: 'star',
    text: 'STAR local brain (DEMO) on this device: deterministic answers from the canonical records, no AI model, no gateway, no Runtime, execution disabled. Ask about the Encyclopedia, World Engine, Tribes, Crypto World, or search a title.',
  },
], { persistKey: 'star-thread-v1' });

export default function StarPanel({ visible, onClose }: Props) {
  const layout = useResponsive();
  const [turns, setTurns] = useState<Turn[]>(threadStore.get());
  const [draft, setDraft] = useState('');
  const [conv, setConv] = useState<ConversationalPrefs>(convStore.get());
  const [selectedBot, setSelectedBot] = useState<string>('STAR');
  const [bubbleExpanded, setBubbleExpanded] = useState(true);

  useEffect(() => threadStore.subscribe(setTurns), []);
  useEffect(() => convStore.subscribe(setConv), []);

  if (!visible) return null;

  const send = () => {
    const q = draft.trim();
    if (!q) return;
    const reply = answerLocallyMobile(q);
    threadStore.set([
      ...threadStore.get(),
      { role: 'owner', text: q },
      { role: 'star', text: reply.text },
    ]);
    setDraft('');
  };

  return (
    <View
      style={[
        styles.overlay,
        layout.starSheet === 'right' && styles.overlayRight,
      ]}
      accessibilityViewIsModal
    >
      <View
        style={[
          styles.sheet,
          layout.starSheet === 'right' && {
            width: layout.starSheetWidth,
            maxHeight: '100%',
            height: '100%',
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: radius.sheet,
            borderLeftWidth: 1,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.starGlyph}>✨</Text>
          <View style={styles.headerBody}>
            <Text style={styles.title}>STAR</Text>
            <Text style={styles.subtitle}>Local brain on this device</Text>
          </View>
          <StatusPill state="DEMO" />
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close STAR"
            style={styles.closeBtn}
          >
            <Text style={styles.closeGlyph}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.convBlock}>
          <Text style={styles.convHead}>
            Command council — tap a participant bubble, cycle its level in the bubble
          </Text>
          <View style={styles.chipRow}>
            {BOT_NAMES.map((name) => {
              const level = conv.levels[name] ?? (name === 'STAR' ? 'lead' : 'observer');
              const queue = responseQueue(
                BOT_NAMES.map((n, i) => ({
                  name: n,
                  level: conv.levels[n] ?? (n === 'STAR' ? 'lead' : 'observer'),
                  rank: i,
                  joinedAt: i,
                  urgentAlert: false,
                })),
              );
              const cand = queue.find((q) => q.name === name);
              return (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={`${name} participation ${level}`}
                  onPress={() => {
                    setSelectedBot(name);
                    setBubbleExpanded(true);
                  }}
                  style={[
                    styles.convChip,
                    layout.isTablet && styles.convChipTablet,
                    canSpeak(level) && { borderColor: colors.purpleAi },
                    selectedBot === name && { borderColor: colors.blueElectric },
                  ]}
                >
                  <Text style={styles.convChipText}>
                    {name} · {level.toUpperCase()}
                    {cand ? ` · ${priorityLabel(cand, queue)}` : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {(() => {
            const level = conv.levels[selectedBot] ?? (selectedBot === 'STAR' ? 'lead' : 'observer');
            const queue = responseQueue(
              BOT_NAMES.map((n, i) => ({
                name: n,
                level: conv.levels[n] ?? (n === 'STAR' ? 'lead' : 'observer'),
                rank: i,
                joinedAt: i,
                urgentAlert: false,
              })),
            );
            const cand = queue.find((q) => q.name === selectedBot);
            return (
              <View style={[styles.bubble, { borderColor: selectedBot === 'STAR' ? colors.purpleAi : colors.blueDim }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${selectedBot} bubble ${bubbleExpanded ? 'collapse' : 'expand'}`}
                  onPress={() => setBubbleExpanded((v) => !v)}
                  style={styles.bubbleHead}
                >
                  <Text style={styles.bubbleTitle}>
                    {selectedBot} · {level.toUpperCase()}
                    {cand ? ` · ${priorityLabel(cand, queue)}` : ' · does not speak'}
                  </Text>
                  <Text style={styles.bubbleToggle}>{bubbleExpanded ? '▾' : '▸'}</Text>
                </Pressable>
                {bubbleExpanded ? (
                  <>
                    <Text style={styles.caption}>
                      {canSpeak(level)
                        ? 'May speak in priority order. No recorded line for this bot in this thread — nothing is invented for it.'
                        : 'Observer/muted: present and visible, never speaks until Daniel changes its level.'}{' '}
                      Identity is permanent; level is an assignment only.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Cycle ${selectedBot} participation level`}
                      onPress={() => {
                        const next = nextLevel(level);
                        const levels = { ...conv.levels };
                        if (next === 'lead') {
                          for (const k of Object.keys(levels)) {
                            if (levels[k] === 'lead') levels[k] = 'active';
                          }
                        }
                        levels[selectedBot] = next;
                        convStore.set({ ...conv, levels });
                      }}
                      style={styles.convChip}
                    >
                      <Text style={styles.convChipText}>
                        CYCLE LEVEL → {nextLevel(level).toUpperCase()}
                      </Text>
                    </Pressable>
                  </>
                ) : null}
              </View>
            );
          })()}
          <View style={styles.chipRow}>
            {CONVERSATION_LAYOUTS.map((l) => (
              <Pressable
                key={l.id}
                accessibilityRole="button"
                onPress={() => convStore.set({ ...conv, layout: l.id })}
                style={[styles.convChip, conv.layout === l.id && { borderColor: colors.borderActive }]}
              >
                <Text style={styles.convChipText}>{l.label}</Text>
              </Pressable>
            ))}
            {ENTRY_EXIT_STYLES.map((e) => (
              <Pressable
                key={e.id}
                accessibilityRole="button"
                onPress={() => convStore.set({ ...conv, entryExit: e.id })}
                style={[styles.convChip, conv.entryExit === e.id && { borderColor: colors.borderActive }]}
              >
                <Text style={styles.convChipText}>{e.label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.caption}>
            {PARTICIPATION_LEVELS.map((l) => `${l.label}: ${l.note}`).join(' · ')} Layout{' '}
            {conv.layout}, entry/exit {conv.entryExit}. Observer/muted never speak.
          </Text>
        </View>

        <ScrollView style={styles.thread} contentContainerStyle={styles.threadBody}>
          {turns.map((turn, i) => (
            <View
              key={i}
              style={[styles.message, turn.role === 'owner' ? styles.ownerMessage : styles.starMessage]}
            >
              <Text style={styles.messageText}>{turn.text}</Text>
              {turn.role === 'star' ? (
                <Text style={styles.demoFooter}>STAR local brain — DEMO, no live AI connected.</Text>
              ) : null}
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            placeholder="Ask the records…"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Message STAR local brain"
            returnKeyType="send"
          />
          <Pressable
            onPress={send}
            accessibilityRole="button"
            accessibilityLabel="Send to STAR local brain"
            style={styles.sendBtn}
          >
            <Text style={styles.sendGlyph}>➤</Text>
          </Pressable>
          <Pressable
            disabled
            accessibilityLabel="Voice input is not connected yet"
            style={[styles.toolBtn, styles.toolBtnDisabled]}
          >
            <Text style={styles.toolGlyph}>🎙</Text>
          </Pressable>
          <Pressable
            disabled
            accessibilityLabel="Camera is not connected yet"
            style={[styles.toolBtn, styles.toolBtnDisabled]}
          >
            <Text style={styles.toolGlyph}>📷</Text>
          </Pressable>
        </View>
        <Text style={styles.caption}>
          Storage: {LANE_B_LAYERS.map((l) => `${l.technology} ${l.state}`).join(' · ')}. Thread{' '}
          {threadStore.state === 'PERSISTED_NATIVE'
            ? 'persists in encrypted MMKV on this device (restart proof pending).'
            : 'is session-only here, not persisted (development build required).'}{' '}
          Voice and camera stay off until genuinely built.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    zIndex: 200,
  },
  sheet: {
    backgroundColor: colors.panel,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: spacing.s4,
    gap: spacing.s4,
    // Focus Mode: near-full-screen over the faded, preserved
    // workspace (overlay above); closing restores it exactly
    // because the navigator underneath never unmounts.
    height: '94%',
    maxHeight: '94%',
  },
  bubble: {
    borderWidth: 1, borderRadius: radius.card, padding: spacing.s3,
    gap: spacing.s2, backgroundColor: colors.panelRaised,
  },
  bubbleHead: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    minHeight: 44,
  },
  bubbleTitle: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '800' },
  bubbleToggle: { color: colors.blueElectric, fontSize: fontSize.title, fontWeight: '800' },
  convChipTablet: { flexBasis: '48%', flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  starGlyph: { fontSize: 24 },
  headerBody: { flex: 1, gap: 2 },
  title: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: colors.textMuted, fontSize: fontSize.caption },
  closeBtn: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
    borderRadius: 18, borderWidth: 1, borderColor: colors.border,
  },
  closeGlyph: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  overlayRight: { justifyContent: 'flex-start', alignItems: 'flex-end' },
  convBlock: { gap: spacing.s2 },
  convHead: {
    color: colors.textSecondary, fontSize: fontSize.caption,
    fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  convChip: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 999,
    paddingHorizontal: spacing.s3, minHeight: 44, justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  convChipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
  thread: { flexGrow: 0 },
  threadBody: { gap: spacing.s2 },
  message: {
    backgroundColor: colors.panelRaised, borderWidth: 1,
    borderRadius: radius.card, padding: spacing.s4, gap: spacing.s2,
  },
  starMessage: { borderColor: colors.purpleAi },
  ownerMessage: { borderColor: colors.borderActive, marginLeft: spacing.s4 },
  messageText: { color: colors.textPrimary, fontSize: fontSize.body, lineHeight: 21 },
  demoFooter: { color: colors.purpleAi, fontSize: fontSize.caption, fontWeight: '700' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  input: {
    flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    backgroundColor: colors.bgVoid, color: colors.textPrimary,
    paddingHorizontal: spacing.s3, minHeight: 44, fontSize: fontSize.body,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 10, borderWidth: 1,
    borderColor: colors.borderActive, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  sendGlyph: { color: colors.blueElectric, fontSize: 17, fontWeight: '700' },
  toolBtn: {
    width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panelRaised,
  },
  toolBtnDisabled: { opacity: 0.45 },
  toolGlyph: { fontSize: 17 },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
});
