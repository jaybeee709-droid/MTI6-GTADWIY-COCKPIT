/* Fifty lane 13 (Dec 27): Crossref / arXiv / OpenAlex depth over
 * lanes5-8-lane6 (DOI singleton, works list, Atom list). New here:
 * one normalized scholarly record, DOI/arXiv-id dedupe across the
 * three, Crossref retraction/update flags, OpenAlex authorships +
 * topics, arXiv categories/version. Chain order stays Crossref ->
 * arXiv -> OpenAlex (429 history; a 429 stops the chain, core
 * RateLimitStop). Preprints are labelled NOT peer-reviewed; citation
 * counts are provider-reported and differ per provider — never merged
 * into one "true" count. Metadata CC0/facts; full text not carried. */
import { isRec, str, num, cap } from './lanes5-8-core';

export const SCHOLARLY_STATE = 'NOT_CONNECTED' as const;
export const SCHOLARLY_CAN_EXECUTE = false as const;
export type ScholarlySource = 'crossref' | 'arxiv' | 'openalex';
export interface ScholarlyRecord {
  source: ScholarlySource; doi: string | null; arxivId: string | null;
  title: string | null; year: number | null; type: string | null;
  authors: string[]; venue: string | null; citedBy: number | null;
  preprint: boolean; retracted: boolean | null; licence: string; truth: string;
}
export function normalizeDoi(raw: string | null): string | null {
  if (!raw) return null;
  const d = raw.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase();
  return /^10\.\d{4,9}\/\S+$/.test(d) ? d : null;
}
export function normalizeArxivId(raw: string | null): string | null {
  if (!raw) return null;
  const m = raw.trim().match(/(?:arxiv\.org\/abs\/|arXiv:)?(\d{4}\.\d{4,5})(v\d+)?$/i);
  return m ? m[1] : null;
}
const TRUTH: Record<ScholarlySource, string> = {
  crossref: 'Crossref bibliographic metadata; publisher-deposited, may lag corrections',
  arxiv: 'arXiv PREPRINT — not peer-reviewed; metadata CC0, paper licence is author\'s',
  openalex: 'OpenAlex metadata CC0; cited-by is OpenAlex-reported only',
};

export function crossrefRecord(raw: unknown): ScholarlyRecord | null {
  if (!isRec(raw) || !isRec(raw.message)) return null;
  const m = raw.message;
  let year: number | null = null;
  if (isRec(m.published) && Array.isArray(m.published['date-parts'])) {
    const first = (m.published['date-parts'] as unknown[])[0];
    if (Array.isArray(first)) year = num(first[0]);
  }
  const authors = Array.isArray(m.author) ? (m.author as unknown[]).filter(isRec)
    .map((a) => [str(a.given), str(a.family)].filter(Boolean).join(' ')).filter(Boolean).slice(0, 20) : [];
  // Retraction/correction notices arrive via update-to / relation.
  const updates = Array.isArray(m['update-to']) ? (m['update-to'] as unknown[]).filter(isRec) : [];
  const retracted = updates.length
    ? updates.some((u) => /retract/i.test(str(u.type) ?? '')) : null; // null = UNKNOWN, not "clean"
  return { source: 'crossref', doi: normalizeDoi(str(m.DOI)), arxivId: null,
    title: Array.isArray(m.title) ? str(m.title[0]) : str(m.title), year,
    type: str(m.type), authors,
    venue: Array.isArray(m['container-title']) ? str(m['container-title'][0]) : null,
    citedBy: num(m['is-referenced-by-count']), preprint: m.type === 'posted-content',
    retracted, licence: 'Bibliographic facts; abstract/full text remain rights-holder\'s',
    truth: TRUTH.crossref };
}
export function openAlexRecord(w: unknown): ScholarlyRecord | null {
  if (!isRec(w)) return null;
  const authors = Array.isArray(w.authorships) ? (w.authorships as unknown[]).filter(isRec)
    .map((a) => (isRec(a.author) ? str(a.author.display_name) : null))
    .filter((x): x is string => !!x).slice(0, 20) : [];
  const loc = isRec(w.primary_location) && isRec(w.primary_location.source)
    ? str(w.primary_location.source.display_name) : null;
  return { source: 'openalex', doi: normalizeDoi(str(w.doi)),
    arxivId: normalizeArxivId(str(isRec(w.ids) ? w.ids.arxiv : null)),
    title: str(w.title) ?? str(w.display_name), year: num(w.publication_year),
    type: str(w.type), authors, venue: loc, citedBy: num(w.cited_by_count),
    preprint: w.type === 'preprint', retracted: typeof w.is_retracted === 'boolean' ? w.is_retracted : null,
    licence: 'Metadata CC0', truth: TRUTH.openalex };
}
const tag = (xml: string, name: string): string | null => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? m[1].replace(/\s+/g, ' ').trim() || null : null;
};
export function arxivRecords(xml: string, limit = 25): ScholarlyRecord[] | null {
  if (!xml.includes('<feed')) return null;
  return xml.split('<entry>').slice(1, cap(limit, 50) + 1).map((e) => {
    const published = tag(e, 'published');
    const cats = [...e.matchAll(/<category[^>]*term="([^"]+)"/g)].map((m) => m[1]).slice(0, 6);
    const authors = [...e.matchAll(/<author>[\s\S]*?<name>([^<]+)<\/name>/g)]
      .map((m) => m[1].trim()).slice(0, 20);
    return { source: 'arxiv' as const, doi: normalizeDoi(tag(e, 'arxiv:doi')),
      arxivId: normalizeArxivId(tag(e, 'id')), title: tag(e, 'title'),
      year: published ? num(published.slice(0, 4)) : null,
      type: cats.length ? `preprint:${cats.join(',')}` : 'preprint',
      authors, venue: null, citedBy: null, preprint: true, retracted: null,
      licence: 'Metadata CC0; e-print licence not carried', truth: TRUTH.arxiv };
  });
}
/** Dedupe across providers by DOI first, then arXiv id. First record
 * (chain order) wins whole — fields are never Franken-merged, so
 * provenance and cited-by stay single-provider. */
export function dedupeScholarly(records: ScholarlyRecord[]):
  { kept: ScholarlyRecord[]; duplicatesDropped: number } {
  const seen = new Set<string>(); const kept: ScholarlyRecord[] = []; let dropped = 0;
  for (const r of records) {
    const keys = [r.doi ? `doi:${r.doi}` : null, r.arxivId ? `arxiv:${r.arxivId}` : null]
      .filter((k): k is string => !!k);
    const isDup = keys.some((k) => seen.has(k));
    keys.forEach((k) => seen.add(k)); // dropped record's other ids still identify the work
    if (isDup) { dropped++; continue; }
    kept.push(r);
  }
  return { kept, duplicatesDropped: dropped };
}
export const SCHOLARLY_CHAIN: ScholarlySource[] = ['crossref', 'arxiv', 'openalex'];
