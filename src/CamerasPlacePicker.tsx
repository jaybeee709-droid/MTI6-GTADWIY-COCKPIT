/* Cameras place picker panel (owner, Dec 30 2026): Videos |
 * Pics | Live Cameras divided into countries — select a country
 * and its states/provinces pull up, choose a state and its
 * cities/towns pop up, choose a town and that town's categorized
 * items show. Breadcrumb + Back at every level, search across
 * country/state/town, wired/catalog/faded/gap counts on every
 * row. Model + honesty rules: src/cameras-place-picker.ts.
 * This panel fetches and plays nothing: catalog streams stay
 * UNMEASURED, stills are never live video, faded/gap rows are
 * inert and explain what turns them on, NO_DATA towns say so.
 * Inline MTI6 styles (CSS ceiling), 48px+ taps, 360px wrap. */
import { useMemo, useState } from 'react';
import { getWorldGeo, type WorldGeoData } from './world-data';
import {
  buildCamerasPlacePicker, categoriesForTown, pickerBack,
  pickerBreadcrumb, searchPlaces, CAMERAS_PLACE_PICKER_RULES,
  CAMERAS_PLACE_PICKER_TITLE, EMPTY_SELECTION, PICKER_MEDIA_TABS,
  type PickerBucket, type PickerCounts, type PickerMedia,
  type PickerSelection,
} from './cameras-place-picker';

const BUCKET_COLORS: Record<PickerBucket, string> = {
  wired: '#00B7FF', catalog: '#7DD3FC', faded: '#FFB020', gap: '#B8B8B8',
};
const countsLine = (c: PickerCounts) =>
  `${c.wired} wired · ${c.catalog} catalog · ${c.faded} faded · ${c.gap} gap`;
const grid = {
  display: 'grid', gap: 8,
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))',
} as const;
const rowButton = (active: boolean, dim = false) => ({
  minHeight: 48, padding: '12px 14px', borderRadius: 14, textAlign: 'left' as const,
  border: `1px solid ${active ? '#00B7FF' : 'rgba(0,183,255,.45)'}`,
  background: active ? 'rgba(0,183,255,.18)' : '#071426',
  color: '#fff', cursor: 'pointer', overflowWrap: 'anywhere' as const,
  opacity: dim ? 0.85 : 1, boxSizing: 'border-box' as const, width: '100%',
});
const sub = {
  display: 'block', marginTop: 4, fontSize: 12,
  fontFamily: 'monospace', color: '#B8D7F5', overflowWrap: 'anywhere' as const,
};

