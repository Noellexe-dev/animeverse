import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCatalog, type AnimeInput } from '../context/CatalogContext'
import type { AnimeStatus } from '../types'

const statusOptions: AnimeStatus[] = ['Estrenado', 'Al aire', 'Por estrenar', 'Clásico', 'Reciente', 'Próximamente']

interface FormState {
  id: string
  title: string
  romaji: string
  japaneseTitle: string
  englishTitle: string
  image: string
  status: AnimeStatus
  year: string
  episodes: string
  rating: string
  studio: string
  creator: string
  genres: string
  synopsis: string
}

const emptyForm: FormState = {
  id: '',
  title: '',
  romaji: '',
  japaneseTitle: '',
  englishTitle: '',
  image: '',
  status: 'Estrenado',
  year: '',
  episodes: '',
  rating: '0',
  studio: '',
  creator: '',
  genres: '',
  synopsis: '',
}

export function CatalogPanel() {
  const { profile } = useAuth()
  const { animes, loading, isRemote, saveAnime, deleteAnime, importSeed } = useCatalog()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const canManage = profile?.role === 'admin' || profile?.role === 'mod'

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEdit(anime: (typeof animes)[number]) {
    setForm({
      id: anime.id,
      title: anime.title,
      romaji: anime.romaji ?? '',
      japaneseTitle: anime.japaneseTitle ?? '',
      englishTitle: anime.englishTitle ?? '',
      image: anime.image,
      status: anime.status,
      year: anime.year ? String(anime.year) : '',
      episodes: anime.episodes ? String(anime.episodes) : '',
      rating: anime.rating ? String(anime.rating) : '0',
      studio: anime.studio ?? '',
      creator: anime.creator ?? '',
      genres: anime.genres.join(', '),
      synopsis: anime.synopsis ?? '',
    })
    setImageFile(null)
    setPreview(null)
    setNotice(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setForm(emptyForm)
    setImageFile(null)
    setPreview(null)
    setNotice(null)
  }

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setImageFile(file)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    const input: AnimeInput = {
      id: form.id.trim() || undefined,
      title: form.title,
      japaneseTitle: form.japaneseTitle,
      romaji: form.romaji || null,
      englishTitle: form.englishTitle || null,
      synopsis: form.synopsis,
      genres: form.genres.split(',').map((item) => item.trim()).filter(Boolean),
      year: Number(form.year) || 0,
      episodes: Number(form.episodes) || 0,
      rating: Number(form.rating) || 0,
      studio: form.studio,
      creator: form.creator || null,
      image: form.image,
      status: form.status,
    }
    const message = await saveAnime(input, imageFile)
    setSaving(false)
    if (message) {
      setNotice(message)
      return
    }
    setNotice(form.id ? 'Anime actualizado.' : 'Anime agregado al catálogo.')
    resetForm()
  }

  async function handleDelete(id: string) {
    if (!window.confirm('¿Quitar este anime del catálogo?')) return
    const message = await deleteAnime(id)
    setNotice(message ?? 'Anime quitado del catálogo.')
    if (form.id === id) resetForm()
  }

  async function handleImport() {
    const message = await importSeed()
    setNotice(message ?? 'Catálogo inicial agregado. Ya puedes editarlo o quitar animes.')
  }

  if (!canManage) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-2xl font-black text-white">Catálogo</p>
        <p className="mt-3 text-slate-400">Esta zona es solo para la administradora y los moderadores.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-violet-600 px-6 py-3 text-sm font-bold text-white hover:bg-violet-500">Volver al catálogo</Link>
      </div>
    )
  }

  const filtered = animes.filter((anime) => {
    const term = search.trim().toLowerCase()
    return !term || [anime.title, anime.romaji, anime.japaneseTitle, anime.englishTitle]
      .some((value) => value?.toLowerCase().includes(term))
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-cyan-300">Herramientas del equipo</p>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Gestionar catálogo</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Agrega, edita o quita animes. Solo hacen falta el nombre y la portada; los demás datos se pueden completar después.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isRemote && (
            <button type="button" onClick={() => void handleImport()} className="rounded-full border border-cyan-400/30 px-5 py-2.5 text-sm font-bold text-cyan-300 hover:bg-cyan-500/10">
              Traer catálogo inicial
            </button>
          )}
          <Link to="/ajustes" className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5">← Ajustes</Link>
        </div>
      </div>

      {notice && <p className="mt-6 rounded-xl bg-violet-500/15 px-4 py-3 text-sm text-violet-200">{notice}</p>}
      {!isRemote && (
        <p className="mt-4 rounded-xl bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          Todavía no hay catálogo guardado en Supabase. Al guardar el primer anime se copiarán los 43 animes iniciales automáticamente.
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">{form.id ? 'Editar anime' : 'Nuevo anime'}</h2>
            {form.id && <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white">Cancelar edición</button>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Nombre *</span>
              <input value={form.title} onChange={(event) => set('title', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="Ej. Frieren: Beyond Journey's End" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Rōmaji</span>
              <input value={form.romaji} onChange={(event) => set('romaji', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="Sōsō no Frieren" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Japonés</span>
              <input value={form.japaneseTitle} onChange={(event) => set('japaneseTitle', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="葬送のフリーレン" />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Inglés</span>
              <input value={form.englishTitle} onChange={(event) => set('englishTitle', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="Frieren: Beyond Journey's End" />
            </label>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Portada *</span>
            <div className="flex flex-wrap items-start gap-4">
              {(preview || form.image) ? (
                <img src={preview || form.image} alt="Vista previa de la portada" className="h-32 w-24 rounded-xl border border-white/10 object-cover" />
              ) : (
                <span className="grid h-32 w-24 place-items-center rounded-xl border border-dashed border-white/20 text-3xl text-slate-600">🖼️</span>
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <label className="block cursor-pointer rounded-full border border-white/15 px-4 py-2 text-center text-xs text-slate-300 hover:bg-white/5">
                  📤 Subir imagen de portada
                  <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
                </label>
                <input value={form.image} onChange={(event) => set('image', event.target.value)} placeholder="O pega aquí una URL de imagen" className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none" />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Estado</span>
              <select value={form.status} onChange={(event) => set('status', event.target.value as AnimeStatus)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none">
                {statusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Año de estreno</span>
              <input type="number" value={form.year} onChange={(event) => set('year', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="2026" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Capítulos</span>
              <input type="number" value={form.episodes} onChange={(event) => set('episodes', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="12" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Puntuación</span>
              <input type="number" step="0.1" value={form.rating} onChange={(event) => set('rating', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="8.5" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Estudio</span>
              <input value={form.studio} onChange={(event) => set('studio', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" />
            </label>
            <label>
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Creador / autor</span>
              <input value={form.creator} onChange={(event) => set('creator', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Géneros (separados por coma)</span>
              <input value={form.genres} onChange={(event) => set('genres', event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" placeholder="Acción, Drama, Fantasía" />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Sinopsis</span>
              <textarea value={form.synopsis} onChange={(event) => set('synopsis', event.target.value)} rows={4} className="w-full resize-y rounded-xl border border-white/10 bg-[#141423] px-4 py-3 text-white focus:border-violet-400 focus:outline-none" />
            </label>
          </div>

          <button type="submit" disabled={saving || !form.title.trim()} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40">
            {saving ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Agregar al catálogo'}
          </button>
        </form>

        <div>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar en el catálogo…"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
          />
          <p className="mt-3 text-xs text-slate-500">{filtered.length} animes · {loading ? 'cargando…' : isRemote ? 'guardados en Supabase' : 'catálogo inicial'}</p>
          <div className="mt-4 max-h-[70vh] space-y-2 overflow-y-auto pr-1">
            {filtered.map((anime) => (
              <article key={anime.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                <img src={anime.image} alt="" className="h-16 w-11 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-white">{anime.title}</p>
                  <p className="truncate text-xs text-slate-400">{anime.romaji || anime.japaneseTitle || anime.status}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{anime.id}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <button type="button" onClick={() => startEdit(anime)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/5">Editar</button>
                  <button type="button" onClick={() => void handleDelete(anime.id)} className="rounded-full border border-rose-500/30 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10">Quitar</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
