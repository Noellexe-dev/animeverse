import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { animes as seedAnimes } from '../data/anime'
import { normalizeTitle, translateSynopsis, type AnilistCandidate } from '../lib/anilist'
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
  importAnilistAnimes: (items: AnilistCandidate[]) => Promise<{ added: number; skipped: number; error?: string }>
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
    anilist_id: row.anilist_id ? Number(row.anilist_id) : null,
    source: row.source ? String(row.source) : null,
    manually_edited: Boolean(row.manually_edited),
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
    anilist_id: anime.anilist_id ?? null,
    source: anime.source ?? null,
    manually_edited: Boolean(anime.manually_edited),
    updated_at: new Date().toISOString(),
  }
}

function seedRows(): AnimeRow[] {
  return seedAnimes.map((anime) => toRow({
    ...anime,
    status: mapStatus(anime.status),
    source: 'seed',
    manually_edited: false,
  }))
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

    let anilistId = input.anilist_id ?? null
    let source = input.source ?? null
    if (input.id) {
      const { data: previous } = await supabase
        .from('animes')
        .select('anilist_id,source')
        .eq('id', input.id)
        .maybeSingle()
      if (previous) {
        anilistId = anilistId ?? (previous.anilist_id ? Number(previous.anilist_id) : null)
        source = source ?? (previous.source ? String(previous.source) : null)
      }
    }

    const { error } = await supabase.from('animes').upsert(
      toRow({
        ...input,
        id,
        title: input.title.trim(),
        genres: input.genres,
        image,
        status: mapStatus(input.status),
        anilist_id: anilistId,
        source: source ?? 'manual',
        manually_edited: true,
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

  const importAnilistAnimes = useCallback(async (items: AnilistCandidate[]): Promise<{ added: number; skipped: number; error?: string }> => {
    if (!supabase) {
      return { added: 0, skipped: items.length, error: 'La conexión con Supabase no está disponible.' }
    }
    if (!isRemote) {
      const seedError = await importSeed()
      if (seedError) return { added: 0, skipped: items.length, error: seedError }
    }

    const { data: existingRows, error: readError } = await supabase
      .from('animes')
      .select('id,title,japanese_title,romaji,english_title,anilist_id')

    if (readError) return { added: 0, skipped: items.length, error: readError.message }

    const usedIds = new Set<string>()
    const usedTitles = new Set<string>()

    for (const row of existingRows ?? []) {
      const id = String(row.id ?? '')
      if (id) usedIds.add(id)
      if (row.anilist_id) usedIds.add(`anilist:${Number(row.anilist_id)}`)
      for (const name of [row.title, row.japanese_title, row.romaji, row.english_title]) {
        const key = normalizeTitle(String(name ?? ''))
        if (key) usedTitles.add(key)
      }
    }

    const rows: AnimeRow[] = []
    let skipped = 0

    for (const item of items) {
      const id = `anilist-${item.sourceId}`
      const titleKey = normalizeTitle(item.title)
      const isDuplicate =
        usedIds.has(id) ||
        usedIds.has(`anilist:${item.sourceId}`) ||
        usedTitles.has(titleKey)

      if (isDuplicate) {
        skipped += 1
        continue
      }

      usedIds.add(id)
      usedIds.add(`anilist:${item.sourceId}`)
      for (const name of [item.title, item.japaneseTitle, item.romaji, item.englishTitle]) {
        const key = normalizeTitle(name)
        if (key) usedTitles.add(key)
      }

      const synopsis = item.synopsis ? await translateSynopsis(item.synopsis) : ''
      rows.push(toRow({
        id,
        title: item.title,
        japaneseTitle: item.japaneseTitle ?? '',
        romaji: item.romaji,
        englishTitle: item.englishTitle,
        synopsis,
        genres: item.genres,
        year: item.year,
        episodes: item.episodes,
        rating: item.rating,
        studio: item.studio,
        creator: item.creator,
        image: item.image,
        status: item.status,
        anilist_id: item.sourceId,
        source: 'anilist',
        manually_edited: false,
      }))
    }

    if (rows.length > 0) {
      const { error } = await supabase.from('animes').upsert(rows, { onConflict: 'id' })
      if (error) return { added: 0, skipped: items.length, error: error.message }
      await reload()
    }

    return { added: rows.length, skipped }
  }, [isRemote, importSeed, reload])

  return (
    <CatalogContext.Provider value={{ animes, loading, isRemote, saveAnime, deleteAnime, importSeed, importAnilistAnimes, reload }}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog debe usarse dentro de CatalogProvider')
  return context
}
