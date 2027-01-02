/* NYC neighbourhood universe (owner Jan 2 2027: "Is it more
 * neighborhoods then that in nyc" re 94 named starter set).
 * YES: official universe is far bigger than 94.
 *
 * SOURCE (fetched live 2027-01-02): NYC Open Data dataset
 * 9nt8-h7nd "2020 Neighborhood Tabulation Areas (NTAs)",
 * publisher NYC Dept of City Planning (DCP), version 26d,
 * rows last updated 2026-12-28. Socrata:
 * https://data.cityofnewyork.us/resource/9nt8-h7nd.json
 * Page: https://data.cityofnewyork.us/City-Government/2020-Neighborhood-Tabulation-Areas-NTAs-/9nt8-h7nd
 * Licence: no licenceId on dataset; NYC Open Data FAQ says no
 * restrictions on use; DCP metadata: informational only, no
 * warranty. Attribute NYC DCP; never label CC-BY/public-domain.
 *
 * COUNTS (parts sum): 262 NTAs = 197 residential (type 0) +
 * 65 special = 40 park (9) + 14 cemetery (7) + 8 other special
 * (6) + 2 airport (8) + 1 Rikers Island (5).
 * By borough (BoroName): Manhattan 38=32+6, Bronx 50=37+13,
 * Brooklyn 69=53+16, Queens 82=59+23, Staten Island 23=16+7;
 * 38+50+69+82+23=262, residential 32+37+53+59+16=197.
 * Rikers QN0151: Queens CDTA, Bronx borough assignment (DCP).
 * BX0802 Kingsbridge-Marble Hill straddles Bronx/Manhattan.
 * DCP: NTAs approximate neighbourhoods, not definitive/exhaustive
 * of every local name — aliases below keep local names findable.
 *
 * COMMUNITY DISTRICTS: 59 = Manhattan 12 + Bronx 12 +
 * Brooklyn 18 + Queens 14 + Staten Island 3 (nyc.gov Community
 * Boards, accessed 2027-01-02; DCP Community Districts 26D,
 * data Nov 2026). 12 Joint Interest Areas are NOT districts.
 * No borough president publishes an official neighbourhood total.
 *
 * STARTER 94 (nyc-boroughs-stations-20270102.ts): 15+20+20+20+19
 * named, all unique; alias map below resolves every one to NTA
 * code(s) — broad names (Harlem, Midtown, Astoria...) split into
 * several NTAs, sub-areas (DUMBO, City Island...) fold into their
 * NTA. 94 starter names cover 108 NTAs; 89 residential NTAs were
 * missing and are picker nodes now via this module.
 * Picker path: USA > New York > New York City > borough > NTA.
 * Execution DISABLED; catalog/picker only, nothing LIVE claimed.
 */
export const NYC_NBHD_DATE = '2027-01-02' as const;
export const NYC_NBHD_CAN_EXECUTE = false as const;
export type NycBoroughId =
  | 'bronx' | 'queens' | 'brooklyn' | 'manhattan' | 'staten-island';
