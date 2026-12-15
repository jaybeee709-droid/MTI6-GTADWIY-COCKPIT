/* EarningsReviewPanel (Track 8, 2026-12-13) — recorded-only
 * review queue for Earnings World. Drop-in under EarningsWorldMap
 * in EarningsWorld:  <EarningsReviewPanel records={records} />
 *
 * Derives ONLY from recorded Earnings records: D4 pin eligibility
 * without a recorded location (honest 0 pins), records past the
 * review-age prompt, unreadable recorded dates, possible
 * duplicates (same category/title/source — owner decides, nothing
 * auto-merges) and source counts. No amounts, no earnings claims,
 * no invented pins: zero records renders an honest empty queue. */
import React, { useMemo } from 'react';
import type { EarningsOpportunity } from '../earnings-world';
import { deriveEarningsReview, EARNINGS_REVIEW_AFTER_DAYS } from '../opportunity-readiness';

export const EarningsReviewPanel: React.FC<{ records: EarningsOpportunity[] }> = ({ records }) => {
  const review = useMemo(() => deriveEarningsReview(records), [records]);
  return (
    <section className="space-y-3 rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4">
      <div>
        <p className="font-mono text-xs text-[#00B7FF]">EARNINGS REVIEW QUEUE — RECORDED RECORDS ONLY</p>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {review.totalRecords} RECORDED · {review.totalPins} PINS (REAL RECORDED LOCATIONS ONLY) ·{' '}
          {review.pinEligibleNoLocation} PIN-ELIGIBLE WITHOUT LOCATION · {review.neverLaneRecords}{' '}
          NEVER-LANE (D4, NEVER PINS) · {review.staleRecords} PAST {EARNINGS_REVIEW_AFTER_DAYS}-DAY
          REVIEW · {review.duplicateGroups.length} POSSIBLE DUPLICATE GROUP(S)
        </p>
        {review.sources.length > 0 && (
          <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            SOURCES: {review.sources.map((s) => `${s.source} ×${s.count}`).join(' · ')}
          </p>
        )}
      </div>
      {review.queue.length === 0 ? (
        <p className="text-xs text-[#B8B8B8]">
          {review.totalRecords === 0
            ? 'No recorded opportunities yet — the map honestly shows 0 pins and this queue is empty. Discovery records; it never invents.'
            : 'Nothing queued — every recorded opportunity is inside its review window with no duplicate candidate.'}
        </p>
      ) : (
        <div className="space-y-2">
          {review.queue.map((item) => (
            <div key={item.id} className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 px-3 py-2">
              <p className="text-xs font-semibold text-white">
                {item.title} <span className="font-mono text-[10px] text-[#B8B8B8]">{item.category} · UNVERIFIED</span>
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[11px] text-[#FFB020]">
                {item.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        REVIEW PROMPTS ONLY — AGE NEVER DELETES A RECORD, DUPLICATES NEVER AUTO-MERGE, AND A PIN
        EXISTS ONLY WHERE D4 ALLOWS THE LANE AND A REAL LOCATION WAS RECORDED. NO AMOUNT FIELD
        EXISTS HERE; EARNINGS ARE NEVER CLAIMED.
      </p>
    </section>
  );
};
