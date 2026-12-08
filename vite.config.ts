import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative asset paths, so that the build also works under the GitHub Pages sub-path.
export default defineConfig({ base: './', plugins: [react()] })
