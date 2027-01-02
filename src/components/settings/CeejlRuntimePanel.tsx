import { useState } from 'react';

/* C/E/J/L runtime panel (Jan 1, 2027): real calls into
 * an-ceejl-runtime-consumers, itself dynamically imported on
 * first tap so C/E/J/L modules stay out of the entry chunk.
 * Empty input = honest NO_DATA from the consumer, never a
 * fabricated record. Grants/RQ5/keys untouched; execution
 * DISABLED. */
const btn = {
  minHeight: 56, width: '100%', textAlign: 'left' as const,
  fontSize: 17, fontWeight: 800, margin: '6px 0',
};
const area = { width: '100%', minHeight: 72, fontSize: 15 };
const field = { width: '100%', minHeight: 48, fontSize: 16 };

function parseJson(text: string): { value: unknown; error: string | null } {
  if (!text.trim()) return { value: null, error: null };
  try { return { value: JSON.parse(text), error: null }; }
  catch { return { value: null, error: 'input is not valid JSON — NO_DATA' }; }
}

export default function CeejlRuntimePanel() {
  const [result, setResult] = useState<string>(
    'NO_DATA — nothing run yet. Tap a lane; empty input stays NO_DATA.');
  const [geo, setGeo] = useState('');
  const [records, setRecords] = useState('');
  const [capability, setCapability] = useState('');
  const [coverage, setCoverage] = useState('');
  const [candidates, setCandidates] = useState('');
  const [kind, setKind] = useState('rss-atom');
  const [payload, setPayload] = useState('');
  const [attribution, setAttribution] = useState('');
  const [licence, setLicence] = useState('UNKNOWN');

  const show = (label: string, value: unknown) =>
    setResult(`${label}\n${JSON.stringify(value, null, 2)}`);
  const run = async (fn: () => Promise<unknown>) => {
    setResult('loading lane module…');
    try { show('result', await fn()); }
    catch { setResult('NO_DATA — lane module failed to load'); }
  };
  const consumers = () => import('../../an-ceejl-runtime-consumers');

  return (
    <section aria-label="C E J L runtime consumers"
      style={{ border: '1px solid #00c2ff', borderRadius: 12,
        padding: 12, margin: '12px 0' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 20 }}>
        ⚙️ C/E/J/L Runtime Consumers
      </h3>
      <p style={{ fontSize: 15 }}>
        Real validator / parser / selector calls, loaded only on tap.
        No records supplied = NO_DATA. Fallback grants stay
        owner-gated; execution DISABLED.
      </p>

      <button type="button" style={btn} onClick={() => void run(async () =>
        (await consumers()).runCeejlRuntimeCheck())}>
        Run all four lane validators
      </button>

      <h4>C — geo entity globe gate (JSON entity, optional)</h4>
      <textarea aria-label="Geo entity JSON" style={area} value={geo}
        onChange={(e) => setGeo(e.target.value)}
        placeholder='{"id":"city:us-ny-new-york-city",…} — empty = NO_DATA' />
      <button type="button" style={btn} onClick={() => void run(async () => {
        const p = parseJson(geo);
        if (p.error) return { state: 'NO_DATA', label: p.error };
        return (await consumers()).evaluateGeoEntity(
          p.value as never, undefined, Date.now());
      })}>
        Evaluate geo entity (no stage records = catalog only)
      </button>

      <h4>E — source records (JSON array, optional)</h4>
      <textarea aria-label="Source records JSON" style={area} value={records}
        onChange={(e) => setRecords(e.target.value)}
        placeholder="[] — empty = NO_DATA (registry seeds zero rows)" />
      <button type="button" style={btn} onClick={() => void run(async () => {
        const p = parseJson(records);
        if (p.error) return { state: 'NO_DATA', label: p.error };
        return (await consumers()).evaluateSourceRecords(
          (Array.isArray(p.value) ? p.value : null) as never, Date.now());
      })}>
        Validate source records
      </button>

      <h4>J — fallback selection (proposal only)</h4>
      <input aria-label="Capability" style={field} value={capability}
        onChange={(e) => setCapability(e.target.value)}
        placeholder="capability, e.g. weather.current" />
      <input aria-label="Coverage key" style={field} value={coverage}
        onChange={(e) => setCoverage(e.target.value)}
        placeholder="coverage key, e.g. geo:US-OH" />
      <textarea aria-label="Fallback candidates JSON" style={area}
        value={candidates} onChange={(e) => setCandidates(e.target.value)}
        placeholder="candidates JSON array — empty = NO_DATA outcome" />
      <button type="button" style={btn} onClick={() => void run(async () => {
        const p = parseJson(candidates);
        if (p.error) return { state: 'NO_DATA', label: p.error };
        const req = capability.trim() && coverage.trim() ? {
          capability: capability.trim(), coverageKey: coverage.trim(),
          licenceClass: 'OPEN_ATTRIBUTION' as const,
          freshnessClass: 'NEAR_LIVE' as const, kind: 'data' as const,
        } : null;
        return (await consumers()).runFallbackSelection(req,
          (Array.isArray(p.value) ? p.value : []) as never);
      })}>
        Select compatible fallback (grants owner-gated)
      </button>

      <h4>L — payload parser</h4>
      <select aria-label="Payload kind" style={field} value={kind}
        onChange={(e) => setKind(e.target.value)}>
        {['rss-atom', 'geojson', 'ogc-capabilities', 'csv',
          'json-dataset', 'gtfs-rt-json', 'stac', 'hls'].map((k) => (
          <option key={k} value={k}>{k}</option>))}
      </select>
      <textarea aria-label="Payload text" style={area} value={payload}
        onChange={(e) => setPayload(e.target.value)}
        placeholder="paste payload — empty = NO_DATA" />
      <select aria-label="Licence class" style={field} value={licence}
        onChange={(e) => setLicence(e.target.value)}>
        {['UNKNOWN', 'PUBLIC_DOMAIN', 'OPEN_ATTRIBUTION',
          'OPEN_SHAREALIKE', 'PROVIDER_TERMS', 'OWNER_OWNED'].map((k) => (
          <option key={k} value={k}>{k}</option>))}
      </select>
      <input aria-label="Attribution" style={field} value={attribution}
        onChange={(e) => setAttribution(e.target.value)}
        placeholder="attribution (required before display)" />
      <button type="button" style={btn} onClick={() => void run(async () =>
        (await consumers()).parseRuntimePayload(kind as never, payload, {
          source: { licence: licence as never, attribution },
          nowMs: Date.now(),
        }))}>
        Parse payload (display blocked until licence declared)
      </button>

      <pre aria-live="polite" style={{ whiteSpace: 'pre-wrap',
        overflowX: 'auto', fontSize: 13 }}>{result}</pre>
    </section>
  );
}
