import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/grapholio/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {
        // three-render-objects imports WebGPU even when the graph uses WebGL.
        find: /^three\/webgpu$/,
        replacement: fileURLToPath(new URL('./src/webgpu-disabled.js', import.meta.url)),
      },
    ],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /[\\/]three[\\/]build[\\/]three\.core\.js$/ },
            { name: 'three-webgl', test: /[\\/]three[\\/]build[\\/]three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
