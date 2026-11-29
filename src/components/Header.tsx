import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import { timeAgo } from '../utils/format'
import { AuthModal } from './AuthModal'
import { ThemePicker } from './ThemePicker'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-4 ${
    isActive
      ? 'bg-violet-500/20 text-violet-200'
      : 'text-slate-300 hover:bg-white/5 hover:text-white'
  }`

const iconFor = {
  follow: '👤',
  comment: '💬',
  like: '♥',
  message: '✉️',
  reply: '↩️',
} as const

export function Header() {
  const { user, profile, signOut } = useAuth()
  const { notifications, hasUnread, hasChatUnread, dismissNotification, clearNotifications } = useNotifications()
  const [showAuth, setShowAuth] = useState(false)
  const [showBell, setShowBell] = useState(false)
  const [showThemes, setShowThemes] = useState(false)
  const bellRef = useRef<HTMLDivElement>(null)
  const themesRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => {
    setShowBell(false)
    setShowThemes(false)
  }, [location.pathname])

  useEffect(() => {
    if (!showBell && !showThemes) return
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (showBell && !bellRef.current?.contains(target)) setShowBell(false)
      if (showThemes && !themesRef.current?.contains(target)) setShowThemes(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showBell, showThemes])

  function openBell() {
    setShowBell((value) => !value)
  }

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-white/10 bg-[var(--av-bg)]/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3" aria-label="ANIMEVERSE - Inicio">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-sm font-black text-white shadow-lg shadow-violet-900/40">
            A
          </span>
          <span className="text-lg font-black tracking-[0.18em] text-white">ANIMEVERSE</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="Navegación principal">
          <NavLink to="/" end className={linkClass}>Explorar</NavLink>
          <NavLink to="/comunidad" className={linkClass}>Comunidad</NavLink>
          {user && (
            <span className="relative">
              <NavLink to="/chats" className={linkClass}>Mensajes</NavLink>
              {hasChatUnread && (
                <span className="pointer-events-none absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[var(--av-bg)]" aria-label="Mensajes nuevos" />
              )}
            </span>
          )}
          <div className="relative" ref={themesRef}>
            <button
              type="button"
              onClick={() => setShowThemes((value) => !value)}
              aria-label="Cambiar tema"
              aria-expanded={showThemes}
              title="Cambiar tema"
              className={`grid h-10 w-10 place-items-center rounded-full text-lg transition-colors ${showThemes ? 'bg-violet-500/20' : 'hover:bg-white/5'}`}
            >
              🎨
            </button>
            {showThemes && (
              <div className="absolute right-0 z-50 mt-2 max-h-[70vh] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/15 bg-[var(--av-surface-2)] p-4 shadow-2xl shadow-black/60">
                <p className="mb-3 font-bold text-white">Personaliza la página</p>
                <ThemePicker compact />
              </div>
            )}
          </div>
          {user && (
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={openBell}
                aria-label="Notificaciones"
                aria-expanded={showBell}
                className={`relative grid h-10 w-10 place-items-center rounded-full text-lg transition-colors ${showBell ? 'bg-violet-500/20' : 'hover:bg-white/5'}`}
              >
                🔔
                {hasUnread && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-[var(--av-bg)]" />
                )}
              </button>
              {showBell && (
                <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/15 bg-[var(--av-surface-2)] shadow-2xl shadow-black/60">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <h2 className="font-bold text-white">Notificaciones</h2>
                    <button type="button" onClick={clearNotifications} className="text-xs text-slate-400 hover:text-violet-300">Borrar todo</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map((item) => (
                      <Link
                        key={item.id}
                        to={item.href}
                        onClick={() => dismissNotification(item.id)}
                        className="flex items-start gap-3 border-b border-white/5 px-4 py-3 text-sm text-slate-200 hover:bg-white/5"
                      >
                        <span className="text-lg leading-none">{iconFor[item.kind]}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug">{item.text}</span>
                          <span className="text-xs text-slate-500">{timeAgo(item.created_at)}</span>
                        </span>
                      </Link>
                    )) : (
                      <p className="px-4 py-8 text-center text-sm text-slate-400">
                        Aquí aparecerán nuevos seguidores, mensajes, me gusta y comentarios.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          {user && (
            <NavLink
              to="/ajustes"
              className={({ isActive }) => `${linkClass({ isActive })} text-lg leading-none`}
              aria-label="Ajustes"
              title="Ajustes"
            >
              ⚙
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink
                to="/perfil"
                className={({ isActive }) => `${linkClass({ isActive })} flex items-center gap-2`}
              >
                {profile?.avatar_url && (
                  <img src={profile.avatar_url} alt="" className="h-6 w-6 rounded-full object-cover" />
                )}
                <span>{profile?.display_name ?? profile?.username ?? 'Mi perfil'}</span>
              </NavLink>
              <button type="button" onClick={() => void signOut()} className="rounded-full px-3 py-2 text-xs text-slate-500 hover:text-rose-300 sm:px-4">
                Salir
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500"
            >
              Entrar
            </button>
          )}
        </nav>
      </div>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={() => setShowAuth(false)} />}
    </header>
  )
}
