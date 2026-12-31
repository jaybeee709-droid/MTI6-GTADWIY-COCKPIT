/* MTI6 settings + sidebar icon rows (Daniel Dec 31 2026).
 * Layout reference: Cash App screenshots — settings list icon
 * left + name + chevron right; feature rows icon + title +
 * subtitle + pill button; rounded cards on black. No copied
 * Cash App assets/logos; MTI6 inline SVG glyphs only.
 * Colour law: base #050505, violet #8B5CFF selected, green
 * profits/verified only (not used here), red confirmed only
 * (not used here), amber #FFB020 watch, cyan #00B7FF accent,
 * absence never green. Design only, honest states pass through. */
import React from 'react';
import {
  navIconPath, SETTINGS_BASE, SETTINGS_SELECTED,
  type SettingsGroupSpec, type SettingsRowSpec,
} from '../settings-sidebar-icons';

export const NavGlyph: React.FC<{ name: string; size?: number; color?: string }> =
  ({ name, size = 26, color = '#fff' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={1.8} strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={navIconPath(name)} />
    </svg>);

/* Sidebar/nav row: icon by the name, violet when selected. */
export const SidebarIconRow: React.FC<{
  name: string; subtitle?: string; selected?: boolean; badge?: string;
  onClick?: () => void;
}> = ({ name, subtitle, selected, badge, onClick }) => (
  <button type="button" aria-pressed={!!selected} onClick={onClick}
    style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%',
      minHeight: 56, padding: '10px 14px', borderRadius: 16, cursor: 'pointer',
      background: selected ? 'rgba(139,92,255,.18)' : 'transparent',
      border: `2px solid ${selected ? SETTINGS_SELECTED : 'transparent'}`,
      color: '#fff', fontSize: 19, fontWeight: 700, textAlign: 'left',
      touchAction: 'manipulation' }}>
    <NavGlyph name={name} color={selected ? SETTINGS_SELECTED : '#fff'} />
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: 'block' }}>{name}</span>
      {subtitle && <span style={{ display: 'block', fontSize: 13,
        fontWeight: 400, color: '#B8B8B8', lineHeight: 1.3 }}>{subtitle}</span>}
    </span>
    {badge && <span style={{ fontSize: 13, fontWeight: 800,
      color: '#FFB020' }}>{badge}</span>}
  </button>);

/* Settings list row: icon left, name + subtitle, chevron right. */
export const SettingsIconRow: React.FC<{
  row: SettingsRowSpec; onClick?: () => void;
}> = ({ row, onClick }) => (
  <button type="button" onClick={onClick} aria-label={row.name}
    style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%',
      minHeight: 72, padding: '14px 6px', background: 'transparent',
      border: 'none', borderBottom: '1px solid rgba(255,255,255,.08)',
      color: '#fff', cursor: 'pointer', textAlign: 'left',
      touchAction: 'manipulation' }}>
    <NavGlyph name={row.name} size={28} />
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: 'block', fontSize: 21, fontWeight: 700,
        lineHeight: 1.2 }}>{row.name}</span>
      {(row.subtitle || row.state) && (
        <span style={{ display: 'block', fontSize: 15, color: '#B8B8B8',
          lineHeight: 1.3 }}>
          {row.subtitle}{row.state ? ` · ${row.state}` : ''}
        </span>)}
    </span>
    <span aria-hidden="true" style={{ fontSize: 26, color: '#B8B8B8' }}>›</span>
  </button>);

/* Feature row: icon + title + subtitle + pill button, rounded card. */
export const SettingsFeatureRow: React.FC<{
  name: string; subtitle: string; pill: string; onClick?: () => void;
}> = ({ name, subtitle, pill, onClick }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16,
    padding: '16px 18px', borderRadius: 24,
    border: '1px solid rgba(255,255,255,.14)', background: '#0d0d0d' }}>
    <span style={{ display: 'flex', alignItems: 'center',
      justifyContent: 'center', width: 56, height: 56, borderRadius: '50%',
      background: 'rgba(139,92,255,.16)', flexShrink: 0 }}>
      <NavGlyph name={name} size={28} color={SETTINGS_SELECTED} />
    </span>
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: 'block', fontSize: 21, fontWeight: 800,
        color: '#fff', lineHeight: 1.2 }}>{name}</span>
      <span style={{ display: 'block', fontSize: 16, color: '#B8B8B8',
        lineHeight: 1.35 }}>{subtitle}</span>
    </span>
    <button type="button" onClick={onClick}
      style={{ minHeight: 48, padding: '10px 22px', borderRadius: 999,
        border: 'none', background: '#262626', color: '#fff',
        fontSize: 17, fontWeight: 800, cursor: 'pointer',
        touchAction: 'manipulation', flexShrink: 0 }}>{pill}</button>
  </div>);

/* Grouped settings section on black base. */
export const SettingsIconGroup: React.FC<{
  group: SettingsGroupSpec; onRow?: (id: string) => void;
}> = ({ group, onRow }) => (
  <section aria-label={group.title}
    style={{ background: SETTINGS_BASE, padding: '8px 18px 18px' }}>
    <h3 style={{ fontSize: 30, fontWeight: 900, color: '#fff',
      margin: '18px 0 8px', lineHeight: 1.15 }}>{group.title}</h3>
    <div>
      {group.rows.map((r) => (
        <SettingsIconRow key={r.id} row={r}
          onClick={() => onRow?.(r.id)} />))}
    </div>
  </section>);
