import { TOWN_BUILD_PIPELINE, TOWN_BUILD_STATUS, townBuildTotals }
  from './town-build-status-20270102';

/* Lazy panel: how each town is built up (docs/TOWN-BUILD-METHOD.md).
 * Counts per category; nothing claimed LIVE. */
export default function TownBuildPanel() {
  return (
    <section aria-label="How each town is built">
      <h3>How each town is built</h3>
      <p>{TOWN_BUILD_PIPELINE.join(' → ')}</p>
      {TOWN_BUILD_STATUS.map((t) => {
        const totals = townBuildTotals(t);
        return (
          <article key={t.id}>
            <h4>{t.name}</h4>
            <p>{t.pickerPath} · updated {t.updated} · {t.authenticity}</p>
            <p>
              wired {totals.wired} · catalog {totals.catalog} · faded{' '}
              {totals.faded} · gap {totals.gap} · blocked {totals.blocked}
            </p>
            <ul>
              {t.categories.map((row) => (
                <li key={row.category}>
                  {row.category}: {row.wired}/{row.catalog}/{row.faded}/
                  {row.gap}/{row.blocked} — {row.note}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}
