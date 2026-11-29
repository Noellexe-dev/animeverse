export type ThemeId =
  | 'animeverse'
  | 'retro'
  | 'pirata'
  | 'y2k'
  | 'frutiger-aero'
  | 'frutiger-eco'
  | 'frutiger-metro'
  | 'punk'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedMode = 'light' | 'dark'

export interface ThemeOption {
  id: ThemeId
  label: string
  emoji: string
  hint: string
}

export const THEMES: ThemeOption[] = [
  { id: 'animeverse', label: 'ANIMEVERSE', emoji: '🌌', hint: 'El estilo original' },
  { id: 'retro', label: 'Retro', emoji: '🕹️', hint: 'Pixel, monopunto y líneas' },
  { id: 'pirata', label: 'Pirata', emoji: '🏴‍☠️', hint: 'Pergamino, oro y madera' },
  { id: 'y2k', label: 'Y2K', emoji: '💿', hint: 'Cromo, rosa y burbujas' },
  { id: 'frutiger-aero', label: 'Frutiger Aero', emoji: '🫧', hint: 'Cielo brillante y cristal' },
  { id: 'frutiger-eco', label: 'Frutiger Eco', emoji: '🌿', hint: 'Verde natural y suave' },
  { id: 'frutiger-metro', label: 'Frutiger Metro', emoji: '🧩', hint: 'Baldosas y naranja' },
  { id: 'punk', label: 'Punk', emoji: '⚡', hint: 'Neón, rosa y rebelde' },
]

export const THEME_BACKGROUNDS: Record<ThemeId, Record<ResolvedMode, string>> = {
  animeverse: { dark: '#0b0b14', light: '#f8fafc' },
  retro: { dark: '#101010', light: '#f4f1e1' },
  pirata: { dark: '#1a120b', light: '#f5ead2' },
  y2k: { dark: '#12061f', light: '#fdf4ff' },
  'frutiger-aero': { dark: '#071a2b', light: '#eaf7ff' },
  'frutiger-eco': { dark: '#0c1a12', light: '#eef8ef' },
  'frutiger-metro': { dark: '#17181c', light: '#f2f3f5' },
  punk: { dark: '#0a0a0a', light: '#f5f5f5' },
}

export const MODE_OPTIONS: Array<{ id: ThemeMode; label: string; emoji: string }> = [
  { id: 'light', label: 'Blanco', emoji: '☀️' },
  { id: 'dark', label: 'Negro', emoji: '🌙' },
  { id: 'system', label: 'Sistema', emoji: '🖥️' },
]
