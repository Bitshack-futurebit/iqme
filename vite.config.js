import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Because all puzzle items are generated as inline SVG inside the JS bundle,
// caching the built JS/CSS/HTML is enough to make the whole test work offline.
export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'IQme: quick tests that work offline',
        short_name: 'IQme',
        description: 'Matrix Reasoning, Worldview Compass and Bitcoin Alignment Index. Works offline.',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}']
      }
    })
  ]
});
