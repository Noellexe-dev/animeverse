import { BUILD_ID } from './buildInfo'

export interface ReleaseInfo {
  version: string
  label?: string
  notes?: string[]
}

const VERSION_KEY = 'animeverse:version'
const DISMISSED_KEY = 'animeverse:update-dismissed'
export const VERSION_URL = `${import.meta.env.BASE_URL}version.json`

/** La versión que el usuario tiene ahora mismo en la web/PWA. */
export function currentVersion(): string {
  return BUILD_ID
}

/**
 * Devuelve la versión nueva cuando la web publicada es más reciente que la que
 * ya tiene este dispositivo. `undefined` significa "no se pudo comprobar".
 * En PWA la comprobación usa su propia ruta, sin enlaces externos.
 */
export async function checkForRelease(): Promise<ReleaseInfo | null | undefined> {
  try {
    const response = await fetch(VERSION_URL, { cache: 'no-store' })
    if (!response.ok) return undefined
    const data = (await response.json()) as ReleaseInfo
    if (!data.version) return undefined

    const seen = localStorage.getItem(VERSION_KEY)
    if (!seen) {
      // Primera visita: se toma como actual para no molestar con un aviso viejo.
      localStorage.setItem(VERSION_KEY, data.version)
      return null
    }
    if (seen === data.version) return null
    if (localStorage.getItem(DISMISSED_KEY) === data.version) return null
    return data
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
