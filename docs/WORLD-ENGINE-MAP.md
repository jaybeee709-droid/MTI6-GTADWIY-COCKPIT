# WORLD ENGINE MAP — doctrine (2026-12-13)

Owner direction, recorded on Daniel's "Proceed" for the held bunches
(2026-12-13 ~4:22 PM EST). Contract:
`packages/knowledge-data/src/world-engine-map.ts` (web shim
`src/world-engine-map.ts`; Expo mobile/tablet imports the same file —
phone = tablet, one contract, no copy).

## One master map everywhere

The World Engine Map is the actual master world map on every surface:
Home, World, Earnings, Opportunities, Hard Assets, Positions and Bot
Ops all read the same map. It is never a per-screen imitation.

- **Crypto is the one exception.** Crypto World keeps its separate
  crypto-only globe-ball with stars. No local businesses ever appear
  on the Crypto Globe, and crypto entities never pin on the master
  map as local businesses.
- Businesses on the master map carry a recorded relationship:
  **Own / Run / Partner / Monitor / Used / Opportunity**.
- **Earnings filter:** one toggle narrows the master map to
  businesses tied to a recorded earnings category. It is a filter on
  the same map, not a second map.
- **Free Roam ladder:** World → Country → State → City →
  Neighborhood → District → Business. Missing levels read UNKNOWN;
  they are never filled from recollection.

## Truth rules (unchanged MTI6 law)

- A pin exists only from a recorded business with recorded
  coordinates **and** provenance. Place labels never pin by
  themselves. No fake pins, businesses, inventory or prices.
- Empty is `NO_DATA`; an unconnected map/data engine is
  `NOT_CONNECTED`. Absence never renders green and UNKNOWN is never
  zero. There is no 0–100 score.
- Bots prepare only — they never sign, hold keys or move money.
  STAR (he/him) coordinates; the 12 canonical Tribe principals keep
  their names; Angels stay a separate registry, never Tribe members.
- Hard Assets core/dealer/tokenized work belongs to its own slice;
  this doctrine only fixes that its businesses live on this same
  master map (Earnings-category wiring only where non-overlapping).

## Immersive Business Template

Every category opens the same immersive template:

`Category > { Businesses, Opportunities, Dealers, Suppliers, Buyers, Bots, Intelligence, World Map }`

Every business opens the same rooms:
**Lobby / Inventory / Intelligence / Opportunity / Documents / Bot**.

Specialized stores keep the template and add their guardrail:
Precious Metals, Gemstone, Affiliate, Freelance, Real Estate,
E-commerce, Collectibles (e.g. metal prices only from a connected
sourced feed, otherwise UNKNOWN).

**Bot-designed stores:** a bot may auto-generate a store *shell* from
a blueprint — sections, rooms, drafted-by and provenance — which
lands as `DRAFT_OWNER_REVIEW`. The shell starts with zero inventory
and zero prices; Daniel reviews before anything becomes a real
store. A blueprint never invents a business.

## Mobile / tablet

Expo panels import the shared contract; phone and tablet get the
same setup (tablet parity), 44px touch targets, honest states
(`NO_DATA` / `NOT_CONNECTED` / UNKNOWN) identical to web.
