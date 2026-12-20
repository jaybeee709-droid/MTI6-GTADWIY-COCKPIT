/* STAR App (owner Dec 19 evening): "build a app just like yours
 * in my platform in the perfect section" — an assistant app
 * inside MTI6: sessions, chat, voice, quick actions. STAR is the
 * assistant; replies come from the real STAR gateway when a
 * provider is configured, else the honest local brain, labelled
 * either way. Sessions live on this device only
 * (mti6_assistant_sessions_v1); nothing here executes money,
 * connects accounts, or holds credentials. CAN_EXECUTE=false. */
export const ASSISTANT_KEY = 'mti6_assistant_sessions_v1';
export const ASSISTANT_MAX_SESSIONS = 50;
export const ASSISTANT_MAX_MESSAGES = 200;

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
  /** Where an assistant reply really came from — never faked. */
  source?: 'gateway' | 'local' | 'error';
  at: number;
}
export interface AssistantSession {
  id: string; title: string; createdAt: number; updatedAt: number;
  messages: AssistantMessage[];
}
export interface AssistantStore { sessions: AssistantSession[]; activeId: string | null; }

const clean = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max) : '';

export function normalizeAssistant(input: unknown): AssistantStore {
  const out: AssistantStore = { sessions: [], activeId: null };
  if (!input || typeof input !== 'object') return out;
  const rec = input as Record<string, unknown>;
  const seen = new Set<string>();
  for (const s of Array.isArray(rec.sessions) ? rec.sessions : []) {
    if (out.sessions.length >= ASSISTANT_MAX_SESSIONS) break;
    if (!s || typeof s !== 'object') continue;
    const r = s as Record<string, unknown>;
    const id = clean(r.id, 80);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const messages: AssistantMessage[] = [];
    for (const m of Array.isArray(r.messages) ? r.messages : []) {
      if (messages.length >= ASSISTANT_MAX_MESSAGES) break;
      if (!m || typeof m !== 'object') continue;
      const mr = m as Record<string, unknown>;
      const content = clean(mr.content, 8000);
      if (!content || (mr.role !== 'user' && mr.role !== 'assistant')) continue;
      messages.push({
        role: mr.role, content,
        source: mr.source === 'gateway' || mr.source === 'local' || mr.source === 'error' ? mr.source : undefined,
        at: typeof mr.at === 'number' && Number.isFinite(mr.at) ? mr.at : 0,
      });
    }
    out.sessions.push({
      id, title: clean(r.title, 80) || 'New chat',
      createdAt: typeof r.createdAt === 'number' ? r.createdAt : 0,
      updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : 0,
      messages,
    });
  }
  out.sessions.sort((a, b) => b.updatedAt - a.updatedAt);
  out.activeId = typeof rec.activeId === 'string' && seen.has(rec.activeId)
    ? rec.activeId : (out.sessions[0]?.id ?? null);
  return out;
}
export function loadAssistant(): AssistantStore {
  try {
    const raw = localStorage.getItem(ASSISTANT_KEY);
    return raw ? normalizeAssistant(JSON.parse(raw)) : { sessions: [], activeId: null };
  } catch { return { sessions: [], activeId: null }; }
}
export function saveAssistant(s: AssistantStore): void {
  try { localStorage.setItem(ASSISTANT_KEY, JSON.stringify(normalizeAssistant(s))); } catch { /* device storage full/unavailable */ }
}
export function newSession(now = Date.now()): AssistantSession {
  return { id: `chat-${now.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`, title: 'New chat', createdAt: now, updatedAt: now, messages: [] };
}
export function titleFrom(text: string): string {
  const t = text.trim().replace(/\s+/g, ' ');
  return t.length > 42 ? `${t.slice(0, 42)}…` : (t || 'New chat');
}
export const ASSISTANT_QUICK_ACTIONS = [
  { id: 'design', label: '🎨 Design my platform', prompt: '' },
  { id: 'paper', label: '🏆 Paper race — who is winning?', prompt: 'Who is winning the paper competition?' },
  { id: 'bots', label: '🤖 What are my bots doing?', prompt: 'What are my bots doing right now?' },
  { id: 'earn', label: '💰 Earning ideas', prompt: 'What are my earning options?' },
  { id: 'help', label: '★ How can you assist me?', prompt: 'How can you assist me?' },
] as const;
