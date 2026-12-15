import React from 'react';
import SectionShell from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import MissionControlPanel from '../components/MissionControlPanel';
import { sectionById } from '../data/sections';

/**
 * Mission Control Projects — dedicated mobile route (wave2 lane E
 * slice 1, safest parity gap: the panel and its structure already
 * shipped embedded in Operations). Opens on the Making/project
 * stages of the same Mission Control panel — not a second project
 * store. No project is recorded, so the board is NO_DATA and the
 * section is NOT_CONNECTED; no stage, cost, or progress is claimed
 * ahead of measured evidence, and completion stays Daniel-only.
 */
export default function MissionProjectsScreen() {
  const section = sectionById('mission-projects');
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock
        state="NOT_CONNECTED"
        note="Project board is NO_DATA: no project is recorded yet and none is invented. This route hosts the same Mission Control panel as Operations, opened on its project (Making) stages — one board, no duplicate store. Costs and progress stay UNKNOWN until recorded from real activity."
      />
      <MissionControlPanel initialSection="Making" />
    </SectionShell>
  );
}
