import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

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
    react(),
    // Wave 9: this generated worker/manifest (dist/sw.js,
    // dist/manifest.webmanifest) is the PWA authority for the
    // published React build. The repo-root sw.js / manifest.json /
    // offline.html are the legacy vanilla shell and are NOT copied
    // into dist. Registration alone is not measured offline
    // readiness (see src/pwa-offline-truth.ts).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'icons/icon-512-maskable.png'],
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
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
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
          '**/assets/world-*.js',
          'apple-touch-icon.png',
          'icons/icon-512.png',
          'icons/icon.svg',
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
        passes: 3,
        ecma: 2022,
        pure_getters: true,
        unsafe_arrows: true,
      },
      format: { comments: false },
    },
    reportCompressedSize: false,
    modulePreload: { polyfill: false },
    rollupOptions: {
      treeshake: { propertyReadSideEffects: false, tryCatchDeoptimization: false, unknownGlobalSideEffects: false },
      output: {
        // Lane L: deterministic lazy-chunk names so the PWA
        // precache can exclude world chunks (runtime-cached
        // instead) while the entry stays precached.
        // Lane 12 perf pass 2 evaluated manualChunks vendor
        // split (entry 4514 -> 3903 kB + vendor 608 kB) and
        // rejected it: route-smoke loads the entry as a
        // self-contained bundle, and precache total is unchanged.
        chunkFileNames: 'assets/world-[name]-[hash].js',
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
        experimentalMinChunkSize: 120000, // Do-all CCC health slice: 60000->120000 measured -0.5KB, entry/precache unchanged; budget never raised. Bundle-headroom lane re-measured 180000 at 3377120: identical chunk graph (46 chunks, same hashes), so 120000 stays.
      },
    },
  },
});
