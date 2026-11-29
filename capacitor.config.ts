import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.noellexe.animeverse',
  appName: 'ANIMEVERSE',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    Browser: {
      // El enlace de actualización se abre fuera de la app, en el navegador.
    },
  },
}

export default config
