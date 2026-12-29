/* Research Dec 28-29 lane C security: fixture-only (no network,
 * no esbuild — Node type-stripping imports the registry .ts).
 * All 7 actions, absent=null (reported 0 stays 0), alert-only
 * authority, 429/402 hard stop (one call), validation before
 * upstream, hibp.range prefix-only rejection, warnings
 * count/labels derived, CONFIGURED_UNTESTED, execution off. */
import { handleResearch2928SecurityLeg, RESEARCH2928_SECURITY_ACTIONS,
  research2928SecurityCanExecute }
  from '../netlify/functions/mti6-proxy-research2928-security.mjs';
import * as reg from '../src/research2928-security.ts';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const resp = (status, body, isText = false) => ({ ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  json: async () => body, text: async () => isText ? body : JSON.stringify(body) });
function fixture(status, body, isText = false) { const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body, isText); };
  fn.calls = calls; return fn; }
const body = async (r) => r.json();

{ const f = fixture(200, '# Carpathian\n# licence\n203.0.113.7\n198.51.100.9\nnot-an-ip\n', true);
  const b = await body(await handleResearch2928SecurityLeg('carpathian.threats', { kind: 'ip', limit: 1 }, f));
  check('carpathian ip bounded sample, CC BY attribution+link, alert-only',
    b.data.count === 1 && b.data.reportedTotal === 2 && b.data.rows[0] === '203.0.113.7'
    && /CC BY 4.0/.test(b.data.licence) && /carpathian\.ai\/threat-intelligence/.test(b.data.attribution)
    && b.data.authority === 'ALERT_ONLY_NEVER_SOLE_BLOCK' && b.data.execution === 'DISABLED'
    && f.calls[0].url === 'https://api.carpathian.ai/public/threat-intel/blocklist.txt');
  const g = fixture(200, 'path,count\n/wp-login.php,10\n/.env,5\n', true);
  const gb = await body(await handleResearch2928SecurityLeg('carpathian.threats', { kind: 'path' }, g));
  check('carpathian path csv first column, header skipped',
    gb.data.reportedTotal === 2 && gb.data.rows[1] === '/.env'
    && g.calls[0].url.endsWith('/paths.csv')); }

{ const f = fixture(200,
    '# Scam Blocklist\n0.0.0.0 scam-example.com\n0.0.0.0 www.scam-example.com\n0.0.0.0 other-bad.example\n', true);
  const b = await body(await handleResearch2928SecurityLeg('scamblocklist.check', { domain: 'Scam-Example.com' }, f));
  check('scamblocklist exact listed warn, MIT, raw hosts URL verified shape',
    b.data.verdict === 'LISTED_WARN' && b.data.exactListed === true && b.data.listedTotal === 3
    && b.data.licence === 'MIT'
    && f.calls[0].url === 'https://raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt');
  const g = fixture(200, '0.0.0.0 scam-example.com\n', true);
  const gb = await body(await handleResearch2928SecurityLeg('scamblocklist.check', { domain: 'clean-example.org' }, g));
  check('scamblocklist not-listed never claims safe',
    gb.data.verdict === 'NOT_LISTED' && /never proof/.test(gb.data.note)); }

{ const f = fixture(200, '# File: Malware\n# Domains: 2\nbad-malware.example #note\nsecond-bad.example\n', true);
  const b = await body(await handleResearch2928SecurityLeg('shadowwhisperer.check',
    { domain: 'bad-malware.example', category: 'malware' }, f));
  check('shadowwhisperer malware listed, Unlicense, Lists/Malware raw URL',
    b.data.verdict === 'LISTED_WARN' && /Unlicense/.test(b.data.licence)
    && f.calls[0].url === 'https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Malware');
  const badF = fixture(200, '', true);
  const bad = await handleResearch2928SecurityLeg('shadowwhisperer.check',
    { domain: 'x.example', category: 'ads' }, badF);
  check('shadowwhisperer non-scam/malware category refused before upstream',
    bad.status === 400 && badF.calls.length === 0); }

