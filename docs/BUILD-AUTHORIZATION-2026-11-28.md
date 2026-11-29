# Build authorization — any AI chat may build (owner directive)

- Owner: Daniel. Date: 2026-11-28 (~9:15 PM EST). Head at time of writing: development @ 82af859b (v258).
- Directive (his words): any chat can help build whatever at anytime.
- Amended same night (~9:19 PM EST): not just Muse — any AI chat or coworker, including GitHub Copilot and any other AI assistant Daniel uses.
- Meaning: any AI working with Daniel — Muse sessions, GitHub Copilot, any other AI chat or coworker — may build on the development branch at any time, without waiting for another chat to finish or hand over. Any of them can pick up the work, verify it, and push to development.
- Update (~9:19 PM EST): Daniel directed building to resume in this chat (Foundation Spec: 7-level taxonomy + candidate pipeline stage). The earlier close-out is superseded — the work is open to every chat at once, and the gates below are the only things that wait for Daniel.

## Standing workflow (unchanged)

- Build in a clone, verify (npx tsc --noEmit, npm run build, node scripts/route-smoke-test.mjs), push to development only.
- Never merge PR #1 or touch main/production.
- Never fabricate live data; demo stays distinguishable; UNKNOWN never renders as zero.
- Never invent identifiers; verify code, keys, and file currency against the current branch before stating or pushing.
- EXECUTE stays disabled everywhere; bots prepare, Daniel approves and signs in his own wallet.

## Reserved — still need Daniel's explicit specific decision

A blanket build authorization does NOT lift these. Each needs his own words for that item:

- Merging PR #1 / anything to main / production deploys.
- Financial execution, moving funds, signing, wallet creation/funding.
- Credentials, keys, permissions, security-policy changes.
- Changing repo visibility; creating a replacement repo or a second Netlify production project.
- Destructive operations: force-push, reset, delete modules, recreate the repo.
- Batch C freeze-scope choice; any IndexedDB version migration.

## Why this exists

The Muse sessions kept blocking on each other — one holding files the other could not read, work stopping while a handoff was awaited. This record removes that friction: the work is the repo's, any AI can do it — Muse, Copilot, or any other chat Daniel brings in — and the gates above are the only things that wait for Daniel.
