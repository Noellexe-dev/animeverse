import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import { useRelease } from '../context/ReleaseContext'
import { timeAgo } from '../utils/format'
import { AuthModal } from './AuthModal'
import { useInstallApp } from './InstallApp'
import { ThemePicker } from './ThemePicker'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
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
  const { update, isNative, applyUpdate } = useRelease()
  const { canInstall, installed, promptInstall } = useInstallApp()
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

  return (
    <header className="site-header sticky top-0 z-40 shrink-0 border-b border-white/10 bg-[var(--av-bg)]/90 backdrop-blur-lg">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2 pb-2 pt-1 sm:pb-0 sm:pt-0">
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="ANIMEVERSE - Inicio">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-sm font-black text-white shadow-lg shadow-violet-900/40">
              A
            </span>
            <span className="hidden text-lg font-black tracking-[0.18em] text-white sm:inline">ANIMEVERSE</span>
          </Link>

          <div className="flex items-center gap-0.5 sm:gap-1">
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
                <div className="no-scrollbar absolute left-1/2 top-full z-50 mt-2 max-h-[70dvh] w-[min(22rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-y-auto rounded-2xl border border-white/15 bg-[var(--av-surface-2)] p-4 shadow-2xl shadow-black/60 sm:left-auto sm:right-0 sm:translate-x-0">
                  <p className="mb-3 font-bold text-white">Personaliza la página</p>
                  <ThemePicker compact />
                </div>
              )}
            </div>

            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setShowBell((value) => !value)}
                aria-label="Notificaciones"
                aria-expanded={showBell}
                className={`relative grid h-10 w-10 place-items-center rounded-full text-lg transition-colors ${showBell ? 'bg-violet-500/20' : 'hover:bg-white/5'}`}
              >
                  🔔
                  {(hasUnread || Boolean(update)) && (
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-[var(--av-bg)]" />
                  )}
                </button>
                {showBell && (
                  <div className="absolute left-1/2 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/15 bg-[var(--av-surface-2)] shadow-2xl shadow-black/60 sm:left-auto sm:right-0 sm:translate-x-0">
                    <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                      <h2 className="font-bold text-white">Notificaciones</h2>
                      {user && <button type="button" onClick={clearNotifications} className="text-xs text-slate-400 hover:text-violet-300">Borrar todo</button>}
                    </div>
                    <div className="no-scrollbar max-h-[55dvh] overflow-y-auto">
                      {update && (
                        <button
                          type="button"
                          onClick={() => { setShowBell(false); applyUpdate() }}
                          className="flex w-full items-start gap-3 border-b border-violet-400/20 bg-violet-500/10 px-4 py-3 text-left text-sm text-violet-100 hover:bg-violet-500/20"
                        >
                          <span className="text-lg leading-none" aria-hidden="true">🆕</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold">Hay una versión nueva</span>
                            <span className="text-xs">{isNative ? 'Toca para descargar e instalar.' : 'Toca para actualizar la app.'}</span>
                          </span>
                          <span aria-hidden="true">→</span>
                        </button>
                      )}
                      {!installed && (
                        canInstall ? (
                          <button
                            type="button"
                            onClick={() => { setShowBell(false); void promptInstall() }}
                            className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/5"
                          >
                            <span className="text-lg leading-none" aria-hidden="true">📱</span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold">Instalar ANIMEVERSE</span>
                              <span className="text-xs">Se abre como app desde tu pantalla.</span>
                            </span>
                            <span aria-hidden="true">→</span>
                          </button>
                        ) : (
                          <Link
                            to="/ajustes"
                            onClick={() => setShowBell(false)}
                            className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/5"
                          >
                            <span className="text-lg leading-none" aria-hidden="true">📱</span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold">Cómo instalar la app</span>
                              <span className="text-xs">Te explicamos los pasos en Ajustes.</span>
                            </span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        )
                      )}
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
                          {user
                            ? 'Aquí aparecerán nuevos seguidores, mensajes, me gusta y comentarios.'
                            : 'Entra con tu cuenta para ver aquí tus novedades.'}
                        </p>
                      )}
                    </div>
                  </div>
                )}
            </div>

            {user && (
              <NavLink
                to="/ajustes"
                className={({ isActive }) => `${linkClass({ isActive })} grid h-10 w-10 place-items-center !px-0 text-lg leading-none`}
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
                  className={({ isActive }) => `${linkClass({ isActive })} flex items-center gap-2 !px-2`}
                  aria-label="Mi perfil"
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-violet-600 text-xs font-bold text-white">
                      {(profile?.display_name ?? profile?.username ?? '?').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-28 truncate lg:inline">{profile?.display_name ?? profile?.username ?? 'Mi perfil'}</span>
                </NavLink>
                <button type="button" onClick={() => void signOut()} className="hidden rounded-full px-3 py-2 text-xs text-slate-500 hover:text-rose-300 sm:block">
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
          </div>
        </div>

        <nav className="no-scrollbar -mx-3 flex gap-1 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0 sm:pb-0" aria-label="Navegación principal">
          <NavLink to="/" end className={linkClass}>Explorar</NavLink>
          <NavLink to="/comunidad" className={linkClass}>Comunidad</NavLink>
          {user && (
            <span className="relative shrink-0">
              <NavLink to="/chats" className={linkClass}>Mensajes</NavLink>
              {hasChatUnread && (
                <span className="pointer-events-none absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[var(--av-bg)]" aria-label="Mensajes nuevos" />
              )}
            </span>
          )}
        </nav>
      </div>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={() => setShowAuth(false)} />}
    </header>
  )
}