export function CamerasPlacePicker({
  initialMedia = 'live-cameras',
  geo,
  onSelectPlace,
}: {
  initialMedia?: PickerMedia;
  geo?: WorldGeoData | null;
  onSelectPlace?: (selection: PickerSelection & { media: PickerMedia }) => void;
}) {
  const model = useMemo(
    () => buildCamerasPlacePicker(geo === undefined ? getWorldGeo() : geo),
    [geo],
  );
  const [media, setMedia] = useState<PickerMedia>(initialMedia);
  const [sel, setSel] = useState<PickerSelection>(EMPTY_SELECTION);
  const [query, setQuery] = useState('');
  const select = (next: PickerSelection) => {
    setSel(next);
    onSelectPlace?.({ ...next, media });
  };
  const country = model.countries.find((c) => c.id === sel.countryId) ?? null;
  const state = country?.states.find((s) => s.id === sel.stateId) ?? null;
  const townNode = state?.towns.find((t) => t.id === sel.townId) ?? null;
  const crumbs = pickerBreadcrumb(model, sel);
  const results = searchPlaces(model, query);
  const searching = query.trim().length > 0;
  const mediaLabel = PICKER_MEDIA_TABS.find((t) => t.id === media)?.label ?? media;

  return (
    <section
      aria-label={CAMERAS_PLACE_PICKER_TITLE}
      style={{
        border: '2px solid #00B7FF', borderRadius: 18, background: '#050B16',
        color: '#fff', padding: 16, boxSizing: 'border-box', maxWidth: '100%',
      }}
    >
      <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, overflowWrap: 'anywhere' }}>
        🌍 {CAMERAS_PLACE_PICKER_TITLE}
      </h2>
      <p style={{ color: '#B8D7F5', overflowWrap: 'anywhere' }}>
        Pick a country, its states/provinces pull up. Choose a state, its
        cities/towns pop up. Choose a town, its {mediaLabel.toLowerCase()} show,
        categorized. {model.counts.countries} countries · {model.counts.towns}{' '}
        towns in catalog · traffic-camera coverage {model.counts.coverage179.wired}{' '}
        wired + {model.counts.coverage179.catalog} catalog +{' '}
        {model.counts.coverage179.faded} faded + {model.counts.coverage179.gap} gap
        of {model.counts.coverage179.total} countries — whole-world NOT done.
        NO_DATA means nothing catalogued yet, never invented.
      </p>

      <div role="tablist" aria-label="Videos, pics or live cameras"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {PICKER_MEDIA_TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={media === t.id}
            onClick={() => setMedia(t.id)}
            style={{
              minHeight: 56, flex: '1 1 140px', padding: '10px 14px', borderRadius: 14,
              border: '1px solid #00B7FF', cursor: 'pointer', fontSize: 17, fontWeight: 900,
              background: media === t.id ? 'rgba(0,183,255,.28)' : 'rgba(0,183,255,.08)',
              color: '#fff', overflowWrap: 'anywhere', boxSizing: 'border-box',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <nav aria-label="Breadcrumb" style={{
        display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center',
      }}>
        <button type="button" style={{ ...rowButton(!country), width: 'auto', flex: '0 1 auto' }}
          onClick={() => select(EMPTY_SELECTION)}>
          🌍 All Countries
        </button>
        {crumbs.map((crumb) => (
          <button key={`${crumb.level}-${crumb.id}`} type="button"
            aria-current={crumb.level === 'town' ? 'page' : undefined}
            style={{ ...rowButton(true), width: 'auto', flex: '0 1 auto' }}
            onClick={() => select(
              crumb.level === 'country'
                ? { countryId: crumb.id, stateId: null, townId: null }
                : crumb.level === 'state'
                  ? { countryId: sel.countryId, stateId: crumb.id, townId: null }
                  : sel,
            )}>
            {crumb.level === 'town' ? '📍 ' : ''}{crumb.label}
          </button>
        ))}
        {country ? (
          <button type="button" style={{ ...rowButton(false), width: 'auto', flex: '0 1 auto' }}
            onClick={() => select(pickerBack(sel))}>
            ← Back
          </button>
        ) : null}
      </nav>

      <input aria-label="Search country, state or town"
        placeholder="🔎 Search country / state / town…"
        value={query} onChange={(e) => setQuery(e.target.value)}
        style={{
          width: '100%', minHeight: 56, borderRadius: 12, padding: '12px 14px',
          fontSize: 17, background: '#071426', color: '#fff', marginTop: 12,
          border: '1px solid rgba(0,183,255,.6)', boxSizing: 'border-box',
        }} />

      {searching ? (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 8px' }}>
            Search results
          </h3>
          <div style={grid} role="list" aria-label="Place search results">
            {results.countries.map((c) => (
              <button key={`c-${c.id}`} type="button" style={rowButton(false)}
                onClick={() => {
                  select({ countryId: c.id, stateId: null, townId: null }); setQuery('');
                }}>
                <strong>{c.name}</strong>
                <span style={sub}>Country · {c.townCount} towns · {countsLine(c.countsByMedia[media])}</span>
              </button>
            ))}
            {results.states.map((s) => (
              <button key={`s-${s.id}`} type="button" style={rowButton(false)}
                onClick={() => {
                  const owner = model.countries.find((c) => c.name === s.country);
                  select({ countryId: owner?.id ?? null, stateId: s.id, townId: null });
                  setQuery('');
                }}>
                <strong>{s.name}</strong>
                <span style={sub}>State / Province · {s.country} · {s.towns.length} towns</span>
              </button>
            ))}
            {results.towns.map((t) => (
              <button key={`t-${t.id}`} type="button" style={rowButton(false)}
                onClick={() => {
                  const owner = model.countries.find((c) => c.name === t.town.country);
                  const ownerState = owner?.states.find(
                    (s) => s.towns.some((x) => x.id === t.id));
                  select({
                    countryId: owner?.id ?? null,
                    stateId: ownerState?.id ?? null, townId: t.id,
                  });
                  setQuery('');
                }}>
                <strong>📍 {t.town.town}</strong>
                <span style={sub}>
                  City / Town · {t.town.state ? `${t.town.state}, ` : ''}{t.town.country}
                  {' · '}{countsLine(t.countsByMedia[media])}
                </span>
              </button>
            ))}
          </div>
          {!results.countries.length && !results.states.length && !results.towns.length ? (
            <p style={{ color: '#FFB020', fontWeight: 800, overflowWrap: 'anywhere' }}>
              NO_DATA — no catalogued country, state or town matches “{query.trim()}”.
              Nothing is invented to fill the search.
            </p>
          ) : null}
        </div>
      ) : !country ? (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 8px' }}>
            1 · Choose a country
          </h3>
          <div style={grid} role="list" aria-label="Countries">
            {model.countries.map((c) => (
              <button key={c.id} type="button"
                style={rowButton(false, c.coverageBucket === 'gap' || c.coverageBucket === 'faded')}
                onClick={() => select({ countryId: c.id, stateId: null, townId: null })}>
                <strong>{c.name}</strong>
                <span style={{ ...sub, color: BUCKET_COLORS[c.coverageBucket] }}>
                  coverage {c.coverageBucket.toUpperCase()} · {c.townCount} towns
                  {c.townCount === 0 ? ' · NO_DATA towns' : ''}
                </span>
                <span style={sub}>{mediaLabel}: {countsLine(c.countsByMedia[media])}</span>
              </button>
            ))}
          </div>
        </div>
      ) : !state ? (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 4px', overflowWrap: 'anywhere' }}>
            2 · States / Provinces in {country.name}
          </h3>
          <p style={{ color: '#B8D7F5', margin: '0 0 8px', overflowWrap: 'anywhere' }}>
            {country.coverageNote}
          </p>
          <div style={grid} role="list" aria-label={`States and provinces in ${country.name}`}>
            {country.states.map((s) => (
              <button key={s.id} type="button" style={rowButton(false, s.isNoDataGap)}
                onClick={() => select({ countryId: country.id, stateId: s.id, townId: null })}>
                <strong>{s.name}</strong>
                <span style={sub}>
                  {s.towns.length} cities/towns
                  {s.towns.length === 0 ? ' · NO_DATA — no town catalogued here yet' : ''}
                  {' · '}{s.noDataTownsByMedia[media]} NO_DATA for {mediaLabel}
                </span>
                <span style={sub}>{mediaLabel}: {countsLine(s.countsByMedia[media])}</span>
              </button>
            ))}
          </div>
        </div>
      ) : !townNode ? (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 8px', overflowWrap: 'anywhere' }}>
            3 · Cities / Towns in {state.isNoDataGap ? country.name : state.name}
          </h3>
          {state.isNoDataGap ? (
            <p style={{ color: '#FFB020', fontWeight: 800, overflowWrap: 'anywhere' }}>
              NO_DATA state/province layer for {country.name} in the catalog yet —
              its towns pull up directly below. No province is invented.
            </p>
          ) : null}
          {state.towns.length ? (
            <div style={grid} role="list" aria-label="Cities and towns">
              {state.towns.map((t) => (
                <button key={t.id} type="button"
                  style={rowButton(false, t.cataloguedByMedia[media] === 0)}
                  onClick={() => select({
                    countryId: country.id, stateId: state.id, townId: t.id,
                  })}>
                  <strong>📍 {t.town.town}</strong>
                  <span style={sub}>
                    {t.cataloguedByMedia[media]} catalogued {mediaLabel}
                    {t.cataloguedByMedia[media] === 0 ? ' · NO_DATA town for this media' : ''}
                  </span>
                  <span style={sub}>{countsLine(t.countsByMedia[media])}</span>
                </button>
              ))}
            </div>
          ) : (
            <p style={{ color: '#FFB020', fontWeight: 800, overflowWrap: 'anywhere' }}>
              NO_DATA — no city/town is catalogued in {country.name} yet. Country
              coverage is {country.coverageBucket.toUpperCase()}; towns are owed,
              never invented. Tap Back to choose another country.
            </p>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 21, fontWeight: 900, margin: '0 0 4px', overflowWrap: 'anywhere' }}>
            📍 {townNode.town.town}
            {townNode.town.state ? `, ${townNode.town.state}` : ''}, {townNode.town.country}
            {' — '}{mediaLabel}
          </h3>
          <p style={{ color: '#B8D7F5', margin: '0 0 10px', overflowWrap: 'anywhere' }}>
            {countsLine(townNode.countsByMedia[media])} ·{' '}
            {townNode.cataloguedByMedia[media]} catalogued in this town.
            Country-scope rows are context only, not town-assigned.
          </p>
          {townNode.cataloguedByMedia[media] === 0 ? (
            <p style={{
              color: '#FFB020', fontWeight: 900, border: '1px solid #FFB020',
              borderRadius: 14, padding: 12, overflowWrap: 'anywhere',
            }}>
              NO_DATA — no {mediaLabel.toLowerCase()} catalogued in {townNode.town.town} yet.
              That is honest empty, not zero in the real world. Source routes and
              country coverage below show what can deepen this town.
            </p>
          ) : null}
          {categoriesForTown(townNode.town, media).map((category) => (
            <div key={category.id} style={{ marginTop: 14 }}>
              <h4 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 6px', overflowWrap: 'anywhere' }}>
                {category.label}
                <span style={{ ...sub, display: 'inline', marginLeft: 8 }}>
                  {category.counts.total} listed · {countsLine(category.counts)}
                </span>
              </h4>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
                {category.items.map((item) => (
                  <li key={item.id} style={{
                    border: '1px solid rgba(0,183,255,.35)', borderRadius: 14,
                    padding: 12, background: '#071426', overflowWrap: 'anywhere',
                    opacity: item.bucket === 'faded' || item.bucket === 'gap' ? 0.88 : 1,
                    boxSizing: 'border-box',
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
                    <p style={{ margin: '6px 0 0', color: '#D7E9FA', fontSize: 14 }}>
                      {item.detail}
                    </p>
                    <p style={{
                      margin: '4px 0 0', color: '#7DD3FC',
                      fontFamily: 'monospace', fontSize: 11,
                    }}>
                      Source: {item.source}
                    </p>
                    {item.link ? (
                      <a href={item.link} target="_blank" rel="noreferrer"
                        style={{
                          display: 'inline-flex', alignItems: 'center', minHeight: 48,
                          marginTop: 6, padding: '0 14px', borderRadius: 12,
                          border: '1px solid rgba(0,183,255,.6)', color: '#7DD3FC',
                          fontWeight: 800, textDecoration: 'none', overflowWrap: 'anywhere',
                          boxSizing: 'border-box',
                        }}>
                        Open at source ↗
                      </a>
                    ) : item.bucket === 'faded' ? (
                      <p style={{ margin: '6px 0 0', color: '#FFB020', fontWeight: 800 }}>
                        Faded / inert — turns on with the owner tap named above.
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <ul style={{ color: '#8FB8DD', fontSize: 13, margin: '16px 0 0', paddingLeft: 18 }}>
        {CAMERAS_PLACE_PICKER_RULES.map((r) => (
          <li key={r} style={{ overflowWrap: 'anywhere' }}>{r}</li>
        ))}
      </ul>
    </section>
  );
}
