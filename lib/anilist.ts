import type { AnimeStatus } from '../types'

export interface AnilistCandidate {
  sourceId: number
  title: string
  romaji: string | null
  englishTitle: string | null
  japaneseTitle: string | null
  synopsis: string
  genres: string[]
  image: string
  year: number
  episodes: number
  rating: number
  status: AnimeStatus
  studio: string
  creator: string | null
  url: string
}

export type AnilistMode =
  | { kind: 'search'; search: string }
  | { kind: 'top' }
  | { kind: 'season' }

interface AnilistTitle {
  romaji?: string | null
  english?: string | null
  native?: string | null
}

interface AnilistMedia {
  id: number
  title?: AnilistTitle | null
  synonyms?: string[] | null
  description?: string | null
  genres?: string[] | null
  coverImage?: { extraLarge?: string | null; large?: string | null } | null
  startDate?: { year?: number | null } | null
  episodes?: number | null
  status?: string | null
  averageScore?: number | null
  studios?: { nodes?: Array<{ name?: string | null }> | null } | null
  siteUrl?: string | null
}

const genreNames: Record<string, string> = {
  Action: 'Acción',
  Adventure: 'Aventura',
  Animation: 'Animación',
  Comedy: 'Comedia',
  Drama: 'Drama',
  Fantasy: 'Fantasía',
  Horror: 'Terror',
  Mystery: 'Misterio',
  Romance: 'Romance',
  'Sci-Fi': 'Ciencia ficción',
  'Slice of Life': 'Recuentos de la vida',
  Sports: 'Deportes',
  Supernatural: 'Sobrenatural',
  Thriller: 'Suspenso',
  Psychological: 'Psicológico',
  Mecha: 'Mecha',
  Music: 'Música',
  School: 'Escolar',
  Shounen: 'Shonen',
  Shoujo: 'Shojo',
  Seinen: 'Seinen',
  Josei: 'Josei',
  Samurai: 'Samurái',
  Ninja: 'Ninja',
  Vampire: 'Vampiros',
  Zombies: 'Zombis',
  Space: 'Espacio',
  Magic: 'Magia',
  'Martial Arts': 'Artes marciales',
  Historical: 'Histórico',
  Military: 'Militar',
  Political: 'Político',
  Religion: 'Religión',
  Showbiz: 'Espectáculos',
  Game: 'Videojuegos',
  Harem: 'Harem',
  'Reverse Harem': 'Harem inverso',
  Detective: 'Detectivesco',
  Survival: 'Supervivencia',
  Isekai: 'Isekai',
  Reincarnation: 'Reencarnación',
  'Time Travel': 'Viajes en el tiempo',
  Demons: 'Demonios',
  Gods: 'Dioses',
  Monsters: 'Monstruos',
}

export function translateGenres(genres: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const genre of genres) {
    const clean = genre.trim()
    if (!clean) continue
    const spanish = genreNames[clean] ?? clean
    const key = normalizeTitle(spanish)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(spanish)
  }
  return result
}

export function normalizeTitle(value: string | null | undefined): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|movie|film|season|part|episode)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function mapStatus(status: string | null | undefined, year: number): AnimeStatus {
  if (status === 'RELEASING' || status === 'HIATUS') return 'Al aire'
  if (status === 'NOT_YET_RELEASED') return 'Por estrenar'
  if (status === 'FINISHED') return 'Estrenado'
  const currentYear = new Date().getFullYear()
  if (year > currentYear) return 'Por estrenar'
  return 'Estrenado'
}

function currentSeason() {
  const month = new Date().getMonth() + 1
  if (month <= 3) return { season: 'WINTER', year: new Date().getFullYear() }
  if (month <= 6) return { season: 'SPRING', year: new Date().getFullYear() }
  if (month <= 9) return { season: 'SUMMER', year: new Date().getFullYear() }
  return { season: 'FALL', year: new Date().getFullYear() }
}

function normalizeMedia(media: AnilistMedia): AnilistCandidate | null {
  const cover = media.coverImage?.extraLarge ?? media.coverImage?.large ?? ''
  const title = media.title?.english ?? media.title?.romaji ?? media.title?.native ?? ''
  if (!title.trim() || !cover) return null
  const year = Number(media.startDate?.year) || 0

  return {
    sourceId: Number(media.id),
    title: title.trim(),
    romaji: media.title?.romaji?.trim() || null,
    englishTitle: media.title?.english?.trim() || null,
    japaneseTitle: media.title?.native?.trim() || null,
    synopsis: cleanDescription(media.description ?? ''),
    genres: translateGenres(media.genres ?? []),
    image: cover,
    year,
    episodes: Number(media.episodes) || 0,
    rating: media.averageScore ? Number(media.averageScore) / 10 : 0,
    status: mapStatus(media.status, year),
    studio: media.studios?.nodes?.[0]?.name?.trim() ?? '',
    creator: null,
    url: media.siteUrl ?? `https://anilist.co/anime/${media.id}`,
  }
}

