// MTI6 server bot runtime — modern Netlify Scheduled Function
// entry (2026-12-26). See netlify/entry/mti6-proxy.mjs for why the
// entry directory exists (Lambda-compat 4 KB env cap).
//
// The schedule literal must match SCHEDULE_CRON in
// netlify/functions/mti6-bot-runtime-core.mjs; Netlify reads the
// config export statically, so it is written as a literal here and
// parity is asserted in scripts/netlify-entry-test.mjs.
// Honest trigger state unchanged: scheduled functions fire only on
// the published production deploy; production is main (frozen,
// PR #1 on hold), so this does not auto-fire from Deploy Preview.
import handler from "../functions/mti6-bot-runtime.mjs";

export default handler;

export const config = {
  schedule: "*/15 * * * *",
};
