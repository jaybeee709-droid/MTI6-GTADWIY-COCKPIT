/* Town Media — real photos/videos/articles, source on every row.
 * Links out only, no scraping/rehosting; empty=NO_DATA, never
 * invented. Keyless rows are URL-ready (not fetched=not CONNECTED);
 * YouTube/news API keys owner-tap. No profiling/tracking. */
import type{ApproachPlace}from'./town-approach';
export type MediaCategory='PHOTOS'|'VIDEOS'|'ARTICLES'|'NEWS'|'SOCIAL'|'OFFICIAL';
type Auth='KEYLESS'|'KEY_OWNER_TAP'|'LINK_OUT';
/* [id,label,category,auth,official,attribution,url-template] */
const T:[string,string,MediaCategory,Auth,boolean,string,string][]=[
['wikimedia-commons','Commons photos','PHOTOS','KEYLESS',false,'CC license+author','https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggscoord={lat}|{lon}&ggsradius=10000&ggslimit=12&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*'],
['wikipedia-image','Wikipedia photo','PHOTOS','KEYLESS',false,'Wikipedia / Wikimedia','https://en.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord={lat}|{lon}&ggsradius=10000&ggslimit=8&prop=pageimages&piprop=thumbnail&format=json&origin=*'],
['openverse','Openverse photos','PHOTOS','KEYLESS',false,'CC license','https://api.openverse.org/v1/images/?q={n}&page_size=12'],
['panoramax','Panoramax street','PHOTOS','KEYLESS',false,'CC BY-SA','https://api.panoramax.xyz/api/search?bbox={bbox}&limit=12'],
['nasa-images','NASA imagery','PHOTOS','KEYLESS',true,'NASA','https://images-api.nasa.gov/search?q={n}&media_type=image'],
['youtube-search','YouTube videos','VIDEOS','LINK_OUT',false,'YouTube','https://www.youtube.com/results?search_query={q}'],
['youtube-api','YouTube Data API','VIDEOS','KEY_OWNER_TAP',true,'YouTube','https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q={q}&maxResults=12'],
['archive-video','Archive video','VIDEOS','KEYLESS',false,'Archive/uploaders','https://archive.org/advancedsearch.php?q={n}+AND+mediatype:movies&fl[]=identifier,title&rows=12&output=json'],
['nasa-video','NASA video','VIDEOS','KEYLESS',true,'NASA','https://images-api.nasa.gov/search?q={n}&media_type=video'],
['wikipedia','Wikipedia','ARTICLES','KEYLESS',false,'Wikipedia (CC BY-SA)','https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord={lat}|{lon}&gsradius=10000&gslimit=12&format=json&origin=*'],
['wikidata','Wikidata','ARTICLES','KEYLESS',false,'Wikidata (CC0)','https://www.wikidata.org/w/api.php?action=wbsearchentities&search={n}&language=en&format=json&origin=*'],
['semantic-scholar','Papers','ARTICLES','KEYLESS',false,'Semantic Scholar','https://api.semanticscholar.org/graph/v1/paper/search?query={n}&limit=8'],
['gdelt','GDELT news','NEWS','KEYLESS',false,'GDELT/publishers','https://api.gdeltproject.org/api/v2/doc/doc?query={n}&mode=artlist&maxrecords=15&format=json&sort=datedesc'],
['guardian','Guardian news','NEWS','KEY_OWNER_TAP',true,'The Guardian','https://content.guardianapis.com/search?q={n}&page-size=12'],
['nyt','NYT news','NEWS','KEY_OWNER_TAP',true,'New York Times','https://api.nytimes.com/svc/search/v2/articlesearch.json?q={n}'],
['bluesky','Bluesky posts','SOCIAL','LINK_OUT',false,'Bluesky','https://bsky.app/search?q={n}'],
['mastodon','Mastodon hashtag','SOCIAL','KEYLESS',false,'Mastodon','https://mastodon.social/api/v1/timelines/tag/{tag}?limit=12'],
['hackernews','HN mentions','SOCIAL','KEYLESS',false,'Hacker News','https://hn.algolia.com/api/v1/search?query={n}&hitsPerPage=12']];
export const MEDIA_CATEGORIES:MediaCategory[]=['PHOTOS','VIDEOS','ARTICLES','NEWS','SOCIAL','OFFICIAL'];
export interface MediaRow{id:string;label:string;category:MediaCategory;source:string;auth:Auth;official:boolean;attribution:string;url:string;truth:'KEYLESS'|'KEY_REQUIRED'|'LINK_OUT'}
export function townMedia(p:ApproachPlace):MediaRow[]{
 const v:Record<string,string>={lat:String(p.lat),lon:String(p.lon),
  n:encodeURIComponent(p.name),tag:encodeURIComponent(p.name.replace(/[^A-Za-z0-9]/g,'')),
  q:encodeURIComponent([p.name,p.admin1,p.country].filter(Boolean).join(', ')),
  bbox:`${p.lon-0.05},${p.lat-0.05},${p.lon+0.05},${p.lat+0.05}`};
 return T.map(([id,label,category,auth,official,attribution,t])=>({id,label,category,
  source:label,auth,official,attribution,
  url:t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??''),
  truth:auth==='KEYLESS'?'KEYLESS':auth==='KEY_OWNER_TAP'?'KEY_REQUIRED':'LINK_OUT'}));}
export const mediaByCategory=(p:ApproachPlace)=>MEDIA_CATEGORIES
 .map(c=>({category:c,rows:townMedia(p).filter(r=>r.category===c)}))
 .filter(g=>g.rows.length>0);
export const TOWN_MEDIA_RULES=['real media only, source named','links out, no scraping/rehosting','empty = NO_DATA','license+author shown','social public only, no tracking','API keys owner-tap'] as const;