const pageQuery = `
query AnimeversePage(
  $search: String
  $page: Int
  $perPage: Int
  $sort: [MediaSort]
  $season: MediaSeason
  $seasonYear: Int
) {
  Page(page: $page, perPage: $perPage) {
    media(
      type: ANIME
      search: $search
      sort: $sort
      season: $season
      seasonYear: $seasonYear
    ) {
      id
      title { romaji english native }
      description(asHtml: false)
      genres
      coverImage { extraLarge large }
      startDate { year }
      episodes
      status
      averageScore
      studios(isMain: true) { nodes { name } }
      siteUrl
    }
  }
}
`

export async function fetchAnilist(mode: AnilistMode, page = 1, perPage = 18): Promise<AnilistCandidate[]> {
  const variables: Record<string, unknown> = {
    page,
    perPage,
    sort: ['POPULARITY_DESC'],
  }

  if (mode.kind === 'search') variables.search = mode.search.trim()
  if (mode.kind === 'season') {
    const season = currentSeason()
    variables.season = season.season
    variables.seasonYear = season.year
  }

  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: pageQuery, variables }),
  })

  if (!response.ok) throw new Error(`AniList no respondió (${response.status}). Inténtalo de nuevo.`)

  const payload = await response.json() as {
    errors?: Array<{ message?: string }>
    data?: { Page?: { media?: AnilistMedia[] | null } | null } | null
  }

  if (payload.errors?.length) {
    throw new Error(payload.errors[0]?.message ?? 'AniList devolvió un error.')
  }

  const media = payload.data?.Page?.media ?? []
  return media.map(normalizeMedia).filter((item): item is AnilistCandidate => item !== null)
}

export function cleanDescription(value: string): string {
  return String(value ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function chunkText(text: string, maxLength = 450): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*(\s|$)/g) ?? [text]
  const chunks: string[] = []
  let current = ''

  const pushCurrent = () => {
    if (current.trim()) chunks.push(current.trim())
    current = ''
  }

  for (const raw of sentences) {
    const sentence = raw.trim()
    if (!sentence) continue

    if (sentence.length > maxLength) {
      pushCurrent()
      let words = ''
      for (const word of sentence.split(/\s+/)) {
        if (words && words.length + 1 + word.length > maxLength) {
          chunks.push(words)
          words = word
        } else {
          words = words ? `${words} ${word}` : word
        }
      }
      if (words) chunks.push(words)
      continue
    }

    if (current && current.length + 1 + sentence.length > maxLength) pushCurrent()
    current = current ? `${current} ${sentence}` : sentence
  }

  pushCurrent()
  return chunks
}

async function translateWithGoogle(text: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(text)}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Traducción no disponible (${response.status})`)
  const data = await response.json() as unknown
  const groups = Array.isArray(data) ? (data[0] as unknown) : null
  if (!Array.isArray(groups)) throw new Error('Traducción vacía')
  const translated = groups
    .map((group) => (Array.isArray(group) ? String(group[0] ?? '') : ''))
    .join('')
    .trim()
  if (!translated) throw new Error('Traducción vacía')
  return translated
}

async function translateWithMyMemory(text: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|es`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Traducción no disponible (${response.status})`)
  const data = await response.json() as { responseData?: { translatedText?: string } }
  const translated = cleanDescription(data.responseData?.translatedText ?? '')
  if (!translated || /MYMEMORY WARNING|INVALID REQUEST|QUERY LENGTH LIMIT/i.test(translated)) {
    throw new Error('Traducción no disponible')
  }
  return translated
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function translateSynopsis(text: string): Promise<string> {
  const cleaned = cleanDescription(text)
  if (!cleaned) return ''
  const chunks = chunkText(cleaned)
  const translated: string[] = []

  for (let index = 0; index < chunks.length; index += 1) {
    let result = ''
    try {
      result = await translateWithMyMemory(chunks[index])
    } catch {
      try {
        result = await translateWithGoogle(chunks[index])
      } catch {
        result = chunks[index]
      }
    }
    translated.push(result)
    if (index < chunks.length - 1) await wait(150)
  }

  return translated.join(' ').replace(/\s+/g, ' ').trim()
}