{ const f = fixture(200, { status: 'OK', total: 1, data: [
    { cve: 'CVE-2021-44228', epss: '0.99999', percentile: '1.00000', date: '2026-12-28' }] });
  const b = await body(await handleResearch2928SecurityLeg('epss.score',
    { cves: ['CVE-2021-44228', 'CVE-2026-00001'] }, f));
  check('epss string scores parsed, unscored absent never 0, probability!=exploited + KEV pairing',
    b.data.rows[0].epss === 0.99999 && b.data.unscored[0] === 'CVE-2026-00001'
    && /PROBABILITY/.test(b.data.note) && /KEV/.test(b.data.note)
    && f.calls[0].url.startsWith('https://api.first.org/data/v1/epss?cve=CVE-2021-44228')); }

{ const f = fixture(200, { vulns: [{ id: 'GHSA-xxxx', summary: 'Bad thing',
    aliases: ['CVE-2026-00002'], published: '2026-01-01T00:00:00Z',
    database_specific: { severity: 'HIGH' },
    affected: [{ ranges: [{ events: [{ introduced: '0' }, { fixed: '1.2.4' }] }] }],
    references: [{ url: 'https://example.org/advisory' }, { url: 'http://insecure.example/x' }] }] });
  const b = await body(await handleResearch2928SecurityLeg('osv.query',
    { name: 'lodash', ecosystem: 'npm', version: '4.17.15' }, f));
  check('osv POST body, fixed version kept, http ref dropped, details dropped',
    b.data.rows[0].fixedVersions[0] === '1.2.4' && b.data.rows[0].references.length === 1
    && !('details' in b.data.rows[0]) && f.calls[0].init.method === 'POST'
    && JSON.parse(f.calls[0].init.body).package.ecosystem === 'npm'
    && f.calls[0].url === 'https://api.osv.dev/v1/query');
  const g = fixture(200, {});
  const gb = await body(await handleResearch2928SecurityLeg('osv.query',
    { name: 'lodash', ecosystem: 'npm', version: '4.17.21' }, g));
  check('osv clean {} = NO_DATA, never proof safe',
    gb.data.state === 'NO_DATA' && gb.data.reportedTotal === 0 && /not proof/.test(gb.data.note)); }

{ const f = fixture(200, [{ Name: 'Adobe', Title: 'Adobe', Domain: 'adobe.com',
    BreachDate: '2013-10-04', AddedDate: '2013-12-04T00:00:00Z', PwnCount: 0,
    DataClasses: ['Email addresses'], IsVerified: true, Description: '<p>html dropped</p>' }]);
  const b = await body(await handleResearch2928SecurityLeg('hibp.breaches', { domain: 'adobe.com', limit: 5 }, f));
  check('hibp breaches bounded, reported pwnCount 0 real, absent flags null, description dropped',
    b.data.rows[0].pwnCount === 0 && b.data.rows[0].isSpamList === null
    && !('description' in b.data.rows[0])
    && f.calls[0].url === 'https://haveibeenpwned.com/api/v3/breaches?domain=adobe.com'); }

{ const suffix = 'A'.repeat(35), pad = 'B'.repeat(35);
  const f = fixture(200, `${suffix}:1234\n${pad}:0\n`, true);
  const b = await body(await handleResearch2928SecurityLeg('hibp.range', { prefix: '5baa6' }, f));
  check('hibp range prefix uppercased, suffix+count rows, padding count 0 kept, Add-Padding sent',
    b.data.prefix === '5BAA6' && b.data.rows[0].count === 1234 && b.data.rows[1].count === 0
    && f.calls[0].url === 'https://api.pwnedpasswords.com/range/5BAA6'
    && f.calls[0].init.headers['Add-Padding'] === 'true');
  for (const payload of [{ prefix: '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8' },
      { password: 'hunter2' }, { hash: '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8' },
      { prefix: '5BAA' }, { prefix: 'ZZZZZ' }, { prefix: '5BAA6', suffix }]) {
    const badF = fixture(200, '', true);
    const bad = await handleResearch2928SecurityLeg('hibp.range', payload, badF);
    check(`hibp range rejects ${Object.keys(payload).join('+')} before upstream`,
      bad.status === 400 && badF.calls.length === 0);
  } }

