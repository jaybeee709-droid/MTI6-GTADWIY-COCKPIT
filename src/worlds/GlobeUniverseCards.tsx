/* World Globe home — universe entry cards (Lane P visual, Dec 14 2026).
 * Classy gamified entry strip under the Globe header: each universe is a
 * card showing only recorded/measured state. Colour law: navy/cyan base,
 * violet #8B5CFF STAR/AI, gold value/treasury, green #32D74B verified
 * ONLY (not used here — live counts are cyan, never green-for-presence),
 * amber #FFB020 caution / not-connected, red never (no verified active
 * alert is claimed on this strip). No fabricated geography, earnings, or
 * activity: EVERY count is derived from its registry at render
 * (dex58Counts partition, CANONICAL_TRIBE, APPROVED_ANGEL_IDS,
 * ENCYCLOPEDIA_COUNTS) — no hand-typed count literals. Gold is the
 * single unified #D9A441. Intel rule: every card exposes provenance,
 * truth label and its Intel Fabric link (prepare-only,
 * CAN_EXECUTE=false). */
import { BookOpen, Bot, Coins, DollarSign, Gamepad2, Shield, Wallet } from 'lucide-react';
import type { WorldId } from '../app-types';
import { dex58Counts } from '../dex58-immersive';
import { CANONICAL_TRIBE } from '../bot-presence-v4';
import { APPROVED_ANGEL_IDS } from '../angel-registry';
import { ENCYCLOPEDIA_COUNTS } from '../encyclopedia-core';

const DEX = dex58Counts();
const ENC = ENCYCLOPEDIA_COUNTS;

interface UniverseCard {
  id: WorldId;
  label: string;
  icon: React.ReactNode;
  accent: string;
  /** Measured/recorded headline, quoted distinctly — never collapsed. */
  headline: string;
  detail: string;
  /** Intelligence state: provenance · truth · Intel Fabric link. */
  intel: string;
  /** Honest progress fraction where a measured denominator exists. */
  progress?: { value: number; max: number; label: string };
  tone: 'live' | 'caution' | 'star' | 'value';
  /** Status pill (Lane 28 visual depth): text + colour, never colour
   * alone; no pill upgrades the recorded state it names. */
  status: string;
}

const CARDS: UniverseCard[] = [
  {
    id: 'crypto',
    label: 'DEX AND CEX WORLD',
    icon: <Coins className="h-5 w-5" />,
    accent: '#00B7FF',
    headline: `${DEX.live}/${DEX.total} LIVE-LEG`,
    detail: `+${DEX.structured} structured · +${DEX.gatedOrNoFeed} gated/no-feed · modes ${DEX.modes} · bots ${DEX.bots}/${DEX.total}`,
    intel: 'Intel: derived partition · truth MEASURED · Fabric prepare-only',
    progress: { value: DEX.live, max: DEX.total, label: `${DEX.live} of ${DEX.total} DEX screens with a live leg` },
    tone: 'live',
    status: 'LIVE',
  },
  {
    id: 'earnings',
    label: 'EARNINGS',
    icon: <DollarSign className="h-5 w-5" />,
    accent: '#D9A441',
    headline: 'DISCOVERY',
    detail: 'Pipelines prepare · owner approves · no claimed income',
    intel: 'Intel: discovery registry · truth DISCOVERED≠VERIFIED · Fabric ranks, owner joins',
    tone: 'value',
    status: 'DISCOVERY',
  },
  {
    id: 'bots',
    label: 'BOT OPS',
    icon: <Bot className="h-5 w-5" />,
    accent: '#8B5CFF',
    headline: 'STAR COMMAND',
    detail: `${CANONICAL_TRIBE.length} Tribe principals · workers NOT_CONNECTED`,
    intel: 'Intel: canonical registry · truth RECORDED · Fabric assignment PROPOSED only',
    tone: 'star',
    status: 'STAR',
  },
  {
    id: 'wallet',
    label: 'WALLET',
    icon: <Wallet className="h-5 w-5" />,
    accent: '#FFB020',
    headline: 'NOT_CONNECTED',
    detail: 'Watch-only pipeline · owner registers address',
    intel: 'Intel: no source connected · truth UNKNOWN (never zero) · Fabric CAN_EXECUTE=false',
    tone: 'caution',
    status: 'NOT_CONNECTED',
  },
  {
    id: 'encyclopedia',
    label: 'ENCYCLOPEDIA',
    icon: <BookOpen className="h-5 w-5" />,
    accent: '#FFB020',
    headline: `${ENC.total.toLocaleString('en-US')} RECORDS`,
    detail: `${ENC.families} families · ${ENC.majors} majors · all UNVERIFIED`,
    intel: 'Intel: derived census · truth UNVERIFIED · Fabric reads via Knowledge Layer gate',
    tone: 'caution',
    status: 'UNVERIFIED',
  },
  {
    id: 'security',
    label: 'SECURITY',
    icon: <Shield className="h-5 w-5" />,
    accent: '#8B5CFF',
    headline: `${APPROVED_ANGEL_IDS.length} ANGELS`,
    detail: 'Approved registry · quiet until evidence',
    intel: 'Intel: approved registry · truth RECORDED · Fabric alerts need verified evidence',
    tone: 'star',
    status: 'REGISTRY',
  },
  {
    id: 'gtadwiy',
    label: "Yahawah's World",
    icon: <Gamepad2 className="h-5 w-5" />,
    accent: '#FFB020',
    headline: 'FREE ROAM',
    detail: 'Exploration shell · interiors NOT_CONNECTED',
    intel: 'Intel: simulation shell · truth SIMULATION (fictional) · Fabric no real-world claim',
    tone: 'caution',
    status: 'PARTIAL',
  },
];

export function GlobeUniverseCards({ onSelectWorld }: { onSelectWorld?: (world: WorldId) => void }) {
  return (
    <nav aria-label="Universes" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-2">
      {CARDS.map((card) => (
        <button
          key={card.id}
          type="button"
          disabled={!onSelectWorld}
          onClick={() => onSelectWorld?.(card.id)}
          aria-label={`Open ${card.label} — ${card.headline}, ${card.detail}. ${card.intel}`}
          className="min-h-[44px] min-w-0 text-left rounded-xl border border-t-2 bg-gradient-to-b from-[#0E1830] via-[#0B1220] to-[#050505] p-3 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition hover:bg-[#00B7FF]/5 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00B7FF] disabled:opacity-60"
          style={{ borderColor: `${card.accent}55`, borderTopColor: card.accent }}
        >
          <span className="flex items-center gap-2" style={{ color: card.accent }}>
            {card.icon}
            <span className="min-w-0 flex-1 text-[11px] font-mono tracking-widest truncate">{card.label}</span>
            <span
              className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-mono font-bold tracking-wide"
              style={{ borderColor: `${card.accent}88`, color: card.accent }}
            >
              {card.status}
            </span>
          </span>
          <span className="mt-2 block text-sm font-semibold tracking-wide text-white truncate">
            {card.headline}
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug text-[#B8B8B8]">{card.detail}</span>
          <span className="mt-1 block text-[10px] leading-snug text-[#8B5CFF]">{card.intel}</span>
          {card.progress && (
            <span
              className="mt-2 block h-1.5 rounded-full bg-white/10 overflow-hidden"
              role="progressbar"
              aria-label={card.progress.label}
              aria-valuenow={card.progress.value}
              aria-valuemin={0}
              aria-valuemax={card.progress.max}
            >
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${Math.round((card.progress.value / card.progress.max) * 100)}%`,
                  background: card.accent,
                }}
              />
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
