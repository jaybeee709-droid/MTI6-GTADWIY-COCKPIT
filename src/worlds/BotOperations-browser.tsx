/* BotBrowserSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { BOT_BROWSER_SCOPE_LINE } from '../bot-browser';

export function BotBrowserSection({ ops }: { ops: BotOpsState }) {
  const { principalName, buildQueue, browserSession, browserLog, browserMsg, browserItemId, setBrowserItemId, browserActionKind, setBrowserActionKind, browserCustomUrl, setBrowserCustomUrl, browserSummary, openGithubSignIn, confirmBrowserSignIn, endBrowserSession, toggleBrowserApproval, doBrowserAction } = ops;
  return (
    <>
      {/* BOT BROWSER (v245) — Universal Search spec Phase 3,
          Browser/Computer Use: a governed in-app browser session
          the bots use to reach GitHub and do build work on the
          project repo, development branch only. Daniel signs in
          once in the browser (his step; the app never asks for or
          stores a password, token, or cookie). Bots act only on
          build items he approves from the Build Queue. Every
          action is requested, scope-checked, and logged —
          including refusals. The bot never acts inside GitHub:
          an approved in-scope page opens in a new tab for the
          owner to perform and verify. No commit or push action
          exists here; every push still needs his own tap. */}
      <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">
            BOT BROWSER — GITHUB THROUGH A BROWSER IN THE APP
          </span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            SESSION:{' '}
            {browserSession.state === 'SIGNED_IN' ? 'SIGNED IN — OWNER CONFIRMED' : 'NOT SIGNED IN'}
          </span>
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          SCOPE: {BOT_BROWSER_SCOPE_LINE}. THE BOTS ACT ONLY ON BUILD ITEMS YOU APPROVE BELOW.
          EVERY ACTION IS LOGGED — INCLUDING REFUSALS. THE BOT NEVER ACTS INSIDE GITHUB: AN
          APPROVED IN-SCOPE PAGE OPENS IN A NEW TAB FOR YOU TO PERFORM AND VERIFY. NO COMMIT OR
          PUSH ACTION EXISTS HERE — EVERY PUSH STILL NEEDS YOUR OWN TAP. NO AUTO-MERGE, NO MAIN,
          NO FORCE-PUSH. NO PASSWORD, TOKEN, OR COOKIE IS EVER ASKED FOR OR STORED.
        </p>
        <p className="font-mono text-[9px] leading-relaxed text-[#FFB020]">
          {browserSession.state === 'SIGNED_IN'
            ? `SIGNED IN — OWNER-CONFIRMED IN THIS BROWSER${browserSession.signedInAt ? ` SINCE ${new Date(browserSession.signedInAt).toLocaleString()}` : ''}. THE APP CANNOT VERIFY A GITHUB SIGN-IN ITSELF.`
            : 'NOT SIGNED IN — SIGN IN TO GITHUB IN THE BROWSER FIRST. UNTIL THEN EVERY BOT BROWSER ACTION IS REFUSED AND LOGGED AS SUCH.'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openGithubSignIn()}
            className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
          >
            OPEN GITHUB TO SIGN IN
          </button>
          <button
            type="button"
            onClick={() => confirmBrowserSignIn()}
            disabled={browserSession.state === 'SIGNED_IN'}
            className="flex min-h-[44px] items-center rounded bg-[#8B5CFF] px-3 font-mono text-[10px] font-semibold text-[#050505] disabled:opacity-50"
          >
            I SIGNED IN — CONFIRM SESSION
          </button>
          <button
            type="button"
            onClick={() => endBrowserSession()}
            disabled={browserSession.state !== 'SIGNED_IN'}
            className="flex min-h-[44px] items-center rounded border border-white/15 px-3 font-mono text-[10px] text-white disabled:opacity-50"
          >
            END SESSION
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            {browserSummary.approved} APPROVED · {browserSummary.logCount} LOGGED ·{' '}
            {browserSummary.opened} OPENED FOR YOU · {browserSummary.refused} REFUSED
          </span>
        </div>
        {buildQueue.filter((b) => b.status === 'PREPARED').length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            NO PREPARED BUILD ITEMS — NOTHING TO APPROVE. THE BUILD QUEUE ABOVE IS THE TASK LIST.
          </p>
        ) : (
          <div className="space-y-2">
            {buildQueue
              .filter((b) => b.status === 'PREPARED')
              .map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050505] p-3"
                >
                  <span className="text-xs font-semibold text-white">{item.title}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[9px] text-[#B8B8B8]">
                      {principalName(item.principalId)} ·{' '}
                      {browserSession.approvedBuildIds.includes(item.id)
                        ? 'APPROVED FOR BROWSER'
                        : 'NOT APPROVED'}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBrowserApproval(item.id)}
                      aria-label={`Approve for browser ${item.id}`}
                      className="flex min-h-[36px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                    >
                      {browserSession.approvedBuildIds.includes(item.id)
                        ? 'REVOKE'
                        : 'APPROVE FOR BROWSER'}
                    </button>
                  </span>
                </div>
              ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={browserItemId}
            onChange={(e) => setBrowserItemId(e.target.value)}
            aria-label="Browser build item"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="">Build item for the browser…</option>
            {buildQueue
              .filter((b) => b.status === 'PREPARED')
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
          </select>
          <select
            value={browserActionKind}
            onChange={(e) =>
              setBrowserActionKind(e.target.value as 'VIEW_REPO' | 'VIEW_PULLS' | 'CUSTOM')
            }
            aria-label="Browser action"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="VIEW_REPO">VIEW REPO AT DEVELOPMENT</option>
            <option value="VIEW_PULLS">VIEW OPEN PULL REQUESTS</option>
            <option value="CUSTOM">CUSTOM PAGE (SCOPE-CHECKED)</option>
          </select>
          {browserActionKind === 'CUSTOM' && (
            <input
              value={browserCustomUrl}
              onChange={(e) => setBrowserCustomUrl(e.target.value)}
              placeholder="https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/…"
              aria-label="Browser custom URL"
              className="h-9 flex-1 min-w-[220px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#8B5CFF]"
            />
          )}
          <button
            type="button"
            onClick={() => doBrowserAction()}
            aria-label="Request browser action"
            className="flex min-h-[36px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
          >
            REQUEST BROWSER ACTION
          </button>
        </div>
        {browserMsg && (
          <p className="font-mono text-[10px] leading-relaxed text-white">{browserMsg}</p>
        )}
        {browserLog.length > 0 && (
          <div className="space-y-1">
            <span className="font-mono text-[10px] text-[#B8B8B8]">
              ACTION LOG — EVERY REQUEST, INCLUDING REFUSALS:
            </span>
            {browserLog.slice(0, 10).map((a) => (
              <p key={a.id} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                {new Date(a.at).toLocaleString()} · {a.result} · {a.action} · PAGE: {a.page} ·{' '}
                {a.detail}
              </p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
