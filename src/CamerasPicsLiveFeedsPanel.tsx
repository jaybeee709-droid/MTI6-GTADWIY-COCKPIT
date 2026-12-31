/* Cameras / Pics / Live Feeds — the one shared section panel for
 * Settings AND Bot Operations (owner, Dec 30 2026). Same registry
 * (src/cameras-pics-livefeeds.ts), same component both places;
 * `variant` only names where it is mounted. Tabs: Live Feeds |
 * Videos | Pics. Tap a category to open its categorized list with
 * wired/catalog/faded/gap counts. This panel fetches and plays
 * nothing: existing surfaces (LiveFeedsPanel, Town Cameras, World
 * Globe, Landmark windows, live-video player) stay the homes for
 * fetching/playing and are linked by id via onOpenSurface when the
 * integrator wires routing. A still is never live video; catalog
 * is UNMEASURED; faded is inert. Inline styles: CSS ceiling. */
import { Suspense, lazy, useState } from 'react';
const CamerasPlacePicker = lazy(() => import('./CamerasPlacePicker').then((m) => ({ default: m.CamerasPlacePicker })));
import {
  CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES,
  CAMERAS_PICS_LIVEFEEDS_RULES,
  CAMERAS_PICS_LIVEFEEDS_TITLE,
  CAMERAS_PICS_LIVEFEEDS_VARIANTS,
  MEDIA_TABS,
  camerasPicsLiveFeedsCounts,
  categoriesForTab,
  type CamerasPicsLiveFeedsVariant,
  type MediaBucket,
  type MediaTabId,
} from './cameras-pics-livefeeds';

const BUCKET_COLORS: Record<MediaBucket, string> = {
  wired: '#00B7FF',
  catalog: '#7DD3FC',
  faded: '#FFB020',
  gap: '#B8B8B8',
};
const countsLine = (c: { wired: number; catalog: number; faded: number; gap: number }) =>
  `${c.wired} wired · ${c.catalog} catalog · ${c.faded} faded · ${c.gap} gap`;

