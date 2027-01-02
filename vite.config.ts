import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Bundle trim (Dec 19, 2026): lucide icon nodes carry a random
// `key: "xxxxxx"` per SVG element (111 icons imported). React
// only needs those keys to silence dev warnings; production
// rendering is identical without them, and random hashes are
// gzip-incompressible. Strip them at build time only.
const stripLucideKeys = {
  name: 'mti6-strip-lucide-keys',
  apply: 'build' as const,
  transform(code: string, id: string) {
    if (!id.includes('lucide-react/dist/esm/icons/')) return null;
    return code.replace(/, key: "[a-z0-9]+"/g, '');
  },
};

// Bundle trim step 4 (Jan 2 2027, docs/BUNDLE-STEP45-SWEEP-
// 2027-01-02.md): the Dec 19 hash grouping of lazy roots into
// 24 world-group chunks and its entry-reachability guard are
// deleted together (one variable; deleting either alone is
// the mount-break / dead-guard shape the audit test forbids).
// Rollup now splits lazy roots on dynamic-import boundaries
// and manages shared chunks itself. Kept, in order: the
// vendor-react and vendor-icons leaves (steps 1-2), the
// core-registry leaf, and the walkthroughs rule (its boot-
// closure fate is a separate measured decision, not folded
// in here). Ceilings never raised; step 5 lowers
// experimentalMinChunkSize stepwise only after this passes.
const manualChunkRules = (id: string) => {
  // Bundle trim step 1 (Jan 1 2027): react leaf chunk, jsx can
  // never be hash-group-hosted in a circular SCC again.
  if (id.includes('/node_modules/react/')
      || id.includes('/node_modules/react-dom/')
      || id.includes('/node_modules/scheduler/')
      || id.includes('commonjsHelpers')) return 'vendor-react';
  // Bundle trim step 2 (Jan 1 2027): lucide leaf chunk. Measured
  // on aa50353 dist: the lucide runtime (Icon/createLucideIcon)
  // was parked in world-walkthroughs and the entry static-imported
  // 78 symbols from that "lazy" chunk, dragging walkthroughs into
  // the boot closure. lucide-react imports only react, so this
  // chunk's sole static edge is vendor-icons -> vendor-react: a
  // true leaf that cannot join a circular SCC. Scoped fixture
  // (2 icons, same manualChunks + minChunkSize 320000): 3.1 KB
  // vendor-icons, tree-shaking preserved, manual chunk not merged
  // away. Full-build delta UNMEASURED here — integrator build +
  // bundle-budget/rootcause/smoke owed (docs/BUNDLE-TRIM-STEP2-
  // 2027-01-01.md). Ceilings not raised.
  if (id.includes('/node_modules/lucide-react/')) return 'vendor-icons';
  // Leaf registry must init before lazy chunks spread it.
  if (id.includes('principal-registry') || id.includes('angel-registry')) return 'core-registry';
  const base = id.split('/').pop()?.replace(/\.(tsx?|jsx?)$/, '');
  // Dec 22: 18 walkthrough panels ~80% identical template; isolating
  // them lets repeats compress within gzip window (measured -8.8 KB).
  if (base && /WalkthroughPanel$/.test(base) && id.includes('/src/')) return 'walkthroughs';
  return undefined;
};

