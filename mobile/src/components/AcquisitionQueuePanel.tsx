import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  ACQUISITION_QUEUE, acquisitionQueueSummary,
} from '../../../packages/knowledge-data/src/acquisition-queue';

/** Mobile parity: Owner Acquisition Queue, same registry. Registry
 *  state only — mobile calls no gateway/provider; live configured
 *  state is UNKNOWN here, never assumed. No new section/tab/count. */
export default function AcquisitionQueuePanel() {
  const s = acquisitionQueueSummary();
  const [open, setOpen] = useState<string | null>(ACQUISITION_QUEUE[0].id);
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>🔑 Owner Acquisition Queue</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {s.ownerCards} owner cards one by one · {s.keylessWired} keyless wired · live key status UNKNOWN on
        mobile (registry record only). Bots never sign up, fetch keys, or connect wallets.
      </Text>
      {ACQUISITION_QUEUE.map((c) => (
        <View key={c.id}>
          <Pressable accessibilityRole="button" accessibilityLabel={c.name}
            onPress={() => setOpen(open === c.id ? null : c.id)}
            style={[shellStyles.chip, { minHeight: touch.min }]}>
            <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
              #{c.order} {c.name}{c.envVar ? ` · ${c.envVar}` : ''}
            </Text>
          </Pressable>
          {open === c.id ? (
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
              Unlocks: {c.unlocks}{'\n'}
              {c.ownerSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}
