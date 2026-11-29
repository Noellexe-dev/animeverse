import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MoreMenu } from '../components/MoreMenu'
import { PostCard } from '../components/PostCard'
import { ReviewCard } from '../components/ReviewCard'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useFollows, useProfile } from '../hooks/useFollows'
import { useLibrary } from '../hooks/useLibrary'
import { usePosts } from '../hooks/usePosts'
import { useReviewFeed } from '../hooks/useReviews'
import { useUserComments } from '../hooks/useUserComments'
import type { LibraryStatus } from '../types'
import { timeAgo } from '../utils/format'

const statusLabels: Record<LibraryStatus, string> = {
  favorito: '♥ Favoritos',
  viendo: '▶ Viendo',
  visto: '✓ Vistos',
}

const tabs = [
  { id: 'lista', label: 'Lista de animes' },
  { id: 'opiniones', label: 'Opiniones y puntuaciones' },
  { id: 'publicaciones', label: 'Publicaciones' },
] as const

type ProfileTab = typeof tabs[number]['id']

function safeUrl(value: string): string {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '#'
  } catch {
    return '#'
  }
}

export function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const { user, profile: myProfile, updateProfile, updateAvatar, removeAvatar, updateBanner, removeBanner, deleteAccount } = useAuth()
  const { animes } = useCatalog()
  const { profile: viewedProfile } = useProfile(username)
  const { following, toggleFollow } = useFollows()
  const profile = username ? viewedProfile : myProfile
  const isMine = Boolean(profile && profile.id === user?.id)

  const { items } = useLibrary(profile?.id)
  const { posts, loading, toggleLike, addComment, deletePost } = usePosts('profile', profile?.id)
  const { reviews, loading: reviewsLoading } = useReviewFeed(profile ? [profile.id] : [])
  const { comments: userComments, loading: commentsLoading } = useUserComments(profile?.id)

  const [tab, setTab] = useState<ProfileTab>('lista')
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [filter, setFilter] = useState<LibraryStatus | 'todos'>('todos')
  const [editing, setEditing] = useState(false)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [bannerPreview, setBannerPreview] = useState<string | null>(null)
  const [bannerPos, setBannerPos] = useState('50% 50%')
  const [socials, setSocials] = useState<Array<{ label: string; url: string }>>([])

  if (username && !profile) {
    return <div className="mx-auto max-w-3xl px-4 py-20 text-center text-slate-400">Perfil no encontrado.</div>
  }
  if (!profile) {
    return <div className="mx-auto max-w-3xl px-4 py-20 text-center text-slate-400">Inicia sesión para ver tu perfil.</div>
  }

  const visibleItems = (filter === 'todos' ? items : items.filter((item) => item.status === filter))
    .filter((item) => animes.some((anime) => anime.id === item.anime_id))
  const locked = !profile.is_public && !isMine

  function startEdit() {
    setDisplayName(profile!.display_name ?? profile!.username)
    setBio(profile!.bio ?? '')
    setIsPublic(profile!.is_public)
    setAvatarFile(null)
    setAvatarPreview(profile!.avatar_url ?? null)
    setBannerFile(null)
    setBannerPreview(profile!.banner_url ?? null)
    setBannerPos(profile!.banner_position ?? '50% 50%')
    setSocials(profile!.social_links ?? [])
    setEditing(true)
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanSocials = socials.filter((item) => item.url.trim())
    const message = await updateProfile({
      display_name: displayName,
      bio,
      is_public: isPublic,
      social_links: cleanSocials,
      banner_position: bannerPos,
    })
    if (message) {
      setNotice(message)
      return
    }
    if (avatarFile) {
      const avatarError = await updateAvatar(avatarFile)
      if (avatarError) {
        setNotice(avatarError)
        return
      }
    }
    if (bannerFile) {
      const bannerError = await updateBanner(bannerFile)
      if (bannerError) {
        setNotice(bannerError)
        return
      }
    }
    setAvatarFile(null)
    setAvatarPreview(null)
    setBannerFile(null)
    setBannerPreview(null)
    setNotice('Perfil actualizado.')
    setEditing(false)
  }

  async function handleRemoveAvatar() {
    const message = await removeAvatar()
    setNotice(message ?? 'Foto de perfil quitada.')
    setAvatarPreview(null)
    setAvatarFile(null)
    setEditing(false)
  }

  async function handleRemoveBanner() {
    const message = await removeBanner()
    setNotice(message ?? 'Portada quitada.')
    setBannerPreview(null)
    setBannerFile(null)
    setEditing(false)
  }

  function handleDelete() {
    if (window.confirm('¿Seguro que quieres borrar tu cuenta? Esta acción no se puede deshacer.')) {
      void deleteAccount()
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
            <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[var(--av-surface)]">
        {/* Banner estilo X/Twitter: cubre todo el ancho superior */}
        <div className="relative z-0 h-36 w-full bg-gradient-to-br from-violet-700/50 via-fuchsia-600/25 to-cyan-500/35 sm:h-52">
          {profile.banner_url && (
            <img
              src={profile.banner_url}
              alt={`Portada de ${profile.display_name ?? profile.username}`}
              className="h-full w-full object-cover"
              style={{ objectPosition: profile.banner_position ?? '50% 50%' }}
            />
          )}
        </div>

        <div className="relative z-10 px-4 pb-5 sm:px-8 sm:pb-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="relative z-20 -mt-12 shrink-0 sm:-mt-16">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`Foto de ${profile.display_name ?? profile.username}`}
                  className="h-24 w-24 rounded-full border-4 border-[var(--av-surface)] object-cover shadow-xl sm:h-28 sm:w-28"
                />
              ) : (
                <span className="grid h-24 w-24 place-items-center rounded-full border-4 border-[var(--av-surface)] bg-gradient-to-br from-violet-600 to-cyan-500 text-3xl font-black text-white shadow-xl sm:h-28 sm:w-28">
                  {(profile.display_name ?? profile.username).slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 pb-1 pt-3">
              {isMine ? (
                <button type="button" onClick={startEdit} className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-white hover:bg-white/5 sm:px-5 sm:py-2.5">
                  Editar perfil
                </button>
              ) : user ? (
                <>
                  <button type="button" onClick={() => void toggleFollow(profile.id)} className="rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500 sm:px-5 sm:py-2.5">
                    {following.includes(profile.id) ? <><span className="sm:hidden">Siguiendo</span><span className="hidden sm:inline">Dejar de seguir</span></> : 'Seguir'}
                  </button>
                  {following.includes(profile.id) && (
                    <Link to={`/chats?con=${profile.id}`} className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-white hover:bg-white/5 sm:px-5 sm:py-2.5">
                      Chatear
                    </Link>
                  )}
                </>
              ) : null}
              <MoreMenu
                label={isMine ? 'Opciones de perfil' : 'Opciones de esta cuenta'}
                items={isMine ? [
                  { label: 'Ajustes', to: '/ajustes' },
                  { label: 'Borrar mi cuenta', onClick: handleDelete, danger: true },
                ] : [
                  { label: 'Reportar cuenta', to: `/ayuda?user=${profile.id}` },
                ]}
              />
            </div>
          </div>

          <div className="mt-3 min-w-0">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-black text-white sm:text-3xl">
              {profile.display_name ?? profile.username}
              {profile.is_verified && <span className="rounded-full bg-cyan-500/20 px-2 py-1 text-xs font-bold text-cyan-300">✓ Verificado</span>}
              {profile.role === 'admin' && <span className="rounded-full bg-amber-500/20 px-2 py-1 text-xs font-bold text-amber-300">ADMIN</span>}
              {profile.role === 'mod' && <span className="rounded-full bg-violet-500/20 px-2 py-1 text-xs font-bold text-violet-300">MOD</span>}
            </h1>
            <p className="text-sm text-slate-400">@{profile.username} · {profile.is_public ? 'Perfil público' : 'Perfil privado'}</p>
            <p className="mt-3 break-words text-slate-300">{profile.bio ?? 'Este fan aún no ha escrito su biografía.'}</p>
            {profile.social_links && profile.social_links.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.social_links.map((link, index) => (
                  <a
                    key={`${link.label}-${index}`}
                    href={safeUrl(link.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-cyan-400/25 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-500">
              {items.length} animes en su lista · {posts.length} publicaciones · {reviews.length} opiniones
            </p>
          </div>
        </div>
        {editing && (
          <form onSubmit={saveProfile} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-[var(--av-surface)] p-5 text-left">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Vista previa" className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <span className="grid h-16 w-16 place-items-center rounded-xl bg-violet-600 text-2xl font-black text-white">
                  {(displayName || profile.username).slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white">Foto de perfil</p>
                <p className="text-xs text-slate-400">Elige una imagen. Se guarda al pulsar Guardar.</p>
                <label className="mt-2 inline-block cursor-pointer rounded-full border border-white/15 px-4 py-2 text-xs text-slate-300 hover:bg-white/5">
                  📷 Elegir foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null
                      setAvatarFile(file)
                      setAvatarPreview(file ? URL.createObjectURL(file) : profile.avatar_url ?? null)
                    }}
                  />
                </label>
                {profile.avatar_url && (
                  <button type="button" onClick={() => void handleRemoveAvatar()} className="ml-2 text-xs text-rose-300 hover:underline">
                    Quitar foto
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-bold text-white">Portada del perfil <span className="font-normal text-slate-500">(opcional)</span></p>
              {bannerPreview && (
                <div className="mt-3 space-y-2">
                  <p className="text-[11px] text-slate-400">Arrastra la imagen para elegir qué parte se ve.</p>
                  <div
                    className="relative h-32 w-full cursor-grab overflow-hidden rounded-lg active:cursor-grabbing sm:h-40"
                    onPointerDown={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect()
                      const move = (e: PointerEvent) => {
                        const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
                        const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
                        setBannerPos(`${x.toFixed(0)}% ${y.toFixed(0)}%`)
                      }
                      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
                      move(event.nativeEvent)
                      window.addEventListener('pointermove', move)
                      window.addEventListener('pointerup', up)
                    }}
                  >
                    <img
                      src={bannerPreview}
                      alt="Vista previa de la portada"
                      className="h-full w-full object-cover pointer-events-none select-none"
                      style={{ objectPosition: bannerPos }}
                      draggable={false}
                    />
                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/20" />
                  </div>
                </div>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-xs text-slate-300 hover:bg-white/5">
                  🖼️ Elegir portada
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null
                      setBannerFile(file)
                      setBannerPreview(file ? URL.createObjectURL(file) : profile.banner_url ?? null)
                    }}
                  />
                </label>
                {profile.banner_url && (
                  <button type="button" onClick={() => void handleRemoveBanner()} className="text-xs text-rose-300 hover:underline">
                    Quitar portada
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-bold text-white">Mis redes sociales <span className="font-normal text-slate-500">(opcional)</span></p>
              <p className="mt-1 text-xs text-slate-400">Pon solo las que quieras mostrar. Ejemplo: Instagram, TikTok, X, YouTube.</p>
              <div className="mt-3 space-y-2">
                {socials.map((link, index) => (
                  <div key={index} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={link.label}
                      onChange={(event) => setSocials((current) => current.map((item, i) => i === index ? { ...item, label: event.target.value } : item))}
                      placeholder="Nombre"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none sm:w-32"
                    />
                    <input
                      value={link.url}
                      onChange={(event) => setSocials((current) => current.map((item, i) => i === index ? { ...item, url: event.target.value } : item))}
                      placeholder="https://…"
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setSocials((current) => current.filter((_, i) => i !== index))}
                      className="shrink-0 rounded-full border border-rose-400/25 px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSocials((current) => [...current, { label: '', url: '' }])}
                className="mt-3 rounded-full border border-cyan-400/25 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
              >
                + Agregar red
              </button>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Nombre visible</span>
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-violet-400 focus:outline-none" />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase text-slate-400">Biografía</span>
              <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={3} className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-violet-400 focus:outline-none" />
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} className="h-4 w-4 accent-violet-500" />
              Perfil público (otras personas pueden ver mi lista)
            </label>
            <div className="flex gap-3">
              <button type="submit" className="rounded-full bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-500">Guardar</button>
              <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300">Cancelar</button>
            </div>
          </form>
        )}

        {notice && <p className="mt-4 rounded-xl bg-violet-500/15 px-4 py-3 text-sm text-violet-200">{notice}</p>}
      </section>

      <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto border-b border-white/10 pb-3" role="tablist" aria-label="Secciones del perfil">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${tab === item.id ? 'bg-violet-600 text-white' : 'text-slate-300 hover:bg-white/5'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'lista' && (
          <section>
            <h2 className="text-2xl font-bold text-white">Su lista de animes</h2>
            {locked ? (
              <p className="mt-4 rounded-2xl border border-dashed border-white/15 py-10 text-center text-slate-400">Este perfil es privado. Su lista no está disponible.</p>
            ) : (
              <>
                <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
                  {(['todos', 'favorito', 'viendo', 'visto'] as const).map((value) => (
                    <button key={value} type="button" onClick={() => setFilter(value)} className={`shrink-0 rounded-full px-3 py-2.5 text-sm font-semibold sm:px-4 ${filter === value ? 'bg-violet-600 text-white' : 'border border-white/10 text-slate-300'}`}>
                      {value === 'todos' ? 'Todos' : statusLabels[value]}
                    </button>
                  ))}
                </div>
                {visibleItems.length > 0 ? (
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {visibleItems.map((item) => {
                      const anime = animes.find((entry) => entry.id === item.anime_id)!
                      return (
                        <Link
                          key={item.anime_id}
                          to={`/anime/${anime.id}`}
                          aria-label={`${anime.title} — ${statusLabels[item.status]}`}
                          className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-white/5"
                        >
                          <img
                            src={anime.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute left-1.5 top-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                            {item.status === 'favorito' ? '♥ Favorito' : item.status === 'viendo' ? '▶ Viendo' : '✓ Visto'}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-6 rounded-2xl border border-dashed border-white/15 py-10 text-center text-slate-400">Todavía no hay animes en esta lista.</p>
                )}
              </>
            )}
          </section>
        )}

        {tab === 'opiniones' && (
          <section>
            <h2 className="text-2xl font-bold text-white">Opiniones y puntuaciones</h2>
            <div className="mt-5 space-y-4">
              {reviewsLoading ? <p className="text-slate-400">Cargando…</p> : reviews.length > 0 ? reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              )) : <p className="rounded-2xl border border-dashed border-white/15 py-10 text-center text-slate-400">Todavía no ha opinado sobre ningún anime.</p>}
            </div>
          </section>
        )}

        {tab === 'publicaciones' && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-white">Publicaciones</h2>
            {loading ? (
              <p className="text-slate-400">Cargando…</p>
            ) : posts.length > 0 ? posts.map((post) => (
              <PostCard key={post.id} post={post} onLike={(id) => void toggleLike(id)} onComment={(id, value) => void addComment(id, value)} onDelete={(id) => void deletePost(id)} />
            )) : (
              <p className="rounded-2xl border border-dashed border-white/15 py-10 text-center text-slate-400">Todavía no hay publicaciones.</p>
            )}

            <div className="border-t border-white/10 pt-8">
              <h3 className="text-xl font-bold text-white">Respuestas en la comunidad</h3>
              <p className="mt-1 text-sm text-slate-400">Comentarios que esta persona dejó en publicaciones de otros fans.</p>
              <div className="mt-4 space-y-3">
                {commentsLoading ? (
                  <p className="text-slate-400">Cargando…</p>
                ) : userComments.length > 0 ? userComments.map((activity) => (
                  <article key={activity.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-violet-200">Respondió</span>
                      {activity.post?.author && (
                        <Link to={`/perfil/${activity.post.author.username}`} className="text-cyan-300 hover:underline">
                          a @{activity.post.author.username}
                        </Link>
                      )}
                      <span>· {timeAgo(activity.created_at)}</span>
                    </div>
                    <p className="mt-2 break-words text-sm text-slate-200">{activity.text}</p>
                    {activity.post && (
                      <Link to={`/comunidad?post=${activity.post.id}`} className="mt-3 inline-block text-xs text-violet-300 hover:underline">
                        Ver la publicación →
                      </Link>
                    )}
                  </article>
                )) : (
                  <p className="rounded-2xl border border-dashed border-white/15 py-8 text-center text-sm text-slate-400">Todavía no ha respondido a nadie.</p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
