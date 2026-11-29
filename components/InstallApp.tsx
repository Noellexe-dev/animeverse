import { useCallback, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { APK_URL, currentVersion, isNativeApp } from '../lib/release'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function detectStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function detectIOS(): boolean {
  const agent = window.navigator.userAgent
  return /iPad|iPhone|iPod/.test(agent) || (agent.includes('Mac') && window.navigator.maxTouchPoints > 1)
}

export function useInstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => detectStandalone() || Capacitor.isNativePlatform())
  const [isIOS] = useState(detectIOS)

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setPromptEvent(event as InstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setPromptEvent(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!promptEvent) return
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    if (choice.outcome === 'accepted') setInstalled(true)
    setPromptEvent(null)
  }, [promptEvent])

  return {
    canInstall: Boolean(promptEvent) && !installed,
    installed,
    isIOS,
    isNative: isNativeApp(),
    promptInstall,
  }
}

interface InstallAppProps {
  compact?: boolean
}

export function InstallApp({ compact = false }: InstallAppProps) {
  const { canInstall, installed, isIOS, isNative, promptInstall } = useInstallApp()
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${import.meta.env.BASE_URL}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (installed) {
    return (
      <p className={`rounded-2xl border border-emerald-400/25 bg-emerald-500/5 ${compact ? 'p-3 text-xs' : 'p-4 text-sm'} text-emerald-200`}>
        ✅ ANIMEVERSE ya está instalada en este dispositivo.
        {isNative && <span className="mt-1 block text-xs opacity-80">Versión: {currentVersion()}</span>}
      </p>
    )
  }

  if (compact) {
    return (
      <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/5 p-3 text-center">
        <p className="text-xs font-bold text-white">Llévala en tu teléfono 📱</p>
        {!isIOS && (
          <a
            href={APK_URL}
            className="mt-2 block w-full rounded-full bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-cyan-500"
          >
            Descargar app Android (APK)
          </a>
        )}
        {canInstall ? (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="mt-2 w-full rounded-full border border-violet-400/40 px-4 py-2.5 text-xs font-bold text-violet-200 hover:bg-violet-500/10"
          >
            Instalar desde el navegador
          </button>
        ) : (
          isIOS && (
            <p className="mt-1 text-[11px] leading-snug text-slate-400">
              En iPhone: botón Compartir → Añadir a pantalla de inicio.
            </p>
          )
        )}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/5 p-4 sm:p-5">
      <h2 className="text-xl font-bold text-white">Instalar ANIMEVERSE</h2>
      <p className="mt-1 text-sm text-slate-400">
        Descarga el APK e instálalo como una app de verdad. Las actualizaciones llegan con un aviso en la campana 🔔.
      </p>

      {!isIOS && (
        <div className="mt-4 rounded-xl border border-cyan-400/25 bg-black/20 p-3">
          <a
            href={APK_URL}
            className="block w-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-center text-sm font-bold text-white hover:opacity-90"
          >
            Descargar app Android (APK)
          </a>
          <p className="mt-2 text-xs leading-snug text-slate-400">
            Si Android pregunta, permite <strong className="text-slate-300">instalar apps desconocidas</strong> una sola vez.
            Después las versiones nuevas se instalan encima y conservan tus datos.
          </p>
        </div>
      )}

      {canInstall && (
        <button
          type="button"
          onClick={() => void promptInstall()}
          className="mt-4 w-full rounded-full border border-violet-400/40 px-5 py-3 text-sm font-bold text-violet-200 hover:bg-violet-500/10 sm:w-auto"
        >
          Instalar desde el navegador
        </button>
      )}

      {isIOS ? (
        <ol className="mt-4 space-y-1.5 text-sm text-slate-300">
          <li>1️⃣ Abre esta página en <strong className="text-white">Safari</strong>.</li>
          <li>2️⃣ Toca el botón <strong className="text-white">Compartir</strong> (cuadrado con flecha ↑).</li>
          <li>3️⃣ Toca <strong className="text-white">Añadir a pantalla de inicio</strong> → <strong className="text-white">Añadir</strong>.</li>
        </ol>
      ) : (
        !canInstall && !isIOS && (
          <p className="mt-4 text-sm text-slate-400">
            También puedes abrir la web en Chrome y usar el menú ⋮ → <strong className="text-slate-300">Añadir a pantalla de inicio</strong>.
          </p>
        )
      )}

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Enlace de la app</p>
        <code className="mt-2 block break-all rounded-xl bg-black/25 px-3 py-2 text-xs text-cyan-200">{link}</code>
        <button
          type="button"
          onClick={() => void copyLink()}
          className="mt-2 rounded-full border border-cyan-400/30 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
        >
          {copied ? 'Enlace copiado ✓' : 'Copiar enlace de la web'}
        </button>
        {!isIOS && (
          <>
            <code className="mt-3 block break-all rounded-xl bg-black/25 px-3 py-2 text-xs text-cyan-200">{APK_URL}</code>
            <button
              type="button"
              onClick={() => { void navigator.clipboard.writeText(APK_URL).then(() => setCopied(true)).catch(() => setCopied(false)) }}
              className="mt-2 rounded-full border border-cyan-400/30 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
            >
              Copiar enlace del APK
            </button>
          </>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Cuando subamos una versión nueva verás un aviso en la campana 🔔 con el botón <strong className="text-slate-300">Descargar</strong>.
        Los datos siguen necesitando internet.
      </p>
    </div>
  )
}