export function CamerasPicsLiveFeedsPanel({
  variant,
  onOpenSurface,
}: {
  variant: CamerasPicsLiveFeedsVariant;
  onOpenSurface?: (surfaceId: string) => void;
}) {
  const [tab, setTab] = useState<MediaTabId>('live-feeds');
  const [openCategory, setOpenCategory] = useState<Record<MediaTabId, string | null>>({
    'live-feeds': null, videos: null, pics: null,
  });
  const counts = camerasPicsLiveFeedsCounts();
  const categories = categoriesForTab(tab);
  const open = categories.find((c) => c.id === openCategory[tab]) ?? null;

  return (
    <section
      aria-label={`${CAMERAS_PICS_LIVEFEEDS_TITLE} in ${CAMERAS_PICS_LIVEFEEDS_VARIANTS[variant]}`}
      style={{
        border: '2px solid #00B7FF', borderRadius: 18, background: '#050B16',
        color: '#fff', padding: 16, boxSizing: 'border-box', maxWidth: '100%',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, overflowWrap: 'anywhere' }}>
          📷 {CAMERAS_PICS_LIVEFEEDS_TITLE}
        </h2>
        <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#00B7FF' }}>
          {CAMERAS_PICS_LIVEFEEDS_VARIANTS[variant]} · same section in Settings and Bot Operations
        </span>
      </div>
      <p style={{ color: '#B8D7F5', maxWidth: 900, overflowWrap: 'anywhere' }}>
        Every camera, pic and live feed MTI6 knows about, categorized. A still photo is
        never live video, a catalog stream is UNMEASURED until the player shows, and
        faded means inert — tap it only to see what turns it on. Whole-world traffic
        cameras: {counts.coverage179.wired} wired + {counts.coverage179.catalog} catalog
        + {counts.coverage179.faded} faded + {counts.coverage179.gap} gap of{' '}
        {counts.coverage179.total} countries — whole-world NOT done.
      </p>
      <Suspense fallback={null}><CamerasPlacePicker /></Suspense>
      <div role="tablist" aria-label="Cameras, pics and live feeds tabs"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {MEDIA_TABS.map((t) => (
          <button
            key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            style={{
              minHeight: 56, flex: '1 1 140px', padding: '10px 14px', borderRadius: 14,
              border: '1px solid #00B7FF', cursor: 'pointer', fontSize: 17, fontWeight: 900,
              background: tab === t.id ? 'rgba(0,183,255,.28)' : 'rgba(0,183,255,.08)',
              color: '#fff', overflowWrap: 'anywhere',
            }}
          >
            {t.label}
            <span style={{ display: 'block', fontSize: 12, fontFamily: 'monospace', color: '#B8D7F5' }}>
              {counts.perTab[t.id].categories} categories · {countsLine(counts.perTab[t.id])}
            </span>
          </button>
        ))}
      </div>

      <div style={{
        display: 'grid', gap: 8, marginTop: 12,
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))',
      }}>
        {categories.map((c) => {
          const isOpen = open?.id === c.id;
          return (
            <button
              key={c.id} type="button" aria-expanded={isOpen}
              onClick={() => setOpenCategory((prev) => ({
                ...prev, [tab]: isOpen ? null : c.id,
              }))}
              style={{
                minHeight: 48, padding: '12px 14px', borderRadius: 14, textAlign: 'left',
                border: `1px solid ${isOpen ? '#00B7FF' : 'rgba(0,183,255,.45)'}`,
                background: isOpen ? 'rgba(0,183,255,.18)' : '#071426',
                color: '#fff', cursor: 'pointer', overflowWrap: 'anywhere',
              }}
            >
              <strong style={{ fontSize: 16 }}>{isOpen ? '▾ ' : '▸ '}{c.label}</strong>
              <span style={{
                display: 'block', marginTop: 4, fontSize: 12,
                fontFamily: 'monospace', color: '#B8D7F5',
              }}>
                {c.counts.total} listed · {countsLine(c.counts)}
              </span>
            </button>
          );
        })}
      </div>

      {open ? (
        <div style={{ marginTop: 14 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 4px', overflowWrap: 'anywhere' }}>
            {open.label}
          </h3>
          <p style={{ color: '#B8D7F5', margin: '0 0 4px', overflowWrap: 'anywhere' }}>{open.note}</p>
          <p style={{
            color: '#7DD3FC', fontFamily: 'monospace', fontSize: 12,
            margin: '0 0 10px', overflowWrap: 'anywhere',
          }}>
            Source: {open.source} · {countsLine(open.counts)}
          </p>
          {open.items.length ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
              {open.items.map((item) => (
                <li key={item.id} style={{
                  border: '1px solid rgba(0,183,255,.35)', borderRadius: 14,
                  padding: 12, background: '#071426', overflowWrap: 'anywhere',
                  opacity: item.bucket === 'faded' || item.bucket === 'gap' ? 0.82 : 1,
                }}>
                  <div style={{
                    display: 'flex', flexWrap: 'wrap', gap: 8,
                    alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <strong style={{ fontSize: 16 }}>{item.label}</strong>
                    <span style={{
                      fontFamily: 'monospace', fontSize: 11, fontWeight: 900,
                      color: BUCKET_COLORS[item.bucket],
                    }}>
                      {item.bucket.toUpperCase()} · {item.statusLabel}
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 0', color: '#D7E9FA', fontSize: 14 }}>{item.detail}</p>
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', minHeight: 48,
                        marginTop: 6, padding: '0 14px', borderRadius: 12,
                        border: '1px solid rgba(0,183,255,.6)', color: '#7DD3FC',
                        fontWeight: 800, textDecoration: 'none', overflowWrap: 'anywhere',
                      }}>
                      Open at source ↗
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#FFB020', fontWeight: 800 }}>
              UNKNOWN — nothing catalogued here yet. Empty is not zero; no row is invented.
            </p>
          )}
        </div>
      ) : (
        <p style={{ color: '#B8D7F5', marginTop: 12 }}>
          Tap a category above to open its list.
        </p>
      )}

      <h3 style={{ fontSize: 17, fontWeight: 900, margin: '18px 0 6px' }}>
        Open in its existing home (linked, not duplicated)
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES.map((s) => (
          onOpenSurface ? (
            <button key={s.id} type="button" onClick={() => onOpenSurface(s.id)}
              style={{
                minHeight: 48, padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
                border: '1px solid rgba(0,183,255,.6)', background: 'rgba(0,183,255,.10)',
                color: '#fff', fontWeight: 800, overflowWrap: 'anywhere',
              }}>
              {s.label} ↗
            </button>
          ) : (
            <span key={s.id} style={{
              display: 'inline-flex', alignItems: 'center', minHeight: 48,
              padding: '10px 14px', borderRadius: 12,
              border: '1px solid rgba(0,183,255,.35)', color: '#B8D7F5',
              fontWeight: 700, overflowWrap: 'anywhere',
            }}>
              {s.label}
            </span>
          )
        ))}
      </div>
      <ul style={{ color: '#8FB8DD', fontSize: 13, margin: '14px 0 0', paddingLeft: 18 }}>
        {CAMERAS_PICS_LIVEFEEDS_RULES.map((r) => (
          <li key={r} style={{ overflowWrap: 'anywhere' }}>{r}</li>
        ))}
      </ul>
    </section>
  );
}
