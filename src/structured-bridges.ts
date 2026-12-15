/* Single home: packages/knowledge-data (shared web + Expo
 * mobile/tablet). Web wrapper re-exports the structured-7
 * pipeline bridge contract; mobile imports the package
 * contract directly. Bridges are pipelines, not mounts —
 * counts 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg. */
export * from '../packages/knowledge-data/src/structured-bridges';