export type NtaType = 0 | 5 | 6 | 7 | 8 | 9;
export const NTA_TYPE_LABEL: Record<NtaType, string> = {
  0: 'Residential neighbourhood', 5: 'Rikers Island',
  6: 'Other special area', 7: 'Cemetery', 8: 'Airport', 9: 'Park',
};
export interface NtaNode {
  code: string; name: string; borough: NycBoroughId;
  type: NtaType; cdta: string; residential: boolean;
  pickerPath: string[];
}
/* [code, name, borough, ntaType, cdta2020] — DCP 9nt8-h7nd 26d */
const RAW: readonly (readonly [string, string, NycBoroughId, NtaType, string])[] = [
  ["BK0101","Greenpoint","brooklyn",0,"BK01"],
  ["BK0102","Williamsburg","brooklyn",0,"BK01"],
  ["BK0103","South Williamsburg","brooklyn",0,"BK01"],
  ["BK0104","East Williamsburg","brooklyn",0,"BK01"],
  ["BK0201","Brooklyn Heights","brooklyn",0,"BK02"],
  ["BK0202","Downtown Brooklyn-DUMBO-Boerum Hill","brooklyn",0,"BK02"],
  ["BK0203","Fort Greene","brooklyn",0,"BK02"],
  ["BK0204","Clinton Hill","brooklyn",0,"BK02"],
  ["BK0261","Brooklyn Navy Yard","brooklyn",6,"BK02"],
  ["BK0301","Bedford-Stuyvesant (West)","brooklyn",0,"BK03"],
  ["BK0302","Bedford-Stuyvesant (East)","brooklyn",0,"BK03"],
  ["BK0401","Bushwick (West)","brooklyn",0,"BK04"],
  ["BK0402","Bushwick (East)","brooklyn",0,"BK04"],
  ["BK0471","The Evergreens Cemetery","brooklyn",7,"BK04"],
  ["BK0501","Cypress Hills","brooklyn",0,"BK05"],
  ["BK0502","East New York (North)","brooklyn",0,"BK05"],
  ["BK0503","East New York-New Lots","brooklyn",0,"BK05"],
  ["BK0504","Spring Creek-Starrett City","brooklyn",0,"BK05"],
  ["BK0505","East New York-City Line","brooklyn",0,"BK05"],
  ["BK0571","Highland Park-Cypress Hills Cemeteries (South)","brooklyn",7,"BK05"],
  ["BK0601","Carroll Gardens-Cobble Hill-Gowanus-Red Hook","brooklyn",0,"BK06"],
  ["BK0602","Park Slope","brooklyn",0,"BK06"],
  ["BK0701","Windsor Terrace-South Slope","brooklyn",0,"BK07"],
  ["BK0702","Sunset Park (West)","brooklyn",0,"BK07"],
  ["BK0703","Sunset Park (Central)","brooklyn",0,"BK07"],
  ["BK0771","Green-Wood Cemetery","brooklyn",7,"BK07"],
  ["BK0801","Prospect Heights","brooklyn",0,"BK08"],
  ["BK0802","Crown Heights (North)","brooklyn",0,"BK08"],
  ["BK0891","Lincoln Terrace Park","brooklyn",9,"BK08"],
  ["BK0901","Crown Heights (South)","brooklyn",0,"BK09"],
  ["BK0902","Prospect Lefferts Gardens-Wingate","brooklyn",0,"BK09"],
  ["BK1001","Bay Ridge","brooklyn",0,"BK10"],
  ["BK1002","Dyker Heights","brooklyn",0,"BK10"],
  ["BK1061","Fort Hamilton","brooklyn",6,"BK10"],
  ["BK1091","Dyker Beach Park","brooklyn",9,"BK10"],
  ["BK1101","Bensonhurst","brooklyn",0,"BK11"],
  ["BK1102","Bath Beach","brooklyn",0,"BK11"],
  ["BK1103","Gravesend (West)","brooklyn",0,"BK11"],
  ["BK1201","Sunset Park (East)-Borough Park (West)","brooklyn",0,"BK12"],
  ["BK1202","Borough Park","brooklyn",0,"BK12"],
  ["BK1203","Kensington","brooklyn",0,"BK12"],
  ["BK1204","Mapleton-Midwood (West)","brooklyn",0,"BK12"],
  ["BK1301","Gravesend (South)","brooklyn",0,"BK13"],
  ["BK1302","Coney Island-Sea Gate","brooklyn",0,"BK13"],
  ["BK1303","Brighton Beach","brooklyn",0,"BK13"],
  ["BK1391","Calvert Vaux Park","brooklyn",9,"BK13"],
  ["BK1401","Flatbush","brooklyn",0,"BK14"],
  ["BK1402","Flatbush (West)-Ditmas Park-Parkville","brooklyn",0,"BK14"],
  ["BK1403","Midwood","brooklyn",0,"BK14"],
  ["BK1501","Gravesend (East)-Homecrest","brooklyn",0,"BK15"],
  ["BK1502","Madison","brooklyn",0,"BK15"],
  ["BK1503","Sheepshead Bay-Manhattan Beach-Gerritsen Beach","brooklyn",0,"BK15"],
  ["BK1601","Ocean Hill","brooklyn",0,"BK16"],
  ["BK1602","Brownsville","brooklyn",0,"BK16"],
  ["BK1701","East Flatbush-Erasmus","brooklyn",0,"BK17"],
  ["BK1702","East Flatbush-Farragut","brooklyn",0,"BK17"],
  ["BK1703","East Flatbush-Rugby","brooklyn",0,"BK17"],
  ["BK1704","East Flatbush-Remsen Village","brooklyn",0,"BK17"],
  ["BK1771","Holy Cross Cemetery","brooklyn",7,"BK17"],
  ["BK1801","Flatlands","brooklyn",0,"BK18"],
  ["BK1802","Marine Park-Mill Basin-Bergen Beach","brooklyn",0,"BK18"],
  ["BK1803","Canarsie","brooklyn",0,"BK18"],
  ["BK1891","Marine Park-Plumb Island","brooklyn",9,"BK18"],
  ["BK1892","McGuire Fields","brooklyn",9,"BK18"],
  ["BK1893","Canarsie Park & Pier","brooklyn",9,"BK18"],
  ["BK5591","Prospect Park","brooklyn",9,"BK55"],
  ["BK5691","Barren Island-Floyd Bennett Field","brooklyn",9,"BK56"],
  ["BK5692","Jamaica Bay (West)","brooklyn",9,"BK56"],
  ["BK5693","Shirley Chisholm State Park","brooklyn",9,"BK56"],
  ["BX0101","Mott Haven-Port Morris","bronx",0,"BX01"],
  ["BX0102","Melrose","bronx",0,"BX01"],
  ["BX0201","Hunts Point","bronx",0,"BX02"],
  ["BX0202","Longwood","bronx",0,"BX02"],
  ["BX0291","North & South Brother Islands","bronx",9,"BX02"],
  ["BX0301","Morrisania","bronx",0,"BX03"],
  ["BX0302","Claremont Village-Claremont (East)","bronx",0,"BX03"],
  ["BX0303","Crotona Park East","bronx",0,"BX03"],
  ["BX0391","Crotona Park","bronx",9,"BX03"],
  ["BX0401","Concourse-Concourse Village","bronx",0,"BX04"],
  ["BX0402","Highbridge","bronx",0,"BX04"],
  ["BX0403","Mount Eden-Claremont (West)","bronx",0,"BX04"],
  ["BX0491","Yankee Stadium-Macombs Dam Park","bronx",9,"BX04"],
  ["BX0492","Claremont Park","bronx",9,"BX04"],
  ["BX0501","University Heights (South)-Morris Heights","bronx",0,"BX05"],
  ["BX0502","Mount Hope","bronx",0,"BX05"],
  ["BX0503","Fordham Heights","bronx",0,"BX05"],
  ["BX0601","West Farms","bronx",0,"BX06"],
  ["BX0602","Tremont","bronx",0,"BX06"],
  ["BX0603","Belmont","bronx",0,"BX06"],
  ["BX0701","University Heights (North)-Fordham","bronx",0,"BX07"],
  ["BX0702","Bedford Park","bronx",0,"BX07"],
  ["BX0703","Norwood","bronx",0,"BX07"],
  ["BX0801","Kingsbridge Heights-Van Cortlandt Village","bronx",0,"BX08"],
  ["BX0802","Kingsbridge-Marble Hill","bronx",0,"BX08"],
  ["BX0803","Riverdale-Spuyten Duyvil","bronx",0,"BX08"],
  ["BX0901","Soundview-Bruckner-Bronx River","bronx",0,"BX09"],
  ["BX0902","Soundview-Clason Point","bronx",0,"BX09"],
  ["BX0903","Castle Hill-Unionport","bronx",0,"BX09"],
  ["BX0904","Parkchester","bronx",0,"BX09"],
  ["BX0991","Soundview Park","bronx",9,"BX09"],
  ["BX1001","Westchester Square","bronx",0,"BX10"],
  ["BX1002","Throgs Neck-Schuylerville","bronx",0,"BX10"],
  ["BX1003","Pelham Bay-Country Club-City Island","bronx",0,"BX10"],
  ["BX1004","Co-op City","bronx",0,"BX10"],
  ["BX1071","Hart Island","bronx",7,"BX10"],
  ["BX1091","Ferry Point Park-St. Raymond Cemetery","bronx",9,"BX10"],
  ["BX1101","Pelham Parkway-Van Nest","bronx",0,"BX11"],
  ["BX1102","Morris Park","bronx",0,"BX11"],
  ["BX1103","Pelham Gardens","bronx",0,"BX11"],
  ["BX1104","Allerton","bronx",0,"BX11"],
  ["BX1161","Hutchinson Metro Center","bronx",6,"BX11"],
  ["BX1201","Williamsbridge-Olinville","bronx",0,"BX12"],
  ["BX1202","Eastchester-Edenwald-Baychester","bronx",0,"BX12"],
  ["BX1203","Wakefield-Woodlawn","bronx",0,"BX12"],
  ["BX1271","Woodlawn Cemetery","bronx",7,"BX12"],
  ["BX2691","Van Cortlandt Park","bronx",9,"BX26"],
  ["BX2791","Bronx Park","bronx",9,"BX27"],
  ["BX2891","Pelham Bay Park","bronx",9,"BX28"],
  ["MN0101","Financial District-Battery Park City","manhattan",0,"MN01"],
  ["MN0102","Tribeca-Civic Center","manhattan",0,"MN01"],
  ["MN0191","The Battery-Governors Island-Ellis Island-Liberty Island","manhattan",9,"MN01"],
  ["MN0201","SoHo-Little Italy-Hudson Square","manhattan",0,"MN02"],
  ["MN0202","Greenwich Village","manhattan",0,"MN02"],
  ["MN0203","West Village","manhattan",0,"MN02"],
  ["MN0301","Chinatown-Two Bridges","manhattan",0,"MN03"],
  ["MN0302","Lower East Side","manhattan",0,"MN03"],
  ["MN0303","East Village","manhattan",0,"MN03"],
  ["MN0401","Chelsea-Hudson Yards","manhattan",0,"MN04"],
  ["MN0402","Hell's Kitchen","manhattan",0,"MN04"],
  ["MN0501","Midtown South-Flatiron-Union Square","manhattan",0,"MN05"],
  ["MN0502","Midtown-Times Square","manhattan",0,"MN05"],
  ["MN0601","Stuyvesant Town-Peter Cooper Village","manhattan",0,"MN06"],
  ["MN0602","Gramercy","manhattan",0,"MN06"],
  ["MN0603","Murray Hill-Kips Bay","manhattan",0,"MN06"],
  ["MN0604","East Midtown-Turtle Bay","manhattan",0,"MN06"],
  ["MN0661","United Nations","manhattan",6,"MN06"],
  ["MN0701","Upper West Side-Lincoln Square","manhattan",0,"MN07"],
  ["MN0702","Upper West Side (Central)","manhattan",0,"MN07"],
  ["MN0703","Upper West Side-Manhattan Valley","manhattan",0,"MN07"],
  ["MN0801","Upper East Side-Lenox Hill-Roosevelt Island","manhattan",0,"MN08"],
  ["MN0802","Upper East Side-Carnegie Hill","manhattan",0,"MN08"],
  ["MN0803","Upper East Side-Yorkville","manhattan",0,"MN08"],
  ["MN0901","Morningside Heights","manhattan",0,"MN09"],
  ["MN0902","Manhattanville-West Harlem","manhattan",0,"MN09"],
  ["MN0903","Hamilton Heights-Sugar Hill","manhattan",0,"MN09"],
  ["MN1001","Harlem (South)","manhattan",0,"MN10"],
  ["MN1002","Harlem (North)","manhattan",0,"MN10"],
  ["MN1101","East Harlem (South)","manhattan",0,"MN11"],
  ["MN1102","East Harlem (North)","manhattan",0,"MN11"],
  ["MN1191","Randall's Island","manhattan",9,"MN11"],
  ["MN1201","Washington Heights (South)","manhattan",0,"MN12"],
  ["MN1202","Washington Heights (North)","manhattan",0,"MN12"],
  ["MN1203","Inwood","manhattan",0,"MN12"],
  ["MN1291","Highbridge Park","manhattan",9,"MN12"],
  ["MN1292","Inwood Hill Park","manhattan",9,"MN12"],
  ["MN6491","Central Park","manhattan",9,"MN64"],
  ["QN0101","Astoria (North)-Ditmars-Steinway","queens",0,"QN01"],
  ["QN0102","Old Astoria-Hallets Point","queens",0,"QN01"],
  ["QN0103","Astoria (Central)","queens",0,"QN01"],
  ["QN0104","Astoria (East)-Woodside (North)","queens",0,"QN01"],
  ["QN0105","Queensbridge-Ravenswood-Dutch Kills","queens",0,"QN01"],
  ["QN0151","Rikers Island","bronx",5,"QN01"],
  ["QN0161","Sunnyside Yards (North)","queens",6,"QN01"],
  ["QN0171","St. Michael's Cemetery","queens",7,"QN01"],
  ["QN0191","Astoria Park","queens",9,"QN01"],
  ["QN0201","Long Island City-Hunters Point","queens",0,"QN02"],
  ["QN0202","Sunnyside","queens",0,"QN02"],
  ["QN0203","Woodside","queens",0,"QN02"],
  ["QN0261","Sunnyside Yards (South)","queens",6,"QN02"],
  ["QN0271","Calvary & Mount Zion Cemeteries","queens",7,"QN02"],
  ["QN0301","Jackson Heights","queens",0,"QN03"],
  ["QN0302","East Elmhurst","queens",0,"QN03"],
  ["QN0303","North Corona","queens",0,"QN03"],
  ["QN0401","Elmhurst","queens",0,"QN04"],
  ["QN0402","Corona","queens",0,"QN04"],
  ["QN0501","Maspeth","queens",0,"QN05"],
  ["QN0502","Ridgewood","queens",0,"QN05"],
  ["QN0503","Glendale","queens",0,"QN05"],
  ["QN0504","Middle Village","queens",0,"QN05"],
  ["QN0571","Mount Olivet & All Faiths Cemeteries","queens",7,"QN05"],
  ["QN0572","Middle Village Cemetery","queens",7,"QN05"],
  ["QN0573","St. John Cemetery","queens",7,"QN05"],
  ["QN0574","Highland Park-Cypress Hills Cemeteries (North)","queens",7,"QN05"],
  ["QN0601","Rego Park","queens",0,"QN06"],
  ["QN0602","Forest Hills","queens",0,"QN06"],
  ["QN0701","College Point","queens",0,"QN07"],
  ["QN0702","Whitestone-Beechhurst","queens",0,"QN07"],
  ["QN0703","Bay Terrace-Clearview","queens",0,"QN07"],
  ["QN0704","Murray Hill-Broadway Flushing","queens",0,"QN07"],
  ["QN0705","East Flushing","queens",0,"QN07"],
  ["QN0706","Queensboro Hill","queens",0,"QN07"],
  ["QN0707","Flushing-Willets Point","queens",0,"QN07"],
  ["QN0761","Fort Totten","queens",6,"QN07"],
  ["QN0791","Kissena Park","queens",9,"QN07"],
  ["QN0801","Kew Gardens Hills","queens",0,"QN08"],
  ["QN0802","Pomonok-Electchester-Hillcrest","queens",0,"QN08"],
  ["QN0803","Fresh Meadows-Utopia","queens",0,"QN08"],
  ["QN0804","Jamaica Estates-Holliswood","queens",0,"QN08"],
  ["QN0805","Jamaica Hills-Briarwood","queens",0,"QN08"],
  ["QN0871","Mount Hebron & Cedar Grove Cemeteries","queens",7,"QN08"],
  ["QN0891","Cunningham Park","queens",9,"QN08"],
  ["QN0901","Kew Gardens","queens",0,"QN09"],
  ["QN0902","Richmond Hill","queens",0,"QN09"],
  ["QN0903","South Richmond Hill","queens",0,"QN09"],
  ["QN0904","Ozone Park (North)","queens",0,"QN09"],
  ["QN0905","Woodhaven","queens",0,"QN09"],
  ["QN1001","South Ozone Park","queens",0,"QN10"],
  ["QN1002","Ozone Park","queens",0,"QN10"],
  ["QN1003","Howard Beach-Lindenwood","queens",0,"QN10"],
  ["QN1091","Spring Creek Park","queens",9,"QN10"],
  ["QN1101","Auburndale","queens",0,"QN11"],
  ["QN1102","Bayside","queens",0,"QN11"],
  ["QN1103","Douglaston-Little Neck","queens",0,"QN11"],
  ["QN1104","Oakland Gardens-Hollis Hills","queens",0,"QN11"],
  ["QN1191","Alley Pond Park","queens",9,"QN11"],
  ["QN1201","Jamaica","queens",0,"QN12"],
  ["QN1202","South Jamaica","queens",0,"QN12"],
  ["QN1203","Baisley Park","queens",0,"QN12"],
  ["QN1204","Springfield Gardens (North)-Rochdale Village","queens",0,"QN12"],
  ["QN1205","St. Albans","queens",0,"QN12"],
  ["QN1206","Hollis","queens",0,"QN12"],
  ["QN1301","Glen Oaks-Floral Park-New Hyde Park","queens",0,"QN13"],
  ["QN1302","Bellerose","queens",0,"QN13"],
  ["QN1303","Queens Village","queens",0,"QN13"],
  ["QN1304","Cambria Heights","queens",0,"QN13"],
  ["QN1305","Laurelton","queens",0,"QN13"],
  ["QN1306","Springfield Gardens (South)-Brookville","queens",0,"QN13"],
  ["QN1307","Rosedale","queens",0,"QN13"],
  ["QN1371","Montefiore Cemetery","queens",7,"QN13"],
  ["QN1401","Far Rockaway-Bayswater","queens",0,"QN14"],
  ["QN1402","Rockaway Beach-Arverne-Edgemere","queens",0,"QN14"],
  ["QN1403","Breezy Point-Belle Harbor-Rockaway Park-Broad Channel","queens",0,"QN14"],
  ["QN1491","Rockaway Community Park","queens",9,"QN14"],
  ["QN8081","LaGuardia Airport","queens",8,"QN80"],
  ["QN8191","Flushing Meadows-Corona Park","queens",9,"QN81"],
  ["QN8291","Forest Park","queens",9,"QN82"],
  ["QN8381","John F. Kennedy International Airport","queens",8,"QN83"],
  ["QN8491","Jamaica Bay (East)","queens",9,"QN84"],
  ["QN8492","Jacob Riis Park-Fort Tilden-Breezy Point Tip","queens",9,"QN84"],
  ["SI0101","St. George-New Brighton","staten-island",0,"SI01"],
  ["SI0102","Tompkinsville-Stapleton-Clifton-Fox Hills","staten-island",0,"SI01"],
  ["SI0103","Rosebank-Shore Acres-Park Hill","staten-island",0,"SI01"],
  ["SI0104","West New Brighton-Silver Lake-Grymes Hill","staten-island",0,"SI01"],
  ["SI0105","Westerleigh-Castleton Corners","staten-island",0,"SI01"],
  ["SI0106","Port Richmond","staten-island",0,"SI01"],
  ["SI0107","Mariner's Harbor-Arlington-Graniteville","staten-island",0,"SI01"],
  ["SI0191","Snug Harbor","staten-island",9,"SI01"],
  ["SI0201","Grasmere-Arrochar-South Beach-Dongan Hills","staten-island",0,"SI02"],
  ["SI0202","New Dorp-Midland Beach","staten-island",0,"SI02"],
  ["SI0203","Todt Hill-Emerson Hill-Lighthouse Hill-Manor Heights","staten-island",0,"SI02"],
  ["SI0204","New Springville-Willowbrook-Bulls Head-Travis","staten-island",0,"SI02"],
  ["SI0291","Freshkills Park (North)","staten-island",9,"SI02"],
  ["SI0301","Oakwood-Richmondtown","staten-island",0,"SI03"],
  ["SI0302","Great Kills-Eltingville","staten-island",0,"SI03"],
  ["SI0303","Arden Heights-Rossville","staten-island",0,"SI03"],
  ["SI0304","Annadale-Huguenot-Prince's Bay-Woodrow","staten-island",0,"SI03"],
  ["SI0305","Tottenville-Charleston","staten-island",0,"SI03"],
  ["SI0391","Freshkills Park (South)","staten-island",9,"SI03"],
  ["SI9561","Fort Wadsworth","staten-island",6,"SI95"],
  ["SI9591","Hoffman & Swinburne Islands","staten-island",9,"SI95"],
  ["SI9592","Miller Field","staten-island",9,"SI95"],
  ["SI9593","Great Kills Park","staten-island",9,"SI95"],];
