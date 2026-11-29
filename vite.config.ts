import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site at /rijal-al-fajr-bangladesh/ — assets must use this base.
  base: '/rijal-al-fajr-bangladesh/',
  plugins: [react(), tailwindcss()],
})
