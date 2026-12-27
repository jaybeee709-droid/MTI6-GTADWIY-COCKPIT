/* Living World alerts / queue / records (owner Dec 26 22:26 EST).
 * The left-edge toggle lights up when Daniel needs an alert:
 * big profit, the 9pm profit/loss list + tomorrow plan, bot task
 * results. Queue = loading/downloading/work waiting. Records =
 * what completed. TRUTH: amounts come only from records actually
 * written on this device; no record = NO_DATA, never $0, never
 * an invented profit. Execution stays DISABLED. */

export type AlertKind = 'BIG_PROFIT' | 'NINE_PM' | 'BOT_RESULT' | 'SYSTEM';
export interface LivingAlert {
  id: string; kind: AlertKind; title: string; detail: string;
  at: number; read: boolean;
}
export interface QueueItem {
  id: string; label: string;
  state: 'QUEUED' | 'LOADING' | 'DOWNLOADING' | 'RUNNING' | 'BLOCKED';
  detail: string; at: number;
}
export interface CompletedRecord {
  id: string; label: string; detail: string; at: number;
  /** signed amount ONLY when a real record carries one */
  amount: number | null;
}

export const ALERTS_KEY = 'mti6.living-alerts.v1';
export const QUEUE_KEY = 'mti6.living-queue.v1';
export const RECORDS_KEY = 'mti6.living-records.v1';
export const BIG_PROFIT_THRESHOLD = 100; // alert at/above, recorded only

function load<T>(key: string, guard: (x: unknown) => x is T): T[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown;
    return Array.isArray(raw) ? raw.filter(guard) : [];
  } catch { return []; }
}
function store(key: string, rows: unknown[]): void {
  try { localStorage.setItem(key, JSON.stringify(rows.slice(0, 200))); } catch { /* full */ }
  try { window.dispatchEvent(new Event('mti6-living-alerts')); } catch { /* non-browser */ }
}
const isAlert = (x: unknown): x is LivingAlert =>
  !!x && typeof x === 'object' && typeof (x as LivingAlert).title === 'string'
  && typeof (x as LivingAlert).at === 'number';
const isQueue = (x: unknown): x is QueueItem =>
  !!x && typeof x === 'object' && typeof (x as QueueItem).label === 'string';
const isRecord = (x: unknown): x is CompletedRecord =>
  !!x && typeof x === 'object' && typeof (x as CompletedRecord).label === 'string'
  && typeof (x as CompletedRecord).at === 'number';

export const loadAlerts = (): LivingAlert[] => load(ALERTS_KEY, isAlert);
export const loadQueue = (): QueueItem[] => load(QUEUE_KEY, isQueue);
export const loadRecords = (): CompletedRecord[] => load(RECORDS_KEY, isRecord);

export function pushAlert(a: Omit<LivingAlert, 'id' | 'at' | 'read'>): LivingAlert {
  const alert: LivingAlert = { ...a, id: `${Date.now()}-${Math.random()}`, at: Date.now(), read: false };
  store(ALERTS_KEY, [alert, ...loadAlerts()]);
  return alert;
}
export function markAlertsRead(): void {
  store(ALERTS_KEY, loadAlerts().map((a) => ({ ...a, read: true })));
}
export function pushQueue(q: Omit<QueueItem, 'id' | 'at'>): QueueItem {
  const item: QueueItem = { ...q, id: `${Date.now()}-${Math.random()}`, at: Date.now() };
  store(QUEUE_KEY, [item, ...loadQueue()]);
  return item;
}
/** Completing a queue item writes a record + a bot-result alert.
 *  Amount stays null unless a real recorded amount is passed. */
