/* MTI6 hookup methods lane F (owner Dec 30 2026: keep searching
 * every source). Methods beyond lanes A-E (20+35), audited at
 * development 066457c. A row is NOT a connection: no network, no
 * secrets, execution DISABLED, fallback ends NO_DATA. Insecure
 * legacy protocols are REFUSED, never wired. Erasable TS only. */
export type HookupMethodFState = 'EXISTING_ROW'|'EXISTING_SEAM'|'MENTION_ONLY'|'MISSING'|'REFUSED_INSECURE';
export interface HookupMethodF { id:string; name:string; plain:string; state:HookupMethodFState; where:string; auth:string; evidence:string; gate:string; fallback:string[]; canExecute:false }
const M=(id:string,name:string,plain:string,state:HookupMethodFState,where:string,auth:string,evidence:string,gate:string):HookupMethodF=>({id,name,plain,state,where,auth,evidence,gate,fallback:['same-capability provider via Universal Connector','cached/last-verified labelled stale','NO_DATA'],canExecute:false});
export const HOOKUP_METHODS_F: HookupMethodF[] = [
  M('tcp-raw','TCP raw socket','direct stream connection','MENTION_ONLY','SERVER_ONLY','TLS where possible, server-side','src/universal-connector-registry.ts transport mention','server ruling; never browser raw'),
  M('udp-raw','UDP raw datagram','direct packet connection','MENTION_ONLY','SERVER_ONLY','DTLS where possible, server-side','src mentions only, no row at 066457c','server ruling; never browser raw'),
  M('dns','DNS / DoH / DoT','name lookup, encrypted variants','MENTION_ONLY','GATEWAY','KEYLESS resolver / DoH HTTPS','src/world-camera-engine.ts mention','dated probe; no DNS tunneling'),
  M('dhcp','DHCP','network address assignment','MENTION_ONLY','SERVER_ONLY','LAN only','src/provider-registry-2100.ts mention','observe only; never serve addresses'),
  M('snmp','SNMP','network device monitoring','MISSING','SERVER_ONLY','SNMPv3 authPriv server-side','no src mention at 066457c','read-only; owner network only; v1/v2c refused'),
  M('ntp','NTP','clock sync','MENTION_ONLY','GATEWAY','KEYLESS','src mentions are false hits, no row','dated probe if needed'),
  M('ssh','SSH','secure shell / tunnel','MENTION_ONLY','SERVER_ONLY','key server-side, host-key pinning','src/provider-hookup-types.ts FTP_SFTP SSH_KEY gated','owner servers only; bots never shell unsupervised'),
  M('telnet','Telnet','plaintext remote shell','REFUSED_INSECURE','REFUSED','none - plaintext','no src mention at 066457c','REFUSED: use SSH instead'),
  M('ftp-plain','FTP plain','plaintext file transfer','REFUSED_INSECURE','REFUSED','none - plaintext','src/provider-hookup-types.ts FTP_SFTP MISSING_GATED','REFUSED plain: use SFTP/FTPS instead'),
  M('webdav','WebDAV','file sync over HTTPS','MISSING','GATEWAY','OAUTH_BEARER/BASIC server-side','no src mention at 066457c','owner account consent'),
  M('deltasync','DeltaSync / Exchange','mail/calendar sync legacy','MISSING','GATEWAY','OAUTH_BEARER server-side','no src mention at 066457c','prefer Graph/IMAP; owner consent'),
  M('radius','RADIUS','network access auth','MENTION_ONLY','SERVER_ONLY','shared secret server-side','src mentions are radius/geometry senses','server ruling; owner network only'),
  M('kerberos','Kerberos','enterprise ticket auth','MISSING','SERVER_ONLY','tickets server-side','no src mention at 066457c','enterprise IdP ruling'),
  M('mtls','mTLS','mutual certificate auth','EXISTING_SEAM','GATEWAY','client certificate server-side','src/provider-hookup-types.ts + hooks-lane-c-cert-pinning','cert custody server-side only'),
  M('jwt','JWT','signed token auth','EXISTING_SEAM','GATEWAY','bearer token server-side','src auth seams mention JWT','short-lived; never in chat/logs'),
  M('webauthn-passkeys','Passkeys / WebAuthn','device biometric sign-in','EXISTING_SEAM','DEVICE','owner device ceremony','src/hooks-lane-b-core.ts WebAuthn seam','owner tap each ceremony; bots never hold passkey'),
  M('walletconnect','WalletConnect / Reown','wallet connect QR/session','EXISTING_ROW','DEVICE','owner wallet approval','src/walletconnect-entry.ts; public project ID only','read-only; owner signs in own wallet; bots never sign'),
  M('eip-1193','EIP-1193 / EIP-6963','browser wallet provider','EXISTING_SEAM','DEVICE','owner wallet approval','src/wallet-pipeline.ts detection only','detection/read-only; signing owner only'),
  M('solana-wallet-adapter','Solana Wallet Adapter','Solana wallet connect','MENTION_ONLY','DEVICE','owner wallet approval','src/wallet-strategy.ts mention','read-only first; owner signs'),
  M('lightning','Bitcoin Lightning','fast BTC payments network','MENTION_ONLY','GATEWAY','invoice/macaroons server-side','src/universal-network-expansion.ts mention','money gate: owner approval every payment'),
  M('tor-onion','Tor onion services','anonymous overlay network','MENTION_ONLY','REFUSED_FETCH','none','src/search-web-leg.ts onion gate','NEVER fetch .onion normally; spec only'),
  M('i2p','I2P','anonymous overlay network','MENTION_ONLY','REFUSED_FETCH','none','src mention is false hit, no row','spec only; owner ruling before any use'),
  M('gemini-protocol','Gemini protocol','small-web TLS documents','MISSING','GATEWAY','TLS client cert optional','no src mention at 066457c','lawful public capsules only; dated probe'),
  M('gopher','Gopher','legacy document protocol','REFUSED_INSECURE','REFUSED','none - plaintext','no src mention at 066457c','REFUSED: legacy plaintext, use HTTPS/Gemini'),
  M('coap','CoAP','IoT REST over UDP','MISSING','SERVER_ONLY','DTLS server-side','no src mention at 066457c','device/gateway first'),
  M('lwm2m','LwM2M','IoT device management','MISSING','SERVER_ONLY','DTLS certificates server-side','no src mention at 066457c','device fleet ruling'),
  M('dds','DDS','real-time pub/sub middleware','MENTION_ONLY','SERVER_ONLY','certificates server-side','src mentions are false hits, no row','robotics/industrial ruling'),
  M('ros','ROS / ROS 2','robot middleware','MENTION_ONLY','SERVER_ONLY','SROS2 certificates','src mentions are false hits, no row','own robots only; control owner-gated'),
  M('can-bus','CAN bus','vehicle/industrial bus','MISSING','BRIDGE','physical access, read-only tap','no src mention at 066457c','own vehicle only; read-only; never inject frames'),
  M('obd2','OBD-II','car diagnostics port','MENTION_ONLY','BRIDGE','ELM327 BLE/USB adapter, owner tap','src mention is false hit, no row','own car only; read-only codes first'),
  M('j1939','SAE J1939','truck diagnostics bus','MISSING','BRIDGE','physical adapter, read-only','no src mention at 066457c','own truck only; read-only'),
  M('nmea','NMEA 0183/2000','marine GPS/instrument data','MENTION_ONLY','BRIDGE','serial/BLE receiver','src/ws-relay-client.ts mention','receiver first; receive only'),
  M('tetra','TETRA','public-safety radio','MENTION_ONLY','CATALOG','licensed network only','src/wireless-socket-rpc-https-plan.ts mention','catalog only; no unauthorized receive/transmit'),
  M('p25','P25','public-safety radio','MENTION_ONLY','CATALOG','licensed network only','src/security/cbom.ts false hit, no row','catalog only; lawful public streams via dispatcher rows'),
  M('dmr','DMR','digital ham/commercial radio','MENTION_ONLY','BRIDGE','licensed operator','src mention is false hit, no row','receive/catalog; transmit licensed owner only'),
  M('meshtastic','Meshtastic','LoRa mesh messaging','EXISTING_SEAM','BRIDGE','node BLE/USB, channel keys owner-held','src/wireless-connectors.ts LoRa bridge + wireless-live catalog','node first; keys never in chat'),
  M('reticulum','Reticulum','resilient mesh network stack','MISSING','BRIDGE','identity keys owner-held','no src mention at 066457c','node first; owner ruling'),
  M('ham-radio','HAM radio','amateur radio bands','EXISTING_SEAM','BRIDGE','licensed operator for transmit','src/wireless-connectors.ts radio/SDR row','receive free; transmit licensed owner only'),
  M('sdr','SDR','software-defined radio receive','EXISTING_ROW','BRIDGE','RTL-SDR USB, owner tap','src/wireless-connectors.ts radio row BRIDGE_REQUIRED','dongle first; receive only; lawful bands'),
  M('gps-gnss','GPS / GNSS','satellite positioning','EXISTING_ROW','DEVICE','DEVICE_PERMISSION owner tap','src/wireless-connectors.ts gps row','one-shot owner tap; no background tracking'),
  M('uwb','UWB','precise ranging radio','EXISTING_ROW','BRIDGE','anchors/hub','src/wireless-connectors.ts uwb BRIDGE_REQUIRED','hardware first'),
  M('infrared','Infrared / IR blaster','remote-control light pulses','MENTION_ONLY','BRIDGE','hub/IR blaster API','src/wireless-encyclopedia.ts mention','own devices only'),
  M('usb','WebUSB','USB device in browser','EXISTING_SEAM','DEVICE','owner chooser tap','src/wireless-connectors.ts usb-serial-bridge seam','owner tap each device; no silent access'),
  M('serial-uart','Web Serial / UART','serial device in browser','EXISTING_SEAM','DEVICE','owner chooser tap','src/wireless-connectors.ts usb-serial-bridge seam','owner tap each port'),
  M('i2c-spi','I2C / SPI','chip-level buses','MENTION_ONLY','BRIDGE','microcontroller bridge','src mention is false hit, no row','own hardware only via bridge'),
  M('gpio','GPIO','microcontroller pins','MISSING','BRIDGE','microcontroller bridge','no src mention at 066457c','own hardware only; control owner-gated'),
  M('hdmi-cec','HDMI-CEC','TV device control bus','MENTION_ONLY','BRIDGE','hub/adapter API','src DevicesPanel mentions HDMI only','own TV/devices only'),
  M('airplay','AirPlay','Apple casting','MISSING','BRIDGE','Apple device/hub','no src mention at 066457c','own devices; licensed receiver only'),
  M('chromecast-cast','Chromecast / Cast','Google casting','MISSING','BRIDGE','Cast device on LAN','no src mention at 066457c','own devices only'),
  M('dlna-upnp','DLNA / UPnP','LAN media discovery','MENTION_ONLY','BRIDGE','LAN only','src/wireless-free-expansion.ts UPnP mention','own LAN only; UPnP port-opening refused'),
  M('miracast','Miracast','Wi-Fi display mirroring','MISSING','BRIDGE','Wi-Fi Direct device','no src mention at 066457c','own devices only'),
  M('knx','KNX','building automation bus','MENTION_ONLY','BRIDGE','KNX IP gateway, ETS project','src mention is false hit, no row','own building; read-only first'),
  M('dali','DALI','lighting control bus','MISSING','BRIDGE','DALI gateway API','no src mention at 066457c','own lights; control owner-gated'),
  M('enocean','EnOcean','energy-harvesting sensors','MENTION_ONLY','BRIDGE','USB gateway','src mentions are false hits, no row','gateway first'),
  M('x10','X10','legacy powerline home control','MENTION_ONLY','BRIDGE','CM11/CM15 interface','src/hookups-full.ts mention','own home only; legacy, prefer Matter'),
  M('insteon','Insteon','home control mesh','MISSING','BRIDGE','hub API token server-side','no src mention at 066457c','hub first'),
  M('control4','Control4','home automation system','MISSING','BRIDGE','dealer/hub API','no src mention at 066457c','own system; dealer gate'),
  M('crestron','Crestron','home/AV automation','MISSING','BRIDGE','processor API','no src mention at 066457c','own system; dealer gate'),
];
export const HOOKUP_METHODS_F_EXECUTION='DISABLED' as const;
export function hookupMethodsFCanExecute():false{return false;}
export function hookupMethodsFCounts(rows=HOOKUP_METHODS_F){const by=(s:string)=>rows.filter(r=>r.state===s).length;return{total:rows.length,existingRow:by('EXISTING_ROW'),existingSeam:by('EXISTING_SEAM'),mentionOnly:by('MENTION_ONLY'),missing:by('MISSING'),refusedInsecure:by('REFUSED_INSECURE'),connected:0,live:0};}
export function hookupMethodsFProblems(rows=HOOKUP_METHODS_F):string[]{const p:string[]=[];const ids=new Set(rows.map(r=>r.id));if(ids.size!==rows.length)p.push('duplicate ids');for(const r of rows){if(r.canExecute!==false)p.push(r.id+' canExecute');if(r.fallback[r.fallback.length-1]!=='NO_DATA')p.push(r.id+' fallback');if(!r.evidence||!r.gate||!r.auth)p.push(r.id+' incomplete');if(r.state==='REFUSED_INSECURE'&&!/REFUSED/.test(r.gate))p.push(r.id+' refused gate');}return p;}
