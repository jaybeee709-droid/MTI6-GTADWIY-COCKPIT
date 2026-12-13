/* Crypto master categories (2026-12-12, package 2).
 * 8 rail categories mapping the canonical 58 workspaces exactly
 * once. Category labels are a navigation layer only — canonical
 * workspace ids/titles/groups are never renamed. Core splits into
 * Command (home/globe/live-data/bot-ops/encyclopedia) + Core
 * Intelligence (the other 9 core workspaces); every other
 * category is its canonical registry group. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';

export interface CryptoCategory {
  id: string;
  label: string;
  accent: string;
  workspaceIds: string[];
}

const byGroup = (g: string) => CRYPTO_WORKSPACES.filter((w) => w.group === g).map((w) => w.id);
const COMMAND_IDS = ['home', 'globe', 'live-data', 'bot-ops', 'encyclopedia'];

/* Accents are navigation colour ONLY, never status: violet /
 * cyan / grey family — no red, amber, or green (status colours). */
export const CRYPTO_CATEGORIES: CryptoCategory[] = [
  { id: 'command', label: 'Command Center', accent: '#8B5CFF', workspaceIds: COMMAND_IDS },
  { id: 'core', label: 'Core Intelligence', accent: '#00B7FF', workspaceIds: byGroup('core').filter((id) => !COMMAND_IDS.includes(id)) },
  { id: 'trading', label: 'Trading', accent: '#C89BFF', workspaceIds: byGroup('trading') },
  { id: 'routing', label: 'Routing / Bridges', accent: '#5CC8FF', workspaceIds: byGroup('routing') },
  { id: 'yield', label: 'Yield / Capital', accent: '#B8B8B8', workspaceIds: byGroup('yield') },
  { id: 'derivatives', label: 'Derivatives', accent: '#7A5CFF', workspaceIds: byGroup('derivatives') },
  { id: 'infrastructure', label: 'Infrastructure / Network Earning', accent: '#00D4FF', workspaceIds: byGroup('infrastructure') },
  { id: 'specialized', label: 'Specialized Economies', accent: '#9A9A9A', workspaceIds: byGroup('specialized') },
];

export function categoryForWorkspace(id: string): CryptoCategory | null {
  return CRYPTO_CATEGORIES.find((c) => c.workspaceIds.includes(id)) ?? null;
}
export function categoryById(id: string): CryptoCategory | null {
  return CRYPTO_CATEGORIES.find((c) => c.id === id) ?? null;
}

export function cryptoCategoryViolations(): string[] {
  const bad: string[] = [];
  const seen = new Map<string, number>();
  for (const c of CRYPTO_CATEGORIES) {
    if (c.workspaceIds.length === 0) bad.push(`${c.id}:empty`);
    for (const id of c.workspaceIds) {
      seen.set(id, (seen.get(id) ?? 0) + 1);
      if (!CRYPTO_WORKSPACES.some((w) => w.id === id)) bad.push(`${c.id}:${id}:not-in-registry`);
    }
  }
  for (const w of CRYPTO_WORKSPACES) {
    const n = seen.get(w.id) ?? 0;
    if (n !== 1) bad.push(`${w.id}:mapped-${n}-times`);
  }
  if (CRYPTO_CATEGORIES.length !== 8) bad.push(`categories:${CRYPTO_CATEGORIES.length}!=8`);
  return bad;
}
