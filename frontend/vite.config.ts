
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({

  plugins: [
    react(),
    tailwindcss(),
  ],

  test: {

    environment: 'jsdom',

    setupFiles: [
      './src/test/setup.ts',
    ],

    include: [
      'src/**/*.test.ts',
      'src/**/*.test.tsx',
    ],

    clearMocks: true,

    coverage: {

      provider: 'v8',

      reporter: [
        'text',
        'html',
        'lcov',
      ],

      include: [
        'src/utils/**/*.ts',
        'src/components/**/*.tsx',
        'src/hooks/**/*.ts',
        'src/api/**/*.ts',
      ],

      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        'src/test/**',
      ],

    },

  },

})
