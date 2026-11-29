import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Browser } from '@capacitor/browser'
import { APK_URL, acceptRelease, checkForRelease, dismissRelease, isNativeApp, type ReleaseInfo } from '../lib/release'

interface ReleaseContextValue {
  update: ReleaseInfo | null
  isNative: boolean
  downloadUrl: string
  applyUpdate: () => void
  dismissUpdate: () => void
  refresh: () => void
}

const ReleaseContext = createContext<ReleaseContextValue | null>(null)

export function ReleaseProvider({ children }: { children: ReactNode }) {
  const [update, setUpdate] = useState<ReleaseInfo | null>(null)

  const refresh = useCallback(() => {
    void checkForRelease().then((info) => {
      if (info) setUpdate(info)
    })
  }, [])

  useEffect(() => {
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', refresh)

    let worker: ServiceWorkerRegistration | null = null
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.ready
        .then((registration) => {
          worker = registration
          registration.addEventListener('updatefound', refresh)
        })
        .catch(() => {
          // Sin service worker la comprobación por version.json sigue funcionando.
        })
    }

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', refresh)
      worker?.removeEventListener('updatefound', refresh)
    }
  }, [refresh])

  const applyUpdate = useCallback(() => {
    if (!update) return

    if (isNativeApp()) {
      // En el APK no se puede recargar la web: se abre el enlace del nuevo
      // instalador. Android actualiza la app encima conservando los datos.
      void Browser.open({ url: update.apkUrl || APK_URL }).catch(() => {
        window.open(update.apkUrl || APK_URL, '_blank', 'noopener')
      })
      return
    }

    acceptRelease(update)
    setUpdate(null)
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
        }
      }).catch(() => {
        // Si no hay worker esperando, basta con recargar la página.
      })
    }
    window.location.reload()
  }, [update])

  const dismissUpdate = useCallback(() => {
    if (!update) return
    dismissRelease(update)
    setUpdate(null)
  }, [update])

  return (
    <ReleaseContext.Provider value={{
      update,
      isNative: isNativeApp(),
      downloadUrl: update?.apkUrl || APK_URL,
      applyUpdate,
      dismissUpdate,
      refresh,
    }}>
      {children}
    </ReleaseContext.Provider>
  )
}

export function useRelease(): ReleaseContextValue {
  const context = useContext(ReleaseContext)
  if (!context) throw new Error('useRelease debe usarse dentro de ReleaseProvider')
  return context
}
