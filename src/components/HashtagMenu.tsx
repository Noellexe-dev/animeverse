import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'

interface HashtagMenuProps {
  tag: string
  onClose: () => void
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^#/, '')
    .trim()
}

/** Un hashtag abre dos caminos: el anime relacionado o más publicaciones. */
export function HashtagMenu({ tag, onClose }: HashtagMenuProps) {
  const { animes } = useCatalog()
  const navigate = useNavigate()

  const animeId = useMemo(() => {
    const term = normalize(tag)
    if (!term) return null
    const fields = (anime: (typeof animes)[number]) => [
      anime.id,
      anime.title,
      anime.japaneseTitle,
      anime.romaji ?? '',
      anime.englishTitle ?? '',
      ...anime.genres,
    ]
    const exact = animes.find((anime) => fields(anime).some((value) => normalize(value) === term))
    const partial = animes.find((anime) => fields(anime).some((value) => normalize(value).includes(term)))
    return (exact ?? partial)?.id ?? null
  }, [animes, tag])

  function go(path: string) {
    onClose()
    navigate(path)
  }

  return (
    <div className="mt-2 rounded-xl border border-cyan-400/25 bg-[var(--av-surface-2)] p-2 shadow-xl shadow-black/40">
      <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{tag}</p>
      <button
        type="button"
        onClick={() => go(animeId ? `/anime/${animeId}` : `/?tag=${encodeURIComponent(tag)}`)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-white/10"
      >
        <span aria-hidden="true">🎬</span> {animeId ? 'Ir al anime' : 'Buscar en Explorar'}
      </button>
      <button
        type="button"
        onClick={() => go(`/comunidad?tag=${encodeURIComponent(tag)}`)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-white/10"
      >
        <span aria-hidden="true">💬</span> Ver publicaciones
      </button>
    </div>
  )
}
