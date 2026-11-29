/* Flat world map engine — split in v267 into sibling modules
 * (WorldMapEngine-core / -types / -math / -floor / -night / -terrain /
 * -tiles / -scene / -gestures). This barrel is the public API, unchanged. */
export { WorldMapEngine } from './WorldMapEngine-core';
export type {
  MapEngineStatus,
  MapMarker,
  MapTerrainMode,
  MapViewReport,
} from './WorldMapEngine-types';
