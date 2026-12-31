// Dispatcher Radio (Lane C 2026-12-30, base 57df5d8): per-place public
// agency scanner catalog, link-out play model, encrypted/private never,
// keyed/paid/credentialed faded inert, counts parts=sum. Plain node.
import * as D from '../src/dispatcher-radio.ts';
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', n); };
const row = (id) => D.DISPATCHER_RADIO_ROWS.find((r) => r.id === id);

check('canExecute false', D.DISPATCHER_RADIO_CAN_EXECUTE === false);
check('embedded playback false', D.DISPATCHER_RADIO_EMBEDDED_PLAYBACK === false);
check('base pinned', D.DISPATCHER_RADIO_BASE === '57df5d8');
check('self-problems empty', D.dispatcherRadioProblems().length === 0);
check('6 categories in order',
  JSON.stringify(D.DISPATCHER_RADIO.map((c) => c.id)) ===
  JSON.stringify(['transit', 'fire-ems', 'police', 'aviation-atc', 'rail', 'marine']));
check('no whole-world claims', D.DISPATCHER_RADIO.every((c) => c.wholeWorldDone === false));
check('unique ids', new Set(D.DISPATCHER_RADIO_ROWS.map((r) => r.id)).size === D.DISPATCHER_RADIO_ROWS.length);
check('every row place/jurisdiction/licence/legality/delay/evidence',
  D.DISPATCHER_RADIO_ROWS.every((r) => r.place && r.jurisdiction && r.licenceTerms && r.legalityNote && r.delayNote && r.evidence));
check('no raw stream URLs pinned',
  D.DISPATCHER_RADIO_ROWS.every((r) => !r.pageUrl || !/\.(mp3|m3u8?|pls|aac|ogg)(\?|$)/i.test(r.pageUrl)));

/* Transit honesty: MTA ops = gap, transit police = catalog verify. */
check('MTA train dispatch GAP inert', row('mta-nyct-train-dispatch')?.status === 'GAP'
  && D.dispatcherRadioTap(row('mta-nyct-train-dispatch')).inert);
check('MTA bus dispatch GAP', row('mta-bus-dispatch')?.status === 'GAP');
check('NYPD Transit catalog mixed-verify', row('nypd-transit-bureau')?.status === 'CATALOG'
  && row('nypd-transit-bureau')?.encryption === 'MIXED_PER_CHANNEL_VERIFY');
check('MTA Police catalog, encrypted talkgroups never',
  /encrypted/i.test(row('mta-police-metro25')?.legalityNote ?? ''));

/* Fire/EMS + police encryption wall. */
check('FDNY all boroughs link-out volunteer not official',
  row('fdny-all-boroughs')?.status === 'LINK_OUT'
  && row('fdny-all-boroughs')?.officialness === 'PUBLIC_VOLUNTEER_FEED');
check('PulsePoint agency-integrated, NYC not claimed',
  row('pulsepoint-fire-ems')?.officialness === 'AGENCY_INTEGRATED'
  && /NYC coverage NOT claimed/.test(row('pulsepoint-fire-ems')?.licenceTerms ?? ''));
check('EMS-hospital BLOCKED_NEVER', row('ems-hospital-medical')?.status === 'BLOCKED_NEVER');
check('NYPD Citywide 1 link-out unencrypted', row('nypd-citywide-1')?.status === 'LINK_OUT'
  && row('nypd-citywide-1')?.encryption === 'UNENCRYPTED_PUBLIC'
  && /Local Law 46/.test(row('nypd-citywide-1')?.legalityNote ?? ''));
check('NYPD precinct BLOCKED_NEVER inert no tap', row('nypd-precinct-dispatch')?.status === 'BLOCKED_NEVER'
  && D.dispatcherRadioTap(row('nypd-precinct-dispatch')).url === null);
check('NYPD press access FADED credentialed 30-min', row('nypd-press-encrypted-access')?.status === 'FADED'
  && row('nypd-press-encrypted-access')?.access === 'credentialed'
  && /30-minute/.test(row('nypd-press-encrypted-access')?.delayNote ?? ''));
check('Broadcastify law routine-dispatch-only TOS',
  /routine dispatch\/special events ONLY/.test(row('broadcastify-law-dispatch')?.licenceTerms ?? ''));
