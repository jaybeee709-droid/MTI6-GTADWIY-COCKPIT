# Wireless Connectors — all of them, honest gates (2026-12-26)

Owner: "make sure all the wireless connectors are in."
Settings → Function Hooks → **Wireless connectors — all of them**.
Code: `src/wireless-connectors.ts` + `WirelessConnectorsPanel.tsx`,
built on the existing `hooks-lane-b-wireless.ts` seams (Web Bluetooth /
NFC / USB / Serial choosers, Network Information read), GPS one-shot,
and the wireless encyclopedia reference. CAN_EXECUTE=false.

## What is actually in

15 rows: Wi-Fi, Bluetooth BLE, NFC, Cellular 4G/5G, Satellite
messaging, LoRa/LoRaWAN, Zigbee, Z-Wave, Thread, Matter, UWB, RFID,
GPS/GNSS, Radio/SDR, USB/Serial bridge.

- **Local read ready** (browser exposes it, no permission): Wi-Fi and
  cellular connection type/quality estimate. `effectiveType` caps at
  "4g" even on 5G — estimate, not generation. No SSID/signal/scan/join,
  no carrier/bars/tower/band/SIM in a browser. Native-only.
- **Seam ready — not connected** (API present, Daniel's tap required):
  Bluetooth chooser (selection only, GATT not connected), NFC read scan
  (write DISABLED), GPS one shot (permission, accuracy radius, no
  watchPosition/tracking), USB/Serial chooser (selection only, not
  opened). Presence is probed on the device; absent API =
  NOT IN THIS BROWSER.
- **Needs hub/bridge — not connected**: LoRa, Zigbee, Z-Wave, Thread,
  Matter, UWB, Radio/SDR. Galaxy A14 5G has no such radios and no web
  API exists. Bridge paths named per row (Meshtastic BLE/USB,
  Home Assistant ZHA/Zigbee2MQTT/Z-Wave JS/Matter Server, Thread border
  router, UHF RFID reader BLE/USB, RTL-SDR WebUSB receive-only).
  Blocked until bridged — a gate, not bad, never faked direct.
- **Phone/carrier gate**: satellite messaging. No web API; T-Satellite
  lists Galaxy A14 5G eligible but needs carrier plan + native Messages
  + sky view. Verify in T-Life; any paid plan needs Daniel's specific
  yes. MTI6 never claims it.

## Galaxy A14 5G hardware truth

In phone: Wi-Fi 5 dual-band, Bluetooth 5.2 LE, NFC, GPS/GLONASS/
Galileo, 5G sub-6, USB-C 2.0. Not in phone: UWB, Thread/Zigbee radio,
LoRa, Z-Wave, FM radio, satellite-messaging chip. Web Serial on
Android needs recent Chrome — presence is probed, not assumed.
Rendered Galaxy proof UNMEASURED until Daniel opens the panel.

## Next bridges (free first, each its own lane)

1. Meshtastic node over BLE (LoRa) — needs node hardware.
2. Home Assistant hub API (Zigbee/Z-Wave/Thread/Matter) — needs hub.
3. RTL-SDR over WebUSB receive-only — needs dongle + OTG.
4. UHF RFID reader over BLE/USB — needs reader.
No hardware purchase is authorized by this doc.
