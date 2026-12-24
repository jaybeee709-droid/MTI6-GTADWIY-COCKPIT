/* Inventory A-Z — every box filled, dont miss (Daniel 2026-12-24:
 * "Fill inventory boxes bots know what do smart. Fill A-Z each box
 * dont miss."). Combines A-M + N-Z letter boxes with the 12 section
 * playbooks + 10 gap playbooks. Instruction cards only: bots
 * prepare/monitor, owner approves, execution DISABLED everywhere,
 * canExecute false, no profit guaranteed, honest states never
 * upgraded here. */
import { INVENTORY_AZ_A_M, validateInventoryAzAM } from './inventory-az-a-m';
import { INVENTORY_AZ_N_Z, validateInventoryAzNZ } from './inventory-az-n-z';
import {
  INVENTORY_BOX_PLAYBOOKS,
  INVENTORY_GAP_PLAYBOOKS,
  validateInventoryBoxPlaybooks,
} from './inventory-box-playbooks';

export interface InventoryAzEntry {
  letter: string;
  topic: string;
  whatIsInBox: readonly string[];
  botJob: string;
  smartSteps: readonly string[];
  checksBeforeActing: readonly string[];
  neverDo: readonly string[];
  escalateToOwnerWhen: readonly string[];
  successEvidence: readonly string[];
  honestState: string;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
}

/** All 26 letter boxes, A to Z, none missing. */
export const INVENTORY_AZ: readonly InventoryAzEntry[] = [
  ...INVENTORY_AZ_A_M,
  ...INVENTORY_AZ_N_Z,
];

export const INVENTORY_AZ_LETTERS: readonly string[] =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function inventoryAzBox(letter: unknown): InventoryAzEntry | null {
  if (typeof letter !== 'string') return null;
  const wanted = letter.trim().toUpperCase();
  return INVENTORY_AZ.find((b) => b.letter === wanted) ?? null;
}

export function inventoryAzCounts() {
  return {
    letters: INVENTORY_AZ.length,
    lettersExpected: 26,
    sectionBoxes: INVENTORY_BOX_PLAYBOOKS.length,
    gapBoxes: INVENTORY_GAP_PLAYBOOKS.length,
    totalBoxes:
      INVENTORY_AZ.length +
      INVENTORY_BOX_PLAYBOOKS.length +
      INVENTORY_GAP_PLAYBOOKS.length,
    execution: 'DISABLED' as const,
    canExecute: false as const,
    guaranteedProfit: false as const,
  };
}

/** Empty array = A-Z complete, every box filled, gates closed. */
export function validateInventoryAz(): string[] {
  const bad: string[] = [
    ...validateInventoryAzAM(),
    ...validateInventoryAzNZ(),
    ...validateInventoryBoxPlaybooks(),
  ];
  const letters = INVENTORY_AZ.map((b) => b.letter);
  if (letters.join('') !== INVENTORY_AZ_LETTERS.join('')) {
    bad.push(`letters-not-a-to-z:${letters.join('')}`);
  }
  for (const b of INVENTORY_AZ) {
    if (!b.topic || !b.botJob || !b.honestState) bad.push(`empty:${b.letter}`);
    for (const field of [
      b.whatIsInBox, b.smartSteps, b.checksBeforeActing,
      b.neverDo, b.escalateToOwnerWhen, b.successEvidence,
    ]) {
      if (!field.length || field.some((x) => !x.trim())) {
        bad.push(`unfilled:${b.letter}`);
      }
    }
    if (b.execution !== 'DISABLED' || b.canExecute !== false ||
        b.guaranteedProfit !== false) {
      bad.push(`gate-open:${b.letter}`);
    }
  }
  return bad;
}
