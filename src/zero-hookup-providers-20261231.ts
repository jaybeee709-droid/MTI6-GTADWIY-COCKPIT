/* Zero-hookup provider hunt 2026-12-31. Matrix named 82 zero-provider
 * hookups; this catalog covers 79 with a real provider/service/library
 * each. Remaining 3 are refused-insecure and stay refused:
 * F:telnet, F:ftp-plain, F:gopher (secure replacements SSH/SFTP/HTTPS).
 * SELF_HOSTED = deploy path exists, NOT running/connected. Nothing
 * signed up, installed, or connected. Fallback ends NO_DATA,
 * canExecute false, execution DISABLED. Wallet rows bots-never-sign,
 * Tor row client-capability only NEVER-fetch .onion, radio rows
 * receive-only clear traffic, encrypted = skip never decrypt. */
export type ZeroHookupState = 'CATALOG' | 'NOT_CONNECTED' | 'SELF_HOSTED';
export interface ZeroHookupProvider {
  hookup: string; provider: string; authClass: string;
  costClass: string; officialUrl: string; state: ZeroHookupState;
  note: string; fallbacks: string[]; canExecute: false;
}
type Row = [string, string, string, string, string, ZeroHookupState, string];
const R: Row[] = [
['E:activitypub','Mastodon','F','SELF_HOSTABLE','https://docs.joinmastodon.org/spec/activitypub/','SELF_HOSTED','Federated instances; HTTP signatures + WebFinger, no central signup'],
['E:nostr','Nostr protocol/NIPs public relays','A','FREE_WITH_LIMITS','https://github.com/nostr-protocol/nips','NOT_CONNECTED','Self-generated keypair identity; relay limits vary, some paid'],
['E:matrix','Synapse (Element)','F','SELF_HOSTABLE','https://element-hq.github.io/synapse/latest/','SELF_HOSTED','AGPL/commercial dual; heavy Postgres/federation/E2EE'],
['E:xmpp','Prosody','F','SELF_HOSTABLE','https://prosody.im','SELF_HOSTED','Lightweight Lua; modern features need community modules'],
['E:sip','Kamailio','F','SELF_HOSTABLE','https://www.kamailio.org/w/features/','SELF_HOSTED','SIP proxy only; needs media/PBX + PSTN trunk for calls'],
['E:caldav','Radicale','F','SELF_HOSTABLE','https://radicale.org/v3.html','SELF_HOSTED','Tiny CalDAV+CardDAV flat files; no full scheduling'],
['E:carddav','Baikal','F','SELF_HOSTABLE','https://sabre.io/baikal/','SELF_HOSTED','PHP CalDAV/CardDAV; Android needs DAVx5'],
['E:ldap','OpenLDAP slapd','F','SELF_HOSTABLE','https://openldap.org/devel/admin/install.html','SELF_HOSTED','Directory only no IdP UI; LDAPS/ACL manual'],
['E:saml','Keycloak','F','SELF_HOSTABLE','https://www.keycloak.org/nightly/server-admin/sso-protocols','SELF_HOSTED','SAML IdP/SP; pin stable docs before build'],
['E:smtp','Postfix','F','SELF_HOSTABLE','https://www.postfix.org/','SELF_HOSTED','MTA only; SPF/DKIM/DMARC/rDNS, port25 often blocked'],
['E:imap','Dovecot','F','SELF_HOSTABLE','https://doc.dovecot.org/2.4.5/core/man/dovecot.1.html','SELF_HOSTED','IMAP/POP3+LMTP/Sieve; pairs Postfix'],
['F:webdav','sabre/dav','F','SELF_HOSTABLE','https://sabre.io/dav/','SELF_HOSTED','PHP framework not turnkey; underpins Cal/CardDAV'],
['F:deltasync','Delta Chat / chatmail relays','A','FREE_WITH_LIMITS','https://delta.chat/en/help','NOT_CONNECTED','No distinct DeltaSync protocol; sync rides email relays'],
['F:radius','FreeRADIUS','F','SELF_HOSTABLE','https://www.freeradius.org/documentation/freeradius-server/4.0.0/reference/raddb/mods-available/doc/authentication.html','SELF_HOSTED','AAA Wi-Fi/VPN; shared secrets + EAP certs manual'],
['F:kerberos','MIT Kerberos krb5','F','SELF_HOSTABLE','https://web.mit.edu/kerberos/','SELF_HOSTED','KDC+keytabs; clock sync critical'],
['F:jwt','panva/jose','A','FREE_KEYLESS','https://github.com/panva/jose','CATALOG','MIT zero-dep JWT/JWS/JWE; key rotation on MTI6'],
['F:webauthn-passkeys','SimpleWebAuthn','G','FREE_KEYLESS','https://simplewebauthn.dev/docs/advanced/passkeys','CATALOG','Needs HTTPS stable RP ID credential storage recovery'],
['F:mtls','Smallstep step-ca','F','SELF_HOSTABLE','https://prof.infra.smallstep.com/docs/step-ca','SELF_HOSTED','Private CA for mTLS certs; hosted is paid alt'],
['E:onvif','agsh/onvif','B','SELF_HOSTABLE','https://github.com/agsh/onvif','SELF_HOSTED','Camera discovery/PTZ LAN only; never expose cameras raw'],
['E:opc-ua','open62541','B','SELF_HOSTABLE','https://open62541.org/doc/v1.5.6/','SELF_HOSTED','Certified OPC UA stack; certs per server'],
['E:bacnet','BACnet Stack','F','SELF_HOSTABLE','https://github.com/bacnet-stack/bacnet-stack','SELF_HOSTED','Building automation C lib; ASHRAE spec paid'],
['E:zigbee','Zigbee2MQTT','F','SELF_HOSTABLE','https://www.zigbee2mqtt.io/','SELF_HOSTED','Needs USB coordinator + MQTT; one network per coordinator'],
['E:z-wave','Z-Wave JS','F','SELF_HOSTABLE','https://github.com/zwave-js/zwave-js','SELF_HOSTED','Needs USB stick; S2 keys local'],
['E:thread','OpenThread Border Router','F','SELF_HOSTABLE','https://github.com/openthread/ot-br-posix/','SELF_HOSTED','Needs RCP radio + Linux host; network key local secret'],
['E:matter','Matter SDK connectedhomeip','F','SELF_HOSTABLE','https://github.com/project-chip/connectedhomeip/','SELF_HOSTED','CSA SDK; product certification paid process'],
['E:nfc','libnfc','F','SELF_HOSTABLE','https://github.com/nfc-tools/libnfc','SELF_HOSTED','Owner devices only; no cloning/payment use'],
['F:coap','Eclipse Californium','F','SELF_HOSTABLE','https://eclipse.dev/californium/','SELF_HOSTED','Java CoAP DTLS; libcoap C alternative'],
['F:lwm2m','Eclipse Leshan','F','SELF_HOSTABLE','https://github.com/eclipse-leshan/leshan','SELF_HOSTED','Sandbox test-only not production'],
['F:dds','eProsima Fast DDS','F','SELF_HOSTABLE','https://www.eprosima.com/middleware/fast-dds','SELF_HOSTED','OMG DDS ROS2; Pro is paid tier'],
['F:knx','KNX ETS + XKNX runtime','G','PAID','https://www.knx.org/what-ets','CATALOG','Runtime free; commissioning paid ETS licence'],
['F:dali','python-dali','F','SELF_HOSTABLE','https://pypi.org/project/python-dali/','SELF_HOSTED','Needs DALI bus hardware; IEC spec paid'],
['F:enocean','EnOcean DolphinAPI','G','UNKNOWN','https://www.enocean.com/wp-content/uploads/redaktion/support/dolphin4-api/EO3100I_API_Documentation/index.html','CATALOG','Precompiled API; Alliance membership for specs'],
['F:x10','X10 Authinx','G','PAID','https://www.x10.com/pages/allaboutx10','NOT_CONNECTED','Legacy no ack/encryption; dealer/owner decision only'],
['F:insteon','Insteon Hub 2','G','PAID','https://www.insteon.com/products/hub-2-central-controller','NOT_CONNECTED','Proprietary; paid service after included year'],
['F:control4','Control4 Composer Pro','G','PAID','https://docs.control4.com/help/c4/software/cpro/dealer-composer-help/content/composerpro_gettingstarted/composer_pro_overview.htm','NOT_CONNECTED','Dealer-locked; owner decision only'],
['F:crestron','Crestron 4-Series','G','PAID','https://docs.crestron.com/en-us/8559/Content/Topics/Programming.htm','NOT_CONNECTED','Dealer/programmer tooling; owner decision only'],
['F:uwb','FiRa Consortium / Qorvo','G','UNKNOWN','https://www.firaconsortium.org/resource-hub/blog/all-about-fira-consortium','CATALOG','Needs UWB chips; membership specs/cert'],
['F:infrared','LIRC','F','SELF_HOSTABLE','https://www.lirc.org/','SELF_HOSTED','Needs IR hardware'],
['F:i2c-spi','Linux i2c-dev/spidev','F','SELF_HOSTABLE','https://docs.kernel.org/driver-api/spi.html','SELF_HOSTED','Board hardware required; permissions gate'],
['F:gpio','libgpiod','F','SELF_HOSTABLE','https://kernel.googlesource.com/pub/scm/libs/libgpiod/libgpiod/+/e025e1cb5cbb5be933ab3d7b34cef2800a41eed1/README','SELF_HOSTED','GPIO chardev uAPI v2; sysfs deprecated'],
['F:hdmi-cec','Pulse-Eight libCEC','F','SELF_HOSTABLE','https://github.com/Pulse-Eight/libcec','SELF_HOSTED','Needs CEC hardware; vendor support varies'],
['E:ads-b','dump1090-fa','F','SELF_HOSTABLE','https://github.com/flightaware/dump1090','SELF_HOSTED','Receive-only 1090MHz SDR; no TX ever'],
['E:ais','Open Waters AIS','A','FREE_WITH_LIMITS','https://openwaters.io/api/ais/','CATALOG','Keyless anon read, token raises limits; aisstream replacement, commercial UNKNOWN'],
['E:aprs','aprs.fi API','B','FREE_KEY_REQUIRED','https://aprs.fi/page/api','NOT_CONNECTED','Free key; app free+public credit link, own key per user'],
['E:dash','Shaka Player','F','SELF_HOSTABLE','https://github.com/shaka-project/shaka-player','SELF_HOSTED','Player only no content; DRM separate licence server'],
['E:webtransport','Browser WebTransport + own HTTP/3 server','F','SELF_HOSTABLE','https://developer.mozilla.org/en-US/docs/Web/API/WebTransport','SELF_HOSTED','No hosted service; MTI6 runs server, UDP may be blocked'],
['E:quic','Cloudflare quiche','F','SELF_HOSTABLE','https://github.com/cloudflare/quiche','SELF_HOSTED','Transport library; own sockets/TLS certs'],
['F:can-bus','python-can + SocketCAN','F','SELF_HOSTABLE','https://python-can.readthedocs.io/en/v4.1.0/interfaces/socketcan.html','SELF_HOSTED','Own vehicle/bench listen-only; sending gated owner approval'],
['F:obd2','python-OBD + ELM327','F','SELF_HOSTABLE','https://pypi.org/project/obd/','SELF_HOSTED','Read PIDs/DTCs; no code-clearing/writes default'],
['F:j1939','python-can-j1939','F','SELF_HOSTABLE','https://pypi.org/project/python-can-j1939/','SELF_HOSTED','SAE spec paid UNKNOWN; do not redistribute tables'],
['F:nmea','gpsd','F','SELF_HOSTABLE','https://www.gpsd.io/','SELF_HOSTED','Localhost bind only; protocol no auth'],
['F:tetra','tetra-kit + GNU Radio','F','SELF_HOSTABLE','https://github.com/sct-wavelab/tetra-kit','SELF_HOSTED','Clear downlink only; encrypted skip never decrypt'],
['F:p25','OP25 boatbod','F','SELF_HOSTABLE','https://github.com/boatbod/op25','SELF_HOSTED','Unencrypted only; known-key decrypt stays OFF'],
['F:dmr','DSD-FME','F','SELF_HOSTABLE','https://github.com/lwvmobile/dsd-fme','SELF_HOSTED','Clear DMR only; encrypted skip'],
['F:meshtastic','Meshtastic firmware + Python SDK','F','SELF_HOSTABLE','https://meshtastic.org/docs/2.7/getting-started/','SELF_HOSTED','LoRa board; set region/duty cycle'],
['F:reticulum','Reticulum RNS + LXMF','F','SELF_HOSTABLE','https://github.com/markqvist/Reticulum','SELF_HOSTED','Local identity keys guard; official repo only'],
['F:ham-radio','Hamlib','F','SELF_HOSTABLE','https://github.com/Hamlib/Hamlib','SELF_HOSTED','Receive/control only; TX needs Daniel licence none on record'],
['F:sdr','GNU Radio + rtl-sdr','F','SELF_HOSTABLE','https://www.gnuradio.org/','SELF_HOSTED','RX-only default; TX SDRs stay RX-only'],
['F:airplay','Shairport Sync unofficial RX','F','SELF_HOSTABLE','https://github.com/mikebrady/shairport-sync','SELF_HOSTED','Audio only reverse-engineered; official MFi UNKNOWN skip'],
['F:chromecast-cast','Google Cast SDK','B','FREEMIUM','https://developers.google.com/cast/docs/registration','CATALOG','Default receiver free; custom receiver $5 one-time not signed up'],
['F:dlna-upnp','Gerbera UPnP MediaServer','F','SELF_HOSTABLE','https://github.com/gerbera/gerbera','SELF_HOSTED','LAN only never port-forward; UPnP no auth'],
['F:miracast','Wi-Fi Alliance Miracast devices','G','UNKNOWN','https://www.wi-fi.org/system/files/Wi-Fi_CERTIFIED_Miracast_Technical_Overview_20220201.pdf','NOT_CONNECTED','No open SDK; OS wireless-display only'],
['D:wifi','hostapd/wpa_supplicant','F','SELF_HOSTABLE','https://w1.fi/hostapd/','SELF_HOSTED','Own networks only; no deauth/capture/snooping'],
['E:ipfs','IPFS Kubo','F','SELF_HOSTABLE','https://docs.ipfs.tech/install/command-line/','SELF_HOSTED','RPC/gateway localhost only; pinning not permanence'],
['E:bittorrent','WebTorrent','F','SELF_HOSTABLE','https://webtorrent.io/docs/','SELF_HOSTED','Browser WebRTC peers only; lawful content, IP exposed'],
['F:tcp-raw','Node.js node:net','F','SELF_HOSTABLE','https://nodejs.org/api/net.html','SELF_HOSTED','Plaintext no auth; allowlist/timeouts/byte caps SSRF guard'],
['F:udp-raw','Node.js node:dgram','F','SELF_HOSTABLE','https://nodejs.org/api/dgram.html','SELF_HOSTED','Spoofable; amplification guard rate-limit'],
['F:dns','Cloudflare 1.1.1.1 DoH','A','FREE_KEYLESS','https://cloudflare-dns.com/dns-query','NOT_CONNECTED','Resolver sees queries; prefer DoH validate TTL'],
['F:dhcp','ISC Kea','F','SELF_HOSTABLE','https://kea.readthedocs.io/en/stable/arm/install.html','SELF_HOSTED','LAN only; rogue DHCP breaks network'],
['F:snmp','Net-SNMP','F','SELF_HOSTABLE','https://www.net-snmp.org/docs/README.html','SELF_HOSTED','SNMPv3 authPriv only read-only LAN/VPN'],
['F:ntp','chrony + NTP Pool','A','FREE_KEYLESS','https://chrony-project.org/examples.html','NOT_CONNECTED','Prefer NTS, 3+ sources, default polling'],
['F:ssh','OpenSSH','F','SELF_HOSTABLE','https://www.openssh.org/portable.html','SELF_HOSTED','Key-only; bots no shell without owner gate'],
['F:walletconnect','Reown AppKit WalletConnect existing project','B','FREEMIUM','https://docs.reown.com/appkit/overview','CATALOG','Existing MTI6 project no duplicate; bots never sign'],
['F:eip-1193','Injected EVM wallet provider','G','FREE_KEYLESS','https://eips.ethereum.org/EIPS/eip-1193','NOT_CONNECTED','Interface only; bots prepare never sign/send'],
['F:solana-wallet-adapter','Anza solana wallet-adapter','G','FREE_KEYLESS','https://github.com/anza-xyz/wallet-adapter','NOT_CONNECTED','Never UnsafeBurner real funds; bots never sign'],
['F:lightning','LND / Core Lightning','F','SELF_HOSTABLE','https://github.com/lightningnetwork/lnd','SELF_HOSTED','Hot wallet capital+fees; testnet first bots never pay'],
['F:tor-onion','Tor client daemon/Arti','F','SELF_HOSTABLE','https://www.torproject.org/download/','SELF_HOSTED','NEVER-fetch .onion gate; SOCKS localhost socks5h'],
['F:i2p','I2P router','F','SELF_HOSTABLE','https://geti2p.net/en/download','SELF_HOSTED','Console/proxies localhost; no bot eepsite fetching'],
['F:gemini-protocol','Lagrange/Amfora + Agate server','F','SELF_HOSTABLE','https://geminiprotocol.net/software/','SELF_HOSTED','TLS TOFU pin certs; not Google Gemini'],
];
export const ZERO_HOOKUP_REFUSED = ['F:telnet','F:ftp-plain','F:gopher'] as const;
export const ZERO_HOOKUP_PROVIDERS_20261231: ZeroHookupProvider[] = R.map(
  ([hookup, provider, authClass, costClass, officialUrl, state, note]) => ({
    hookup, provider, authClass, costClass, officialUrl, state, note,
    fallbacks: ['NO_DATA'], canExecute: false as const,
  }));
