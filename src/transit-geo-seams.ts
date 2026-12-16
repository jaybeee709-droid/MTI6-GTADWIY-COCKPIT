/* Transit / geo NOT_CONNECTED seams — web shim (Wave 7 lane H).
 * Single home: packages/knowledge-data/src/transit-geo-seams.ts
 * (shared web + mobile). Record only: no fetcher, no live call,
 * no key. KEY STORED != CONNECTED; LocationIQ token revoked,
 * geo.geocode NOT_CONFIGURED. */
export * from '../packages/knowledge-data/src/transit-geo-seams';
