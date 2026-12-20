import { useEffect, useState } from 'react';

/* Workspace CRUD — un-stubs Knowledge / Tasks / Projects / Resources
 * (scout audit Dec 20: 4 pure-stub screens). Real create/edit-status/
 * delete/search on device localStorage; counts are real local counts,
 * empty = NO_DATA in words. Plus whole-cockpit backup export/import
 * of mti6 keys (owner-triggered download / paste restore with count
 * preview). No IndexedDB change (stays v3), no server, no account. */
export type CrudKind = 'knowledge' | 'tasks' | 'projects' | 'resources';
interface Item { id: string; title: string; detail: string; status: string; at: string }
const KEY = 'mti6_workspace_crud_v1';
const LABEL: Record<CrudKind, { title: string; statuses: string[]; hint: string }> = {
  knowledge: { title: '📚 My Notes — create, search, archive', statuses: ['Active', 'Pinned', 'Archived'], hint: 'Note title…' },
  tasks: { title: '✅ My Tasks — create, move, clear done', statuses: ['To do', 'Doing', 'Done'], hint: 'Task…' },
  projects: { title: '🗂️ My Projects — create, track, finish', statuses: ['Planned', 'Active', 'Done'], hint: 'Project name…' },
  resources: { title: '🧾 My Resources — log expense / asset / purchase', statuses: ['Expense', 'Asset', 'Purchase'], hint: 'What was it? (detail = amount you typed)' },
};
function load(): Record<CrudKind, Item[]> {
  const empty: Record<CrudKind, Item[]> = { knowledge: [], tasks: [], projects: [], resources: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const j = JSON.parse(raw);
    for (const k of Object.keys(empty) as CrudKind[])
      empty[k] = Array.isArray(j?.[k]) ? j[k].filter((i: any) => i && typeof i.title === 'string').slice(0, 500) : [];
    return empty;
  } catch { return empty; }
}
const btn: React.CSSProperties = { minHeight: 56, padding: '0 16px', borderRadius: 12, fontWeight: 800,
  color: '#fff', border: '1px solid #00B7FF', background: 'rgba(0,183,255,.12)' };
const input: React.CSSProperties = { minHeight: 56, flex: '1 1 200px', borderRadius: 12,
  border: '1px solid rgba(255,255,255,.35)', background: 'rgba(0,0,0,.35)', color: '#fff', padding: '0 14px', fontSize: 16 };

export function WorkspaceCrud({ kind }: { kind: CrudKind }) {
  const [all, setAll] = useState<Record<CrudKind, Item[]>>(load);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* device full: keep in-memory */ } }, [all]);
  const items = all[kind].filter(i => !q || `${i.title} ${i.detail}`.toLowerCase().includes(q.toLowerCase()));
  const add = () => {
    if (!title.trim()) return;
    const item: Item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim().slice(0, 160), detail: detail.trim().slice(0, 500),
      status: LABEL[kind].statuses[0], at: new Date().toISOString() };
    setAll(a => ({ ...a, [kind]: [item, ...a[kind]] })); setTitle(''); setDetail('');
  };
  const setStatus = (id: string, status: string) =>
    setAll(a => ({ ...a, [kind]: a[kind].map(i => i.id === id ? { ...i, status } : i) }));
  const remove = (id: string) => setAll(a => ({ ...a, [kind]: a[kind].filter(i => i.id !== id) }));
  return (
    <section aria-label={LABEL[kind].title} style={{ border: '1px solid rgba(0,183,255,.4)', borderRadius: 14, padding: 14, background: 'rgba(0,183,255,.05)' }}>
      <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 4px' }}>{LABEL[kind].title}</h3>
      <p style={{ color: '#B8B8B8', marginTop: 0, fontSize: 14 }}>
        Saved on this device only. {all[kind].length ? `${all[kind].length} saved` : 'Nothing saved yet — NO_DATA until you add one'}.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <input style={input} value={title} onChange={e => setTitle(e.target.value)} placeholder={LABEL[kind].hint} aria-label="Title" />
        <input style={input} value={detail} onChange={e => setDetail(e.target.value)} placeholder="Detail (optional)" aria-label="Detail" />
        <button type="button" style={btn} onClick={add}>＋ Add</button>
        <input style={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" aria-label="Search saved" />
      </div>
      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
        {items.map(i => (
          <article key={i.id} style={{ border: '1px solid rgba(255,255,255,.16)', borderRadius: 12, padding: 12, background: 'rgba(255,255,255,.04)' }}>
            <strong style={{ fontSize: 16 }}>{i.title}</strong>
            {i.detail && <p style={{ margin: '4px 0', color: '#d7dde6' }}>{i.detail}</p>}
            <div style={{ fontSize: 11, color: '#9aa4b2' }}>{i.status} · {new Date(i.at).toLocaleString()}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {LABEL[kind].statuses.map(st => (
                <button key={st} type="button" style={{ ...btn, minHeight: 48, opacity: i.status === st ? 1 : .65 }}
                  onClick={() => setStatus(i.id, st)}>{st}</button>
              ))}
              <button type="button" style={{ ...btn, minHeight: 48, borderColor: '#FFB020' }} onClick={() => remove(i.id)}>Delete</button>
            </div>
          </article>
        ))}
        {!items.length && <p style={{ color: '#B8B8B8' }}>No entries match — add one above.</p>}
      </div>
      <BackupPanel />
    </section>
  );
}

export function BackupPanel() {
  const [msg, setMsg] = useState('');
  const [paste, setPaste] = useState('');
  const exportAll = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /mti6/i.test(k)) data[k] = localStorage.getItem(k) ?? '';
    }
    const blob = new Blob([JSON.stringify({ app: 'MTI6', exportedAt: new Date().toISOString(), keys: data }, null, 2)],
      { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'mti6-backup.json'; a.click();
    URL.revokeObjectURL(a.href);
    setMsg(`Backup downloaded — ${Object.keys(data).length} MTI6 settings stores. Keep it somewhere safe.`);
  };
  const importAll = () => {
    try {
      const j = JSON.parse(paste);
      const keys = j?.keys && typeof j.keys === 'object' ? Object.entries(j.keys) : [];
      const ok = keys.filter(([k, v]) => /mti6/i.test(k) && typeof v === 'string');
      if (!ok.length) { setMsg('That paste has no MTI6 stores — nothing restored.'); return; }
      ok.forEach(([k, v]) => localStorage.setItem(k, v as string));
      setMsg(`Restored ${ok.length} stores. Close and reopen the cockpit to see everything.`);
    } catch { setMsg('Could not read that backup — nothing restored.'); }
  };
  return (
    <div style={{ marginTop: 16, borderTop: '1px solid rgba(255,255,255,.16)', paddingTop: 12 }}>
      <strong>💾 Whole-cockpit backup</strong>
      <p style={{ color: '#B8B8B8', fontSize: 14, margin: '4px 0 10px' }}>
        Download every MTI6 setting on this device as one file, or paste a backup back to restore.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" style={btn} onClick={exportAll}>⬇ Download backup</button>
        <input style={input} value={paste} onChange={e => setPaste(e.target.value)}
          placeholder="Paste backup JSON to restore…" aria-label="Paste backup" />
        <button type="button" style={btn} onClick={importAll}>Restore</button>
      </div>
      {msg && <p style={{ color: '#00B7FF', fontWeight: 700 }}>{msg}</p>}
    </div>
  );
}
