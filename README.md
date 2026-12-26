# Vue Router fresh-tab benchmark

Use Node 22.23 or newer with Google Chrome installed. Run `npm install` and then `npm run test:small` for a minimal bundle. Run `npm test` for the larger bundle. If Chrome is outside the standard installation directory, set the CHROME environment variable to its executable path.

The larger build generates unused functions retained in a single entry chunk to make the cost measurable. The second build changes only the missing-key handling in Vue Router. Each measurement uses a fresh browser context and local request interception. The script alternates the order of the variants, discards one warm-up pair and reports the median time from navigation start to router.isReady() for 15 runs per variant per CPU setting. Leave the CPU profiler off.

Only the six source files in this archive are needed. Generated files under dist, src/filler.js and node_modules can be discarded.
