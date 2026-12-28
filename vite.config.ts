import { defineConfig } from 'vite'
import { twd, removeMockServiceWorker } from 'twd-js/vite-plugin'
import istanbul from 'vite-plugin-istanbul'

// Only CI is read here, so this avoids adding @types/node to the project.
declare const process: { env: { CI?: string } }

// VanJS needs no Vite plugin: it is plain ES modules, like the official
// npm-examples/hello project in vanjs-org/van.
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    twd({
      testFilePattern: '/**/*.twd.test.ts',
      search: true,
      pace: true,
    }),
    removeMockServiceWorker(),
    istanbul({
      include: 'src/*',
      exclude: ['node_modules', '**/*.twd.test.ts', '**/twd-tests/**'],
      requireEnv: !process.env.CI,
      extension: ['.ts'],
      checkProd: false, // keeps coverage on with NODE_ENV=production, which dev:ci sets
    }),
  ],
  build: {
    modulePreload: { polyfill: false },
  },
  server: {
    watch: {
      ignored: ['**/data/data.json', '**/data/routes.json'],
    },
  },
})
