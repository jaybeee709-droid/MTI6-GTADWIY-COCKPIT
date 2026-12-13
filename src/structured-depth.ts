/* Single home: packages/knowledge-data (shared web + Expo
 * mobile/tablet). This web wrapper binds workspace panel
 * coverage (src/workspace-structured-panels.ts) into the shared
 * contract so existing web callers keep their API; mobile
 * imports the package contract directly. */
import { workspacePanelCoverage } from './workspace-structured-panels';
import {
  globeRegistryCounts as globeRegistryCountsShared,
  structuredDepthViolations as structuredDepthViolationsShared,
} from '../packages/knowledge-data/src/structured-depth';

export * from '../packages/knowledge-data/src/structured-depth';

export function globeRegistryCounts() {
  return globeRegistryCountsShared(workspacePanelCoverage());
}

export function structuredDepthViolations(): string[] {
  return structuredDepthViolationsShared(workspacePanelCoverage());
}
