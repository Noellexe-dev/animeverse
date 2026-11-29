import { Link } from 'react-router-dom'
import type { Anime } from '../types'

interface AnimeCardProps {
  anime: Anime
}

export function AnimeCard({ anime }: AnimeCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-xl shadow-black/20 transition-transform duration-300 hover:-translate-y-1">
      <Link to={`/anime/${anime.id}`} className="block" aria-label={`Ver detalles de ${anime.title}`}>
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={anime.image}
            alt={`Póster de ${anime.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-amber-300 backdrop-blur sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs">
            {anime.rating > 0 ? `★ ${anime.rating.toFixed(1)}` : 'Próximamente'}
          </span>
          <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-violet-600/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {anime.status}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:gap-2 sm:p-4">
        <Link to={`/anime/${anime.id}`} className="line-clamp-2 text-sm font-bold leading-tight text-white hover:text-violet-300 sm:text-lg">
          {anime.title}
        </Link>
        <p className="line-clamp-1 text-[11px] text-slate-400 sm:text-xs">{anime.japaneseTitle}</p>
        <div className="mt-auto flex flex-wrap gap-1 pt-1.5 sm:gap-1.5 sm:pt-2">
          {anime.genres.slice(0, 2).map((genre) => (
            <span key={genre} className="max-w-full truncate rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300 sm:px-2 sm:py-1 sm:text-[11px]">
              {genre}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}
