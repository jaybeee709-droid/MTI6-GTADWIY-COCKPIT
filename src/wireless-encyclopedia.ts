// Wireless Encyclopedia — 180 entries (18 categories x 10 labels), selector-ready.
// Generated from category rows (identical entries, bundle trim Dec 20 ultra-hd lane).
// Educational/reference only; no device control, no tracking people, CAN_EXECUTE=false.
export const WIRELESS_CAN_EXECUTE=false as const;
export interface WirelessEntry{id:string;category:string;label:string;summary:string;starCommand:string;status:'REFERENCE'|'OWNER_PERMISSION'}
const CATS=["Wi-Fi|802.11 bands/channels/security",
"Bluetooth|BLE pairing/profiles",
"Cellular 4G/5G|bands/carriers/signal",
"NFC|tap/tags/payments prepare-only",
"GPS/GNSS|satellite positioning owner permission",
"LoRa|long-range IoT radio",
"Zigbee|smart-home mesh",
"Z-Wave|smart-home mesh",
"Thread/Matter|smart-home standard",
"UWB|precise ranging",
"Satellite comms|LEO messaging",
"Mesh networking|node relay",
"Hotspot/tethering|phone sharing",
"Wireless charging|Qi/magnetic",
"RFID|tags/readers",
"Infrared|remote control",
"Wireless audio|earbuds/speakers",
"Wireless display|casting/mirroring"];
const LABELS=["overview", "standards", "range", "speed", "security", "power", "devices", "setup", "troubleshooting", "STAR command"];
export const WIRELESS_ENCYCLOPEDIA: WirelessEntry[]=CATS.flatMap((row,ci)=>{
 const [category,topic]=row.split('|');
 return LABELS.map((label,li)=>({
  id:`WL-${String(ci*10+li+1).padStart(3,'0')}`,category,label,
  summary:`${category} ${label}: ${topic}`,
  starCommand:`STAR, show wireless ${category.toLowerCase()} ${label}`,
  status:(label==='devices'||label==='setup'?'OWNER_PERMISSION':'REFERENCE') as WirelessEntry['status'],
 }));
});
export const WIRELESS_CATEGORIES=[...new Set(WIRELESS_ENCYCLOPEDIA.map(e=>e.category))];
export const WIRELESS_LABELS=[...new Set(WIRELESS_ENCYCLOPEDIA.map(e=>e.label))];
export function selectWireless(category='All',label='All',q=''){const s=q.toLowerCase();return WIRELESS_ENCYCLOPEDIA.filter(e=>(category==='All'||e.category===category)&&(label==='All'||e.label===label)&&(!s||(e.category+' '+e.label+' '+e.summary).toLowerCase().includes(s)));}
export function validateWireless(){const e=[];if(WIRELESS_ENCYCLOPEDIA.length!==180)e.push('180');if(WIRELESS_CATEGORIES.length!==18)e.push('18cat');if(WIRELESS_LABELS.length!==10)e.push('10labels');if(new Set(WIRELESS_ENCYCLOPEDIA.map(x=>x.id)).size!==180)e.push('unique');return e;}
