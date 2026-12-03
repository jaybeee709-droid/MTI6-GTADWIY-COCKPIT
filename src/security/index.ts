/* MTI6-GTADWIY-COCKPIT — Security module barrel (PQC Phase 1, 2026-12-03)
 *
 * The Crypto Layer (interface + current-algorithm implementation +
 * typed PQC future slots) and the CBOM registry (inventory of the
 * crypto material the app actually uses today).
 *
 * Nothing in this module is wired into a call path. The Security
 * screen reads the descriptors for display only.
 */

export {
  CRYPTO_LAYER_DESCRIPTOR,
  CURRENT_ALGORITHMS,
  HYBRID_MODE,
  MIGRATION_PROGRESS,
  PQC_ALGORITHM_SLOTS,
  CryptoNotImplementedError,
  createCurrentCryptoLayer,
} from './crypto-layer';
export type {
  AlgorithmId,
  AlgorithmSlot,
  ClassicalAlgorithmId,
  CryptoLayer,
  CryptoStatus,
  HybridMode,
  MigrationProgress,
  MigrationStage,
  PqcAlgorithmId,
} from './crypto-layer';

export { CBOM_ENTRIES, PQC_READINESS, cbomCounts } from './cbom';
export type { CbomCategory, CbomEntry } from './cbom';
