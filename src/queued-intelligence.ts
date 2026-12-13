/* Single home: packages/knowledge-data (shared web + Expo
 * mobile/tablet). This web wrapper binds the recorded asset
 * universe (src/asset-universe.ts + contract catalogue) into
 * the shared contract so existing web callers keep their API;
 * mobile imports the package contract directly. */
import { assetUniverse } from './asset-universe';
import {
  perTokenSurface as perTokenSurfaceShared,
  perTokenSymbols as perTokenSymbolsShared,
  queuedIntelligenceViolations as queuedIntelligenceViolationsShared,
  type PerTokenSurface,
} from '../packages/knowledge-data/src/queued-intelligence';

export * from '../packages/knowledge-data/src/queued-intelligence';

export function perTokenSymbols(): string[] {
  return perTokenSymbolsShared(assetUniverse());
}

export function perTokenSurface(symbol: string): PerTokenSurface | null {
  return perTokenSurfaceShared(symbol, assetUniverse());
}

export function queuedIntelligenceViolations(): string[] {
  return queuedIntelligenceViolationsShared(assetUniverse());
}