check('UK police+fire Airwave BLOCKED_NEVER WTA noted',
  ['uk-police-airwave', 'uk-fire-ambulance-airwave'].every((id) =>
    row(id)?.status === 'BLOCKED_NEVER' && /Wireless Telegraphy Act/.test(row(id)?.legalityNote ?? '')));

/* Aviation terms: link page, never embed stream. */
check('LiveATC JFK link-out, no-embed terms',
  row('liveatc-jfk')?.status === 'LINK_OUT'
  && /NO embedding stream URLs/.test(row('liveatc-jfk')?.licenceTerms ?? '')
  && D.dispatcherRadioTap(row('liveatc-jfk')).action === 'OPEN_PAGE_AND_PLAY_THERE');
check('UK ATC GAP no tap', row('uk-atc-stream')?.status === 'GAP'
  && D.dispatcherRadioTap(row('uk-atc-stream')).inert);
check('paid ATC FADED inert tap-queue', row('paid-atc-app')?.status === 'FADED'
  && row('paid-atc-app')?.tapQueue && D.dispatcherRadioTap(row('paid-atc-app')).inert);

/* Rail + marine. */
check('rail volunteer link-outs', ['railroadradio-bnsf-centralia', 'railroadradio-calgary']
  .every((id) => row(id)?.status === 'LINK_OUT' && row(id)?.officialness === 'PUBLIC_VOLUNTEER_FEED'));
check('Amtrak NEC official stream GAP', row('amtrak-nec-dispatch')?.status === 'GAP');
check('NYC marine link-out', row('marine-nyc-nj-broadcastify')?.status === 'LINK_OUT');
check('USCG 16/22A official info not sold as audio',
  row('uscg-vhf-16-22a')?.officialness === 'OFFICIAL_AGENCY_PAGE'
  && /not an audio stream/.test(row('uscg-vhf-16-22a')?.licenceTerms ?? ''));
check('USCG-only channels BLOCKED_NEVER', row('uscg-only-channels')?.status === 'BLOCKED_NEVER');
check('NOAA KWO35 relay honesty', /not an official NWS player/.test(row('noaa-kwo35-nyc')?.licenceTerms ?? ''));

/* Faded = paid/credentialed only, inert, tap queue. */
check('all FADED inert+queued+not free', D.DISPATCHER_RADIO_ROWS
  .filter((r) => r.status === 'FADED')
  .every((r) => r.tapQueue && r.access !== 'free-public' && D.dispatcherRadioTap(r).inert));
check('premium price/delay honesty', /\$15\/6mo, \$30\/yr/.test(row('broadcastify-premium-archives')?.licenceTerms ?? '')
  && /never unlocks encrypted/.test(row('broadcastify-premium-archives')?.legalityNote ?? ''));
check('playable rows free+unencrypted-or-mixed', D.DISPATCHER_RADIO_ROWS
  .filter((r) => r.status === 'LINK_OUT' || r.status === 'CATALOG')
  .every((r) => r.access === 'free-public' && r.encryption !== 'ENCRYPTED_NEVER'));

/* Per-place lookup + counts parts=sum. */
check('NYC place lookup finds transit+FDNY+NYPD+marine',
  ['nypd-transit-bureau', 'fdny-all-boroughs', 'nypd-citywide-1', 'marine-nyc-nj-broadcastify']
    .every((id) => D.dispatcherRadioForPlace('New York').some((r) => r.id === id)));
check('empty place query = []', D.dispatcherRadioForPlace('  ').length === 0);
check('unknown category null', D.dispatcherRadioCategory('nope') === null);
const counts = D.dispatcherRadioCounts();
check('totals sum to rows',
  counts.totals.LINK_OUT + counts.totals.CATALOG + counts.totals.FADED
  + counts.totals.GAP + counts.totals.BLOCKED_NEVER === counts.rows);
check('per-category parts=sum', counts.perCategory.every((p) =>
  p.LINK_OUT + p.CATALOG + p.FADED + p.GAP + p.BLOCKED_NEVER === p.total));
check('category totals sum to rows',
  counts.perCategory.reduce((a, p) => a + p.total, 0) === counts.rows);
check('every category has gap-or-blocked honesty row', D.DISPATCHER_RADIO
  .every((c) => c.rows.some((r) => r.status === 'GAP' || r.status === 'BLOCKED_NEVER')));
console.log(`dispatcher-radio: ${pass} pass, ${fail} fail; counts`, JSON.stringify(counts));
process.exit(fail ? 1 : 0);
