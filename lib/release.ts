import { Capacitor } from '@capacitor/core'
import { BUILD_ID } from './buildInfo'

export interface ReleaseInfo {
  version: string
  label?: string
  apkUrl?: string
}

const VERSION_KEY = 'animeverse:version'
const DISMISSED_KEY = 'animeverse:update-dismissed'
export const APK_URL = 'https://github.com/Noellexe-dev/animeverse/releases/latest/download/animeverse.apk'

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/** La versión que el usuario tiene instalada ahora mismo. */
export function currentVersion(): string {
  return BUILD_ID
}

// Dentro del APK los archivos se sirven desde https://localhost, así que la
// comprobación de versión apunta a la web publicada. En la web usa su propia ruta.
export const VERSION_URL = isNativeApp()
  ? 'https://noellexe-dev.github.io/animeverse/version.json'
  : `${import.meta.env.BASE_URL}version.json`

/**
 * Devuelve la versión nueva cuando la web publicada es más reciente que la que
 * ya tiene este dispositivo. `undefined` significa "no se pudo comprobar".
 */
export async function checkForRelease(): Promise<ReleaseInfo | null | undefined> {
  try {
    const response = await fetch(VERSION_URL, { cache: 'no-store' })
    if (!response.ok) return undefined
    const data = (await response.json()) as ReleaseInfo
    if (!data.version) return undefined
    const info: ReleaseInfo = { ...data, apkUrl: data.apkUrl || APK_URL }

    if (isNativeApp()) {
      // El APK lleva su propia versión grabada; no depende del navegador.
      if (info.version === BUILD_ID) return null
      if (localStorage.getItem(DISMISSED_KEY) === info.version) return null
      return info
    }

    const seen = localStorage.getItem(VERSION_KEY)
    if (!seen) {
      // Primera visita: se toma como actual para no molestar con un aviso viejo.
      localStorage.setItem(VERSION_KEY, info.version)
      return null
    }
    if (seen === info.version) return null
    if (localStorage.getItem(DISMISSED_KEY) === info.version) return null
    return info
  } catch {
    return undefined
  }
}

export function acceptRelease(info: ReleaseInfo): void {
  localStorage.setItem(VERSION_KEY, info.version)
  localStorage.removeItem(DISMISSED_KEY)
}

export function dismissRelease(info: ReleaseInfo): void {
  localStorage.setItem(DISMISSED_KEY, info.version)
}
