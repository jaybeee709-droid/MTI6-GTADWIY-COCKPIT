/* Exterior Search panel — World Map Engine pop-up (Lane D, Dec 30 2026).
 *
 * LAZY: default export so the integrator can
 * `lazy(() => import('./ExteriorSearchPanel'))`; nothing here is in
 * the main bundle until the World Map Engine opens it. This panel
 * fetches, scrapes and embeds NOTHING: it renders the towns /
 * platforms / floor-plan records lanes A–C hand it, official links
 * only, and says NO_DATA / gap where a record is missing.
 *
 * Lanes A–C exterior files were not present when this was written,
 * so the minimal local types below stand in; the integrator
 * reconciles them with the A–C shapes (field names kept plain so
 * the swap is mechanical). Floor-plan truth follows the existing
 * pipeline vocabulary: a found official link is FOUND_LINK (link
 * out, never copied in), otherwise BOT_BUILT — a labelled
 * simulation, never dressed as the real inside — else NO_DATA.
 * Confidence is shown only when a record carries one; missing
 * confidence is UNKNOWN, never 0%.
 *
 * Area-streamed by town: only the selected town's exterior
 * catalog is shown/streamed in; other towns stay unloaded until
 * selected. Whole-world is NOT loaded and NOT claimed.
 * MTI6 pop-up style: black/navy/electric-blue, reusing the
 * existing mti6-popout-window / mti6-clean-card /
 * mti6-scroll-selector / mti6-touch classes; inline styles for
 * the rest (CSS ceiling). 48px+ taps, 360px wrap. */
import { useMemo, useState } from 'react';
import { PROPERTY_PLATFORMS_ALL, propertyPlatformCounts } from './property-platforms';

const DEFAULT_PLATFORMS: ExteriorPlatform[] = PROPERTY_PLATFORMS_ALL.map((p) => ({
  id: p.id, label: `${p.name} (${p.country})`, officialUrl: p.officialUrl,
  bucket: p.state === 'WIRED' ? 'wired' : 'catalog',
  exteriorLabel: `${p.kind} · ${p.townScope} · ${p.access}`, note: p.note,
  floorPlan: { status: 'NO_DATA', confidence: null },
}));
const DEFAULT_COUNTS: ExteriorCounts = (() => { const t = propertyPlatformCounts().totals; return { wired: t.wired, catalog: t.catalog + t.faded, gap: t.gap }; })();

export type ExteriorBucket = 'wired' | 'catalog' | 'gap';
export type ExteriorFloorPlanStatus = 'FOUND_LINK' | 'BOT_BUILT' | 'NO_DATA';

export interface ExteriorCounts {
  wired: number;
  catalog: number;
  gap: number;
}

export interface ExteriorTown {
  id: string;
  label: string;
  region?: string;
  country?: string;
  counts?: ExteriorCounts;
}

export interface ExteriorFloorPlan {
  status: ExteriorFloorPlanStatus;
  /** Official floor-plan page; rendered only when https. */
  url?: string;
  /** 0–100 when measured; null/undefined = UNKNOWN, never 0. */
  confidence?: number | null;
  label?: string;
}

export interface ExteriorPlatform {
  id: string;
  label: string;
  /** Official site only; rendered only when https. */
  officialUrl?: string;
  bucket: ExteriorBucket;
  /** What exterior view this platform gives, e.g. "street-level exterior photos". */
  exteriorLabel?: string;
  note?: string;
  /** Towns this platform covers; empty/undefined = every listed town. */
  townIds?: string[];
  floorPlan?: ExteriorFloorPlan;
}

export interface ExteriorSearchPanelProps {
  towns?: ExteriorTown[];
  platforms?: ExteriorPlatform[];
  /** Overall counts; derived from `platforms` when not supplied. */
  counts?: ExteriorCounts;
  initialTownId?: string;
  onSelectTown?: (town: ExteriorTown | null) => void;
  onOpenPlatform?: (platform: ExteriorPlatform) => void;
}

export const EXTERIOR_SEARCH_TITLE = 'Exterior Search';
export const EXTERIOR_LABEL = 'EXTERIOR ONLY — outside of the building, not the interior and not live video';
export const EXTERIOR_AREA_STREAMED_NOTE =
  'Area-streamed by town: only the selected town\u2019s exterior catalog streams in. '
  + 'Neighbouring towns stay unloaded until you select them — the whole world is not loaded at once.';
export const EXTERIOR_FLOOR_PLAN_LABEL: Record<ExteriorFloorPlanStatus, string> = {
  FOUND_LINK: 'Floor plan: FOUND_LINK — official plan page found, opens on the official site (never copied in)',
  BOT_BUILT: 'Floor plan: BOT_BUILT — SIMULATED by the bots, not the real inside',
  NO_DATA: 'Floor plan: NO_DATA — no official plan found and nothing built yet',
};

