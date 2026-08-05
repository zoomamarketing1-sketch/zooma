import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    fileParallelism: false,
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    setupFiles: ['./test/setup.ts'],
    globalSetup: ['./test/global-setup.ts'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache', 'e2e/**'],
    env: {
      TEST_WORKER_ID: '1',
      APP_ENV: 'test',
      OUTBOX_ENCRYPTION_KEY: 'NM48ykjJdERaZdhzheTbwRiIOyVTCpvSdg3pHkRNC0k='
    }
  },
})
