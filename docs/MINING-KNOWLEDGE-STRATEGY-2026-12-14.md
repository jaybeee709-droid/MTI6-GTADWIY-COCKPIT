# STAR Mining Knowledge + Top Strategy — Dec 14, 2026 (Lane AH)

Owner: "Make the bot be smart in knowledge to the mining for me top of the line strategy."

## What landed (local commit only, base 1727643)

- Registry single-home `packages/knowledge-data/src/mining-knowledge.ts` (+ package export, web shim `src/mining-knowledge.ts`, mobile imports package source). Adds knowledge + strategy only; sibling registries (61 mining sources, 100 earning sources, Mining Store cards, perfection layer) remain the source catalogues — integrator reconciles ONE registry.
- **32 knowledge entries / 8 categories** (concepts 6, pool selection 6, fee math 5, dynamics 3, hardware 5, electricity 2, risk/scam 3 CRITICAL, tax/records 2), each with provenance (WELL_ESTABLISHED_CONCEPT / VENDOR_CLAIM / GENERAL_INFORMATION), risk, keywords, checked 2026-12-14. Search via `searchMiningKnowledge()`.
- **Top Strategy — 6 ranked playbooks** for phone-only / no-capital / US: 1 Honeygain bandwidth (passive first, payout mode picked before earning), 2 gift/offerwall Freecash/Swagbucks/KashKick (best active $/hour), 3 Brave, 4 surveys, 5 Cointiply capped, 6 Kryptex mobile mining EXPERIMENT LAST (~$0.50–$1.00/month vendor claim, 6 GB real RAM, heat/battery). Excluded: cloud mining (0 verified), pay-to-join/withdraw, solo-as-income, deposit/seed/card-to-withdraw, multi-account/VPN fraud, FreeBitco.in closed, unMineable US exclusion.
- **Decision rules in order:** profitability → reliability → risk → hardware. UNKNOWN input ⇒ profitability UNKNOWN, never $0, never assumed positive. In-app balance = $0 for planning until a payout lands and is recorded.
- **What-if calculator seam** `miningWhatIf()`: ESTIMATE label; electricity = watts/1000 × 24 × $/kWh; any missing input ⇒ net null with missing inputs named; negative net verdict says do not mine for income.
- **STAR advisor** `miningAdvisorAnswer()`: 7 intents (best first move, Honeygain vs Kryptex, best pool — refuses fabricated claim, cloud mining, profitability, scam check, tax/records) + knowledge-search fallback + honest UNKNOWN. Pure function over recorded knowledge.
- Web panel `src/worlds/MiningStrategyPanel.tsx` mounted in EarningsWorld after HardAssetsPanel (same anchor side as mining-perfection/mining-apps; integrator orders the stack). Mobile parity card after HardAssetsPanel, `touch.min` 44px, no new section/tab/count. Colour law violet/gold #d4a017/amber/cyan; green/red absent.

## Knowledge Layer wiring — ruling needed

Knowledge domains are a frozen closed union (encyclopedia / worldEngine / lendingIntelligence / search / resourceEngine / financialExecution); there is no mining domain, and no sibling mining registry reads through `knowledgeRead()`. `MINING_KNOWLEDGE_DOMAIN_PROPOSAL` (PROPOSED_NOT_WIRED) names the adapter + gate order. Adding `miningKnowledge` touches the frozen gate (domain union, source registration, access tables, adapter) and needs an owner ruling — this lane does not bypass the gate.

## Honesty

Returns vary, never guaranteed; every playbook payout state VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT. No execution, no sign-ups, no installs, no wallet; owner joins himself, bots prepare only; CAN_EXECUTE=false untouched; IndexedDB v3 untouched.

## Verification

See lane report: mining-knowledge test, tsc, build, route smoke (verbatim). 360px rendered check owed at preview gate (jsdom does no layout; local build renders Owner lock only).
