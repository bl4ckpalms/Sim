import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// Base configuration shared across environments
export const baseConfig = defineConfig({
  plugins: [react()],
  
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@/components': resolve(__dirname, './src/components'),
      '@/services': resolve(__dirname, './src/services'),
      '@/types': resolve(__dirname, './src/types'),
      '@/utils': resolve(__dirname, './src/utils'),
      '@/hooks': resolve(__dirname, './src/hooks'),
      '@/theme': resolve(__dirname, './src/theme'),
      '@/aco': resolve(__dirname, './src/aco'),
      '@/fhir': resolve(__dirname, './src/fhir'),
      '@/assets': resolve(__dirname, './src/assets'),
    },
  },

  envPrefix: 'VITE_',

  css: {
    devSourcemap: true,
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@mui/material',
      '@mui/icons-material',
      'recharts',
    ],
    exclude: ['@vite/client', '@vite/env'],
  },
})