/**
 * Hard Assets — Earnings branch structure (docs/HARD-ASSETS.md).
 *
 * INTEGRATION POINT: no sibling Hard Assets shared contract existed
 * on development at build time (2026-12-13), so this module is the
 * self-contained single definition for the Expo panel. If a shared
 * packages/knowledge-data hard-assets contract lands, that package
 * becomes the single home and this file becomes a re-export shim
 * (same pattern as mobile/src/theme/responsive.ts).
 *
 * Truth law: structure only. No prices, dealers, holdings, values,
 * alerts or scores live here. UNKNOWN is never zero, UNVERIFIED
 * stays UNVERIFIED, bots prepare only, distributions are
 * profits-only (verified profits; only loss is Daniel's spending),
 * and physical in hand is the preferred end state — a token or an
 * unallocated balance is a claim, never the asset.
 */

export const HARD_ASSET_SECTIONS = [
  'Overview',
  'Metals',
  'Gems',
  'Dealers',
  'Tokenized',
  'Vault',
  'Alerts',
] as const;
export type HardAssetSection = (typeof HARD_ASSET_SECTIONS)[number];

export interface HardAssetFamily {
  id: string;
  label: string;
  covers: string;
  /** What "physical in hand" means for this family. */
  inHand: string;
}

export const HARD_ASSET_FAMILIES: readonly HardAssetFamily[] = [
  {
    id: 'metals',
    label: 'Metals',
    covers: 'Gold, silver, platinum, palladium, copper — bars, rounds, mint coins',
    inHand: 'Weight, fineness, mint/refiner, serial where present — held and testable',
  },
  {
    id: 'gems',
    label: 'Gems',
    covers: 'Diamonds and coloured stones, loose and set',
    inHand: 'Stone in hand; cut/carat/colour/clarity as reported until independently verified',
  },
  {
    id: 'jewellery-watches',
    label: 'Jewellery & watches',
    covers: 'Wearable pieces with metal/stone content and/or maker value',
    inHand: 'Maker/hallmarks and condition recorded, never assumed',
  },
  {
    id: 'numismatic',
    label: 'Numismatic & collectibles',
    covers: 'Collector coins, notes, exonumia, graded/slabbed pieces',
    inHand: 'Grade is a named grader\u2019s opinion, recorded as such — never as fact',
  },
  {
    id: 'tokenized',
    label: 'Tokenized hard assets',
    covers: 'On-chain tokens claiming metal/asset backing',
    inHand: 'NOT in hand: a digital claim whose worth is evidenced backing + redemption only',
  },
  {
    id: 'vaulted',
    label: 'Vaulted & allocated',
    covers: 'Metal/assets held by a custodian for Daniel',
    inHand: 'Allocated + segregated or it is a claim; audit/insurance evidence required',
  },
];

/** Ten-level mastery ladder, per family. Levels advance only from
 *  recorded real activity with provenance — never from viewing a
 *  screen, and a level is never a score or a valuation. */
export const HARD_ASSET_LEVELS: readonly { level: number; label: string; earnedBy: string }[] = [
  { level: 1, label: 'Aware', earnedBy: 'Family opened, doctrine read (recorded visit only)' },
  { level: 2, label: 'Oriented', earnedBy: 'Forms, units and premium-over-spot understood; recorded notes' },
  { level: 3, label: 'Comparing', earnedBy: 'Recorded dealer comparisons with full cost stacks' },
  { level: 4, label: 'First in hand', earnedBy: 'First physical piece recorded as received and inspected' },
  { level: 5, label: 'Testing', earnedBy: 'Recorded weight/dimension/magnet/acid/XRF or gem tests, method named' },
  { level: 6, label: 'Storing deliberately', earnedBy: 'Recorded storage decision with insurance position stated' },
  { level: 7, label: 'Repeat buyer', earnedBy: 'Multiple recorded acquisitions across more than one source' },
  { level: 8, label: 'Seller-capable', earnedBy: 'Recorded buy-back/spread checks; exit cost known before entry' },
  { level: 9, label: 'Verified holder', earnedBy: 'Independent evidence on file (assay, certificate check, vault audit)' },
  { level: 10, label: 'Steward', earnedBy: 'Complete provenance per holding, insurance current, access instructions recorded' },
];

export type StorageClass = 'HOME_SAFE' | 'PROFESSIONAL_SEGREGATED' | 'PROFESSIONAL_ALLOCATED' | 'UNKNOWN';

export const STORAGE_CLASSES: readonly { id: StorageClass; label: string; note: string }[] = [
  {
    id: 'HOME_SAFE',
    label: 'Home safe',
    note: 'Physical, in Daniel\u2019s possession. Safe rating as recorded or UNKNOWN; never a precise address in the app; insurance position stated or UNKNOWN.',
  },
  {
    id: 'PROFESSIONAL_SEGREGATED',
    label: 'Professional segregated',
    note: 'Custodian holds Daniel\u2019s specific items, segregated from custodian and other-client assets. Terms, audit rights, fees and withdrawal cost recorded as evidenced.',
  },
  {
    id: 'PROFESSIONAL_ALLOCATED',
    label: 'Professional allocated',
    note: 'Specific bars/items allocated to Daniel by serial/identity. Serial list, allocation evidence, audit state, insurance and redemption terms recorded.',
  },
  {
    id: 'UNKNOWN',
    label: 'UNKNOWN',
    note: 'Storage not yet recorded. UNKNOWN is never presented as stored, insured, or safe. Anything neither segregated nor allocated is an unallocated claim, not vaulted metal.',
  },
];