const BOROUGH_LABEL: Record<NycBoroughId, string> = {
  bronx: 'Bronx', queens: 'Queens', brooklyn: 'Brooklyn',
  manhattan: 'Manhattan', 'staten-island': 'Staten Island',
};
export const NYC_NTA_NODES: readonly NtaNode[] = RAW.map(
  ([code, name, borough, type, cdta]) => ({
    code, name, borough, type, cdta, residential: type === 0,
    pickerPath: ['United States of America', 'New York',
      'New York City', BOROUGH_LABEL[borough], name],
  }));
export const NYC_COMMUNITY_DISTRICTS = {
  total: 59, manhattan: 12, bronx: 12, brooklyn: 18, queens: 14,
  'staten-island': 3, jointInterestAreasNotDistricts: 12,
  source: 'nyc.gov Community Boards + DCP Community Districts 26D (data Nov 2026), accessed 2027-01-02',
} as const;
/* Starter-94 local name -> official NTA code(s). Broad names split,
 * sub-areas fold in; dedupe: one picker node per NTA code. */
export const STARTER94_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "Mott Haven": ["BX0101"],
  "Hunts Point": ["BX0201"],
  "Melrose": ["BX0102"],
  "Fordham": ["BX0503", "BX0701"],
  "Kingsbridge": ["BX0801", "BX0802"],
  "Riverdale": ["BX0803"],
  "Norwood": ["BX0703"],
  "Wakefield": ["BX1203"],
  "Pelham Bay": ["BX1003"],
  "Throggs Neck": ["BX1002"],
  "Parkchester": ["BX0904"],
  "Tremont": ["BX0602"],
  "Highbridge": ["BX0402"],
  "Morris Heights": ["BX0501"],
  "City Island": ["BX1003"],
  "Astoria": ["QN0101", "QN0102", "QN0103", "QN0104"],
  "Long Island City": ["QN0201"],
  "Sunnyside": ["QN0202"],
  "Woodside": ["QN0203"],
  "Jackson Heights": ["QN0301"],
  "Elmhurst": ["QN0401"],
  "Corona": ["QN0402"],
  "Flushing": ["QN0707", "QN0705"],
  "Bayside": ["QN1102"],
  "Douglaston": ["QN1103"],
  "Forest Hills": ["QN0602"],
  "Rego Park": ["QN0601"],
  "Kew Gardens": ["QN0901"],
  "Jamaica": ["QN1201"],
  "Ridgewood": ["QN0502"],
  "Maspeth": ["QN0501"],
  "Middle Village": ["QN0504"],
  "Ozone Park": ["QN1002"],
  "Howard Beach": ["QN1003"],
  "Far Rockaway": ["QN1401"],
  "Williamsburg": ["BK0102"],
  "Greenpoint": ["BK0101"],
  "Bushwick": ["BK0401", "BK0402"],
  "Bedford-Stuyvesant": ["BK0301", "BK0302"],
  "Crown Heights": ["BK0802", "BK0901"],
  "Flatbush": ["BK1401"],
  "Bay Ridge": ["BK1001"],
  "Bensonhurst": ["BK1101"],
  "Sunset Park": ["BK0702", "BK0703", "BK1201"],
  "Park Slope": ["BK0602"],
  "Brooklyn Heights": ["BK0201"],
  "DUMBO": ["BK0202"],
  "Red Hook": ["BK0601"],
  "Fort Greene": ["BK0203"],
  "Prospect Heights": ["BK0801"],
  "East New York": ["BK0502", "BK0503", "BK0505"],
  "Brownsville": ["BK1602"],
  "Canarsie": ["BK1803"],
  "Brighton Beach": ["BK1303"],
  "Coney Island": ["BK1302"],
  "Inwood": ["MN1203"],
  "Washington Heights": ["MN1201", "MN1202"],
  "Harlem": ["MN1001", "MN1002", "MN1101", "MN1102", "MN0902"],
  "Morningside Heights": ["MN0901"],
  "Upper West Side": ["MN0701", "MN0702", "MN0703"],
  "Upper East Side": ["MN0801", "MN0802", "MN0803"],
  "Midtown": ["MN0501", "MN0502", "MN0604"],
  "Hell\u2019s Kitchen": ["MN0402"],
  "Murray Hill": ["MN0603"],
  "Gramercy": ["MN0602"],
  "Chelsea": ["MN0401"],
  "Greenwich Village": ["MN0202"],
  "East Village": ["MN0303"],
  "SoHo": ["MN0201"],
  "Tribeca": ["MN0102"],
  "Chinatown": ["MN0301"],
  "Lower East Side": ["MN0302"],
  "Financial District": ["MN0101"],
  "Battery Park City": ["MN0101"],
  "Roosevelt Island": ["MN0801"],
  "St. George": ["SI0101"],
  "New Brighton": ["SI0101"],
  "West Brighton": ["SI0104"],
  "Port Richmond": ["SI0106"],
  "Stapleton": ["SI0102"],
  "Rosebank": ["SI0103"],
  "Grymes Hill": ["SI0104"],
  "Dongan Hills": ["SI0201"],
  "South Beach": ["SI0201"],
  "Midland Beach": ["SI0202"],
  "New Dorp": ["SI0202"],
  "Great Kills": ["SI0302"],
  "Eltingville": ["SI0302"],
  "Annadale": ["SI0304"],
  "Huguenot": ["SI0304"],
  "Castleton Corners": ["SI0105"],
  "Bulls Head": ["SI0204"],
  "Travis": ["SI0204"],
  "Tottenville": ["SI0305"],};
