/* Settings-First panel (Daniel screenshots 2026-12-16):
 * hierarchical toggles/selectors/missions in Settings so
 * screens stay clear. Local presentation state only —
 * locked gates disabled with reason, XP is record only. */
import React, { useState } from 'react';
import {
  SETTINGS_FIRST, SETTINGS_FIRST_COUNTS,
  type SettingsControl,
} from '../../settings-first';
import { Badge, ProgressRing, ScrollSelector, ToggleSwitch } from '../../screens/shared';
import { SETTINGS_GROUPS } from '../../settings-sidebar-icons';
import { SettingsFeatureRow, SettingsIconGroup } from '../SettingsIconRows';

export const SettingsFirstPanel: React.FC = () => {
  const [groupId, setGroupId] = useState<string>('all');
  const [settingsRow, setSettingsRow] = useState<string>('');
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SETTINGS_FIRST.flatMap((g) => g.controls)
      .map((c) => [c.id, !!c.defaultOn])));
  const [choice, setChoice] = useState<Record<string, string>>(() =>
    Object.fromEntries(SETTINGS_FIRST.flatMap((g) => g.controls)
      .filter((c) => c.kind === 'selector')
      .map((c) => [c.id, c.defaultOption ?? c.options?.[0] ?? ''])));

  const groups = groupId === 'all'
    ? SETTINGS_FIRST
    : SETTINGS_FIRST.filter((g) => g.id === groupId);
  const xpPct = Math.round(
    (SETTINGS_FIRST_COUNTS.xpEnabled / SETTINGS_FIRST_COUNTS.xpTotal) * 100);

  const renderControl = (c: SettingsControl) => {
    const locked = c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED';
    return (
      <div key={c.id} className="mti6-clean-card p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">
              <span aria-hidden="true">{on[c.id] || c.kind === 'selector' ? '✓ ' : '○ '}</span>
              {c.label}
              {c.kind === 'mission' ? (
                <span className="text-[#B8B8B8]"> ({c.bot} · +{c.xp} XP)</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-[11px] text-[#B8B8B8]">
              {c.kind === 'selector'
                ? `Active: ${choice[c.id]} · ${c.detail}`
                : c.kind === 'mission'
                  ? `Toggle: ${on[c.id] ? 'ON' : 'PAUSED'} · Bot: ${c.bot} · ${c.detail}`
                  : `Toggle: ${on[c.id] ? 'ON' : 'OFF'} · ${c.detail}`}
            </p>
            <p className="mt-1 flex flex-wrap gap-1">
              <Badge>{c.state}</Badge>
              {c.gate ? <Badge>{c.gate}</Badge> : null}
            </p>
          </div>
          {c.kind !== 'selector' ? (
            <ToggleSwitch
              label={c.label}
              checked={!!on[c.id]}
              disabled={locked}
              onChange={(next) => setOn((s) => ({ ...s, [c.id]: next }))}
            />
          ) : null}
        </div>
        {c.kind === 'selector' && c.options ? (
          <div className="mt-2">
            <ScrollSelector
              label={c.label}
              options={c.options.map((o) => ({ id: o, label: o }))}
              activeId={choice[c.id]}
              onSelect={(id) => setChoice((s) => ({ ...s, [c.id]: id }))}
            />
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Icon settings list (Daniel Dec 31): icon + name + chevron
          grouped rows + feature pill row, design only, honest
          states, no personal/banking populated. */}
      <SettingsFeatureRow name="Secure Credentials"
        subtitle="Names and status only, never values"
        pill="Names only"
        onClick={() => setSettingsRow('keys')} />
      {SETTINGS_GROUPS.map((g) => (
        <SettingsIconGroup key={g.id} group={g} onRow={setSettingsRow} />
      ))}
      {settingsRow ? (
        <p role="status" className="text-xs text-[#B8B8B8]">
          Selected: {SETTINGS_GROUPS.flatMap((g) => g.rows)
            .find((r) => r.id === settingsRow)?.name ?? settingsRow}
          {' '}— controls below, honest state shown on the row.
        </p>
      ) : null}
      <div className="mti6-clean-card flex items-center gap-4 p-4">
        <ProgressRing percent={xpPct} label="Mission XP enabled" />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">Settings-First Controls</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {SETTINGS_FIRST_COUNTS.groups} groups · {SETTINGS_FIRST_COUNTS.controls} controls
            ({SETTINGS_FIRST_COUNTS.toggles} toggles · {SETTINGS_FIRST_COUNTS.selectors} selectors
            · {SETTINGS_FIRST_COUNTS.missions} missions) · XP enabled{' '}
            {SETTINGS_FIRST_COUNTS.xpEnabled}/{SETTINGS_FIRST_COUNTS.xpTotal} record only.
            Setup lives here; screens stay clear. Locked gates stay locked.
          </p>
        </div>
      </div>
      <ScrollSelector
        label="Settings control group"
        options={[
          { id: 'all', label: 'All' },
          ...SETTINGS_FIRST.map((g) => ({ id: g.id, label: g.title })),
        ]}
        activeId={groupId}
        onSelect={setGroupId}
      />
      {groups.map((g) => (
        <section key={g.id} aria-label={g.title} className="space-y-2">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">{g.title}</h4>
            <p className="text-[11px] text-[#B8B8B8]">{g.detail}</p>
          </div>
          {g.controls.map(renderControl)}
        </section>
      ))}
    </div>
  );
};
export default SettingsFirstPanel;