/** Owner-entered physical holding. No bot, import, dealer feed or
 *  token balance creates one; entry truth state is always
 *  UNVERIFIED. Absent quantity/location/insurance = UNKNOWN. */
export interface HardAssetHolding {
  id: string;
  familyId: string;
  itemLabel: string;
  detail: string;
  /** Owner-entered piece count as text; '' = UNKNOWN, never 0-filled. */
  quantity: string;
  /** Provenance: source/dealer label + how Daniel acquired it. Required. */
  provenance: string;
  storageClass: StorageClass;
  /** Location label only; 'UNKNOWN' until Daniel records one. */
  locationLabel: string;
  /** Insurance position in Daniel's words; 'UNKNOWN' until stated. */
  insurance: string;
  authenticity: 'UNVERIFIED';
  recordedAt: string;
}

export interface HoldingInput {
  familyId: string;
  itemLabel: string;
  detail?: string;
  quantity?: string;
  provenance: string;
  storageClass?: StorageClass;
  locationLabel?: string;
  insurance?: string;
}

export function validateHoldingInput(
  input: HoldingInput,
  now: string = new Date().toISOString(),
): { ok: boolean; errors: string[]; record?: HardAssetHolding } {
  const errors: string[] = [];
  if (!HARD_ASSET_FAMILIES.some((f) => f.id === input.familyId)) {
    errors.push('Choose one of the six Hard Assets families.');
  }
  if (!input.itemLabel?.trim()) errors.push('Item label is required (your words).');
  if (!input.provenance?.trim()) {
    errors.push('Provenance is required — where it came from. No provenance, no record.');
  }
  const quantity = (input.quantity ?? '').trim();
  if (quantity && !/^\d+$/.test(quantity)) {
    errors.push('Quantity is a whole piece count, or blank for UNKNOWN — never an estimate.');
  }
  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    errors,
    record: {
      id: `holding-${now}-${Math.abs(hashCode(input.itemLabel + input.provenance))}`,
      familyId: input.familyId,
      itemLabel: input.itemLabel.trim(),
      detail: (input.detail ?? '').trim(),
      quantity,
      provenance: input.provenance.trim(),
      storageClass: input.storageClass ?? 'UNKNOWN',
      locationLabel: (input.locationLabel ?? '').trim() || 'UNKNOWN',
      insurance: (input.insurance ?? '').trim() || 'UNKNOWN',
      authenticity: 'UNVERIFIED',
      recordedAt: now,
    },
  };
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** Honest per-section state copy. Nothing here is LIVE: LIVE needs
 *  named, timestamped evidence, and none is connected. */
export const HARD_ASSET_SECTION_STATE: Record<
  HardAssetSection,
  { state: 'NOT_CONNECTED' | 'UNKNOWN' | 'UNVERIFIED'; note: string }
> = {
  Overview: {
    state: 'UNKNOWN',
    note: 'Earnings branch. Total value is UNKNOWN (\u2014) until a priced, evidenced valuation path exists; holdings count only from records Daniel enters. Physical in hand is the preferred end state.',
  },
  Metals: {
    state: 'NOT_CONNECTED',
    note: 'No spot/premium/spread source is connected, so every price figure is UNKNOWN — never zero, never filled in. Forms, testing and authenticity structure only.',
  },
  Gems: {
    state: 'NOT_CONNECTED',
    note: 'No lab/certificate verification route is connected. Reported stone characteristics stay UNVERIFIED until confirmed with the issuer independently.',
  },
  Dealers: {
    state: 'NOT_CONNECTED',
    note: 'Dealer engine is prepare-only and unpopulated: no dealer records exist yet. Comparisons will show the full cost stack and exit spread, UNKNOWN lines named, ending at OWNER APPROVAL.',
  },
  Tokenized: {
    state: 'UNKNOWN',
    note: 'A token is a claim, not the asset. Register is empty (NO_DATA); backing, custodian, audit and redemption stay UNKNOWN/UNVERIFIED until evidenced.',
  },
  Vault: {
    state: 'UNKNOWN',
    note: 'Home safe / professional segregated / professional allocated are different risk positions. Locations and insurance are UNKNOWN until Daniel records them; unallocated = claim, not vaulted metal.',
  },
  Alerts: {
    state: 'NOT_CONNECTED',
    note: 'No evidenced alert source is connected. Nothing is fabricated, nothing renders red without a confirmed active alert, and silence is never rendered green as \u201call safe\u201d.',
  },
};

/** Doctrine invariants the test script proves against this module. */
export function hardAssetViolations(): string[] {
  const out: string[] = [];
  if (HARD_ASSET_SECTIONS.length !== 7) out.push('expected 7 sections');
  if (HARD_ASSET_FAMILIES.length !== 6) out.push('expected 6 families');
  if (new Set(HARD_ASSET_FAMILIES.map((f) => f.id)).size !== 6) out.push('duplicate family ids');
  if (HARD_ASSET_LEVELS.length !== 10) out.push('expected levels 1-10');
  HARD_ASSET_LEVELS.forEach((l, i) => {
    if (l.level !== i + 1) out.push(`level ladder broken at index ${i}`);
  });
  for (const s of HARD_ASSET_SECTIONS) {
    const st = HARD_ASSET_SECTION_STATE[s];
    if (!st || !st.note) out.push(`section ${s} missing honest state`);
  }
  return out;
}