export interface BoroughNbhdCounts {
  borough: NycBoroughId; total: number; residential: number;
  special: number; starterCovered: number; missingResidential: number;
}
export function nycNbhdCounts(): {
  total: number; residential: number; special: number;
  byType: Record<NtaType, number>;
  byBorough: BoroughNbhdCounts[];
  starterNames: number; starterCoveredNtas: number;
  missingResidential: number; verdict: string;
} {
  const byType = { 0: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 } as Record<NtaType, number>;
  for (const n of NYC_NTA_NODES) byType[n.type]++;
  const covered = new Set(Object.values(STARTER94_ALIASES).flat());
  const byBorough = (Object.keys(BOROUGH_LABEL) as NycBoroughId[])
    .map((borough) => {
      const rows = NYC_NTA_NODES.filter((n) => n.borough === borough);
      const residential = rows.filter((n) => n.residential).length;
      const starterCovered = rows.filter((n) => covered.has(n.code)).length;
      return { borough, total: rows.length, residential,
        special: rows.length - residential, starterCovered,
        missingResidential: residential -
          rows.filter((n) => n.residential && covered.has(n.code)).length };
    });
  const residential = byType[0];
  return { total: NYC_NTA_NODES.length, residential,
    special: NYC_NTA_NODES.length - residential, byType, byBorough,
    starterNames: Object.keys(STARTER94_ALIASES).length,
    starterCoveredNtas: covered.size,
    missingResidential: NYC_NTA_NODES.filter(
      (n) => n.residential && !covered.has(n.code)).length,
    verdict: 'Yes, far more: 197 residential NTAs (262 with parks/' +
      'cemeteries/airports/special) vs 94 starter names; 59 ' +
      'community districts. All 262 are picker nodes now.' };
}
export function nycNbhdPicker(borough: NycBoroughId,
  residentialOnly = false): NtaNode[] {
  return NYC_NTA_NODES.filter((n) => n.borough === borough &&
    (!residentialOnly || n.residential));
}
export function resolveStarterName(name: string): NtaNode[] {
  const codes = STARTER94_ALIASES[name] ?? [];
  return NYC_NTA_NODES.filter((n) => codes.includes(n.code));
}
export function nycNbhdProblems(): string[] {
  const bad: string[] = []; const seen = new Set<string>();
  for (const n of NYC_NTA_NODES) {
    if (seen.has(n.code)) bad.push(`dupe:${n.code}`);
    seen.add(n.code);
    if (n.pickerPath.length !== 5) bad.push(`${n.code}:path`);
  }
  const c = nycNbhdCounts();
  if (c.total !== 262 || c.residential !== 197 || c.special !== 65)
    bad.push('universe-count');
  if (c.byBorough.reduce((a, b) => a + b.total, 0) !== 262)
    bad.push('borough-sum');
  if (c.starterNames !== 94) bad.push('starter94');
  for (const [name, codes] of Object.entries(STARTER94_ALIASES))
    for (const code of codes)
      if (!seen.has(code)) bad.push(`${name}->${code}:missing`);
  const cd = NYC_COMMUNITY_DISTRICTS;
  if (cd.manhattan + cd.bronx + cd.brooklyn + cd.queens +
      cd['staten-island'] !== cd.total) bad.push('cd-sum');
  return bad;
}