export function completeQueueItem(id: string, detail: string, amount: number | null = null): CompletedRecord | null {
  const queue = loadQueue();
  const item = queue.find((q) => q.id === id);
  if (!item) return null;
  store(QUEUE_KEY, queue.filter((q) => q.id !== id));
  const rec: CompletedRecord = { id: item.id, label: item.label, detail, at: Date.now(), amount };
  store(RECORDS_KEY, [rec, ...loadRecords()]);
  if (amount !== null && amount >= BIG_PROFIT_THRESHOLD) {
    pushAlert({ kind: 'BIG_PROFIT', title: `Big profit recorded: ${item.label}`,
      detail: `${detail} · recorded amount ${amount}` });
  } else {
    pushAlert({ kind: 'BOT_RESULT', title: `Done: ${item.label}`, detail });
  }
  return rec;
}

/** Toggle lights when: unread alert, confirmed active alert,
 *  or the 9pm list is due tonight and unread. */
export function toggleLit(alerts: LivingAlert[], confirmedActiveAlert: boolean, now = new Date()): boolean {
  if (confirmedActiveAlert) return true;
  if (alerts.some((a) => !a.read)) return true;
  return ninePmDue(now) && !alerts.some((a) =>
    a.kind === 'NINE_PM' && sameDay(new Date(a.at), now));
}
export const ninePmDue = (now = new Date()): boolean => now.getHours() >= 21;
const sameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export interface NinePmSummary {
  due: boolean; lines: string[]; plan: string[];
  profitTotal: number | null; // null = NO_DATA, never 0-by-default
}
/** 9pm profit/loss list + what to do + tomorrow plan, built only
 *  from today's records and the live queue. */
export function ninePmSummary(
  records: CompletedRecord[], queue: QueueItem[], now = new Date(),
): NinePmSummary {
  const today = records.filter((r) => sameDay(new Date(r.at), now));
  const amounts = today.map((r) => r.amount).filter((a): a is number => a !== null);
  const profitTotal = amounts.length ? amounts.reduce((s, a) => s + a, 0) : null;
  const lines = today.length
    ? today.map((r) => `${new Date(r.at).toLocaleTimeString()} · ${r.label} — ${r.detail}` +
        (r.amount !== null ? ` · recorded ${r.amount >= 0 ? '+' : ''}${r.amount}` : ' · amount NO_DATA'))
    : ['NO_DATA — no completed records today. Nothing invented.'];
  if (profitTotal !== null) lines.push(`Recorded total today: ${profitTotal >= 0 ? '+' : ''}${profitTotal} (recorded amounts only)`);
  else lines.push('Profit/loss total: NO_DATA — no recorded amounts today, not $0.');
  const plan: string[] = [];
  const blocked = queue.filter((q) => q.state === 'BLOCKED');
  const waiting = queue.filter((q) => q.state !== 'BLOCKED');
  if (blocked.length) plan.push(`Unblock first: ${blocked.map((q) => q.label).join(', ')} (gate until unblocked).`);
  if (waiting.length) plan.push(`Tomorrow queue: ${waiting.map((q) => q.label).join(', ')}.`);
  if (!queue.length) plan.push('Queue empty — pick tomorrow\'s first lane in the morning.');
  plan.push('Better tomorrow: finish one queue item fully, record the result, then roll to the next.');
  return { due: ninePmDue(now), lines, plan, profitTotal };
}

/** Producer wiring (owner Dec 26 fill): real completions write
 * queue -> record -> alert. Amount only when a real record
 * carries one; null stays NO_DATA, never invented. */
export function recordBotResult(label: string, detail: string,
  amount: number | null = null): CompletedRecord | null {
  const item = pushQueue({ label, state: 'RUNNING', detail });
  return completeQueueItem(item.id, detail, amount);
}
/** Write tonight's 9pm alert once, so the toggle can light for
 * it and un-light when read — never lit permanently. */
export function ensureNinePmAlert(now = new Date()): LivingAlert | null {
  if (!ninePmDue(now)) return null;
  const alerts = loadAlerts();
  if (alerts.some((a) => a.kind === 'NINE_PM' && sameDay(new Date(a.at), now)))
    return null;
  const s = ninePmSummary(loadRecords(), loadQueue(), now);
  return pushAlert({ kind: 'NINE_PM',
    title: '9pm profit/loss list + tomorrow plan',
    detail: [...s.lines, ...s.plan].join(' · ') });
}
