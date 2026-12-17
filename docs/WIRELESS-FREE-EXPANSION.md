# Wireless Free Expansion — 2026-12-16

Daniel: "Get all the wireless connection we need all free ones for now."
`src/wireless-free-expansion.ts` catalogues **27 free wireless seams**,
expanding the tier rows in `universal-network-expansion.ts` and the
Tailscale/keyless rows in `free-signup-queue.ts`. Catalogue only —
nothing was joined, paired, scanned, tracked, or activated.

## Rules (every seam, no exceptions)

- `NOT_CONNECTED / UNMEASURED / UNVERIFIED`, execution `DISABLED`.
  A phone being online or a radio existing is not an MTI6 connection.
- Activation is **OWNER_ONLY_EXPLICIT**; silent activation is
  **FORBIDDEN** (`canSilentlyActivate()` always returns `false`).
  STAR/bots never auto-join, auto-pair, background-scan, or track.
- $0 only: free plan, keyless device capability, or open source.
  Never auto-upgrade, never add a card; paid tiers need Daniel's
  specific yes.
- No SSID, Wi-Fi/hotspot password, pairing code, overlay key,
  account number, or precise location is collected or recorded.
- Galaxy A14 5G hardware capability is `UNVERIFIED` unless already
  recorded (Wi-Fi/cellular); NFC/UWB presence is not assumed.

## Seams by category

- **Private overlay (6):** Tailscale (personal free, first priority,
  signup queued), WireGuard, Headscale, ZeroTier, SSH, Cloudflare
  Tunnel/WARP. Pick one primary overlay; Daniel approves each join.
- **Local link (7):** home Wi-Fi, Ethernet/LAN, mDNS discovery,
  SSDP/UPnP (observe only, no router changes), Wi-Fi Direct/Quick
  Share, USB tethering, offline LAN sync.
- **Device radio (6):** GPS/GNSS (position UNKNOWN until granted),
  Bluetooth/BLE, NFC, UWB, cellular 4G/5G/LTE, mobile hotspot
  (tethering entitlement UNVERIFIED).
- **IoT radio (4):** Matter/Thread, Zigbee/Z-Wave, LoRa/LoRaWAN,
  satellite — hardware-gated, no purchase authorized.
- **Free tool (4):** Syncthing, LocalSend, KDE Connect, scrcpy —
  ride the links above, pairing/acceptance per device/session.

Sensitive seams (location, pairing, scanning, hotspot, overlay,
screen control, file sync) are flagged `sensitive: true` and still
owner-explicit; `activationChecklist(id)` returns Daniel's steps,
never an activation.

## Home internet record

T-Mobile Home Internet, plan **Amplified**, recorded names/states
only. The account is referenced by its ending only and even those
digits are **not recorded** in code or docs — Daniel reads them
from his own bill/app. Gateway state UNVERIFIED, health UNMEASURED,
seam NOT_CONNECTED: the service existing does not connect MTI6.
No gateway login, SSID/password collection, plan or billing change.
The separate account-scoped T-Mobile seam
(`acct.tmobile.jonesside21`) is a different scope, not merged here.

## Next steps (Daniel's taps, in order)

1. Tailscale free signup (queued) → join Galaxy first, approve each
   later device one by one.
2. Confirm Galaxy NFC/UWB hardware + hotspot tethering entitlement.
3. Only after a measured on-device test may a seam leave
   NOT_CONNECTED, in a reviewed change.