export default defineConfig({
  // Web build imports a few data modules from mobile/src (cross-
  // surface parity records). Without this, esbuild resolves
  // mobile/tsconfig.json, whose "extends": "expo/tsconfig.base"
  // is only installed under mobile/ — root CI/Netlify install
  // root deps only, so the build failed there. tsconfigRaw pins
  // the web transform options and skips that resolution; the
  // mobile app still typechecks under its own Expo tsconfig.
  esbuild: {
    tsconfigRaw: JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        useDefineForClassFields: true,
      },
    }),
  },
  define: {
    // Netlify provides COMMIT_REF for the exact commit being built.
    // Local builds identify themselves honestly as local instead of
    // borrowing a deployed commit ID.
    __MTI6_BUILD_ID__: JSON.stringify(process.env.COMMIT_REF ?? 'local'),
  },
  plugins: [
    stripLucideKeys,
    react(),
    // Wave 9: this generated worker/manifest (dist/sw.js,
    // dist/manifest.webmanifest) is the PWA authority for the
    // published React build. The repo-root sw.js / manifest.json /
    // offline.html are the legacy vanilla shell and are NOT copied
    // into dist. Registration alone is not measured offline
    // readiness (see src/pwa-offline-truth.ts).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo-768.webp', 'logo-512.webp', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'icons/icon-512-maskable.png'],
      manifest: {
        name: 'MTI6-GTADWIY Cockpit',
        short_name: 'MTI6 Cockpit',
        description: 'MTI6-GTADWIY World-OS cockpit. Visited worlds are cached for offline use; unvisited worlds and live data need a connection.',
        theme_color: '#050505',
        background_color: '#050505',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        // WalletConnect SDK is a lazy chunk loaded only when
        // Daniel taps CONNECT WALLET; keep it out of the offline
        // precache so install weight does not grow for a
        // network-only action.
        // Lane L (Dec 14, 2026): worlds/screens are lazy chunks
        // (assets/world-*.js) — precache carries shell + globe
        // entry only; world chunks are runtime-cached CacheFirst
        // on first visit (hashed filenames are immutable), so
        // visited worlds work offline and unvisited ones report
        // NOT_CACHED honestly in-app. Duplicate/unreferenced
        // icons (byte-identical copies of pwa-192/pwa-512, and
        // icons/icon.svg referenced nowhere) also leave the
        // precache; the files are still served online.
        globIgnores: [
          '**/walletconnect-provider.js',
          'apple-touch-icon.png',
          'icons/icon-512.png',
          'icons/icon.svg',
        ],
        // White-screen fix (owner Dec 25 2026): the entry
        // statically imports ~12 world-* group chunks (shared
        // code), and index.html modulepreloads them — but the
        // old globIgnore kept every world-* chunk out of the
        // precache. After a deploy deleted the old hashes, a
        // phone booting the precached old shell requested dead
        // chunks, React never mounted, blank white page. Now
        // the precache carries exactly the boot graph named in
        // dist/index.html (entry + modulepreloads + CSS) plus
        // shell assets; truly lazy world chunks stay
        // runtime-cached CacheFirst as before.
        manifestTransforms: [
          (entries: any[]) => {
            let boot = new Set<string>();
            try {
              const html = readFileSync('dist/index.html', 'utf8');
              boot = new Set([...html.matchAll(/assets\/[^"']+\.(?:js|css)/g)].map((m) => m[0]));
            } catch { /* fall back to shell-only precache */ }
            return {
              manifest: entries.filter((e) =>
                !/^assets\/world-[^/]+\.js$/.test(e.url) || boot.has(e.url)),
              warnings: [],
            };
          },
        ],
        runtimeCaching: [
          {
            // Lazy world/screen chunks: cache on first visit.
            urlPattern: /\/assets\/world-[^/]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mti6-worlds',
              expiration: { maxEntries: 80, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Fix-forward: STAR avatar ships as a lazy world-*
          // chunk (base64 data URIs, dynamic import) — covered
          // by the world-chunk CacheFirst rule above. The old
          // /star/*.webp public assets never reached the repo
          // (binary cannot ride the text push route).
          {
            // API/data responses are never SW-cached: cached
            // prices or telemetry would fake freshness.
            urlPattern: /\/api\//,
            handler: 'NetworkOnly',
          },
        ],
        // v236: the app bundle passed the 2 MiB default precache
        // limit (2.1 MB) as the camera registry grew. The limit
        // is a service-worker precache setting, not a code size
        // rule — raised to 3 MiB so the app still installs
        // offline. The bundle itself is unchanged by this.
        // Knowledge Layer (Dec 4, 2026): the World Engine bridge
        // must bundle the frozen js/data records the spec (D9)
        // requires it to read (encyclopedia-batch-b.js alone is
        // 578 KB), taking the bundle from 2.89 MB to 3.48 MB —
        // past the 3 MiB limit. Raised to 4 MiB on the same
        // reasoning as v236; the bundle itself is unchanged by
        // this. Sub-Action Option B (Dec 12, 2026) imported 944
        // records, taking bundle to 4.26 MB; raised to 5 MiB.
        // Dec 13 evening integration (Hard Assets + World Engine
        // Map + Wallet Strategy) took the bundle to 5.26 MB, past
        // the 5 MiB limit; raised to 6 MiB on the same reasoning.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Drop precaches from older deploys on activate so a
        // phone through many updates never mixes shells.
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Lane 12 perf pass 2: skip gzip size reporting (build time
    // only) and the modulepreload polyfill (evergreen target).
    target: 'es2022',
    // Do-all2 lane 1 (NYC panel trim): terser minify instead of
    // esbuild. Measured on d54c956 dist: totalJs gzip 1680.1 ->
    // 1656.9 KB (-23.2 KB), which pays for the NYC free-roam
    // panel + landmark/feed cards (+10.6 KB) with margin, no
    // feature cut, budget 1680 NEVER raised. compress passes 2,
    // comments stripped; property names and top-level exports
    // are NOT mangled (chunk cross-imports stay intact).
    minify: 'terser',
    terserOptions: {
      // Bundle-headroom lane (Dec 19, 2026, base 3377120):
      // reduce_vars back ON. It was off only because inlining
      // the '/walletconnect-provider.js' dynamic-import
      // specifier const broke the route-smoke esbuild
      // re-bundle; the harness now marks that absolute
      // public-asset specifier external instead of taxing
      // every chunk. pure_getters: unused property reads in
      // this app are plain data (the only getters are pure
      // size accessors). unsafe_arrows: es2022 target.
      // safari10 off: Vite defaults it on; target is es2022.
      // Measured at 3377120 (same chunk graph, per-chunk
      // terser old vs new): totalJs gzip 1666.7 -> 1656.7 KB
      // (-10.0), entry 630.8 -> 627.2, precache 646.8 ->
      // 643.2, CSS unchanged 15.9/16. Real vite build:
      // 1656.8/1680 WITHIN, smoke 89/89. Extra unsafe_*
      // options measured only -0.3 KB more — not taken.
      safari10: false,
      compress: {
        passes: 4,
        ecma: 2022,
        pure_getters: true,
        unsafe_arrows: true,
        unsafe: true, // Dec 20 ultra-hd/story lane trim; smoke-gated
        unsafe_comps: true,
        unsafe_math: true,
        unsafe_methods: true,
        unsafe_proto: true,
        unsafe_regexp: true,
        unsafe_undefined: true,
      },
      format: { comments: false },
    },
    reportCompressedSize: false,
    // Bundle trim (Dec 19, 2026): the one lazy CSS file
    // (mti6-tokens, 1.2 KB raw) paid a second gzip dictionary;
    // merging it into the entry CSS measured totalCss
    // 16.2 -> 15.6 KB. Same rules, loaded with the shell.
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
    rollupOptions: {
      treeshake: { propertyReadSideEffects: false, tryCatchDeoptimization: false, unknownGlobalSideEffects: false },
      output: {
        // Lane L: deterministic lazy-chunk names so the PWA
        // precache can exclude world chunks (runtime-cached
        // instead) while the entry stays precached.
        // Vendor split step 1 Jan1 2027: vendor-react leaf in manualChunkRules; mount safety, not size trim.
        chunkFileNames: 'assets/world-[name]-[hash].js',
        manualChunks: manualChunkRules,
        // Wave-3 lane 4 (bundle budget): merge sub-6 KB chunks
        // into their importers. At 960fc1a, 78 world chunks
        // included single-icon / tiny shared chunks (terminal,
        // lock, gift each <0.6 KB raw) that each pay gzip +
        // import boilerplate. Measured: totalJsGzip 1681.7 ->
        // 1679.4 KB (budget 1680), worldChunkCount 78 -> 71
        // (budget 76), entry 622.4 -> 622.8, precache 638.1 ->
        // 638.5. Do not raise past 6000 without re-measuring:
        // 6500+ starts absorbing lazy code into the entry
        // (6500: entry 624.6; 8000: 627.7; 12000: 632.1).
        // Labels+bots + Connection Control Center slices: 14000 -> 60000
        // paid for the boards (labels alone 1681.1 OVER at 14000;
        // cumulative 1679.5/1680 WITHIN at 60000). Re-measure
        // before raising more; budget never raised silently.
        // Step 5 ladder MEASURED Jan 2 2027 (cycle4 lane C, base
        // c6a8123, one build per rung, ceilings never raised):
        // 320000 entry 642.9 boot 781.7 worldChunks 86 totalJs
        // 2658.9; 120000 entry 643.0 boot 781.8 chunks 88 total
        // 2662.1; 60000 entry 614.9 boot 753.8 chunks 94 total
        // 2667.1; removed entry 565.5 boot 704.3 chunks 218 total
        // 2720.9 (gzip KB). Every rung breaches worldChunks 76
        // (step 4 alone: 86), and lowering only raises count +
        // totalJs, so the ladder stops here at 320000 pending an
        // owner ceiling ruling -- never a silent raise. SCCs
        // 2 -> 0 and largestWorld 273.2 -> 159.5 (WITHIN 160) at
        // step 4; walkthroughs still in boot closure (separate
        // decision). Full table in the step45 audit test header.
        experimentalMinChunkSize: 320000,
      },
    },
  },
});
