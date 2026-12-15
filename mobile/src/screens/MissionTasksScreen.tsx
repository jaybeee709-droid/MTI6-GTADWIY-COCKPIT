import React from 'react';
import SectionShell from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import MissionControlPanel from '../components/MissionControlPanel';
import { sectionById } from '../data/sections';

/**
 * Mission Control Tasks — dedicated mobile route (wave2 lane E
 * slice 1, safest parity gap: the panel and its structure already
 * shipped embedded in Operations). This is the same Mission
 * Control board, opened on Missions — not a second task store.
 * No task/mission store is populated or connected, so the board
 * is NO_DATA and the section is NOT_CONNECTED; nothing is seeded,
 * and completion stays Daniel-only (bots prepare, never complete).
 */
export default function MissionTasksScreen() {
  const section = sectionById('mission-tasks');
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock
        state="NOT_CONNECTED"
        note="Task board is NO_DATA: no missions or tasks are recorded yet and none are invented. This route hosts the same Mission Control panel as Operations — one board, no duplicate store. Unmeasured progress is UNKNOWN, never a percentage."
      />
      <MissionControlPanel initialSection="Missions" />
    </SectionShell>
  );
}
