/* Universal Bot Intelligence & Expression — Settings view.
 * One engine for STAR, 12 Tribes, 7 Angels, dynamic workers.
 * Angels same engine, security-gated. Read-only truth panel:
 * nothing here connects, runs, spends or executes. */
import { useState } from 'react';
import {
  AVATAR_QUALITIES, CAPABILITY_MODULES, CONNECTION_METHODS, EXPRESSIONS,
  ROUTER_PROVIDERS, SCREEN_API_CATALOG, UNIVERSAL_CAST,
  universalEngineCounts, type BotKind,
} from '../../universal-bot-expression';

const btn: React.CSSProperties = {
  minHeight: 56, padding: '12px 18px', fontSize: 19, fontWeight: 700,
  borderRadius: 14, border: '2px solid #00B7FF', background: '#101010',
  color: '#FFFFFF', cursor: 'pointer', flex: '0 0 auto',
};
const chosen: React.CSSProperties = { ...btn, background: '#00B7FF', color: '#101010' };
const card: React.CSSProperties = {
  border: '2px solid #00B7FF', borderRadius: 14, padding: 16,
  fontSize: 17, lineHeight: 1.45,
};

export function UniversalBotExpressionPanel() {
  const [kind, setKind] = useState<BotKind | 'ALL'>('ALL');
  const c = universalEngineCounts();
  const cast = UNIVERSAL_CAST.filter((b) => kind === 'ALL' || b.kind === kind);
  return (
    <section aria-label="Universal bot intelligence and expression" style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>
        Universal Bot Intelligence &amp; Expression
      </h3>
      <p style={{ fontSize: 18, margin: '0 0 12px' }}>
        One engine for STAR, 12 Tribes, 7 Angels and dynamic workers — same
        conversation, voice, expression and tools, identity preserved.
        Angels ride the same engine security-gated: observe, record, alert,
        prepare only. {c.localReady} local-ready · {c.recordedLive} worked
        before (recheck) · {c.keyStored} key stored, not connected ·{' '}
        {c.notConnected} not connected · {c.gated} gated. Execution DISABLED.
        Expressions are generated performances, not felt emotions.
      </p>
      <div role="group" aria-label="Filter cast" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12 }}>
        {(['ALL', 'STAR', 'TRIBE', 'ANGEL', 'WORKER'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k}
            onClick={() => setKind(k)} style={kind === k ? chosen : btn}>
            {k === 'ALL' ? `ALL ${c.cast}` : k}
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 20, fontWeight: 700 }}>
        Showing {cast.length} of {c.cast}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cast.map((b) => (
          <div key={b.id} style={card}>
            <div style={{ fontSize: 21, fontWeight: 800 }}>
              {b.name} · {b.kind}{b.securityGated ? ' · SECURITY-GATED' : ''}
            </div>
            <div>{b.assignment}</div>
            <div>Authority: {b.authority} · modules: all {c.modules} shared</div>
          </div>
        ))}
      </div>

      <h4 style={{ fontSize: 22 }}>Shared capability modules ({c.modules})</h4>
      {CAPABILITY_MODULES.map((m) => (
        <div key={m.id} style={{ ...card, marginBottom: 10 }}>
          <strong>{m.label}</strong> — {m.does}<br />
          <em>Angels: {m.angelRule}</em>
        </div>
      ))}

      <h4 style={{ fontSize: 22 }}>Provider router ({c.providers}) — Guardian decides, bots never touch raw keys</h4>
      {ROUTER_PROVIDERS.map((p) => (
        <div key={p.id} style={{ ...card, marginBottom: 10 }}>
          <strong>{p.name}</strong> · {p.state.replace(/_/g, ' ')}<br />
          {p.capabilities.join(' + ')} · {p.transport} · key home {p.keyHome.replace(/_/g, ' ')}
          {p.envVar ? ` · env NAME ${p.envVar}` : ''}<br />{p.note}
        </div>
      ))}

      <h4 style={{ fontSize: 22 }}>Expressions ({c.expressions}) + avatar quality</h4>
      <p style={{ fontSize: 17 }}>
        {EXPRESSIONS.map((e) => e.id).join(' · ')}. Alert face only from a
        verified active alert. Quality: {AVATAR_QUALITIES.map((q) => q.label).join(' · ')}.
      </p>

      <h4 style={{ fontSize: 22 }}>Every screen — API families ({c.screens})</h4>
      {SCREEN_API_CATALOG.map((s) => (
        <div key={s.screen} style={{ ...card, marginBottom: 10 }}>
          <strong>{s.screen}</strong><br />
          Families: {s.families.join(' · ')}<br />
          Methods: {s.methods.join(' + ')}<br /><em>{s.truth}</em>
        </div>
      ))}
      <p style={{ fontSize: 17 }}>
        Connection methods ({c.methods}): {CONNECTION_METHODS.join(' · ')}.
        Every connector reports installed / authenticated / authorized /
        operational separately. Key stored is not connected.
      </p>
    </section>
  );
}
export default UniversalBotExpressionPanel;
