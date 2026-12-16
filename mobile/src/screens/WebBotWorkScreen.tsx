import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readBotWork } from '../data/registry';

/**
 * Web — Bot Work — dedicated mobile route (Wave 6 mobile parity;
 * was a GAP, last two with Data Analytics). Web subtitle: "Web
 * work queue for bots".
 *
 * Read-only facade over readBotWork (registry.ts): canonical
 * Tribe principals only, no copy, no new store. Like web, this
 * window fetches nothing itself, embeds no video player, and
 * never bypasses a blocked page; fetching lives in the Tribe
 * Web Harvest on web Bot Operations. Queue / harvest / saved
 * knowledge are NOT_CONNECTED on mobile, activity UNMEASURED
 * ("—"), never a measured zero and never bot activity. No
 * input, link, fetch, sign-in, or submit affordance; Runtime
 * HOLD, dispatched 0, execution DISABLED.
 */
export default function WebBotWorkScreen() {
  const section = sectionById('web-bot-work');
  const work = readBotWork();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!work.ok || !work.data ? (
        <TruthBlock state="UNAVAILABLE" note={work.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock state="NOT_CONNECTED" note={work.data.note}>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Bot Work Queue</Text><Text style={shellStyles.rowValue}>{work.data.queueState}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Tribe Web Harvest</Text><Text style={shellStyles.rowValue}>{work.data.harvestState}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Saved bot knowledge</Text><Text style={shellStyles.rowValue}>{work.data.knowledgeState}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Bot activity</Text><Text style={shellStyles.rowValue}>{work.data.activityState} ({work.data.workersActive})</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Dispatched</Text><Text style={shellStyles.rowValue}>{work.data.dispatched}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{work.data.execution}</Text></View>
          </TruthBlock>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Web work channels</Text>
            <Text style={shellStyles.caption}>
              The three web inputs, read-only. This is not another browser — it cannot open Safari, Chrome, or Tor, and it never bypasses a page that blocks it.
            </Text>
            {work.data.channels.map((c) => (
              <View key={c.id}>
                <View style={shellStyles.rowBetween}>
                  <Text style={shellStyles.rowLabel}>{c.label}</Text>
                  <Text style={shellStyles.rowValue}>{c.state}</Text>
                </View>
                <Text style={shellStyles.caption}>{c.note}</Text>
              </View>
            ))}
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Tribe principals</Text>
            <Text style={shellStyles.caption}>
              The {work.data.principals.length} persistent principals — permanent identities from the canonical roster ({work.provenance}; UNVERIFIED / {work.freshness}). A listed identity is not a running bot; assignments and activity are NOT_CONNECTED / UNMEASURED on this device.
            </Text>
            {work.data.principals.map((p) => (
              <View key={p.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{p.order}. {p.displayName}</Text>
                <Text style={shellStyles.caption}>queue NOT_CONNECTED</Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            Activity log: NO_DATA on mobile — no bot step is invented or timed here. Assign web work on web Bot Operations.
          </Text>
        </>
      )}
    </SectionShell>
  );
}
