import { useCallback, useEffect, useState } from 'react'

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
  const [installed, setInstalled] = useState(detectStandalone)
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

  return { canInstall: Boolean(promptEvent) && !installed, installed, isIOS, promptInstall }
}

interface InstallAppProps {
  compact?: boolean
}

export function InstallApp({ compact = false }: InstallAppProps) {
  const { canInstall, installed, isIOS, promptInstall } = useInstallApp()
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
        ✅ ANIMEVERSE ya está en tu pantalla de inicio.
      </p>
    )
  }

  if (compact) {
    return (
      <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/5 p-3 text-center">
        <p className="text-xs font-bold text-white">Llévala en tu teléfono 📱</p>
        {canInstall ? (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="mt-2 w-full rounded-full bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-cyan-500"
          >
            Añadir a pantalla de inicio
          </button>
        ) : (
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Menú del navegador → <strong className="text-slate-300">Añadir a pantalla de inicio</strong>.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/5 p-4 sm:p-5">
      <h2 className="text-xl font-bold text-white">Poner ANIMEVERSE en tu pantalla 📱</h2>
      <p className="mt-1 text-sm text-slate-400">
        Se abre como una app desde tu pantalla de inicio. Tus datos siguen guardados en tu cuenta.
      </p>

      {canInstall ? (
        <button
          type="button"
          onClick={() => void promptInstall()}
          className="mt-4 w-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white hover:opacity-90 sm:w-auto"
        >
          Añadir a pantalla de inicio
        </button>
      ) : (
        <ol className="mt-4 space-y-1.5 text-sm text-slate-300">
          {isIOS ? (
            <>
              <li>1️⃣ Abre esta página en <strong className="text-white">Safari</strong>.</li>
              <li>2️⃣ Toca <strong className="text-white">Compartir</strong> (cuadrado con flecha ↑).</li>
              <li>3️⃣ Toca <strong className="text-white">Añadir a pantalla de inicio</strong> → <strong className="text-white">Añadir</strong>.</li>
            </>
          ) : (
            <>
              <li>1️⃣ Abre esta página en <strong className="text-white">Chrome</strong>.</li>
              <li>2️⃣ Toca el menú <strong className="text-white">⋮</strong>.</li>
              <li>3️⃣ Toca <strong className="text-white">Añadir a pantalla de inicio</strong>.</li>
            </>
          )}
        </ol>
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
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Cuando subamos una versión nueva verás un aviso 🆕 en la campana 🔔 con el botón <strong className="text-slate-300">Actualizar</strong>.
      </p>
    </div>
  )
}
