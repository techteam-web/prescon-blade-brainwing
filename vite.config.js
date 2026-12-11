import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(),
  react()],
  server: {
    port: 5183,
    strictPort: true,
  },
  build: {
    rolldownOptions: {
      output: {
        // The libraries change only when a dependency is upgraded; the app changes on
        // every deploy. Kept in chunks of their own so a visitor who reloads after a
        // deploy re-downloads the app's own code and takes react and gsap from the
        // browser's cache. MapLibre and Marzipano are loaded on demand by dynamic
        // imports (BladeMap.jsx, src/lib/marzipano.js); the group below only names
        // Marzipano's chunk — it was coming out as "src-<hash>.js".
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'gsap', test: /node_modules[\\/](gsap|@gsap)[\\/]/ },
            { name: 'marzipano', test: /node_modules[\\/]marzipano[\\/]/ },
          ],
        },
      },
    },
  },
})
