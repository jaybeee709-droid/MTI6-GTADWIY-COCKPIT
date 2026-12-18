/* MTI6 Real Photo Pack (wave-3 lane 2 + lane 6 NYC-all-at-once, 2026-12-18).
 * Lane 6 adds 13 verified pins (Staten Island first: St. George,
 * Verrazzano-Narrows, Snug Harbor; plus bridges/water/street/
 * landmark pins across all five boroughs) = 25 photos total.
 * Lane-6 additions were extmetadata-verified AND visually subject-
 * checked from Commons thumbnails on 2026-12-18.
 * REAL photographs only — never AI-generated (owner rule).
 * Every entry was credit-verified against its Wikimedia Commons
 * file page / Commons API extmetadata on 2026-12-18; full credits
 * live in docs/REAL-PHOTO-CREDITS.md and MUST ship with the images.
 *
 * Shipping route: remote Wikimedia rendition URLs (1280px thumb, or
 * the original when the original is smaller). Binary JPGs cannot go
 * through the push connector, so no local binaries are committed;
 * the staged local copies live outside the repo
 * (~/workspace/mti6-real-images/) for reference only.
 *
 * Honesty rules for renderers:
 * - Always render `attribution` + a link to `sourceUrl` next to the
 *   image (CC BY / BY-SA require it; CC0/PD entries keep it anyway).
 * - A failed/offline remote image must leave alt text + caption
 *   visible — never a fake placeholder photo.
 * - `lat`/`lng` are Commons-recorded coordinates, or null when
 *   Commons has none (or has a plainly wrong one — see note).
 *   Null means UNKNOWN; never invent a pin. */

export interface RealPhoto {
  id: string;
  title: string;
  area: string;
  /** Remote Wikimedia rendition (thumb.wikimedia.org 1280px, or
   * upload.wikimedia.org original when smaller than 1280px). */
  imageUrl: string;
  /** Attribution line to render verbatim with the image. */
  attribution: string;
  license: string;
  licenseUrl: string | null;
  /** Wikimedia Commons file page. */
  sourceUrl: string;
  lat: number | null;
  lng: number | null;
  note?: string;
}

