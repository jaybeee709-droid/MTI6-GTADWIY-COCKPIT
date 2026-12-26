/* Bot learning loop (owner Dec 26 02:46 EST): we learn from
 * mistakes to cut any loss. Post-trade review, loss attribution,
 * strategy scorecards, auto cut losers / pause strategies that
 * breach stops, lessons registry, verified-only scaling. Paper
 * first; real money prepare-only, owner approves/signs, never
 * guaranteed, CAN_EXECUTE=false. */
export interface LessonTrade {
  bot: string; symbol: string; status: string; pnl: number | null;
  strategy?: string; dir?: string;
}
export interface StrategyScore {
  strategy: string; settled: number; wins: number; losses: number;
  pnl: number; winRatePct: number | null; verdict: string; paused: boolean;
}
export const LEARNING_RULES = [
  'Every settled paper trade gets a post-trade review: what happened, why, what changes.',
  'Loss attribution names the cause plain: wrong direction, bad timing, faded/NO_DATA asset, stake too big, strategy not working.',
  'Auto cut losers: a strategy breaching its stop (3 straight losses or paper P&L below -$10) is PAUSED — bots stop using it until it re-earns trust on paper.',
  'Verified-only scaling: a strategy scales paper stake only after settled wins on wired assets; never on faded assets, never on hope.',
  'Lessons registry is owner-visible in plain words. Paper first, always; real money prepare-only, you approve and sign. Never guaranteed, never never-losing.',
];
export function strategyScorecards(trades: LessonTrade[]): StrategyScore[] {
  const by = new Map<string, LessonTrade[]>();
  for (const t of trades) {
    const k = t.strategy ?? 'unlabelled';
    by.set(k, [...(by.get(k) ?? []), t]);
  }
  return [...by.entries()].map(([strategy, rows]) => {
    const settledRows = rows.filter((t) => t.status === 'WIN' || t.status === 'LOSS');
    const wins = settledRows.filter((t) => t.status === 'WIN').length;
    const losses = settledRows.length - wins;
    const pnl = +rows.reduce((s, t) => s + (t.pnl ?? 0), 0).toFixed(2);
    let streak = 0;
    for (const t of rows) { if (t.status === 'LOSS') streak += 1; else if (t.status === 'WIN') break; }
    const paused = streak >= 3 || pnl < -10;
    const winRatePct = settledRows.length ? Math.round((wins / settledRows.length) * 1000) / 10 : null;
    const verdict = !settledRows.length
      ? 'NO_DATA — no settled paper trades yet, no claim made'
      : paused
        ? `PAUSED — cut the loss: ${streak >= 3 ? `${streak} straight losses` : `paper P&L $${pnl} breached -$10 stop`}. Bots stop this strategy until it re-earns trust on paper.`
        : winRatePct !== null && winRatePct >= 55.6
          ? 'Above break-even on settled paper — may scale paper stake slowly, verified-only.'
          : 'Below break-even — keep stake at minimum, review every loss, do not scale.';
    return { strategy, settled: settledRows.length, wins, losses, pnl, winRatePct, verdict, paused };
  });
}
export function lessonsFromTrades(trades: LessonTrade[]): string[] {
  const lessons: string[] = [];
  for (const t of trades.slice(0, 30)) {
    if (t.status === 'LOSS') {
      lessons.push(`Loss: ${t.bot} ${t.dir ?? ''} ${t.symbol} paper $${t.pnl ?? 'NO_DATA'} (${t.strategy ?? 'unlabelled'}) — lesson: direction/timing was wrong; cut stake, require stronger verified signal before this setup again.`);
    } else if (t.status === 'VOID_NO_DATA' || t.status === 'PENDING_NO_DATA') {
      lessons.push(`No-data: ${t.bot} ${t.symbol} could not settle on a verified price — lesson: faded/NO_DATA assets stay OFF and inert; never trade what is not wired.`);
    } else if (t.status === 'WIN') {
      lessons.push(`Win: ${t.bot} ${t.dir ?? ''} ${t.symbol} paper +$${t.pnl ?? 'NO_DATA'} (${t.strategy ?? 'unlabelled'}) — lesson: setup worked on a wired asset; repeat only with caps, do not chase.`);
    }
  }
  return lessons.length ? lessons.slice(0, 12)
    : ['No settled paper trades yet — lessons registry empty honest. First bot paper trades will write lessons here in plain words.'];
}
