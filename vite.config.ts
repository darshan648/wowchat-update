import path from 'path';
import checker from 'vite-plugin-checker';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';

const PORT = 8081;
const isSdkMode = process.env.BUILD_MODE === 'sdk';

const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
const appVersion = pkg.version;

fs.writeFileSync(
  path.resolve(__dirname, 'public/version.json'),
  JSON.stringify({ version: appVersion }, null, 2)
);

export default defineConfig({
  plugins: isSdkMode
    ? [react(), cssInjectedByJsPlugin()]
    : [
        checker({
          typescript: true,
          eslint: {
            useFlatConfig: true,
            lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
            dev: { logLevel: ['error'] },
          },
          overlay: {
            position: 'tl',
            initialIsOpen: false,
          },
        }),

        // ✅ Auto update PWA config
        VitePWA({
          registerType: 'autoUpdate', // <== This is the key line
          devOptions: {
            enabled: false,
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
            cleanupOutdatedCaches: true,
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MB, adjust as needed
          },
          manifest: {
            name: 'WowChat',
            short_name: 'App',
            start_url: '/',
            display: 'standalone',
            background_color: '#ffffff',
            theme_color: '#317EFB',
            icons: [
              {
                src: '/favicon.ico',
                sizes: '192x192',
                type: 'image/png',
              },
              {
                src: '/favicon.ico',
                sizes: '512x512',
                type: 'image/png',
              },
            ],
          },
        }),
      ],
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.resolve(process.cwd(), 'node_modules/$1'),
      },
      {
        find: /^src(.+)/,
        replacement: path.resolve(process.cwd(), 'src/$1'),
      },
    ],
  },
  server: { port: PORT, host: true },
  preview: { port: PORT, host: true },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  build: isSdkMode
    ? {
        lib: {
          entry: path.resolve(__dirname, 'src/sdk/index.jsx'),
          name: 'ChatAgent',
          fileName: () => 'chat-agent.js',
          formats: ['iife'],
        },
        rollupOptions: {
          output: {
            inlineDynamicImports: true,
            assetFileNames: 'assets/[name].[ext]',
          },
        },
        outDir: 'dist/sdk',
        emptyOutDir: true,
      }
    : {
        target: 'esnext',
        sourcemap: true,
        outDir: 'dist',
        rollupOptions: {
          output: {
            entryFileNames: `assets/index.${appVersion}.js`,
            chunkFileNames: `assets/[name].${appVersion}.js`,
            assetFileNames: `assets/[name].${appVersion}.[ext]`,
          },
        },
      },
});
