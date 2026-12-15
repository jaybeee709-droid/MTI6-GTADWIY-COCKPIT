/* Registries1Section — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { SPACE_BG } from '../space-bg';
import { RESOURCE_COUNTS, RESOURCE_GAPS } from '../resource-catalog-data';
import { BLOCKSCOUT_NETWORKS, CONTRACT_ROLES, loadContractEntries } from '../contract-registry';
import { CATALOGUED_CONTRACTS } from '../contract-catalog';

export function Registries1Section({ ops }: { ops: BotOpsState }) {
  const { catalogQuery, setCatalogQuery, catalogStage, setCatalogStage, catalogMatches, regNetwork, setRegNetwork, regAddress, setRegAddress, regRole, setRegRole, regBusy, regMsg, regVersion, runContractCheck, doContractCheck } = ops;
  return (
    <>
      {/* SOURCE CATALOG (v152) — the governed provider catalog the
          bots draw from, generated mechanically from the frozen
          Resource Engine seeds (js/data/resource-seeds.js).
          Governance records only: this panel wires nothing, holds
          no credential values, and approves nothing — OWNER_APPROVED
          is an owner action in the canonical pipeline. */}
      <div className="rounded-xl border border-white/10 p-4 space-y-3" style={SPACE_BG}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">SOURCE CATALOG — WHAT THE BOTS DRAW FROM</span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            {RESOURCE_COUNTS.total} GOVERNED SOURCES · CONNECTED {RESOURCE_COUNTS.byStage.CONNECTED ?? 0} ·
            TESTED {RESOURCE_COUNTS.byStage.TESTED ?? 0} · RESEARCHING {RESOURCE_COUNTS.byStage.RESEARCHING ?? 0} ·
            PREPARED {RESOURCE_COUNTS.byStage.PREPARED ?? 0} · DISCOVERED {RESOURCE_COUNTS.byStage.DISCOVERED ?? 0}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={catalogQuery}
            onChange={(e) => setCatalogQuery(e.target.value)}
            placeholder="Search sources — name, capability, domain…"
            aria-label="Search the source catalog"
            className="h-9 min-w-[220px] flex-1 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
          />
          <select
            value={catalogStage}
            onChange={(e) => setCatalogStage(e.target.value)}
            aria-label="Filter by pipeline stage"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="">All stages</option>
            {Object.keys(RESOURCE_COUNTS.byStage).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {catalogMatches.length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">NO SOURCES MATCH — THE CATALOG IS NOT EXTENDED TO FILL A SEARCH.</p>
        ) : (
          <div className="space-y-1.5">
            {catalogMatches.slice(0, 15).map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050505] px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{p.name}</p>
                  <p className="font-mono text-[9px] text-[#B8B8B8]">
                    {p.domain} · {p.capabilities.join(', ') || 'no capability recorded'} · COST {p.costState} · KEY {p.credentialState}
                  </p>
                </div>
                <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[9px] text-white">STAGE · {p.stage}</span>
              </div>
            ))}
            {catalogMatches.length > 15 && (
              <p className="font-mono text-[9px] text-[#B8B8B8]">+ {catalogMatches.length - 15} MORE — REFINE THE SEARCH.</p>
            )}
          </div>
        )}

        <div className="space-y-1">
          <p className="font-mono text-[10px] text-[#B8B8B8]">RECORDED CAPABILITY GAPS ({RESOURCE_GAPS.length})</p>
          {RESOURCE_GAPS.map((g) => (
            <p key={g.id} className="font-mono text-[9px] text-[#B8B8B8]">
              {g.capability} — {g.title} · {g.status}
            </p>
          ))}
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          CATALOG SNAPSHOT: THE FROZEN 2026-11-16 GOVERNED CATALOG, SHOWN AS RECORDED. STAGES ARE
          GOVERNANCE STATES, NOT LIVE HEALTH — A SOURCE MARKED CONNECTED IS WIRED PER THE CONNECTION
          EVIDENCE IN THE CANONICAL STORE, AND LIVE FIGURES IN THIS APP CARRY THEIR OWN PROVENANCE
          CHIPS. NO CREDENTIAL VALUE EXISTS IN ANY CATALOG RECORD — EXISTENCE AND CUSTODY ONLY.
        </p>
      </div>

      {/* CONTRACT DISCOVERY REGISTRY (v185) — the Contract
          Intelligence Bot's notebook (canonical logic:
          js/discovery-bots.js). Keyless Blockscout checks are
          recorded as EVIDENCE entries: explorer verification
          state, name, compiler, proxy — never a canonical
          entity, never a truth promotion, never execution
          authority. */}
      {(() => {
        void regVersion;
        const entries = loadContractEntries();
        return (
          <div className="rounded-xl border border-white/10 p-4 space-y-3" style={SPACE_BG}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">CONTRACT DISCOVERY REGISTRY</span>
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                {entries.length} RECORDED · {entries.filter((e) => e.isVerified).length} SOURCE-VERIFIED · EVIDENCE ONLY
              </span>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[9px] text-[#B8B8B8]">NETWORK</span>
                <select
                  aria-label="Registry network"
                  value={regNetwork}
                  onChange={(e) => setRegNetwork(e.target.value)}
                  className="rounded border border-white/15 bg-[#0A0A0A] px-2 py-1.5 text-xs text-white"
                >
                  {BLOCKSCOUT_NETWORKS.map((n) => (
                    <option key={n.id} value={n.id}>{n.label}</option>
                  ))}
                </select>
              </label>
              <label className="flex grow flex-col gap-1">
                <span className="font-mono text-[9px] text-[#B8B8B8]">CONTRACT ADDRESS</span>
                <input
                  aria-label="Registry contract address"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="0x…"
                  className="rounded border border-white/15 bg-[#0A0A0A] px-2 py-1.5 font-mono text-xs text-white placeholder-[#B8B8B8]/70"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[9px] text-[#B8B8B8]">ROLE (LABEL)</span>
                <select
                  aria-label="Registry contract role"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                  className="rounded border border-white/15 bg-[#0A0A0A] px-2 py-1.5 text-xs text-white"
                >
                  {CONTRACT_ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={doContractCheck}
                disabled={regBusy}
                className="rounded border border-[#8B5CFF]/60 px-3 py-1.5 font-mono text-[10px] text-white disabled:opacity-50"
              >
                {regBusy ? 'CHECKING…' : 'CHECK ON EXPLORER'}
              </button>
            </div>
            {regMsg && <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{regMsg}</p>}
            <div>
              <p className="font-mono text-[9px] text-[#B8B8B8]">
                CATALOGUED CONTRACTS — ONE-TAP CHECK · SUPPORT MODEL: 1 SOURCE = UNVERIFIED
                (NEVER CATALOGUED) · 2 = SUPPORTED · 3+ = STRONGLY SUPPORTED · ONLY THE GATE
                DECIDES CANONICAL (src/contract-catalog.ts)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CATALOGUED_CONTRACTS.map((c) => (
                  <button
                    key={c.address}
                    type="button"
                    disabled={regBusy}
                    onClick={() => {
                      setRegNetwork(c.network);
                      setRegAddress(c.address);
                      setRegRole(c.role);
                      void runContractCheck(c.network, c.address, c.role);
                    }}
                    aria-label={`Check ${c.name} (${c.symbol})`}
                    title={`${c.name} · ${c.support} · ${c.provenance}`}
                    className="min-h-[44px] rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50"
                  >
                    {c.symbol}
                  </button>
                ))}
              </div>
            </div>
            {entries.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO CONTRACTS RECORDED YET. CHECK ONE ABOVE, OR RUN THE RUNTIME'S EXPLORER CHECK —
                EVERY CHECK LANDS HERE WITH ITS EXPLORER EVIDENCE.
              </p>
            ) : (
              <div className="space-y-1.5">
                {entries.slice(0, 10).map((e) => (
                  <p key={e.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    <span className="text-white">{e.name ?? 'unnamed'}</span> · {e.network} · {e.role} ·{' '}
                    {e.address.slice(0, 10)}…{e.address.slice(-6)} · source verified:{' '}
                    {e.isVerified ? 'YES' : 'NO'} · {new Date(e.checkedAt).toLocaleString()} · via {e.checkedBy}
                  </p>
                ))}
              </div>
            )}
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              ENTRIES ARE DISCOVERY EVIDENCE FOR THE OWNER'S GATE — NOT CANONICAL ENTITIES, NOT
              VERIFIED TRUTH, AND NEVER EXECUTION AUTHORITY. EXECUTION STAYS DISABLED.
            </p>
          </div>
        );
      })()}
    </>
  );
}
