import { useMemo } from 'react';
import { buildCommerceSeamView } from './commerce-seams-view';

/* Commerce seams panel (Lane B cycle3, 2027-01-02). Lazy-mounted
 * once, inside the real store surface (StoreOrderingPanel store
 * detail), so commerce-merchant-seams loads only when a store is
 * opened. Prepare-only honesty panel: catalog/delivery/fees are
 * NO_DATA until an owner-authorized provider exists, the official
 * merchant site is the only checkout, payment in MTI6 is DISABLED,
 * and simulation never buys. No fetch, no signup, no key, no
 * wallet, no purchase — the only outbound action is the owner's
 * own tap on the official link. */

const btn = {
  minHeight: 56, padding: '0 18px', borderRadius: 12, fontWeight: 800,
  border: '1px solid #155e75', background: '#001a33', color: '#e0f2fe',
  fontSize: 15, display: 'inline-flex', alignItems: 'center',
  textDecoration: 'none',
} as const;

export default function CommerceSeamsPanel({ storeId, lines }: {
  storeId: string;
  lines: { label: string; qty: number }[];
}) {
  const view = useMemo(() => buildCommerceSeamView({
    storeId, lines, nowIso: new Date().toISOString(),
  }), [storeId, lines]);
  return (
    <div data-commerce="merchant-seams"
      style={{ marginTop: 12, border: '1px solid #155e75',
        borderRadius: 12, padding: 12 }}>
      <strong style={{ fontSize: 16 }}>
        🧾 Merchant seams — prepare only, payment {view.paymentExecution}
      </strong>
      <p aria-live="polite" style={{ fontSize: 14 }}>{view.label}</p>
      <ul style={{ fontSize: 14, margin: '8px 0', paddingLeft: 20 }}>
        <li>Catalog: {view.catalogState} — {view.catalogNote}</li>
        <li>Delivery eligibility: {view.deliveryState} — {view.deliveryNote}</li>
        <li>
          Fees review ({view.fees.state}): subtotal {view.fees.subtotal} ·
          tax {view.fees.tax} · delivery {view.fees.deliveryFee} ·
          service {view.fees.serviceFee} · tip {view.fees.tip} ·
          total {view.fees.grandTotal} (unquoted is NO_DATA, never $0)
        </li>
        <li>
          Owner approval: {view.approval.state} · cart{' '}
          {view.approval.fingerprint}
          {view.approval.reasons.length
            ? ` — ${view.approval.reasons.join('; ')}` : ''}
          {' '}Approval only unlocks the official-site handoff; it never
          enables payment in MTI6.
        </li>
        <li>
          Simulation: conversion {view.simulationConversionState} —
          simulation never buys, sim prices/merchants do not carry over.
        </li>
      </ul>
      {view.fees.blockers.length > 0 && (
        <p style={{ fontSize: 13, color: '#fcd34d' }}>
          Blockers: {view.fees.blockers.join(' · ')}
        </p>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {view.officialUrl && (
          <a style={btn} href={view.officialUrl}
            target="_blank" rel="noreferrer">
            🏪 Official merchant site ↗ (you approve &amp; pay there)
          </a>
        )}
        {view.deliveryUrl && view.deliveryUrl !== view.officialUrl && (
          <a style={btn} href={view.deliveryUrl}
            target="_blank" rel="noreferrer">
            🚚 Official delivery site ↗
          </a>
        )}
        <button type="button" style={{ ...btn, opacity: 0.55 }}
          disabled aria-disabled="true"
          title="Payment execution is DISABLED in MTI6">
          💳 Pay in MTI6 — DISABLED
        </button>
      </div>
      <p style={{ fontSize: 13, color: '#94a3b8' }}>
        {view.officialLinkNote} No order is placed and no payment is
        taken here; catalog scraping is forbidden.
      </p>
    </div>
  );
}
