/* Town batch AFRICA3-169 x20 (owner Jan 1, 2027: 20 at a time).
 * Next 20 towns (149 -> 169): Algiers..Libreville on Bronx pattern:
 * 21 enterable + 12 exterior per town, labels only via
 * enterableInfoLabel (RECONSTRUCTION labelled, private/restricted
 * NO_DATA), counts UNKNOWN never zero, country platforms
 * official-link only (3 local link-out per town), camera hunts
 * lawful official only, fallback NO_DATA.
 * No place/listing/price/photo invented. VERIFIED 0.
 * Execution DISABLED. */
import {
  ENTERABLE_PLACE_CATEGORIES, enterableInfoLabel,
  type EnterableInfoLabel,
} from './enterable-places.ts';
import {
  EXTERIOR_PLATFORMS, EXTERIOR_HUNT_CATEGORIES,
} from './exterior-town-fill.ts';
import { CAMERA_GAP_HUNTS } from './camera-gap-hunts.ts';
import { WORLD_CAM_ROWS } from './research2928-worldcams.ts';
import type { CamerasPlacePickerModel } from './cameras-place-picker';

export const TOWN_AFRICA3_EXECUTION = 'DISABLED' as const;
export const townAfrica3CanExecute = (): false => false;

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export interface TownAfrica3PlatformDef { id: string; provider: string; url: string; note: string }
const LOCAL_PLATFORMS: TownAfrica3PlatformDef[] = [
  { id: 'ouedkniss-dz', provider: 'Ouedkniss Algeria', url: 'https://www.ouedkniss.com/', note: 'Algeria official site; link out only.' },
  { id: 'properstar-dz', provider: 'Properstar Algeria', url: 'https://www.properstar.com/algeria', note: 'Algeria official site; link out only.' },
  { id: 'lamudi-dz', provider: 'Lamudi Algeria', url: 'https://www.lamudi.dz/', note: 'Algeria official site; link out only.' },
  { id: 'tayara-tn', provider: 'Tayara Tunisia', url: 'https://www.tayara.tn/', note: 'Tunisia official site; link out only.' },
  { id: 'mubawab-tn', provider: 'Mubawab Tunisia', url: 'https://www.mubawab.tn/', note: 'Tunisia official site; link out only.' },
  { id: 'properstar-tn', provider: 'Properstar Tunisia', url: 'https://www.properstar.com/tunisia', note: 'Tunisia official site; link out only.' },
  { id: 'opensooq-ly', provider: 'OpenSooq Libya', url: 'https://ly.opensooq.com/', note: 'Libya official site; link out only.' },
  { id: 'properstar-ly', provider: 'Properstar Libya', url: 'https://www.properstar.com/libya', note: 'Libya official site; link out only.' },
  { id: 'lamudi-ly', provider: 'Lamudi Libya', url: 'https://www.lamudi.com.ly/', note: 'Libya official site; link out only.' },
  { id: 'opensooq-sd', provider: 'OpenSooq Sudan', url: 'https://sd.opensooq.com/', note: 'Sudan official site; link out only.' },
  { id: 'properstar-sd', provider: 'Properstar Sudan', url: 'https://www.properstar.com/sudan', note: 'Sudan official site; link out only.' },
  { id: 'lamudi-sd', provider: 'Lamudi Sudan', url: 'https://www.lamudi.com.sd/', note: 'Sudan official site; link out only.' },
  { id: 'jiji-so', provider: 'Jiji Somalia', url: 'https://jiji.so/', note: 'Somalia official site; link out only.' },
  { id: 'properstar-so', provider: 'Properstar Somalia', url: 'https://www.properstar.com/somalia', note: 'Somalia official site; link out only.' },
  { id: 'lamudi-so', provider: 'Lamudi Somalia', url: 'https://www.lamudi.so/', note: 'Somalia official site; link out only.' },
  { id: 'property24-rw', provider: 'Property24 Rwanda', url: 'https://www.property24.rw/', note: 'Rwanda official site; link out only.' },
  { id: 'jiji-rw', provider: 'Jiji Rwanda', url: 'https://jiji.rw/', note: 'Rwanda official site; link out only.' },
  { id: 'lamudi-rw', provider: 'Lamudi Rwanda', url: 'https://www.lamudi.co.rw/', note: 'Rwanda official site; link out only.' },
  { id: 'jiji-bi', provider: 'Jiji Burundi', url: 'https://jiji.bi/', note: 'Burundi official site; link out only.' },
  { id: 'properstar-bi', provider: 'Properstar Burundi', url: 'https://www.properstar.com/burundi', note: 'Burundi official site; link out only.' },
  { id: 'lamudi-bi', provider: 'Lamudi Burundi', url: 'https://www.lamudi.bi/', note: 'Burundi official site; link out only.' },
  { id: 'property24-mw', provider: 'Property24 Malawi', url: 'https://www.property24.mw/', note: 'Malawi official site; link out only.' },
  { id: 'jiji-mw', provider: 'Jiji Malawi', url: 'https://jiji.mw/', note: 'Malawi official site; link out only.' },
  { id: 'lamudi-mw', provider: 'Lamudi Malawi', url: 'https://www.lamudi.mw/', note: 'Malawi official site; link out only.' },
  { id: 'property24-bw', provider: 'Property24 Botswana', url: 'https://www.property24.co.bw/', note: 'Botswana official site; link out only.' },
  { id: 'privateproperty-bw', provider: 'Private Property Botswana', url: 'https://www.privateproperty.co.bw/', note: 'Botswana official site; link out only.' },
  { id: 'lamudi-bw', provider: 'Lamudi Botswana', url: 'https://www.lamudi.co.bw/', note: 'Botswana official site; link out only.' },
  { id: 'property24-na', provider: 'Property24 Namibia', url: 'https://www.property24.com.na/', note: 'Namibia official site; link out only.' },
  { id: 'privateproperty-na', provider: 'Private Property Namibia', url: 'https://www.privateproperty.com.na/', note: 'Namibia official site; link out only.' },
  { id: 'lamudi-na', provider: 'Lamudi Namibia', url: 'https://www.lamudi.com.na/', note: 'Namibia official site; link out only.' },
  { id: 'jumiahouse-ml', provider: 'Jumia House Mali', url: 'https://house.jumia.ml/', note: 'Mali official site; link out only.' },
  { id: 'properstar-ml', provider: 'Properstar Mali', url: 'https://www.properstar.com/mali', note: 'Mali official site; link out only.' },
  { id: 'lamudi-ml', provider: 'Lamudi Mali', url: 'https://www.lamudi.ml/', note: 'Mali official site; link out only.' },
  { id: 'jumiahouse-bf', provider: 'Jumia House Burkina Faso', url: 'https://house.jumia.bf/', note: 'Burkina Faso official site; link out only.' },
  { id: 'properstar-bf', provider: 'Properstar Burkina Faso', url: 'https://www.properstar.com/burkina-faso', note: 'Burkina Faso official site; link out only.' },
  { id: 'lamudi-bf', provider: 'Lamudi Burkina Faso', url: 'https://www.lamudi.bf/', note: 'Burkina Faso official site; link out only.' },
  { id: 'jumiahouse-ne', provider: 'Jumia House Niger', url: 'https://house.jumia.ne/', note: 'Niger official site; link out only.' },
  { id: 'properstar-ne', provider: 'Properstar Niger', url: 'https://www.properstar.com/niger', note: 'Niger official site; link out only.' },
  { id: 'lamudi-ne', provider: 'Lamudi Niger', url: 'https://www.lamudi.ne/', note: 'Niger official site; link out only.' },
  { id: 'jumiahouse-gn', provider: 'Jumia House Guinea', url: 'https://house.jumia.gn/', note: 'Guinea official site; link out only.' },
  { id: 'properstar-gn', provider: 'Properstar Guinea', url: 'https://www.properstar.com/guinea', note: 'Guinea official site; link out only.' },
  { id: 'lamudi-gn', provider: 'Lamudi Guinea', url: 'https://www.lamudi.gn/', note: 'Guinea official site; link out only.' },
  { id: 'jiji-sl', provider: 'Jiji Sierra Leone', url: 'https://jiji.sl/', note: 'Sierra Leone official site; link out only.' },
  { id: 'properstar-sl', provider: 'Properstar Sierra Leone', url: 'https://www.properstar.com/sierra-leone', note: 'Sierra Leone official site; link out only.' },
  { id: 'lamudi-sl', provider: 'Lamudi Sierra Leone', url: 'https://www.lamudi.sl/', note: 'Sierra Leone official site; link out only.' },
  { id: 'jiji-lr', provider: 'Jiji Liberia', url: 'https://jiji.com.lr/', note: 'Liberia official site; link out only.' },
  { id: 'properstar-lr', provider: 'Properstar Liberia', url: 'https://www.properstar.com/liberia', note: 'Liberia official site; link out only.' },
  { id: 'lamudi-lr', provider: 'Lamudi Liberia', url: 'https://www.lamudi.com.lr/', note: 'Liberia official site; link out only.' },
  { id: 'jumiahouse-tg', provider: 'Jumia House Togo', url: 'https://house.jumia.tg/', note: 'Togo official site; link out only.' },
  { id: 'properstar-tg', provider: 'Properstar Togo', url: 'https://www.properstar.com/togo', note: 'Togo official site; link out only.' },
  { id: 'lamudi-tg', provider: 'Lamudi Togo', url: 'https://www.lamudi.tg/', note: 'Togo official site; link out only.' },
  { id: 'jumiahouse-bj', provider: 'Jumia House Benin', url: 'https://house.jumia.bj/', note: 'Benin official site; link out only.' },
  { id: 'properstar-bj', provider: 'Properstar Benin', url: 'https://www.properstar.com/benin', note: 'Benin official site; link out only.' },
  { id: 'lamudi-bj', provider: 'Lamudi Benin', url: 'https://www.lamudi.bj/', note: 'Benin official site; link out only.' },
  { id: 'jumiahouse-cm', provider: 'Jumia House Cameroon', url: 'https://house.jumia.cm/', note: 'Cameroon official site; link out only.' },
  { id: 'properstar-cm', provider: 'Properstar Cameroon', url: 'https://www.properstar.com/cameroon', note: 'Cameroon official site; link out only.' },
  { id: 'lamudi-cm', provider: 'Lamudi Cameroon', url: 'https://www.lamudi.cm/', note: 'Cameroon official site; link out only.' },
  { id: 'jumiahouse-ga', provider: 'Jumia House Gabon', url: 'https://house.jumia.ga/', note: 'Gabon official site; link out only.' },
  { id: 'properstar-ga', provider: 'Properstar Gabon', url: 'https://www.properstar.com/gabon', note: 'Gabon official site; link out only.' },
  { id: 'lamudi-ga', provider: 'Lamudi Gabon', url: 'https://www.lamudi.ga/', note: 'Gabon official site; link out only.' },
];
const ALL_PLATFORMS: TownAfrica3PlatformDef[] = [
  ...EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url, note: p.note })),
  ...LOCAL_PLATFORMS,
];

