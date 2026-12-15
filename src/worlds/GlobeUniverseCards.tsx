/* World Globe home — universe entry cards (Lane P visual, Dec 14 2026).
 * Classy gamified entry strip under the Globe header: each universe is a
 * card showing only recorded/measured state. Colour law: navy/cyan base,
 * violet #8B5CFF STAR/AI, gold value/treasury, green #32D74B verified
 * ONLY (not used here — live counts are cyan, never green-for-presence),
 * amber #FFB020 caution / not-connected, red never (no verified active
 * alert is claimed on this strip). No fabricated geography, earnings, or
 * activity: counts quoted are the measured pins (DEX 53/58 live-leg + 2
 * structured + 3 gated/no-feed + 0 no-live-leg, modes 31, bots 58/58,
 * Angels 7 approved, encyclopedia
 * 2,784 records UNVERIFIED, wallet NOT_CONNECTED watch-only). */
import { BookOpen, Bot, Coins, DollarSign, Shield, Wallet } from 'lucide-react';
import type { WorldId } from '../app-types';
import { dex58Counts } from '../dex58-immersive';

const DEX = dex58Counts();

interface UniverseCard {
  id: WorldId;
  label: string;
  icon: React.ReactNode;
  accent: string;
  /** Measured/recorded headline, quoted distinctly — never collapsed. */
  headline: string;
  detail: string;
  /** Honest progress fraction where a measured denominator exists. */
  progress?: { value: number; max: number; label: string };
  tone: 'live' | 'caution' | 'star' | 'value';
}

const CARDS: UniverseCard[] = [
  {
    id: 'crypto',
    label: 'CRYPTO WORLD',
    icon: <Coins className="h-5 w-5" />,
    accent: '#00B7FF',
    headline: `${DEX.live}/${DEX.total} LIVE`,
    detail: `+${DEX.structured} structured · modes ${DEX.modes} · bots ${DEX.bots}/${DEX.total}`,
    progress: { value: DEX.live, max: DEX.total, label: `${DEX.live} of ${DEX.total} DEX screens live` },
    tone: 'live',
  },
  {
    id: 'earnings',
    label: 'EARNINGS',
    icon: <DollarSign className="h-5 w-5" />,
    accent: '#D9A441',
    headline: 'DISCOVERY',
    detail: 'Pipelines prepare · owner approves · no claimed income',
    tone: 'value',
  },
  {
    id: 'bots',
    label: 'BOT OPS',
    icon: <Bot className="h-5 w-5" />,
    accent: '#8B5CFF',
    headline: 'STAR COMMAND',
    detail: '12 Tribe principals · workers NOT_CONNECTED',
    tone: 'star',
  },
  {
    id: 'wallet',
    label: 'WALLET',
    icon: <Wallet className="h-5 w-5" />,
    accent: '#FFB020',
    headline: 'NOT_CONNECTED',
    detail: 'Watch-only pipeline · owner registers address',
    tone: 'caution',
  },
  {
    id: 'encyclopedia',
    label: 'ENCYCLOPEDIA',
    icon: <BookOpen className="h-5 w-5" />,
    accent: '#FFB020',
    headline: '2,784 RECORDS',
    detail: '28 families · 60 majors · all UNVERIFIED',
    tone: 'caution',
  },
  {
    id: 'security',
    label: 'SECURITY',
    icon: <Shield className="h-5 w-5" />,
    accent: '#8B5CFF',
    headline: '7 ANGELS',
    detail: 'Approved registry · quiet until evidence',
    tone: 'star',
  },
];

export function GlobeUniverseCards({ onSelectWorld }: { onSelectWorld?: (world: WorldId) => void }) {
  return (
    <nav aria-label="Universes" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
      {CARDS.map((card) => (
        <button
          key={card.id}
          type="button"
          disabled={!onSelectWorld}
          onClick={() => onSelectWorld?.(card.id)}
          aria-label={`Open ${card.label} — ${card.headline}, ${card.detail}`}
          className="min-h-[44px] min-w-0 text-left rounded-xl border bg-gradient-to-b from-[#0B1220] to-[#050505] p-3 transition hover:bg-[#00B7FF]/5 focus-visible:outline focus-visible:outline-2 disabled:opacity-60"
          style={{ borderColor: `${card.accent}55` }}
        >
          <span className="flex items-center gap-2" style={{ color: card.accent }}>
            {card.icon}
            <span className="text-[11px] font-mono tracking-widest truncate">{card.label}</span>
          </span>
          <span className="mt-2 block text-sm font-semibold tracking-wide text-white truncate">
            {card.headline}
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug text-[#B8B8B8]">{card.detail}</span>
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
