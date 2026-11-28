import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { animes as seedAnimes } from '../data/anime'
import { supabase } from '../lib/supabase'
import type { Anime, AnimeStatus } from '../types'

export type AnimeInput = Omit<Anime, 'id'> & { id?: string }

interface CatalogContextValue {
  animes: Anime[]
  loading: boolean
  isRemote: boolean
  saveAnime: (input: AnimeInput, imageFile?: File | null) => Promise<string | null>
  deleteAnime: (id: string) => Promise<string | null>
  importSeed: () => Promise<string | null>
  reload: () => Promise<void>
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

function mapStatus(status: AnimeStatus | string | null | undefined): AnimeStatus {
  if (status === 'Clásico' || status === 'Reciente') return 'Estrenado'
  if (status === 'Próximamente') return 'Por estrenar'
  if (status === 'En emisión') return 'Al aire'
  if (status === 'Al aire' || status === 'Por estrenar' || status === 'Estrenado') return status
  return 'Estrenado'
}

function genresFrom(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean)
  return String(value ?? '').split(',').map((item) => item.trim()).filter(Boolean)
}

type AnimeRow = Record<string, unknown>

function fromRow(row: AnimeRow): Anime {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    japaneseTitle: String(row.japanese_title ?? row.japaneseTitle ?? ''),
    romaji: row.romaji ? String(row.romaji) : null,
    englishTitle: row.english_title ? String(row.english_title) : null,
    synopsis: String(row.synopsis ?? ''),
    genres: genresFrom(row.genres),
    year: Number(row.year) || 0,
    episodes: Number(row.episodes) || 0,
    rating: Number(row.rating) || 0,
    studio: String(row.studio ?? ''),
    creator: row.creator ? String(row.creator) : null,
    image: String(row.image ?? row.image_url ?? ''),
    status: mapStatus(row.status as AnimeStatus),
  }
}

function toRow(anime: Anime): AnimeRow {
  return {
    id: anime.id,
    title: anime.title,
    japanese_title: anime.japaneseTitle ?? '',
    romaji: anime.romaji ?? null,
    english_title: anime.englishTitle ?? null,
    synopsis: anime.synopsis ?? '',
    genres: anime.genres,
    year: anime.year || null,
    episodes: anime.episodes || null,
    rating: anime.rating || 0,
    studio: anime.studio ?? '',
    creator: anime.creator ?? null,
    image: anime.image,
    status: anime.status,
    updated_at: new Date().toISOString(),
  }
}

function seedRows(): AnimeRow[] {
  return seedAnimes.map((anime) => toRow({ ...anime, status: mapStatus(anime.status) }))
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [animes, setAnimes] = useState<Anime[]>(() => seedAnimes.map((anime) => ({ ...anime, status: mapStatus(anime.status) })))
  const [loading, setLoading] = useState(true)
  const [isRemote, setIsRemote] = useState(false)

  const reload = useCallback(async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    const { data, error } = await supabase.from('animes').select('*').order('title', { ascending: true })
    if (error || !data || data.length === 0) {
      setAnimes(seedAnimes.map((anime) => ({ ...anime, status: mapStatus(anime.status) })))
      setIsRemote(false)
      setLoading(false)
      return
    }
    setAnimes(data.map((row) => fromRow(row as AnimeRow)))
    setIsRemote(true)
    setLoading(false)
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    const client = supabase
    if (!client) return
    const channel = client
      .channel('animeverse-catalog')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'animes' }, () => void reload())
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [reload])

  const uploadCover = useCallback(async (id: string, file: File): Promise<{ url?: string; error?: string }> => {
    if (!supabase) return { error: 'La conexión con Supabase no está disponible.' }
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `covers/${id}/${Date.now()}.${extension}`
    const { error } = await supabase.storage.from('post-images').upload(path, file, {
      contentType: file.type,
      upsert: true,
    })
    if (error) return { error: `No se pudo subir la portada: ${error.message}` }
    return { url: supabase.storage.from('post-images').getPublicUrl(path).data.publicUrl }
  }, [])

  const importSeed = useCallback(async (): Promise<string | null> => {
    if (!supabase) return 'La conexión con Supabase no está disponible.'
    const { error } = await supabase.from('animes').upsert(seedRows(), { onConflict: 'id' })
    if (error) return error.message
    await reload()
    return null
  }, [reload])

  const saveAnime = useCallback(async (input: AnimeInput, imageFile?: File | null): Promise<string | null> => {
    if (!supabase) return 'La conexión con Supabase no está disponible.'
    if (!input.title.trim()) return 'Escribe el nombre del anime.'
    if (!isRemote) {
      const seedError = await importSeed()
      if (seedError) return seedError
    }

    const id = input.id?.trim() || `${slugify(input.title) || 'anime'}-${Date.now().toString(36)}`
    let image = input.image?.trim() ?? ''
    if (imageFile) {
      const result = await uploadCover(id, imageFile)
      if (result.error) return result.error
      image = result.url ?? ''
    }
    if (!image) return 'Agrega una imagen o sube una portada.'

    const { error } = await supabase.from('animes').upsert(
      toRow({
        ...input,
        id,
        title: input.title.trim(),
        genres: input.genres,
        image,
        status: mapStatus(input.status),
      }),
      { onConflict: 'id' },
    )
    if (error) return error.message
    await reload()
    return null
  }, [isRemote, importSeed, uploadCover, reload])

  const deleteAnime = useCallback(async (id: string): Promise<string | null> => {
    if (!supabase) return 'La conexión con Supabase no está disponible.'
    if (!isRemote) {
      const seedError = await importSeed()
      if (seedError) return seedError
    }
    const { error } = await supabase.from('animes').delete().eq('id', id)
    if (error) return error.message
    await reload()
    return null
  }, [isRemote, importSeed, reload])

  return (
    <CatalogContext.Provider value={{ animes, loading, isRemote, saveAnime, deleteAnime, importSeed, reload }}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog debe usarse dentro de CatalogProvider')
  return context
}
