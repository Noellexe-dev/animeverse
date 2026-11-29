import { useRelease } from '../context/ReleaseContext'

export function UpdateBanner() {
  const { update, applyUpdate, dismissUpdate } = useRelease()

  if (!update) return null

  return (
    <div className="border-b border-violet-400/30 bg-violet-600/20 px-4 py-2.5 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-start gap-2 text-sm sm:gap-3">
        <span aria-hidden="true">🆕</span>
        <div className="min-w-0 flex-1 leading-snug text-violet-100">
          <p>
            <strong>Hay una versión nueva de ANIMEVERSE.</strong> Toca actualizar para ver los cambios.
          </p>
          {update.notes && update.notes.length > 0 && (
            <ul className="mt-1 space-y-0.5 text-xs text-violet-200/85">
              {update.notes.slice(0, 3).map((note) => <li key={note}>• {note}</li>)}
            </ul>
          )}
        </div>
        <button
          type="button"
          onClick={applyUpdate}
          className="shrink-0 rounded-full bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-500"
        >
          Actualizar
        </button>
        <button
          type="button"
          onClick={dismissUpdate}
          className="shrink-0 rounded-full px-2 py-2 text-xs text-violet-200 hover:bg-white/10"
        >
          Ahora no
        </button>
      </div>
    </div>
  )
}
