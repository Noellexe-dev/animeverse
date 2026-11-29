import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Rutas relativas: la web y la PWA funcionan igual en cualquier carpeta.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
