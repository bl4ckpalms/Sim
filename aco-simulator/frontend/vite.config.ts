import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const isDev = mode === 'development'
  const isProd = mode === 'production'
  
  return {
  plugins: [react()],
  
  // Path resolution for TypeScript path mapping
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

  // Development server configuration
  server: {
    host: '127.0.0.1', // Localhost only for security
    port: 3000,
    open: false, // Don't auto-open browser for security
    cors: {
      origin: ['http://127.0.0.1:3000', 'http://localhost:3000'],
      credentials: true,
    },
    hmr: {
      port: 3001,
    },
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': [
        'camera=()',
        'microphone=()',
        'geolocation=()',
        'payment=()',
        'usb=()',
        'magnetometer=()',
        'gyroscope=()',
        'accelerometer=()'
      ].join(', '),
      ...(isDev ? {} : { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload' }),
      'Content-Security-Policy': [
        "default-src 'self'",
        isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self'", // unsafe-eval needed for Vite dev
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        isDev
          ? "connect-src 'self' http://127.0.0.1:8000 http://localhost:8000 https://api.cms.gov https://fhir.cms.gov ws://localhost:* ws://127.0.0.1:* wss://localhost:* wss://127.0.0.1:*"
          : "connect-src 'self' http://127.0.0.1:8000 http://localhost:8000 https://api.cms.gov https://fhir.cms.gov",
        "object-src 'none'",
        "media-src 'self'",
        "frame-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "manifest-src 'self'",
        "worker-src 'self'",
        "child-src 'none'"
      ].filter(Boolean).join('; '),
    },
  },

  // Build configuration
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: isDev ? 'inline' : false, // Use inline sourcemaps for dev, none for production
    minify: isProd ? 'terser' : false,
    chunkSizeWarningLimit: 500, // Stricter limit for healthcare apps
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vendor chunking strategy for optimal caching
          if (id.includes('node_modules')) {
            // Define chunk mappings for better maintainability
            const vendorChunks = [
              { patterns: ['react', 'react-dom'], chunk: 'vendor-react' },
              { patterns: ['@mui/', '@emotion/'], chunk: 'vendor-mui' },
              { patterns: ['recharts', 'd3', 'victory'], chunk: 'vendor-charts' },
              { patterns: ['fhir', 'hl7', '@types/fhir'], chunk: 'vendor-fhir' },
              { patterns: ['lodash', 'date-fns', 'uuid', 'crypto-js'], chunk: 'vendor-utils' },
              { patterns: ['@tanstack/react-query', 'zustand'], chunk: 'vendor-state' },
            ];

            for (const { patterns, chunk } of vendorChunks) {
              if (patterns.some(pattern => id.includes(pattern))) {
                return chunk;
              }
            }
            
            return 'vendor-misc';
          }
          
          // Application code chunking for logical separation
          const appChunks = [
            { pattern: '/src/services/fhir/', chunk: 'app-fhir' },
            { pattern: '/src/utils/aco/', chunk: 'app-simulation' },
            { pattern: '/src/components/charts/', chunk: 'app-charts' },
            { pattern: '/src/services/auth/', chunk: 'app-auth' },
          ];

          for (const { pattern, chunk } of appChunks) {
            if (id.includes(pattern)) {
              return chunk;
            }
          }
        },
        // Sanitize file names for security
        sanitizeFileName: (name) => name.replace(/[<>:"/\\|?*]/g, '_'),
        // Asset naming for cache busting
        assetFileNames: (assetInfo) => {
          const info = (assetInfo.name || 'asset').split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
      },
    },
    // Security: Remove console logs in production
    terserOptions: {
      compress: {
        drop_console: isProd,
        drop_debugger: isProd,
      },
    },
  },

  // Environment variable configuration
  envPrefix: 'VITE_',
  envDir: '.',
  
  // Load environment files in order of precedence
  // .env.local (highest priority, ignored by git)
  // .env.[mode] (e.g., .env.development, .env.production)
  // .env (lowest priority, committed to git as template)

  // Preview server configuration (for production builds)
  preview: {
    host: '127.0.0.1',
    port: 3000,
    cors: true,
  },

  // CSS configuration
  css: {
    devSourcemap: isDev,
  },

  // Optimize for healthcare data processing
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@mui/material',
      '@mui/icons-material',
      'recharts',
    ],
    exclude: ['@vite/client', '@vite/env'],
    // Force pre-bundling of healthcare-specific dependencies
    force: isDev,
  },

  // Define global constants for healthcare compliance
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
    __DEV__: isDev,
    __PROD__: isProd,
    __FHIR_VERSION__: JSON.stringify('4.0.1'),
    __CMS_COMPLIANCE__: true,
    __HIPAA_COMPLIANT__: true,
    __TEFCA_ENABLED__: JSON.stringify(process.env.VITE_TEFCA_ENABLED || 'false'),
  },
  }
})