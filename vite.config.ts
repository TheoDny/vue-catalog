import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  envPrefix: ['VITE_'],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: false,
    include: ['src/**/*.test.ts'],
    env: {
      VITE_API_BASE_URL: 'http://localhost:8080',
      VITE_PUBLIC_MEDIA_BASE_URL: 'http://localhost:3902',
      VITE_ADMIN_EMAIL: 'admin@localhost.com',
      VITE_ADMIN_PASSWORD: 'admin-secret',
      VITE_APP_SEED_PASSWORD: 'seed-secret',
    },
  },
})