export function zeroHookupCounts(rows = ZERO_HOOKUP_PROVIDERS_20261231) {
  const by = (k: (r: ZeroHookupProvider) => string) =>
    rows.reduce<Record<string, number>>((m, r) => { m[k(r)] = (m[k(r)] ?? 0) + 1; return m; }, {});
  return { total: rows.length, hookupsCovered: new Set(rows.map(r => r.hookup)).size,
    zeroHookupsTotal: 82, refusedRemaining: ZERO_HOOKUP_REFUSED.length,
    byState: by(r => r.state), byCost: by(r => r.costClass),
    execution: 'DISABLED' as const };
}
export function zeroHookupProblems(rows = ZERO_HOOKUP_PROVIDERS_20261231): string[] {
  const out: string[] = []; const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.hookup)) out.push('dup-hookup:' + r.hookup);
    seen.add(r.hookup);
    if ((ZERO_HOOKUP_REFUSED as readonly string[]).includes(r.hookup)) out.push('refused-covered:' + r.hookup);
    if (!/^https:\/\//.test(r.officialUrl)) out.push('url:' + r.hookup);
    if (!'ABCFG'.includes(r.authClass)) out.push('auth:' + r.hookup);
    if (!['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','PAID','UNKNOWN'].includes(r.costClass)) out.push('cost:' + r.hookup);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') out.push('fallback:' + r.hookup);
    if (r.canExecute !== false) out.push('exec:' + r.hookup);
    if (!r.note) out.push('note:' + r.hookup);
  }
  if (rows.length !== 79) out.push('total:' + rows.length + '!=79');
  return out;
}
export const zeroHookupCanExecute = () => false;
