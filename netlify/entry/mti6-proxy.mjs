// MTI6 gateway — modern Netlify Function entry (2026-12-26).
//
// Why this file exists: netlify/functions/ holds the gateway plus
// ~38 supporting modules. When that directory was the functions
// directory, Netlify deployed every supported code file there as a
// function; the modules without a modern default export fell into
// Lambda compatibility mode, which caps total environment-variable
// size at 4 KB (AWS Lambda limit). After the Dec 26 evening API
// keys were stored in Netlify, Deploy Preview failed uploading
// functions: "environment variables exceed the 4KB limit imposed
// by AWS Lambda".
//
// Fix: netlify.toml points [functions] directory at netlify/entry,
// which contains ONLY the two real modern functions. The modules in
// netlify/functions/ stay as bundled source (imports/tests
// unchanged) and are no longer deployed as functions. Modern
// functions are not subject to the Lambda-compat 4 KB env cap.
// No Netlify dashboard settings, secrets, or scopes were changed.
//
// config.path serves the gateway directly at /api/mti6, replacing
// the old [[redirects]] rewrite to /.netlify/functions/mti6-proxy.
import handler from "../functions/mti6-proxy.mjs";

export default handler;

export const config = {
  path: "/api/mti6",
};
