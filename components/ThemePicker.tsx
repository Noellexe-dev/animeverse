import { useTheme } from '../context/ThemeContext'
import { MODE_OPTIONS, THEMES } from '../lib/themes'

interface ThemePickerProps {
  compact?: boolean
}

export function ThemePicker({ compact = false }: ThemePickerProps) {
  const { theme, mode, resolvedMode, setTheme, setMode } = useTheme()

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Modo</p>
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((option) => {
            const active = mode === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setMode(option.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active ? 'bg-violet-600 text-white' : 'border border-white/15 text-slate-300 hover:bg-white/5'
                }`}
              >
                <span aria-hidden="true">{option.emoji}</span>
                {option.label}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {mode === 'system'
            ? `Siguiendo tu dispositivo: ahora ${resolvedMode === 'dark' ? 'negro' : 'blanco'}.`
            : `Ahora estás en modo ${resolvedMode === 'dark' ? 'negro' : 'blanco'}.`}
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Estilo de la página</p>
        <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {THEMES.map((option) => {
            const active = theme === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={`rounded-2xl border p-2.5 text-left transition-colors sm:p-3 ${
                  active
                    ? 'border-violet-400 bg-violet-500/15'
                    : 'border-white/10 bg-white/5 hover:border-violet-400/40'
                }`}
              >
                <span className="block text-xl" aria-hidden="true">{option.emoji}</span>
                <span className="mt-1 block text-sm font-bold text-white">{option.label}</span>
                <span className={`mt-0.5 block text-[11px] text-slate-400 ${compact ? 'hidden sm:block' : ''}`}>{option.hint}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
