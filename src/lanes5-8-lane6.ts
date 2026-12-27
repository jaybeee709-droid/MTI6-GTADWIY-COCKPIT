/* Lane 6 — OpenAlex / Crossref / arXiv (scholarly metadata).
 * Audit: Crossref search already live in live-data-tier4 (not duplicated;
 * here only DOI singleton). OpenAlex 429'd repeatedly in tiers 4-12 and
 * keyless budget is small/shared — it is LAST in the fallback chain and
 * a 429 stops the chain (core RateLimitStop). arXiv: no CORS, 1 req/3s,
 * gateway-owed. Metadata licences: OpenAlex CC0, Crossref facts,
 * arXiv metadata CC0 (e-print licence is author's, not carried). */
import { isRec, str, num, cap, type LaneSource } from './lanes5-8-core';

export const LANE6_SOURCES: LaneSource[] = [
  { id: 'crossref-doi', lane: 6, name: 'Crossref DOI singleton', endpoint: 'https://api.crossref.org/works/', auth: 'optional-mailto', licence: 'Bibliographic facts; abstracts remain publisher/author copyright', fallback: 'arXiv, then OpenAlex, then NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Dated DOI probe; mailto only if owner supplies one' },
  { id: 'arxiv', lane: 6, name: 'arXiv Atom API', endpoint: 'https://export.arxiv.org/api/query', auth: 'none-gateway-ua', licence: 'Metadata CC0; preprints not peer-reviewed, label as such', fallback: 'Crossref, then NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Gateway probe (no CORS), 1 req / 3 s' },
  { id: 'openalex', lane: 6, name: 'OpenAlex works', endpoint: 'https://api.openalex.org/works', auth: 'none', licence: 'Metadata CC0', fallback: 'Crossref/arXiv first; OpenAlex last (429 history)', status: 'NOT_CONNECTED', probeOwed: 'Single dated probe only; 429 = stop, do not re-probe in loop' },
];
/** Fallback order for a topic/DOI lookup. */
export const LANE6_CHAIN = ['crossref-doi', 'arxiv', 'openalex'] as const;

const cleanQ = (q: string) => { const t = q.trim().slice(0, 120); return t || null; };
export function crossrefDoiUrl(doi: string, mailto?: string): string | null {
  const d = doi.trim().replace(/^https?:\/\/doi\.org\//i, '');
  if (!/^10\.\d{4,9}\/\S+$/.test(d)) return null;
  let u = `https://api.crossref.org/works/${encodeURIComponent(d)}`;
  if (mailto && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mailto)) u += `?mailto=${encodeURIComponent(mailto)}`;
  return u;
}
export function parseCrossrefDoi(raw: unknown): { doi: string | null; title: string | null; year: number | null; type: string | null } | null {
  if (!isRec(raw) || !isRec(raw.message)) return null;
  const m = raw.message;
  let year: number | null = null;
  if (isRec(m.published) && Array.isArray(m.published['date-parts'])) {
    const first = (m.published['date-parts'] as unknown[])[0];
    if (Array.isArray(first)) year = num(first[0]);
  }
  return { doi: str(m.DOI), title: Array.isArray(m.title) ? str(m.title[0]) : str(m.title), year, type: str(m.type) };
}
export function openAlexUrl(query: string, perPage = 5): string | null {
  const q = cleanQ(query); if (!q) return null;
  return `https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=${cap(perPage, 25)}&select=id,doi,title,publication_year,cited_by_count,type`;
}
export function parseOpenAlexWorks(raw: unknown): { reportedTotal: number | null; rows: Array<{ doi: string | null; title: string | null; year: number | null; citedBy: number | null }> } | null {
  if (!isRec(raw) || !Array.isArray(raw.results)) return null;
  return {
    reportedTotal: isRec(raw.meta) ? num(raw.meta.count) : null,
    rows: (raw.results as unknown[]).filter(isRec).map((w) => ({
      doi: str(w.doi), title: str(w.title), year: num(w.publication_year), citedBy: num(w.cited_by_count),
    })),
  };
}
export function arxivUrl(query: string, max = 5): string | null {
  const q = cleanQ(query); if (!q) return null;
  return `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(q)}&start=0&max_results=${cap(max, 25)}`;
}
const tag = (xml: string, name: string): string | null => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? m[1].replace(/\s+/g, ' ').trim() || null : null;
};
export function parseArxivAtom(xml: string): Array<{ id: string | null; title: string | null; published: string | null; preprint: true }> | null {
  if (!xml.includes('<feed')) return null;
  return xml.split('<entry>').slice(1).map((e) => ({
    id: tag(e, 'id'), title: tag(e, 'title'), published: tag(e, 'published'), preprint: true as const,
  }));
}