export const REAL_PHOTO_PACK: RealPhoto[] = [
  {
    id: 'yankee-stadium-real',
    title: 'Yankee Stadium, Bronx',
    area: 'Bronx — Yankee Stadium / Jerome Ave',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/USA_-_NY%2C_Manhattan_-_Yankee_Stadium_-_panoramio.jpg/1280px-USA_-_NY%2C_Manhattan_-_Yankee_Stadium_-_panoramio.jpg',
    attribution: 'Photo by randreu, CC BY 3.0, via Wikimedia Commons',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:USA_-_NY,_Manhattan_-_Yankee_Stadium_-_panoramio.jpg',
    lat: null,
    lng: null,
    note: 'Taken 4 August 2011. Commons GPS (40.724672, -74.016550) is a Panoramio mis-tag far from the stadium, so coordinates are UNKNOWN here rather than wrong.',
  },
  {
    id: 'yankee-jerome-facade',
    title: 'Yankee Stadium facade from 161st Street station',
    area: 'Bronx — Yankee Stadium / Jerome Ave',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Yankee_Stadium%2C_New_York_-_panoramio.jpg/1280px-Yankee_Stadium%2C_New_York_-_panoramio.jpg',
    attribution: 'Photo by dr-scott, CC BY-SA 3.0, via Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Yankee_Stadium,_New_York_-_panoramio.jpg',
    lat: 40.827575,
    lng: -73.926248,
    note: 'Taken 31 March 2011. ShareAlike: adaptations must be CC BY-SA 3.0 or compatible.',
  },
  {
    id: 'yankee-jerome-stadium',
    title: 'New Yankee Stadium exterior',
    area: 'Bronx — Yankee Stadium / Jerome Ave',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/New_Yankee_Stadium.JPG/1280px-New_Yankee_Stadium.JPG',
    attribution:
      'Photo by BuickCenturyDriver, public domain, via Wikimedia Commons',
    license: 'Public domain',
    licenseUrl: null,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:New_Yankee_Stadium.JPG',
    lat: null,
    lng: null,
    note: 'Uploaded 5 February 2009, released into the public domain by the author. Commons records no coordinates.',
  },
  {
    id: 'yankee-jerome-exterior',
    title: 'Old Yankee Stadium (1923) exterior, 2006',
    area: 'Bronx — Yankee Stadium / Jerome Ave',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Yankee_stadium_exterior.jpg/1280px-Yankee_stadium_exterior.jpg',
    attribution: 'Photo by Kjetil Ree, CC BY-SA 3.0, via Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Yankee_stadium_exterior.jpg',
    lat: null,
    lng: null,
    note: 'Taken 22 June 2006 — this is the OLD (1923) stadium, demolished 2009-2010, not the current one. Labelled honestly; drop it if only current-day places should show. Multi-licensed GFDL 1.2+ / CC-BY-SA 2.5, 2.0, 1.0, migrated to CC BY-SA 3.0 in Commons metadata. Commons records no coordinates.',
  },
  {
    id: 'kingsbridge-road-real',
    title: 'Kingsbridge Armory from Kingsbridge Road station (4 line)',
    area: 'Bronx — Kingsbridge',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/45/Kingsbridge_Road_station_with_armory.jpg',
    attribution: 'Photo by Daniel Case, CC BY 2.0, via Wikimedia Commons',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Kingsbridge_Road_station_with_armory.jpg',
    lat: 40.868333,
    lng: -73.896667,
    note: 'Taken 19 January 2009. Commons original is 1024x768, so the original (not a 1280px thumb) is the rendition.',
  },
  {
    id: 'kingsbridge-bd-entrance',
    title: 'Kingsbridge Road station (B/D) street stair',
    area: 'Bronx — Kingsbridge',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/KBR_IND_sta_jeh.JPG/1280px-KBR_IND_sta_jeh.JPG',
    attribution: 'Photo by Jim.henderson, CC0, via Wikimedia Commons',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KBR_IND_sta_jeh.JPG',
    lat: 40.8682,
    lng: -73.89315,
    note: 'Taken 11 March 2010, looking south at the northwestern street stair of Kingsbridge Road (IND Concourse Line).',
  },
  {
    id: 'kingsbridge-4line-jerome',
    title: 'Kingsbridge Road station (4 line) and armory from Grand Concourse',
    area: 'Bronx — Kingsbridge',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/KBR_IRT_fr_GC_jeh.JPG/1280px-KBR_IRT_fr_GC_jeh.JPG',
    attribution: 'Photo by Jim.henderson, CC0, via Wikimedia Commons',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KBR_IRT_fr_GC_jeh.JPG',
    lat: 40.86635,
    lng: -73.894833,
    note: 'Taken 11 March 2010, looking northwest from Grand Concourse at Kingsbridge Road (IRT Jerome Avenue Line) with the armory behind.',
  },
  {
    id: 'kingsbridge-bronx-library',
    title: 'Bronx Library Center from Kingsbridge Road',
    area: 'Bronx — Kingsbridge',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/47/Bronx_Library_Center.jpg',
    attribution:
      'Photo by Julian A. Henderson, CC BY-SA 3.0, via Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bronx_Library_Center.jpg',
    lat: 40.862778,
    lng: -73.894,
    note: 'Taken 25 May 2012, view from Kingsbridge Road looking northwest. Commons original is only 852x558, so the original is the rendition. ShareAlike: adaptations must be CC BY-SA 3.0 or compatible.',
  },
  {
    id: 'times-square-real',
    title: 'Times Square at night, Manhattan',
    area: 'Manhattan — Times Square',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Times_Square%2C_NYC_%2812482671445%29.jpg/1280px-Times_Square%2C_NYC_%2812482671445%29.jpg',
    attribution: 'Photo by MK Feeney, CC BY 2.0, via Wikimedia Commons',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Times_Square,_NYC_(12482671445).jpg',
    lat: null,
    lng: null,
    note: 'Taken 7 February 2014; HDR-style processing by the photographer. Commons records no coordinates.',
  },
  {
    id: 'central-park-midtown-real',
    title: 'Central Park Sheep Meadow in winter toward Midtown',
    area: 'Manhattan — Central Park',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Winter_view_of_the_Sheep_Meadow%2C_Central_Park.jpg/1280px-Winter_view_of_the_Sheep_Meadow%2C_Central_Park.jpg',
    attribution: 'Photo by Ed Yourdon, CC BY-SA 2.0, via Wikimedia Commons',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Winter_view_of_the_Sheep_Meadow,_Central_Park.jpg',
    lat: 40.772,
    lng: -73.9763,
    note: 'Taken 4 January 2010. ShareAlike: adaptations must be CC BY-SA 2.0 or compatible.',
  },
  {
    id: 'brooklyn-heights-real',
    title: 'Brooklyn Heights Promenade looking north',
    area: 'Brooklyn — Brooklyn Heights',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Brooklyn_Heights_Promenade_NY1.jpg/1280px-Brooklyn_Heights_Promenade_NY1.jpg',
    attribution: 'Photo by Acroterion, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Brooklyn_Heights_Promenade_NY1.jpg',
    lat: 40.696583,
    lng: -73.997811,
    note: 'Taken 21 July 2017; Manhattan skyline and Brooklyn Bridge. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'astoria-queens-real',
    title: 'Astoria Park panorama — Triborough and Hell Gate bridges',
    area: 'Queens — Astoria',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Astoria_Park_Panorama_of_Triborough_and_Hell%27s_Gate_Bridges.jpg/1280px-Astoria_Park_Panorama_of_Triborough_and_Hell%27s_Gate_Bridges.jpg',
    attribution: 'Photo by onefivefour, CC BY-SA 2.0, via Wikimedia Commons',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Astoria_Park_Panorama_of_Triborough_and_Hell's_Gate_Bridges.jpg",
    lat: 40.780556,
    lng: -73.922222,
    note: 'Taken 25 April 2009. Very wide panorama (1280x390 rendition). ShareAlike: adaptations must be CC BY-SA 2.0 or compatible.',
  },
  {
    id: 'st-george-ferry-terminal-real',
    title: 'St. George Ferry Terminal from the ferry, Staten Island',
    area: 'Staten Island — St. George',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/St._George_Ferry_Terminal%2C_Staten_Island%2C_New_York_City%2C_20231002_1621_1749.jpg/1280px-St._George_Ferry_Terminal%2C_Staten_Island%2C_New_York_City%2C_20231002_1621_1749.jpg',
    attribution: 'Photo by Jakub Hałun, CC BY 4.0, via Wikimedia Commons',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:St._George_Ferry_Terminal%2C_Staten_Island%2C_New_York_City%2C_20231002_1621_1749.jpg',
    lat: 40.645925,
    lng: -74.066976,
    note: 'Taken 2 October 2023, view from the Staten Island Ferry. Coordinates are the Commons-recorded camera position on the water approaching the terminal.',
  },
  {
    id: 'verrazzano-bridge-real',
    title: 'Verrazzano-Narrows Bridge from the Staten Island Ferry',
    area: 'Staten Island — The Narrows',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/View_of_Verrazzano-Narrows_Bridge_from_Staten_Island_Ferry%2C_New_York_City%2C_20231002_1614_1741.jpg/1280px-View_of_Verrazzano-Narrows_Bridge_from_Staten_Island_Ferry%2C_New_York_City%2C_20231002_1614_1741.jpg',
    attribution: 'Photo by Jakub Hałun, CC BY 4.0, via Wikimedia Commons',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:View_of_Verrazzano-Narrows_Bridge_from_Staten_Island_Ferry%2C_New_York_City%2C_20231002_1614_1741.jpg',
    lat: 40.675440,
    lng: -74.043235,
    note: 'Taken 2 October 2023 from the Staten Island Ferry; orange ferry at right. Coordinates are the Commons-recorded camera position on the water, not the bridge centre. Bridge connects Staten Island and Brooklyn.',
  },
  {
    id: 'snug-harbor-greenhouse-real',
    title: 'Snug Harbor Cultural Center greenhouse, Staten Island',
    area: 'Staten Island — Snug Harbor',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/20171014-Snug_Harbor_Cultural_Center_and_Botanical_Garden_-_greenhouse.jpg/1280px-20171014-Snug_Harbor_Cultural_Center_and_Botanical_Garden_-_greenhouse.jpg',
    attribution: 'Photo by Aude, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:20171014-Snug_Harbor_Cultural_Center_and_Botanical_Garden_-_greenhouse.jpg',
    lat: null,
    lng: null,
    note: 'Taken 14 October 2017. Commons records no coordinates, so lat/lng are UNKNOWN (null). ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'brooklyn-bridge-real',
    title: 'Brooklyn Bridge roadway and cables toward Manhattan',
    area: 'Brooklyn — Brooklyn Bridge',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Brooklyn_Bridge_August_2017.jpg/1280px-Brooklyn_Bridge_August_2017.jpg',
    attribution: 'Photo by Arild Vågen, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Brooklyn_Bridge_August_2017.jpg',
    lat: null,
    lng: null,
    note: 'Taken 15 August 2017 on the bridge deck looking toward Manhattan. Commons records no coordinates. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'george-washington-bridge-real',
    title: 'George Washington Bridge over the Hudson River',
    area: 'Manhattan — Washington Heights / Hudson River',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/George_Washington_Bridge_001.JPG/1280px-George_Washington_Bridge_001.JPG',
    attribution: 'Photo by Gryffindor, CC BY-SA 3.0, via Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:George_Washington_Bridge_001.JPG',
    lat: null,
    lng: null,
    note: 'Dated 2010 in Commons metadata. Aerial-style view of the bridge crossing the Hudson between Manhattan and New Jersey. Commons records no coordinates. ShareAlike: adaptations must be CC BY-SA 3.0 or compatible.',
  },
  {
    id: 'harlem-river-lift-bridge-real',
    title: 'Harlem River lift span of the Triborough Bridge complex',
    area: 'Bronx — Harlem River',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Triborough_lift_bridge_NY1.jpg/1280px-Triborough_lift_bridge_NY1.jpg',
    attribution: 'Photo by Acroterion, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Triborough_lift_bridge_NY1.jpg',
    lat: 40.795222,
    lng: -73.927972,
    note: 'Taken 21 July 2017, seen from the south. Water + bridge pin: the Harlem River between the Bronx and Manhattan/Randalls Island. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'grand-concourse-bronx-real',
    title: 'Grand Concourse at McClellan Street, Bronx',
    area: 'Bronx — Grand Concourse',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Grand_Concourse_2007-11.jpg/1280px-Grand_Concourse_2007-11.jpg',
    attribution: 'Photo by MMZach, CC BY-SA 3.0, via Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Grand_Concourse_2007-11.jpg',
    lat: null,
    lng: null,
    note: 'Taken 1 November 2007, looking northeast at Grand Concourse and McClellan Street. Street pin. Commons records no coordinates. ShareAlike: adaptations must be CC BY-SA 3.0 or compatible.',
  },
  {
    id: 'flushing-meadows-unisphere-real',
    title: 'The Unisphere, Flushing Meadows Corona Park, Queens',
    area: 'Queens — Flushing Meadows',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Flushing_Meadows_Corona_Park_Unisphere_002.jpg/1280px-Flushing_Meadows_Corona_Park_Unisphere_002.jpg',
    attribution: 'Photo by Kidfly182, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Flushing_Meadows_Corona_Park_Unisphere_002.jpg',
    lat: 40.747558,
    lng: -73.845392,
    note: 'Taken 27 August 2021. Close view of the Unisphere globe built for the 1964 Worlds Fair. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'coney-island-wonder-wheel-real',
    title: 'Wonder Wheel, Coney Island, Brooklyn',
    area: 'Brooklyn — Coney Island',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Wonder_Wheel_off-season_1.jpg/1280px-Wonder_Wheel_off-season_1.jpg',
    attribution: 'Photo by Rhododendrites, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Wonder_Wheel_off-season_1.jpg',
    lat: 40.573259,
    lng: -73.979244,
    note: 'Taken 2 January 2016 (off-season). ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'prospect-park-boathouse-real',
    title: 'Prospect Park boathouse on the lake, Brooklyn',
    area: 'Brooklyn — Prospect Park',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Prospect_Park_boathouse_%2861446p%29.jpg/1280px-Prospect_Park_boathouse_%2861446p%29.jpg',
    attribution: 'Photo by Rhododendrites, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Prospect_Park_boathouse_(61446p).jpg',
    lat: 40.669175,
    lng: -73.968123,
    note: 'Taken 6 October 2020. Wide panorama rendition. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'statue-of-liberty-battery-park-real',
    title: 'Statue of Liberty seen from Battery Park, Manhattan',
    area: 'Manhattan — Battery Park / New York Harbor',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Statue_of_liberty._View_from_Battery_Park.jpg/1280px-Statue_of_liberty._View_from_Battery_Park.jpg',
    attribution: 'Photo by Tiraspolsky, CC BY 4.0, via Wikimedia Commons',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Statue_of_liberty._View_from_Battery_Park.jpg',
    lat: null,
    lng: null,
    note: 'Dated 10 October 2015. Distant harbour view from Battery Park; the statue is small in frame, labelled honestly. Commons records no coordinates.',
  },
  {
    id: 'roosevelt-island-tram-real',
    title: 'Roosevelt Island Tramway cabin over the East River',
    area: 'Manhattan — Roosevelt Island Tramway',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/2024-11-18-_Roosevelt_Island_Tramway-0602.jpg/1280px-2024-11-18-_Roosevelt_Island_Tramway-0602.jpg',
    attribution: 'Photo by Superbass, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:2024-11-18-_Roosevelt_Island_Tramway-0602.jpg',
    lat: null,
    lng: null,
    note: 'Taken 18 November 2024. Commons records no coordinates. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
  {
    id: 'hudson-river-clinton-cove-real',
    title: 'Hudson River (North River) from Clinton Cove, Hudson River Park',
    area: 'Manhattan — Hudson River Park',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/View_of_the_North_River_from_the_Clinton_Cove_at_Hudson_River_Park_04.jpg/1280px-View_of_the_North_River_from_the_Clinton_Cove_at_Hudson_River_Park_04.jpg',
    attribution: 'Photo by Kritzolina, CC BY-SA 4.0, via Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:View_of_the_North_River_from_the_Clinton_Cove_at_Hudson_River_Park_04.jpg',
    lat: null,
    lng: null,
    note: 'Taken 10 March 2025. Water pin looking across the Hudson. Commons records no coordinates. ShareAlike: adaptations must be CC BY-SA 4.0 or compatible.',
  },
];

export const REAL_PHOTO_CREDITS_DOC = 'docs/REAL-PHOTO-CREDITS.md';

export function realPhotosByArea(area: string): RealPhoto[] {
  return REAL_PHOTO_PACK.filter((p) => p.area === area);
}
