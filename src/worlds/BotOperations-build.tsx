/* BuildQueueSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { loadBuildQueue, setBuildItemPrincipal, type BuildItemKind } from '../build-queue';

export function BuildQueueSection({ ops }: { ops: BotOpsState }) {
  const { principalName, buildQueue, setBuildQueue, buildSpecBusy, buildSpecMsg, buildMsg, newBuildTitle, setNewBuildTitle, newBuildKind, setNewBuildKind, newBuildPrincipal, setNewBuildPrincipal, newBuildSpec, setNewBuildSpec, evItemId, setEvItemId, evChecked, setEvChecked, evFinding, setEvFinding, evSource, setEvSource, buildSummary, doBuildSpecRun, createBuildTaskFor, setBuilderRoleFor, markBuildItem, addEvidenceTo, addNewBuildItem } = ops;
  return (
    <>
      {/* BUILD QUEUE (v243) — the BUILDER track: what the team
          prepared for Muse to build. The bots do NOT write code
          and never run builds — each item is research, spec, and
          verification with evidence (what was checked, what was
          found, source). Muse implements in the clone; the owner
          marks IMPLEMENTED when it lands. Every record here is
          UNVERIFIED preparation, never a build claim. */}
      <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">
            BUILD QUEUE — WHAT THE TEAM PREPARED FOR MUSE TO BUILD
          </span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            {buildSummary.prepared} PREPARED · {buildSummary.implemented} IMPLEMENTED ·{' '}
            {buildSummary.superseded} SUPERSEDED
          </span>
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          RESEARCH · SPEC · VERIFICATION ONLY — THE BOTS DO NOT WRITE CODE AND NEVER RUN BUILDS.
          CODE IS WRITTEN BY MUSE IN THE CLONE. EACH ITEM CARRIES ITS SPEC AND ITS EVIDENCE; ASK
          STAR “WHAT’S READY TO BUILD” FOR THE SUMMARY.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void doBuildSpecRun()}
            disabled={buildSpecBusy}
            className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
          >
            {buildSpecBusy ? 'VERIFYING…' : '▶ RUN BUILD SPEC'}
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            RE-VERIFIES EVERY PREPARED ITEM AGAINST THE LIVE PLATFORM STATE AND RECORDS EACH
            VERDICT AS EVIDENCE.
          </span>
        </div>
        {buildSpecMsg && (
          <p className="font-mono text-[10px] leading-relaxed text-white">{buildSpecMsg}</p>
        )}
        {buildQueue.length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            QUEUE EMPTY — NO BUILD WORK PREPARED. NOTHING IS INVENTED TO FILL IT.
          </p>
        ) : (
          <div className="space-y-2">
            {buildQueue.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-[#050505] p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{item.title}</span>
                  <span className="rounded border border-[#8B5CFF]/50 px-2 py-0.5 font-mono text-[9px] text-white">
                    {item.status} · {item.kind} · {principalName(item.principalId)}
                  </span>
                </div>
                <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{item.spec}</p>
                {item.evidence.length > 0 && (
                  <div className="space-y-1">
                    {item.evidence.map((e, i) => (
                      <p key={i} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                        EVIDENCE — CHECKED: {e.checked} · FOUND: {e.finding} · SOURCE: {e.source} ·{' '}
                        {new Date(e.at).toLocaleString()}
                      </p>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.principalId ?? ''}
                    onChange={(e) =>
                      setBuildQueue(
                        setBuildItemPrincipal(
                          loadBuildQueue(),
                          item.id,
                          e.target.value || null,
                        ),
                      )
                    }
                    aria-label={`Build principal for ${item.id}`}
                    className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
                  >
                    <option value="">Unassigned pool</option>
                    {TRIBE_PRINCIPALS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.displayName}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => createBuildTaskFor(item)}
                    aria-label={`Create build task for ${item.id}`}
                    className="flex min-h-[36px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                  >
                    CREATE BUILD TASK
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderRoleFor(item)}
                    className="flex min-h-[36px] items-center rounded border border-white/15 px-3 font-mono text-[10px] text-white"
                  >
                    SET BUILDER ROLE
                  </button>
                  <button
                    type="button"
                    onClick={() => markBuildItem(item, 'IMPLEMENTED')}
                    disabled={item.status === 'IMPLEMENTED'}
                    className="flex min-h-[36px] items-center rounded border border-[#00B7FF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
                  >
                    MARK IMPLEMENTED
                  </button>
                  <button
                    type="button"
                    onClick={() => markBuildItem(item, 'SUPERSEDED')}
                    disabled={item.status === 'SUPERSEDED'}
                    className="flex min-h-[36px] items-center rounded border border-white/15 px-3 font-mono text-[10px] text-white disabled:opacity-50"
                  >
                    MARK SUPERSEDED
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={evItemId}
            onChange={(e) => setEvItemId(e.target.value)}
            aria-label="Evidence build item"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="">Evidence for…</option>
            {buildQueue.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
          <input
            value={evChecked}
            onChange={(e) => setEvChecked(e.target.value)}
            placeholder="What was checked"
            aria-label="Evidence checked"
            className="h-9 flex-1 min-w-[140px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
          />
          <input
            value={evFinding}
            onChange={(e) => setEvFinding(e.target.value)}
            placeholder="What was found"
            aria-label="Evidence finding"
            className="h-9 flex-1 min-w-[140px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
          />
          <input
            value={evSource}
            onChange={(e) => setEvSource(e.target.value)}
            placeholder="Source (file / screen / gateway)"
            aria-label="Evidence source"
            className="h-9 flex-1 min-w-[140px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
          />
          <button
            type="button"
            onClick={() => addEvidenceTo()}
            className="flex min-h-[36px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
          >
            ADD EVIDENCE
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={newBuildTitle}
            onChange={(e) => setNewBuildTitle(e.target.value)}
            placeholder="New build item title"
            aria-label="New build item title"
            className="h-9 flex-1 min-w-[180px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
          />
          <select
            value={newBuildKind}
            onChange={(e) => setNewBuildKind(e.target.value as BuildItemKind)}
            aria-label="New build item kind"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="SPEC">SPEC</option>
            <option value="RESEARCH">RESEARCH</option>
            <option value="VERIFICATION">VERIFICATION</option>
            <option value="BUILD_PREP">BUILD_PREP</option>
          </select>
          <select
            value={newBuildPrincipal}
            onChange={(e) => setNewBuildPrincipal(e.target.value)}
            aria-label="New build item principal"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            {TRIBE_PRINCIPALS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.displayName}
              </option>
            ))}
          </select>
          <input
            value={newBuildSpec}
            onChange={(e) => setNewBuildSpec(e.target.value)}
            placeholder="Spec — what Muse should build"
            aria-label="New build item spec"
            className="h-9 flex-1 min-w-[180px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
          />
          <button
            type="button"
            onClick={() => addNewBuildItem()}
            className="flex min-h-[36px] items-center rounded bg-[#8B5CFF] px-4 font-mono text-[10px] font-semibold text-[#050505]"
          >
            ADD BUILD ITEM
          </button>
        </div>
        {buildMsg && <p className="font-mono text-[10px] text-[#FFB020]">{buildMsg}</p>}
      </div>
    </>
  );
}
