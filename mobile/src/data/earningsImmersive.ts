/**
 * Earnings Immersive — phone = tablet grouping contract.
 * Pure logic, no React Native, no amounts: the 20 canonical
 * Earnings categories (packages/knowledge-data worlds-data)
 * grouped into four "stars" around the smaller World Engine
 * Map representation, plus the Hard Assets / metals star
 * (an Earnings branch, not a 21st category). Every category
 * appears exactly once — the harness proves it. Totals are
 * UNKNOWN (—), pins are NO_PINS until a recorded opportunity
 * with recorded coordinates exists; nothing here invents a
 * place, price, holding, or earning.
 */

export interface EarningsStar {
  id: 'rentals-local' | 'platforms-services' | 'rewards-commerce' | 'ventures-money' | 'metals-hard-assets';
  label: string;
  blurb: string;
  /** Canonical category names; empty for the metals branch star. */
  categories: readonly string[];
}

export const EARNINGS_STARS: readonly EarningsStar[] = [
  {
    id: 'rentals-local',
    label: 'Rentals & Local',
    blurb: 'Place-bound earning: rentals, gig work and local opportunities. Pins only from a recorded opportunity with recorded coordinates.',
    categories: ['Rental Opportunities', 'Gig Economy Opportunities', 'Local Money-Making Opportunities'],
  },
  {
    id: 'platforms-services',
    label: 'Platforms & Services',
    blurb: 'Platform and service earning: freelance, AI services, content, affiliate/referral and survey work. No platform account is connected here.',
    categories: [
      'Freelance Opportunities', 'AI Service Opportunities', 'Content Creation Earnings',
      'Affiliate Programs', 'Referral Programs', 'Survey Opportunities', 'Side Hustles',
    ],
  },
  {
    id: 'rewards-commerce',
    label: 'Rewards & Commerce',
    blurb: 'Rewards and commerce earning: cashback, points, gift cards, rebates, coupons and promotions. Balances UNKNOWN until a source is connected.',
    categories: [
      'Cashback', 'Reward Programs', 'Loyalty Points', 'Gift Cards',
      'Rebates', 'Coupons', 'Promotional Offers', 'Commerce Opportunities',
    ],
  },
  {
    id: 'ventures-money',
    label: 'Ventures & Money',
    blurb: 'Money-side ventures: banking bonuses and savings rewards. No bank is connected; amounts stay UNKNOWN (—), never zero.',
    categories: ['Banking Bonuses', 'Savings Rewards'],
  },
  {
    id: 'metals-hard-assets',
    label: 'Metals & Hard Assets',
    blurb: 'Hard Assets branch of Earnings: metals, gems, dealers, tokenized claims, vault. Holdings NO_DATA until Daniel records them; distributions profits-only.',
    categories: [],
  },
];

/* Single home: packages/knowledge-data principal-registry
 * (mobile package import pattern) — re-exported unchanged. */
import { CANONICAL_TRIBE } from '../../../packages/knowledge-data/src/principal-registry';
export { CANONICAL_TRIBE };

export interface MissionTodo { id: string; label: string; done: boolean; progress: string }

export function missionTodoSummary(missions: readonly MissionTodo[]) {
  const open = missions.filter((m) => !m.done);
  return {
    total: missions.length,
    done: missions.length - open.length,
    open: open.length,
    next: open[0] ?? null,
    state: missions.length === 0 ? 'NO_DATA' : open.length === 0 ? 'ALL_RECORDED_DONE' : 'OPEN',
  } as const;
}

/** Honest pin label: measured zero pins is NO_PINS, never a drawn place. */
export function pinStateLabel(pins: number): string {
  return pins > 0 ? `${pins} honest pin(s) from recorded coordinates` : 'NO_PINS — no recorded coordinates yet';
}

export function earningsImmersiveViolations(canonical: readonly string[]): string[] {
  const out: string[] = [];
  const grouped = EARNINGS_STARS.flatMap((s) => [...s.categories]);
  if (grouped.length !== canonical.length) out.push(`grouped ${grouped.length} != canonical ${canonical.length}`);
  if (new Set(grouped).size !== grouped.length) out.push('duplicate category in stars');
  for (const c of canonical) if (!grouped.includes(c)) out.push(`missing category: ${c}`);
  for (const c of grouped) if (!canonical.includes(c)) out.push(`invented category: ${c}`);
  if (CANONICAL_TRIBE.length !== 12) out.push('Tribe must be the canonical 12');
  return out;
}
