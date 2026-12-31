/* Shared circle-icon selector row (Daniel Dec 31 2026, news-
 * selection style): round icon circle left with asset symbol /
 * app initials inside, name bold, subtitle line, right-side
 * meta. No copied logos — text in a deterministic identity
 * circle. Selected ring violet #8B5CFF. Right meta is caller
 * supplied from real data already shown; nothing invented.
 * Colour law: circle colour is identity, never status;
 * absence never green; red confirmed-active only (not used). */
import React from 'react';
import { CIRCLE_SELECTED_RING, circleColorFor, circleLabelFor } from '../circle-icon-selector';

export const CircleIcon: React.FC<{
  name: string;
  symbol?: string | null;
  size?: number;
  selected?: boolean;
}> = ({ name, symbol, size = 48, selected = false }) => {
  const label = circleLabelFor(name, symbol);
  return (
    <span aria-hidden="true" data-circle-icon={label}
      style={{
        flex: '0 0 auto', width: size, height: size, borderRadius: '50%',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: circleColorFor(symbol || name), color: '#FFFFFF',
        fontWeight: 800, fontSize: label.length > 2 ? 13 : 16, lineHeight: 1,
        boxShadow: selected ? `0 0 0 3px ${CIRCLE_SELECTED_RING}` : 'none',
      }}>
      {label}
    </span>
  );
};

export const CircleSelectorRow: React.FC<{
  name: string;
  symbol?: string | null;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  ariaLabel?: string;
  children?: React.ReactNode;
}> = ({ name, symbol, subtitle, meta, selected = false, onSelect, ariaLabel, children }) => {
  const head = (
    <>
      <CircleIcon name={name} symbol={symbol} selected={selected} />
      <span style={{ flex: '1 1 auto', minWidth: 0, textAlign: 'left' }}>
        <span style={{ display: 'block', fontWeight: 700, color: '#FFFFFF', fontSize: 15 }}>{name}</span>
        {subtitle ? (
          <span style={{ display: 'block', color: '#B8B8B8', fontSize: 12, marginTop: 2 }}>{subtitle}</span>
        ) : null}
      </span>
      {meta ? (
        <span style={{ flex: '0 0 auto', textAlign: 'right', color: '#B8B8B8', fontSize: 12 }}>{meta}</span>
      ) : null}
    </>
  );
  const rowStyle: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    minHeight: 64, padding: '8px 4px', boxSizing: 'border-box',
    borderRadius: 12,
    outline: selected ? `2px solid ${CIRCLE_SELECTED_RING}` : 'none',
    outlineOffset: -2,
  };
  return (
    <div>
      {onSelect ? (
        <button type="button" onClick={onSelect} aria-pressed={selected}
          aria-label={ariaLabel ?? name}
          style={{ ...rowStyle, background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit' }}>
          {head}
        </button>
      ) : (
        <div style={rowStyle} aria-label={ariaLabel ?? name}>{head}</div>
      )}
      {children}
    </div>
  );
};
