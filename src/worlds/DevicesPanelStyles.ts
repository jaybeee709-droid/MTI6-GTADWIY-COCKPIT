import type React from 'react';

// ---------------------------------------------------------------------------
// Styles (inline — this file owns no CSS file; matches PinnedPanels.tsx)
// ---------------------------------------------------------------------------

export const SECTION_TITLE_STYLE: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#e5e7eb',
  marginBottom: 8,
};

export const NOTE_STYLE: React.CSSProperties = {
  fontSize: 12,
  lineHeight: 1.5,
  color: '#9ca3af',
};

export const WARN_STYLE: React.CSSProperties = {
  ...NOTE_STYLE,
  color: '#fbbf24',
};

export const SCREEN_CARD_STYLE: React.CSSProperties = {
  border: '1px solid #2a3348',
  borderRadius: 10,
  background: '#0b0f1a',
  padding: 12,
  marginBottom: 8,
};

export const SCREEN_HEAD_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  fontSize: 13,
  fontWeight: 600,
  color: '#e5e7eb',
};

export const BADGE_STYLE: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.04em',
  padding: '2px 7px',
  borderRadius: 999,
  border: '1px solid #2a3348',
  background: '#1f2937',
  color: '#9ca3af',
};

export const BADGE_CURRENT_STYLE: React.CSSProperties = {
  ...BADGE_STYLE,
  borderColor: '#8B5CFF',
  background: 'rgba(139,92,255,0.15)',
  color: '#c4b5fd',
};

export const BADGE_PRIMARY_STYLE: React.CSSProperties = {
  ...BADGE_STYLE,
  borderColor: '#00B7FF',
  background: 'rgba(0,183,255,0.12)',
  color: '#7dd3fc',
};

export const SCREEN_META_STYLE: React.CSSProperties = {
  fontSize: 12,
  color: '#9ca3af',
  marginTop: 4,
};

export const GROUP_LABEL_STYLE: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: '#9ca3af',
  margin: '10px 0 4px',
};

export const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  padding: '6px 0',
  borderBottom: '1px solid #1f2937',
  fontSize: 12,
  color: '#e5e7eb',
};

export const SMALL_BUTTON_STYLE: React.CSSProperties = {
  minHeight: 44,
  padding: '3px 9px',
  borderRadius: 6,
  border: '1px solid #2a3348',
  background: '#1f2937',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontSize: 11,
};

export const REFRESH_BUTTON_STYLE: React.CSSProperties = {
  minHeight: 44,
  padding: '6px 12px',
  borderRadius: 6,
  border: '1px solid #2a3348',
  background: '#1f2937',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontSize: 12,
};
