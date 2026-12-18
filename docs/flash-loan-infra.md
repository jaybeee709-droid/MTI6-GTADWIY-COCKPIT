# MTI6 Flash Loan Infrastructure — PAPER/FORK ONLY
Verdict 2026-12-18: NOT suitable for real flash loans yet. Suitable paper/fork layer now built.
Ready: RPC Base/Eth/Solana LIVE read, DEX quotes LIVE read, paper arena, provider registry,
profit-after-fees/gas/slippage evaluator, route ranker, nonce/gas planner, audit chain,
atomic receiver design code (contracts/Mti6FlashReceiver.sol, undeployed/unaudited), panel.
Fork harness next: Foundry anvil --fork-url <Base RPC> (no key), deploy receiver on fork,
simulate Aave/Balancer route, assert repay+minProfit or revert, measure gas, repeat 100x.
MEV: private submission NOT_CONNECTED (Flashbots Protect / Base private / Jito) — required
before real, else sandwich/copy risk. Oracle: reject >30s stale, cross-check 2 sources.
Caps: $10 total loss exposure incl gas/fees, kill HALTED, per-trade Daniel tap.
Gaps exact: deployed+audited receiver, signer/gas wallet, verified balance, gateway auth
enforce, fork pass on live state, on-chain fee/liquidity/pause reads, MEV route, execution
gate push. No real loan/trade/sign/transfer in this wave.
