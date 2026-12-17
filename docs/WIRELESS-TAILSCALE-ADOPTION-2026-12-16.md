# Wireless / Tailscale Adoption — 2026-12-16 (Lane 4)

Record only. Nothing was joined, paired, scanned, tracked,
enabled, or created. `src/wireless-tailscale-adoption.ts` expands
the 27 free seams in `wireless-free-expansion.ts` into the
adoption layer; the Wireless panel (`WirelessRpcPanel`, in Globe
infrastructure) and the Settings roadmap wireless items render it.

## Tailscale Personal free seam

- Plan **Personal free**, $0, account scope **jaybeee709@gmail.com**,
  signup `QUEUED_NOT_CREATED`, status `NOT_CONNECTED /
  UNMEASURED / UNVERIFIED`, execution `DISABLED`.
- Tailnet name and joined-device count are UNKNOWN (`null`),
  never 0 and never invented. No auth key is held anywhere in
  MTI6; keys live in Tailscale and on the device only.
- No exit node, subnet router, or sharing by default — each is a
  separate owner-explicit ruling.

## Device join flow (8 steps, all Daniel's explicit approval)

Rule → approve signup → install official app on Galaxy A14 5G →
Daniel signs in himself → grant Android VPN permission → approve
the device in the admin console → verify measured on-device →
revocation path confirmed. `evaluateJoinReadiness()` starts
`BLOCKED_WAITING_OWNER`; even with every approval it returns only
`READY_FOR_OWNER_JOIN`, never CONNECTED — connection is a measured
on-device fact, recorded in a reviewed change.

## Connect order

Tailscale → Wi-Fi → GPS → Bluetooth → hotspot → Wi-Fi Direct →
NFC. Every entry `NOT_CONNECTED`, owner-explicit, silent
activation FORBIDDEN; every entry except Wi-Fi is sensitive and
permission-gated.

## Galaxy A14 5G capability record

Wi-Fi and cellular 5G/LTE are RECORDED; Tailscale client, GPS,
Bluetooth, hotspot (tethering entitlement UNVERIFIED), Wi-Fi
Direct, and NFC are UNVERIFIED. Capability recorded ≠ connected,
and UNVERIFIED ≠ absent. All 8 capabilities NOT_CONNECTED.

## Permission-gated sensitive features

Tailscale VPN, GPS/precise location, Bluetooth scan/pairing,
hotspot, Wi-Fi Direct/Quick Share, NFC, and LAN discovery scans:
permission state NOT_RECORDED, owner-explicit only,
`canSilentlyActivateFeature()` always `false`. STAR/bots never
activate any of them silently.

## House internet + free inventory

T-Mobile Home Internet, plan **Amplified**, names/states only —
no phone or account digits recorded, gateway UNVERIFIED, seam
NOT_CONNECTED. Free wireless inventory: 27 seams, all
NOT_CONNECTED until Daniel approves each join/activation and a
measured test proves it.

## Next step (Daniel's tap)

Approve Tailscale Personal free signup under
jaybeee709@gmail.com, then join the Galaxy first, one device at
a time. Everything else waits behind that tap.
