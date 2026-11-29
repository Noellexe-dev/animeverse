import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  THEMES,
  THEME_BACKGROUNDS,
  type ResolvedMode,
  type ThemeId,
  type ThemeMode,
} from '../lib/themes'

interface ThemeContextValue {
  theme: ThemeId
  mode: ThemeMode
  resolvedMode: ResolvedMode
  setTheme: (theme: ThemeId) => void
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const THEME_KEY = 'animeverse:theme'
const MODE_KEY = 'animeverse:theme-mode'

function readTheme(): ThemeId {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return THEMES.some((item) => item.id === value) ? (value as ThemeId) : 'animeverse'
  } catch {
    return 'animeverse'
  }
}

function readMode(): ThemeMode {
  try {
    const value = localStorage.getItem(MODE_KEY)
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'dark'
  } catch {
    return 'dark'
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // almacenamiento no disponible
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(readTheme)
  const [mode, setModeState] = useState<ThemeMode>(readMode)
  const [resolvedMode, setResolvedMode] = useState<ResolvedMode>('dark')

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const effective: ResolvedMode = mode === 'system'
        ? (media.matches ? 'dark' : 'light')
        : mode
      const root = document.documentElement
      root.dataset.theme = theme
      root.dataset.mode = effective
      root.dataset.preference = mode
      root.style.colorScheme = effective
      setResolvedMode(effective)
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', THEME_BACKGROUNDS[theme][effective])
    }

    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme, mode])

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next)
    save(THEME_KEY, next)
  }, [])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    save(MODE_KEY, next)
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, mode, resolvedMode, setTheme, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return context
}