/* hard stops + validation + unknown action */
{ const f = fixture(429, {});
  const r = await handleResearch2928SecurityLeg('epss.score', { cve: 'CVE-2021-44228' }, f);
  check('429 hard stop, exactly one call, no fallback hop',
    r.status === 429 && f.calls.length === 1 && /hard stop/.test(JSON.stringify(await body(r))));
  const q = fixture(402, {});
  const qr = await handleResearch2928SecurityLeg('osv.query',
    { name: 'x', ecosystem: 'npm', version: '1' }, q);
  check('402 quota hard stop, one call', qr.status === 402 && q.calls.length === 1);
  const badF = fixture(200, {});
  const bad = await handleResearch2928SecurityLeg('scamblocklist.check',
    { domain: 'https://evil.example/path' }, badF);
  check('scheme/path domain refused before upstream', bad.status === 400 && badF.calls.length === 0);
  check('unknown action returns null for integrator dispatch fallthrough',
    await handleResearch2928SecurityLeg('nope.nope', {}, fixture(200, {})) === null); }

/* registry + warnings honesty */
{ const counts = reg.research2928WarningCounts();
  check('7 actions, registry CONFIGURED_UNTESTED, problems empty, cannot execute',
    RESEARCH2928_SECURITY_ACTIONS.length === 7
    && reg.RESEARCH2928_SECURITY_LEGS.map((l) => l.action).join() === RESEARCH2928_SECURITY_ACTIONS.join()
    && reg.research2928SecurityProblems().length === 0
    && reg.RESEARCH2928_SECURITY_CAN_EXECUTE === false && research2928SecurityCanExecute() === false
    && reg.RESEARCH2928_SECURITY_LEGS.every((l) => l.state === 'CONFIGURED_UNTESTED' && l.fallback)
    && /email/.test(reg.RESEARCH2928_SECURITY_SKIPPED.map((s) => s.provider).join(' ')));
  const labels = reg.RESEARCH2928_WARNINGS.map((w) => w.id);
  check('warnings derived count 21, categories separate, UNKNOWN kept, key labels present',
    counts.total === 21 && counts.total === reg.RESEARCH2928_WARNINGS.length
    && Object.values(counts.byCategory).reduce((a, n) => a + n, 0) === 21
    && counts.byStatus.UNKNOWN === 1 && counts.bySeverity.CRITICAL >= 5
    && ['cashtab-compromise', 'turbos-wind-down', 'hpp-sunset', 'rise-status-unknown',
      'bitmart-liquidation', 'mining-trojan-fake-nvidia', 'rotterdam-cams-end',
      'inception-mercury-ended', 'deep-hbit-liquidated', 'ftc-charity-impersonation',
      'gate-nft-discontinued', 'kabila-shutdown', 'brasil-bitcoin-hack',
      'save-solend-exploit', 'swerve-swusd-exploit', 'fake-bitget-pypi',
      'google-docs-fake-update', 'cisa-kev-2026-12-28', 'citrix-breach',
      'perceptron-avoid', 'strikebit-unlicensed'].every((id) => labels.includes(id))
    && reg.RESEARCH2928_WARNINGS.every((w) => w.action && w.sourceWindow.includes('2026-12-2')),
    JSON.stringify(counts));
  const kev = reg.RESEARCH2928_WARNINGS.find((w) => w.id === 'cisa-kev-2026-12-28');
  check('KEV warning names all three CVEs + Dec 31 deadline',
    /CVE-2026-152654/.test(kev.detail) && /CVE-2026-139968/.test(kev.detail)
    && /CVE-2026-155261/.test(kev.detail) && kev.deadline === '2026-12-31'); }
console.log(`\nresearch2928-security: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
