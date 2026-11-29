# Build authorization — any Muse chat may build (owner directive)

- Owner: Daniel. Date: 2026-11-28 (~9:15 PM EST). Head at time of writing: development @ 82af859b (v258).
- Directive (his words): any chat can help build whatever at anytime.
- Meaning: any Muse session working with Daniel may build on the development branch at any time, without waiting for the other chat to finish or hand over. Either chat can pick up the work, verify it, and push to development.
- This chat (the verifying/repairing session) closed its work as of this commit so the other chat builder can build without conflict. The clone's local branch v259-proxy-leg holds no uncommitted work.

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

The two Muse sessions kept blocking on each other — one holding files the other could not read, work stopping while a handoff was awaited. This record removes that friction: the work is the repo's, either chat can do it, and the gates above are the only things that wait for Daniel.
