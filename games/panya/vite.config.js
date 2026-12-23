import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  // dist/index.html を相対パスで開けるようにする（ゲームパークからのリンク用）
  base: './',
  plugins: [
    react(),
    tailwindcss(),
  ],
})
