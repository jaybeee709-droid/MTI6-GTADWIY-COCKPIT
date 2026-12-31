/* MTI6 hookup methods lane E (owner Dec 30 2026: list is short,
 * search for more). 35 methods beyond the 20 in lanes A-D, audited
 * at development 066457c. States distinguish real rows from mere
 * mentions from truly missing. A row is NOT a connection: no
 * network, no secrets, execution DISABLED, fallback ends NO_DATA.
 * Erasable TS only. */

export type HookupMethodEState = 'EXISTING_ROW'|'EXISTING_COMBINED_ROW'|'EXISTING_DATA_LEG'|'MENTION_ONLY'|'MISSING';
export interface HookupMethodE { id:string; name:string; plain:string; state:HookupMethodEState; where:string; auth:string; evidence:string; gate:string; fallback:string[]; canExecute:false }
const M=(id:string,name:string,plain:string,state:HookupMethodEState,where:string,auth:string,evidence:string,gate:string):HookupMethodE=>({id,name,plain,state,where,auth,evidence,gate,fallback:['same-capability provider via Universal Connector','cached/last-verified labelled stale','NO_DATA'],canExecute:false});
export const HOOKUP_METHODS_E: HookupMethodE[] = [
  M('amqp','AMQP','server message queue','EXISTING_COMBINED_ROW','GATEWAY','BASIC/MTLS server-side','src/provider-hookup-types.ts AMQP_KAFKA MISSING_GATED','backend ruling; never browser'),
  M('kafka','Kafka','event firehose log','EXISTING_COMBINED_ROW','GATEWAY','SASL/MTLS server-side','src/provider-hookup-types.ts AMQP_KAFKA MISSING_GATED','backend ruling; never browser'),
  M('rtsp','RTSP','security-camera stream','EXISTING_ROW','GATEWAY','BASIC server-side','src/provider-hookup-types.ts RTSP_RTP MISSING_GATED','gateway transcode to HLS; owner ruling'),
  M('dash','DASH','chunked live video','EXISTING_COMBINED_ROW','BROWSER','KEYLESS/SIGNED_URL','src/provider-hookup-types.ts HLS_DASH PARTIAL','licensed streams only'),
  M('webtransport','WebTransport','QUIC datagrams/streams in browser','MISSING','BROWSER','TLS certificate hash / HTTPS origin','no src mention at 066457c','provider must offer it; dated probe'),
  M('quic','QUIC','UDP-based secure transport','MISSING','GATEWAY','TLS 1.3','no src mention at 066457c (false hits were quick)','server/library ruling'),
  M('smtp','SMTP','send email','MENTION_ONLY','GATEWAY','OAUTH_BEARER/API_KEY server-side','src/provider-registry-2100.ts mention','owner approval before any send'),
  M('imap','IMAP','read mailbox','MENTION_ONLY','GATEWAY','OAUTH_BEARER server-side','src/provider-registry-2100.ts mention','owner mailbox consent; read-only first'),
  M('caldav','CalDAV','calendar sync','MENTION_ONLY','GATEWAY','OAUTH_BEARER/BASIC server-side','src/provider-registry-2100.ts mention','owner account consent'),
  M('carddav','CardDAV','contacts sync','MENTION_ONLY','GATEWAY','OAUTH_BEARER/BASIC server-side','src/provider-registry-2100.ts mention','owner account consent; personal data gated'),
  M('ldap','LDAP','directory lookup','MISSING','SERVER_ONLY','BIND credentials server-side','no src mention at 066457c','server ruling; never browser'),
  M('saml','SAML','enterprise single sign-on','MENTION_ONLY','GATEWAY','signed assertions, IdP metadata','src/provider-registry-2100.ts mention','owner IdP ruling'),
  M('oidc','OIDC','OpenID Connect sign-in','MENTION_ONLY','GATEWAY','OAUTH_BEARER, PKCE','src/proper-connection-census.ts mention','owner authorize per provider'),
  M('ipfs','IPFS','content-addressed file network','MENTION_ONLY','GATEWAY','KEYLESS gateway / API_KEY pinning','src/universal-network-expansion.ts mention','lawful content only; pinning costs gated'),
  M('activitypub','ActivityPub','federated social protocol','MISSING','GATEWAY','HTTP signatures','no src mention at 066457c','account/instance ruling; posting owner-gated'),
  M('nostr','Nostr','relay-based signed notes','MISSING','BROWSER_OR_GATEWAY','keypair signing (owner-held, never bots)','no src mention at 066457c','read-only relays first; signing owner only'),
  M('matrix','Matrix','federated chat rooms','MENTION_ONLY','GATEWAY','OAUTH_BEARER access token server-side','src mentions are matrix/grid senses, no protocol row','account ruling; posting owner-gated'),
  M('xmpp','XMPP','instant messaging protocol','MISSING','GATEWAY','SASL/TLS server-side','no src mention at 066457c','account ruling'),
  M('sip','SIP','voice/video call signaling','MENTION_ONLY','GATEWAY','digest/TLS server-side','src/master-network-registry.ts mention','telephony account + cost ruling'),
  M('rtmp','RTMP','live stream ingest','MISSING','GATEWAY','stream key server-side','no src mention at 066457c','ingest server ruling; key never in chat'),
  M('srt','SRT','low-latency video transport','MISSING','GATEWAY','passphrase server-side','no src mention at 066457c','gateway ruling'),
  M('onvif','ONVIF','IP camera control/discovery','MISSING','GATEWAY','WS-Security/BASIC server-side','no src mention at 066457c','owner cameras only; no scanning others'),
  M('modbus','Modbus','industrial device registers','MENTION_ONLY','SERVER_ONLY','none by design; network isolation','src/master-network-registry.ts mention','read-only; control owner-gated; isolated network'),
  M('opc-ua','OPC UA','industrial automation data','MENTION_ONLY','SERVER_ONLY','certificates server-side','src/master-network-registry.ts mention','read-only first; control owner-gated'),
  M('bacnet','BACnet','building automation','MISSING','SERVER_ONLY','network isolation','no src mention at 066457c','read-only; owner building only'),
  M('zigbee','Zigbee','smart-home mesh radio','EXISTING_ROW','BRIDGE','hub API token server-side','src/wireless-connectors.ts zigbee BRIDGE_REQUIRED','hub first; owner tap'),
  M('z-wave','Z-Wave','smart-home mesh radio','EXISTING_ROW','BRIDGE','hub API token server-side','src/wireless-connectors.ts zwave BRIDGE_REQUIRED','controller/hub first'),
  M('thread','Thread','IPv6 smart-home mesh','EXISTING_ROW','BRIDGE','Matter/hub credentials','src/wireless-connectors.ts thread BRIDGE_REQUIRED','border router/hub first'),
  M('matter','Matter','smart-home device standard','EXISTING_ROW','BRIDGE','fabric credentials, hub','src/wireless-connectors.ts matter row','hub/fabric owner setup'),
  M('nfc','NFC','tap tags/cards','EXISTING_ROW','DEVICE','DEVICE_PERMISSION owner tap','src/wireless-connectors.ts nfc OWNER_TAP_SCAN; write DISABLED','owner tap each scan; no payment/badge emulation'),
  M('lora','LoRa / LoRaWAN','long-range sensor radio','EXISTING_ROW','BRIDGE','gateway/node credentials server-side','src/wireless-connectors.ts lora BRIDGE_REQUIRED','node/gateway first'),
  M('ads-b','ADS-B','aircraft position broadcasts','EXISTING_DATA_LEG','GATEWAY','KEYLESS feeds / receiver','src/world-reality-sources.ts ADS-B legs; raw receiver MISSING_GATED','dated probe; receiver hardware gated'),
  M('ais','AIS','ship position broadcasts','EXISTING_DATA_LEG','GATEWAY','KEYLESS MQTT/WS feeds','Digitraffic AIS MQTT in universal-connector-registry','dated probe per feed'),
  M('aprs','APRS','ham radio position packets','EXISTING_DATA_LEG','GATEWAY','API_KEY server-side (aprs.fi)','src/provider-hookups.ts aprs.fi row','key + attribution; receive only'),
  M('bittorrent','BitTorrent','peer-to-peer file swarm','MISSING','SERVER_ONLY','none; lawful content only','no src mention at 066457c','lawful/licensed content only; owner ruling'),
];
export const HOOKUP_METHODS_E_EXECUTION='DISABLED' as const;
export function hookupMethodsECanExecute():false{return false;}
export function hookupMethodsECounts(rows=HOOKUP_METHODS_E){const by=(s:string)=>rows.filter(r=>r.state===s).length;return{total:rows.length,existingRow:by('EXISTING_ROW'),existingCombined:by('EXISTING_COMBINED_ROW'),existingDataLeg:by('EXISTING_DATA_LEG'),mentionOnly:by('MENTION_ONLY'),missing:by('MISSING'),connected:0,live:0};}
export function hookupMethodsEProblems(rows=HOOKUP_METHODS_E):string[]{const p:string[]=[];const ids=new Set(rows.map(r=>r.id));if(ids.size!==rows.length)p.push('duplicate ids');for(const r of rows){if(r.canExecute!==false)p.push(r.id+' canExecute');if(r.fallback[r.fallback.length-1]!=='NO_DATA')p.push(r.id+' fallback');if(!r.evidence||!r.gate||!r.auth)p.push(r.id+' incomplete');}return p;}
