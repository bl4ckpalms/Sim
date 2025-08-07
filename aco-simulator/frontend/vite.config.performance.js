import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { bundleStats } from 'rollup-plugin-bundle-stats';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Performance-focused Vite configuration
export default defineConfig(({ command, mode }) => {
  const isDev = mode === 'development';
  const isAnalyze = mode === 'analyze';

  return {
    plugins: [
      react(),
      
      // Bundle analysis plugins (only in analyze mode)
      ...(isAnalyze ? [
        visualizer({
          filename: 'dist/bundle-analysis.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
        }),
        bundleStats({
          baseline: true,
          compare: true,
          html: true,
          json: true,
          outDir: 'dist/performance',
        }),
      ] : []),
    ],

    // Enhanced performance monitoring
    build: {
      target: 'es2022',
      outDir: 'dist',
      sourcemap: isDev || isAnalyze,
      minify: 'terser',
      chunkSizeWarningLimit: 300, // Stricter for performance analysis
      cssCodeSplit: true,
      assetsInlineLimit: 4096,
      
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Enhanced chunking for performance
            if (id.includes('node_modules')) {
              const vendorChunks = [
                { patterns: ['react', 'react-dom'], chunk: 'vendor-react' },
                { patterns: ['@mui/', '@emotion/'], chunk: 'vendor-mui' },
                { patterns: ['recharts', 'd3'], chunk: 'vendor-charts' },
                { patterns: ['fhir', 'hl7'], chunk: 'vendor-fhir' },
                { patterns: ['lodash', 'date-fns', 'uuid'], chunk: 'vendor-utils' },
                { patterns: ['@tanstack/react-query', 'zustand'], chunk: 'vendor-state' },
              ];

              for (const { patterns, chunk } of vendorChunks) {
                if (patterns.some(pattern => id.includes(pattern))) {
                  return chunk;
                }
              }
              
              return 'vendor-misc';
            }
            
            // Application code chunking
            const appChunks = [
              { pattern: '/src/services/fhir/', chunk: 'app-fhir' },
              { pattern: '/src/utils/aco/', chunk: 'app-simulation' },
              { pattern: '/src/components/charts/', chunk: 'app-charts' },
              { pattern: '/src/services/auth/', chunk: 'app-auth' },
              { pattern: '/src/pages/', chunk: 'app-pages' },
            ];

            for (const { pattern, chunk } of appChunks) {
              if (id.includes(pattern)) {
                return chunk;
              }
            }
          },
          
          // Performance-optimized naming
          sanitizeFileName: (name) => name.replace(/[<>:"/\\|?*]/g, '_'),
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split('.');
            const ext = info[info.length - 1];
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
              return `assets/images/[name]-[hash][extname]`;
            }
            if (/woff|woff2|ttf|eot/i.test(ext)) {
              return `assets/fonts/[name]-[hash][extname]`;
            }
            return `assets/[name]-[hash][extname]`;
          },
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
        },
      },
      
      // Performance optimizations
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.warn'],
          passes: 2,
        },
        mangle: {
          safari10: false,
        },
        format: {
          comments: false,
        },
      },
      
      // Enable tree-shaking
      treeshake: {
        preset: 'smallest',
        moduleSideEffects: false,
      },
    },

    // Performance monitoring
    define: {
      __PERFORMANCE_MODE__: true,
      __ANALYZE_MODE__: isAnalyze,
    },

    // Optimize for performance
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        '@mui/material',
        '@mui/icons-material',
        'recharts',
        'date-fns',
      ],
      exclude: ['@vite/client', '@vite/env'],
      force: false,
    },

    // Enhanced resolve for performance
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
  };
});