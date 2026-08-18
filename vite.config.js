import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { sites } from '@openai/sites-vite-plugin'

export default defineConfig({
  plugins: [vue(), sites()],
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
})
