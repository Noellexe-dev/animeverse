import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Rutas relativas: funcionan igual en GitHub Pages (/animeverse/) y dentro del
// APK de Android, donde los archivos se sirven desde la raíz de la app.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
