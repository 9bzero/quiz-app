import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base so the build works locally and under a GitHub Pages
// project path (https://<user>.github.io/quiz-app/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
