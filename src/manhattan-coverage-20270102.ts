/* Whole-Manhattan coverage (owner Jan 2 2027 "U got the whole
 * Manhattan"). Honest answer encoded: neighbourhood nodes exist,
 * coverage is NOT complete — cameras blocked citywide (NYCDOT
 * agreement, 511NY approval), pics measured only where credited pack
 * has them, gaps named per neighbourhood. Nothing LIVE claimed.
 * Counts are source rows per neighbourhood view, never summed. */
export interface ManhattanNode {
  id: string; name: string;
  cameras: { wired: number; catalog: number; faded: number; gap: number; blocked: number };
  pics: { wired: number; gap: number };
  videos: { catalog: number; gap: number };
  transit: { wired: number; catalog: number; faded: number };
  places: { wired: number; catalog: number; gap: number };
  note: string;
}
const n = (
  id: string, name: string, camCatalog: number, picsWired: number,
  note: string,
): ManhattanNode => ({
  id, name,
  cameras: { wired: 0, catalog: camCatalog, faded: 0, gap: camCatalog ? 0 : 1, blocked: 2 },
  pics: { wired: picsWired, gap: picsWired ? 0 : 1 },
  videos: { catalog: 1, gap: 0 },
  transit: { wired: 1, catalog: 1, faded: 1 },
  places: { wired: 1, catalog: 1, gap: 0 },
  note,
});
export const MANHATTAN_NODES: ManhattanNode[] = [
  n('inwood', 'Inwood', 0, 0, 'North tip; camera/pic gaps named'),
  n('washington-heights', 'Washington Heights', 0, 0, 'Camera/pic gaps named'),
  n('harlem', 'Harlem', 0, 0, 'Pics 0 measured in credited pack = gap'),
  n('upper-west-side', 'Upper West Side', 0, 0, 'Camera/pic gaps named'),
  n('upper-east-side', 'Upper East Side', 0, 0, 'Camera/pic gaps named'),
  n('midtown', 'Midtown', 0, 0, 'Camera/pic gaps named'),
  n('times-square', 'Times Square', 1, 0, 'EarthCam Times Square North catalog link-out'),
  n('chelsea', 'Chelsea', 0, 0, 'Camera/pic gaps named'),
  n('union-square-14th', 'Union Square / 14th Street', 0, 0,
    'Deep node: lines L/N/Q/R/W/4/5/6 predicted; live cam + pics gaps'),
  n('greenwich-village', 'Greenwich Village', 0, 0, 'Camera/pic gaps named'),
  n('lower-east-side', 'Lower East Side', 0, 0, 'Camera/pic gaps named'),
  n('financial-district', 'Financial District', 0, 0, 'Camera/pic gaps named'),
  n('battery-park', 'Battery Park', 1, 0,
    'Statue of Liberty EarthCam catalog; NOAA Battery tide 8518750'),
];
export const MANHATTAN_COVERAGE = {
  nodes: MANHATTAN_NODES.length,
  complete: false,
  camerasWired: 0,
  blockedCitywide: ['NYCDOT BLOCKED_AGREEMENT', '511NY BLOCKED_APPROVAL'],
  creditedPicsManhattan: 6,
  verdict:
    'Whole Manhattan nodes yes; whole Manhattan live coverage no — ' +
    'cameras blocked citywide, pics/transit/places partial, gaps named.',
} as const;
export function manhattanProblems(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const node of MANHATTAN_NODES) {
    if (ids.has(node.id)) bad.push(`dupe:${node.id}`);
    ids.add(node.id);
    if (node.cameras.wired !== 0) bad.push(`${node.id}:camera-wired-claim`);
    if (node.cameras.blocked !== 2) bad.push(`${node.id}:blocked`);
  }
  if (MANHATTAN_COVERAGE.complete) bad.push('complete-claim');
  return bad;
}
