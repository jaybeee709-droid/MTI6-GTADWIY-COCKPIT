// Write the MTI6 GTADWIY installed-app PNG icons from the base64
// source in logo-icons-data.mjs. Runs in prebuild so Netlify (and
// any fresh clone build) serves the current globe icon at every
// path an installer may read: the PWA manifest icons, the
// apple-touch-icon, and icons/ referenced by index.html/manifest.json.
// Generated PNGs under public/ are build output, never committed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  ICON_192_B64,
  ICON_512_B64,
  ICON_512_MASKABLE_B64,
  LOGO_768_WEBP_B64,
  LOGO_512_WEBP_B64,
} from './logo-icons-data.mjs';

const targets = [
  ['icons/icon-192.png', ICON_192_B64],
  ['icons/icon-512.png', ICON_512_B64],
  ['icons/icon-512-maskable.png', ICON_512_MASKABLE_B64],
  ['public/pwa-192x192.png', ICON_192_B64],
  ['public/pwa-512x512.png', ICON_512_B64],
  ['public/apple-touch-icon.png', ICON_192_B64],
  ['public/icons/icon-192.png', ICON_192_B64],
  ['public/icons/icon-512.png', ICON_512_B64],
  ['public/icons/icon-512-maskable.png', ICON_512_MASKABLE_B64],
  ['public/logo-768.webp', LOGO_768_WEBP_B64],
  ['public/logo-512.webp', LOGO_512_WEBP_B64],
  ['public/icons/icon.svg', null], // filled from icons/icon.svg below
];

import { readFileSync } from 'node:fs';
const iconSvg = readFileSync('icons/icon.svg');

for (const [path, b64] of targets) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, b64 ? Buffer.from(b64, 'base64') : iconSvg);
}
console.log('logo icons written (192/512/maskable, pwa + apple-touch + hero webp)');