const BUCKET_COLORS: Record<ExteriorBucket, string> = {
  wired: '#00B7FF',
  catalog: '#7DD3FC',
  gap: '#B8B8B8',
};
const countsLine = (c: ExteriorCounts) =>
  `${c.wired} wired \u00B7 ${c.catalog} catalog \u00B7 ${c.gap} gap`;
const isHttps = (url?: string): url is string =>
  typeof url === 'string' && url.startsWith('https://');
const confidenceLine = (fp?: ExteriorFloorPlan): string => {
  const v = fp?.confidence;
  return typeof v === 'number' && Number.isFinite(v)
    ? `confidence ${Math.max(0, Math.min(100, Math.round(v)))}%`
    : 'confidence UNKNOWN';
};
const deriveCounts = (platforms: ExteriorPlatform[]): ExteriorCounts => ({
  wired: platforms.filter((p) => p.bucket === 'wired').length,
  catalog: platforms.filter((p) => p.bucket === 'catalog').length,
  gap: platforms.filter((p) => p.bucket === 'gap').length,
});
const sub = {
  display: 'block', marginTop: 4, fontSize: 12,
  fontFamily: 'monospace', color: '#B8D7F5',
  overflowWrap: 'anywhere' as const,
};

export function ExteriorSearchPanel({
  towns = [],
  platforms = DEFAULT_PLATFORMS,
  counts = DEFAULT_COUNTS,
  initialTownId,
  onSelectTown,
  onOpenPlatform,
}: ExteriorSearchPanelProps) {
  const [townId, setTownId] = useState<string>(
    towns.some((t) => t.id === initialTownId) ? (initialTownId as string) : (towns[0]?.id ?? ''),
  );
  const [query, setQuery] = useState('');
  const town = towns.find((t) => t.id === townId) ?? null;

  const townPlatforms = useMemo(
    () => platforms.filter(
      (p) => !town || !p.townIds || p.townIds.length === 0 || p.townIds.includes(town.id),
    ),
    [platforms, town],
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return townPlatforms;
    return townPlatforms.filter((p) =>
      `${p.label} ${p.exteriorLabel ?? ''} ${p.note ?? ''}`.toLowerCase().includes(q));
  }, [townPlatforms, query]);
  const shownCounts = town?.counts ?? counts ?? deriveCounts(townPlatforms);

  const selectTown = (id: string) => {
    setTownId(id);
    onSelectTown?.(towns.find((t) => t.id === id) ?? null);
  };

  return (
    <section
      aria-label={`${EXTERIOR_SEARCH_TITLE} — World Map Engine`}
      className="mti6-popout-window mti6-clean-card"
      style={{
        border: '2px solid #00B7FF', borderRadius: 18,
        background: 'linear-gradient(160deg, #050B16, #000000)',
        color: '#fff', padding: 16, boxSizing: 'border-box', maxWidth: '100%',
        boxShadow: '0 12px 40px rgba(0,0,0,.55)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, overflowWrap: 'anywhere' }}>
          🏙️ {EXTERIOR_SEARCH_TITLE}
        </h2>
        <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#00B7FF' }}>
          World Map Engine · {countsLine(shownCounts)}
        </span>
      </div>
      <p style={{ color: '#B8D7F5', maxWidth: 900, overflowWrap: 'anywhere' }}>
        <strong style={{ color: '#00B7FF' }}>{EXTERIOR_LABEL}.</strong>{' '}
        Pick a town, then open a platform’s official site for that town’s
        building exteriors. Wired platforms are hooked up, catalog platforms are
        listed but UNMEASURED, gap means nothing catalogued yet — never invented.
      </p>
      <p style={{ color: '#7DD3FC', fontSize: 13, overflowWrap: 'anywhere' }}>
        {EXTERIOR_AREA_STREAMED_NOTE}
      </p>

      <label style={{ display: 'block', fontWeight: 900, marginTop: 8 }}>
        Town
        <select
          aria-label="Select town for exterior search"
          value={townId}
          onChange={(e) => selectTown(e.target.value)}
          className="mti6-touch"
          style={{
            display: 'block', width: '100%', minHeight: 56, marginTop: 6,
            padding: '10px 14px', borderRadius: 14, fontSize: 17,
            border: '1px solid #00B7FF', background: '#071426', color: '#fff',
            boxSizing: 'border-box',
          }}
        >
          {towns.length === 0 && <option value="">NO_DATA — no towns catalogued yet</option>}
          {towns.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
              {t.region ? `, ${t.region}` : ''}
              {t.country ? `, ${t.country}` : ''}
              {t.counts ? ` — ${countsLine(t.counts)}` : ''}
            </option>
          ))}
        </select>
      </label>

      {towns.length > 1 && (
        <div
          className="mti6-scroll-selector"
          role="group"
          aria-label="Towns"
          style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 10, paddingBottom: 4 }}
        >
          {towns.map((t) => (
            <button
              key={t.id} type="button" aria-pressed={t.id === townId}
              onClick={() => selectTown(t.id)}
              className="mti6-touch"
              style={{
                minHeight: 48, flex: '0 0 auto', padding: '10px 14px', borderRadius: 14,
                border: `1px solid ${t.id === townId ? '#00B7FF' : 'rgba(0,183,255,.45)'}`,
                background: t.id === townId ? 'rgba(0,183,255,.28)' : '#071426',
                color: '#fff', cursor: 'pointer', fontWeight: 900,
                overflowWrap: 'anywhere',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <label style={{ display: 'block', fontWeight: 900, marginTop: 12 }}>
        Search platforms
        <input
          type="search"
          aria-label="Search exterior platforms"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Platform, exterior view, note…"
          className="mti6-touch"
          style={{
            display: 'block', width: '100%', minHeight: 56, marginTop: 6,
            padding: '10px 14px', borderRadius: 14, fontSize: 17,
            border: '1px solid rgba(0,183,255,.6)', background: '#071426',
            color: '#fff', boxSizing: 'border-box',
          }}
        />
      </label>

      <p aria-live="polite" style={{ ...sub, marginTop: 12 }}>
        {town ? `${town.label}: ` : 'No town selected: '}
        {countsLine(shownCounts)} · {visible.length} platform
        {visible.length === 1 ? '' : 's'} shown
      </p>

      {visible.length === 0 ? (
        <p style={{ color: '#FFB020', overflowWrap: 'anywhere' }}>
          NO_DATA — no exterior platforms catalogued
          {town ? ` for ${town.label}` : ''} yet. This is a gap, not a zero:
          nothing is invented to fill it.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gap: 8 }}>
          {visible.map((p) => {
            const fp = p.floorPlan ?? { status: 'NO_DATA' as const };
            return (
              <li
                key={p.id}
                className="mti6-clean-card"
                style={{
                  border: `1px solid ${BUCKET_COLORS[p.bucket]}`,
                  background: '#071426', borderRadius: 14,
                  padding: '12px 14px', boxSizing: 'border-box', maxWidth: '100%',
                }}
              >
                <strong style={{ fontSize: 17, overflowWrap: 'anywhere' }}>{p.label}</strong>
                <span style={{ ...sub, color: BUCKET_COLORS[p.bucket] }}>
                  {p.bucket} · {p.exteriorLabel ?? EXTERIOR_LABEL}
                </span>
                {p.note && <span style={sub}>{p.note}</span>}
                <span
                  style={{
                    ...sub,
                    color: fp.status === 'BOT_BUILT' ? '#FFB020'
                      : fp.status === 'FOUND_LINK' ? '#7DD3FC' : '#B8B8B8',
                  }}
                >
                  {fp.label ?? EXTERIOR_FLOOR_PLAN_LABEL[fp.status]} · {confidenceLine(fp)}
                </span>
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {isHttps(p.officialUrl) ? (
                    <a
                      href={p.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenPlatform?.(p)}
                      className="mti6-touch"
                      style={{
                        minHeight: 48, display: 'inline-flex', alignItems: 'center',
                        padding: '10px 14px', borderRadius: 14, fontWeight: 900,
                        border: '1px solid #00B7FF', color: '#00B7FF',
                        background: 'rgba(0,183,255,.12)', overflowWrap: 'anywhere',
                      }}
                    >
                      Official site ↗
                    </a>
                  ) : (
                    <span style={{ ...sub, color: '#B8B8B8' }}>
                      Official link NO_DATA — inert until lanes A–C record one
                    </span>
                  )}
                  {fp.status === 'FOUND_LINK' && isHttps(fp.url) && (
                    <a
                      href={fp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mti6-touch"
                      style={{
                        minHeight: 48, display: 'inline-flex', alignItems: 'center',
                        padding: '10px 14px', borderRadius: 14, fontWeight: 900,
                        border: '1px solid #7DD3FC', color: '#7DD3FC',
                        background: 'rgba(125,211,252,.10)', overflowWrap: 'anywhere',
                      }}
                    >
                      Official floor plan ↗
                    </a>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ExteriorSearchPanel;