export interface TownAfrica3Def {
  id: string; town: string; area: string; region: string;
  country: string; platformIds: string[];
  lawfulSources: string; cameraHunts: string[];
}
const S = (x: string) => `Official venue/agency public map or plan, ${x}, OSM/Overture footprints — provenance recorded per place.`;
export const TOWN_AFRICA3_DEFS: TownAfrica3Def[] = [
  { id: 'algiers', town: 'Algiers', area: 'Capital city', region: 'Algiers Province', country: 'Algeria', platformIds: ['ouedkniss-dz','properstar-dz','lamudi-dz'], lawfulSources: S('Algeria / Algiers open data where published'), cameraHunts: ['Algeria Autoroutes / Algiers wilaya transport unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Algiers public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tunis', town: 'Tunis', area: 'Capital city', region: 'Tunis Governorate', country: 'Tunisia', platformIds: ['tayara-tn','mubawab-tn','properstar-tn'], lawfulSources: S('Tunisia / Tunis open data where published'), cameraHunts: ['Tunisia Ministere du Transport / TRANSTU unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tunis public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'tripoli', town: 'Tripoli', area: 'Capital city', region: 'Tripoli District', country: 'Libya', platformIds: ['opensooq-ly','properstar-ly','lamudi-ly'], lawfulSources: S('Libya / Tripoli open data where published'), cameraHunts: ['Libya Roads and Bridges Authority unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Tripoli public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'khartoum', town: 'Khartoum', area: 'Capital city', region: 'Khartoum State', country: 'Sudan', platformIds: ['opensooq-sd','properstar-sd','lamudi-sd'], lawfulSources: S('Sudan / Khartoum open data where published'), cameraHunts: ['Sudan National Highway Authority unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Khartoum public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'mogadishu', town: 'Mogadishu', area: 'Capital city', region: 'Banadir', country: 'Somalia', platformIds: ['jiji-so','properstar-so','lamudi-so'], lawfulSources: S('Somalia / Mogadishu open data where published'), cameraHunts: ['Somali Roads Authority unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Mogadishu public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'kigali', town: 'Kigali', area: 'Capital city', region: 'Kigali City', country: 'Rwanda', platformIds: ['property24-rw','jiji-rw','lamudi-rw'], lawfulSources: S('Rwanda / Kigali open data where published'), cameraHunts: ['Rwanda Transport Development Agency RTDA official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Kigali public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'bujumbura', town: 'Bujumbura', area: 'Capital city', region: 'Bujumbura Mairie', country: 'Burundi', platformIds: ['jiji-bi','properstar-bi','lamudi-bi'], lawfulSources: S('Burundi / Bujumbura open data where published'), cameraHunts: ['Burundi Office des Routes unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Bujumbura public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'lilongwe', town: 'Lilongwe', area: 'Capital city', region: 'Central Region', country: 'Malawi', platformIds: ['property24-mw','jiji-mw','lamudi-mw'], lawfulSources: S('Malawi / Lilongwe open data where published'), cameraHunts: ['Malawi Roads Authority official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lilongwe public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'gaborone', town: 'Gaborone', area: 'Capital city', region: 'South-East District', country: 'Botswana', platformIds: ['property24-bw','privateproperty-bw','lamudi-bw'], lawfulSources: S('Botswana / Gaborone open data where published'), cameraHunts: ['Botswana Roads Department unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Gaborone public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'windhoek', town: 'Windhoek', area: 'Capital city', region: 'Khomas Region', country: 'Namibia', platformIds: ['property24-na','privateproperty-na','lamudi-na'], lawfulSources: S('Namibia / Windhoek open data where published'), cameraHunts: ['Namibia Roads Authority official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Windhoek public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'bamako', town: 'Bamako', area: 'Capital city', region: 'Bamako District', country: 'Mali', platformIds: ['jumiahouse-ml','properstar-ml','lamudi-ml'], lawfulSources: S('Mali / Bamako open data where published'), cameraHunts: ['Mali AGEROUTE unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Bamako public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'ouagadougou', town: 'Ouagadougou', area: 'Capital city', region: 'Centre Region', country: 'Burkina Faso', platformIds: ['jumiahouse-bf','properstar-bf','lamudi-bf'], lawfulSources: S('Burkina Faso / Ouagadougou open data where published'), cameraHunts: ['Burkina Faso ONASER unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Ouagadougou public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'niamey', town: 'Niamey', area: 'Capital city', region: 'Niamey Urban Community', country: 'Niger', platformIds: ['jumiahouse-ne','properstar-ne','lamudi-ne'], lawfulSources: S('Niger / Niamey open data where published'), cameraHunts: ['Niger Ministere des Transports unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Niamey public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'conakry', town: 'Conakry', area: 'Capital city', region: 'Conakry Region', country: 'Guinea', platformIds: ['jumiahouse-gn','properstar-gn','lamudi-gn'], lawfulSources: S('Guinea / Conakry open data where published'), cameraHunts: ['Guinea Ministere des Transports unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Conakry public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'freetown', town: 'Freetown', area: 'Capital city', region: 'Western Area', country: 'Sierra Leone', platformIds: ['jiji-sl','properstar-sl','lamudi-sl'], lawfulSources: S('Sierra Leone / Freetown open data where published'), cameraHunts: ['Sierra Leone Roads Authority SLRA unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Freetown public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'monrovia', town: 'Monrovia', area: 'Capital city', region: 'Montserrado County', country: 'Liberia', platformIds: ['jiji-lr','properstar-lr','lamudi-lr'], lawfulSources: S('Liberia / Monrovia open data where published'), cameraHunts: ['Liberia Ministry of Public Works unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Monrovia public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'lome', town: 'Lome', area: 'Capital city', region: 'Maritime Region', country: 'Togo', platformIds: ['jumiahouse-tg','properstar-tg','lamudi-tg'], lawfulSources: S('Togo / Lome open data where published'), cameraHunts: ['Togo Ministere des Transports unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Lome public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'cotonou', town: 'Cotonou', area: 'Capital city', region: 'Littoral Department', country: 'Benin', platformIds: ['jumiahouse-bj','properstar-bj','lamudi-bj'], lawfulSources: S('Benin / Cotonou open data where published'), cameraHunts: ['Benin CNSR unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Cotonou public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'yaounde', town: 'Yaounde', area: 'Capital city', region: 'Centre Region', country: 'Cameroon', platformIds: ['jumiahouse-cm','properstar-cm','lamudi-cm'], lawfulSources: S('Cameroon / Yaounde open data where published'), cameraHunts: ['Cameroon Ministere des Transports unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Yaounde public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
  { id: 'libreville', town: 'Libreville', area: 'Capital city', region: 'Estuaire Province', country: 'Gabon', platformIds: ['jumiahouse-ga','properstar-ga','lamudi-ga'], lawfulSources: S('Gabon / Libreville open data where published'), cameraHunts: ['Gabon Ministere des Transports unverified official traffic data — link-out only until rights recorded; enforcement cameras never hunted.','Libreville public transport public exterior webcams only — never platform CCTV.','City official public webcams only, licence recorded per feed.'] },
];

export interface TownAfrica3EnterableRow {
  townId: string; categoryId: string; label: string; botCreator: string;
  townCount: 'UNKNOWN'; patternLabel: EnterableInfoLabel; patternReason: string;
  privateLabel: EnterableInfoLabel; exactSourceNeeded: string;
  huntOwed: string; lawfulSources: string; fallback: string[]; canExecute: false;
}
export interface TownAfrica3ExteriorRow {
  townId: string; categoryId: string; label: string;
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  huntOwed: string; lawfulSources: string; refused: string;
  floorplanRule: string; fallback: string[]; canExecute: false;
}
export interface TownAfrica3Town {
  id: string; town: string; area: string; region: string; country: string;
  pickerPath: string[];
  enterable: TownAfrica3EnterableRow[]; exterior: TownAfrica3ExteriorRow[];
  platforms: { id: string; provider: string; town: string; use: 'OFFICIAL_LINK_ONLY'; url: string; rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN'; note: string; canExecute: false }[];
  cameras: {
    path: string[]; townState: 'GAP_HUNT_OWED';
    countryCoverage: { cls: string; provider: string; note: string };
    hunts: string[]; exclusions: string; pickerGapHunts: string[];
    fallback: string[]; canExecute: false;
  };
  canExecute: false;
}

export const TOWN_AFRICA3: TownAfrica3Town[] = TOWN_AFRICA3_DEFS.map((d) => {
  const countryRow = WORLD_CAM_ROWS.find((r) => r.country === d.country) ?? null;
  return {
    id: d.id, town: d.town, area: d.area, region: d.region, country: d.country,
    pickerPath: [d.country, d.region, d.town],
    enterable: ENTERABLE_PLACE_CATEGORIES.map((c) => {
      const pattern = enterableInfoLabel({ categoryId: c.id });
      const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
      return {
        townId: d.id, categoryId: c.id, label: c.label, botCreator: c.botCreator,
        townCount: 'UNKNOWN' as const, patternLabel: pattern.label, patternReason: pattern.reason,
        privateLabel: priv.label, exactSourceNeeded: c.exactSourceNeeded,
        huntOwed: `${d.town} ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then bot-built RECONSTRUCTION labelled in info.`,
        lawfulSources: d.lawfulSources, fallback: FB, canExecute: false as const,
      };
    }),
    exterior: EXTERIOR_HUNT_CATEGORIES.map((c) => ({
      townId: d.id, categoryId: c.id, label: c.label,
      townCount: 'UNKNOWN' as const, buildingCount: 'UNKNOWN' as const,
      huntOwed: `${d.town} ${c.label}: ${c.hunt}`,
      lawfulSources: `${c.lawfulSources} ${d.town}: ${d.lawfulSources}`,
      refused: c.refused, floorplanRule: c.floorplanRule,
      fallback: c.fallback, canExecute: false as const,
    })),
    platforms: d.platformIds.map((pid) => {
      const p = ALL_PLATFORMS.find((x) => x.id === pid);
      if (!p) throw new Error(`unknown platform ${pid}`);
      return {
        id: p.id, provider: p.provider, town: `${d.town}, ${d.country}`,
        use: 'OFFICIAL_LINK_ONLY' as const, url: p.url,
        rateLimit: 'UNKNOWN' as const, limitLeft: 'UNKNOWN' as const,
        note: `${p.note} ${d.town} search happens on the official site; no listing, price or photo copied into MTI6.`,
        canExecute: false as const,
      };
    }),
    cameras: {
      path: [d.country, d.region, d.town],
      townState: 'GAP_HUNT_OWED' as const,
      countryCoverage: countryRow
        ? { cls: countryRow.cls, provider: countryRow.provider, note: countryRow.note }
        : { cls: 'NO_DATA_GAP', provider: 'UNKNOWN', note: `No ${d.country} coverage row on record.` },
      hunts: d.cameraHunts, exclusions: EXCLUSIONS,
      pickerGapHunts: CAMERA_GAP_HUNTS.filter((h) => h.id.startsWith('gap-picker')).map((h) => h.id),
      fallback: CAM_FB, canExecute: false as const,
    },
    canExecute: false as const,
  };
});

/** Town camera counts only from injected picker evidence. */
export function townAfrica3CameraCounts(
  townId: string, model?: CamerasPlacePickerModel | null,
) {
  const def = TOWN_AFRICA3_DEFS.find((d) => d.id === townId);
  const country = def ? model?.countries.find((c) => c.name === def.country) : undefined;
  const region = def ? country?.states.find((s) => s.name === def.region) : undefined;
  const town = def ? region?.towns.find((t) => t.town.town === def.town) : undefined;
  if (!town) {
    return {
      wired: 'UNKNOWN' as const, catalog: 'UNKNOWN' as const,
      faded: 'UNKNOWN' as const, gap: 'UNKNOWN' as const,
      source: `No ${def?.town ?? townId} town node in picker model / none injected: counts UNKNOWN (never zero-for-absence), hunt owed.`,
    };
  }
  const c = town.countsByMedia['live-cameras'];
  return {
    wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap,
    source: `Derived from injected cameras-place-picker model for ${def?.town}.`,
  };
}

export function townAfrica3Counts() {
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let enterable = 0, exterior = 0, platforms = 0, privateRefused = 0, unknown = 0;
  for (const t of TOWN_AFRICA3) {
    enterable += t.enterable.length; exterior += t.exterior.length;
    platforms += t.platforms.length;
    for (const r of t.enterable) {
      labelSplit[r.patternLabel]++;
      if (r.privateLabel === 'NO_DATA') privateRefused++;
      if (r.townCount === 'UNKNOWN') unknown++;
    }
    unknown += t.exterior.filter((r) => r.townCount === 'UNKNOWN').length;
  }
  return {
    towns: TOWN_AFRICA3.length,
    townNames: TOWN_AFRICA3.map((t) => t.town),
    countries: [...new Set(TOWN_AFRICA3.map((t) => t.country))],
    enterableRows: enterable, exteriorRows: exterior, platformRows: platforms,
    categoriesPerTown: {
      enterable: ENTERABLE_PLACE_CATEGORIES.length,
      exterior: EXTERIOR_HUNT_CATEGORIES.length,
    },
    labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
    townCountsUnknown: unknown,
    connected: 0, live: 0, execution: TOWN_AFRICA3_EXECUTION,
  };
}

export function townAfrica3Problems(): string[] {
  const out: string[] = [];
  if (TOWN_AFRICA3.length !== 20) out.push('towns must be 20');
  if (new Set(TOWN_AFRICA3.map((t) => t.id)).size !== 20) out.push('town ids unique');
  for (const t of TOWN_AFRICA3) {
    if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
      out.push(`${t.id}: enterable categories not exactly once`);
    if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
      out.push(`${t.id}: exterior categories not exactly once`);
    const want = 3;
    if (t.platforms.length !== want) out.push(`${t.id}: country platforms must be ${want}`);
    for (const r of t.enterable) {
      if (r.townCount !== 'UNKNOWN') out.push(`${t.id}/${r.categoryId}: count UNKNOWN until measured`);
      if (r.patternLabel === 'VERIFIED') out.push(`${t.id}/${r.categoryId}: VERIFIED without source`);
      if (r.privateLabel !== 'NO_DATA') out.push(`${t.id}/${r.categoryId}: private must refuse NO_DATA`);
      if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`${t.id}/${r.categoryId}: fallback NO_DATA`);
      if (r.canExecute !== false || !r.huntOwed || !r.lawfulSources)
        out.push(`${t.id}/${r.categoryId}: honest row required`);
    }
    for (const r of t.exterior) {
      if (r.townCount !== 'UNKNOWN' || r.buildingCount !== 'UNKNOWN')
        out.push(`${t.id}/${r.categoryId}: exterior counts UNKNOWN`);
      if (!r.floorplanRule.includes('RECONSTRUCTION'))
        out.push(`${t.id}/${r.categoryId}: reconstruction label required`);
      if (r.fallback[r.fallback.length - 1] !== 'NO_DATA' || r.canExecute !== false)
        out.push(`${t.id}/${r.categoryId}: fallback/execute honest`);
    }
    for (const p of t.platforms) {
      if (p.use !== 'OFFICIAL_LINK_ONLY' || !p.url.startsWith('https://'))
        out.push(`${t.id}/${p.id}: official https link-out only`);
      if (p.rateLimit !== 'UNKNOWN' || p.limitLeft !== 'UNKNOWN')
        out.push(`${t.id}/${p.id}: rate/limit UNKNOWN honest`);
    }
    const cam = townAfrica3CameraCounts(t.id, null);
    if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
      out.push(`${t.id}: camera counts UNKNOWN without picker evidence`);
    if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
      out.push(`${t.id}: camera fallback NO_DATA`);
    if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
      out.push(`${t.id}: camera hunts + exclusions required`);
    if (t.canExecute !== false) out.push(`${t.id}: canExecute false`);
  }
  if (townAfrica3CanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const TOWN_AFRICA3_RULES = [
  'BRONX PATTERN EVERY TOWN, WHOLE WORLD: 21 enterable + 12 exterior categories, counts UNKNOWN until lawful measured source — never zero-for-absence, never invented places/prices/photos.',
  'LABELS ONLY VIA enterableInfoLabel: VERIFIED honestly 0 per town today; public no-source RECONSTRUCTION labelled in info; private/restricted NO_DATA refused.',
  'EXTERIOR OFFICIAL LINK ONLY: 3 country-correct platforms per town; search on official site, nothing copied into MTI6.',
  'CAMERAS country -> region -> town: official link-out until rights recorded, transit public exterior only, private/enforcement never hunted, town counts UNKNOWN without picker evidence.',
  'Fallback always ends NO_DATA; execution DISABLED.',
] as const;
