/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { InlineConfig } from 'vitest/node'

// https://vitejs.dev/config/
// Konfigurasi Vite: plugin React untuk JSX dan legacy untuk dukungan browser lama.
// Bagian test menentukan lingkungan pengujian unit menggunakan jsdom.
const config = {
  plugins: [
    react(),
    legacy()
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  } satisfies InlineConfig
}

export default defineConfig(config)
