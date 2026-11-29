import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useChats } from '../hooks/useChats'
import { useIntroVisible } from '../hooks/useIntroVisible'
import { useSavedStickers } from '../hooks/useSavedStickers'
import type { Message } from '../types'
import { timeAgo } from '../utils/format'

const GIFTS = ['🌸', '🍜', '⭐', '🎀', '🍡', '🐱', '💫', '🍰']

function giftFrom(text: string) { return text.startsWith('🎁 ') ? text.slice(2) : null }

async function downloadSticker(url: string) {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `calcomania-${Date.now()}.png`
    document.body.appendChild(a); a.click(); a.remove()
    URL.revokeObjectURL(a.href)
  } catch { window.open(url, '_blank', 'noopener') }
}

export function Chats() {
  const { user } = useAuth()
  const showIntro = useIntroVisible()
  const [searchParams, setSearchParams] = useSearchParams()
  const { contacts, messages, loading, activeId, setActiveId, sendMessage, sendSticker } = useChats()
  const { stickers: savedStickers, save: saveSticker, remove: removeSticker } = useSavedStickers()
  const [text, setText] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [showGifts, setShowGifts] = useState(false)
  const [showStickers, setShowStickers] = useState(false)
  const [stickerTab, setStickerTab] = useState<'mias' | 'crear'>('mias')
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const longPressTimer = useRef<number | null>(null)
  const selected = contacts.find((c) => c.id === activeId) ?? null

  useEffect(() => { const c = searchParams.get('con'); if (c) setActiveId(c) }, [searchParams, setActiveId])
  useEffect(() => { const n = scrollRef.current; if (n) n.scrollTop = n.scrollHeight }, [messages.length, activeId])
  useEffect(() => () => { if (longPressTimer.current) window.clearTimeout(longPressTimer.current) }, [])

  function startPress(message: Message, event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') {
      if (longPressTimer.current) window.clearTimeout(longPressTimer.current)
      longPressTimer.current = window.setTimeout(() => setReplyTo(message), 450)
    } else if (event.button === 0) { setReplyTo(message) }
  }
  function endPress() { if (longPressTimer.current) { window.clearTimeout(longPressTimer.current); longPressTimer.current = null } }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeId || !text.trim()) return
    const replyId = replyTo?.id ?? null
    void sendMessage(activeId, text, { replyTo: replyId }).then((msg) => {
      if (msg) setNotice(msg); else { setText(''); setReplyTo(null) }
    })
  }

  function sendGift(emoji: string) {
    if (!activeId) return
    const replyId = replyTo?.id ?? null
    setShowGifts(false)
    void sendMessage(activeId, `🎁 ${emoji}`, { kind: 'gift', replyTo: replyId }).then((msg) => {
      if (msg) setNotice(msg); else setReplyTo(null)
    })
  }

  function handleStickerFile(file: File) {
    if (!activeId) return
    const replyId = replyTo?.id ?? null
    setShowStickers(false)
    void sendSticker(activeId, file, replyId).then((msg) => {
      if (msg) setNotice(msg); else setReplyTo(null)
    })
  }

  function sendSavedSticker(url: string) {
    if (!activeId) return
    const replyId = replyTo?.id ?? null
    setShowStickers(false)
    void sendMessage(activeId, url, { kind: 'sticker', stickerUrl: url, replyTo: replyId }).then((msg) => {
      if (msg) setNotice(msg); else setReplyTo(null)
    })
  }

  function replyLabel(message: Message): string {
    return message.sender_id === user?.id ? 'Tú' : selected?.display_name ?? selected?.username ?? 'Fan'
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-white">Inicia sesión para chatear con otros fans</p>
        <p className="mt-2 text-sm text-slate-400">Los chats son entre amigos (personas que se siguen mutuamente).</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 w-full">
      <div className="flex h-full min-h-0 w-full flex-col">
        {showIntro ? (
          <header className="shrink-0 border-b border-white/10 px-4 py-3 sm:px-6">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-cyan-300">Mensajes</p>
            <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">Chats</h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">Los mensajes se borran solos después de 7 días.</p>
          </header>
        ) : <h1 className="sr-only">Mensajes</h1>}

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="flex h-16 shrink-0 flex-col border-b border-white/10 md:h-auto md:w-72 md:border-b-0 md:border-r">
            <div className="hidden shrink-0 items-center justify-between px-4 py-3 md:flex">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Amigos</h2>
              {loading && <span className="text-xs text-slate-500">…</span>}
            </div>
            <div className="no-scrollbar flex min-h-0 flex-1 items-center gap-2 overflow-x-auto px-3 pb-2 md:block md:space-y-1 md:overflow-y-auto md:px-2 md:pb-3">
              {contacts.length > 0 ? contacts.map((contact) => (
                <button key={contact.id} type="button"
                  onClick={() => { setActiveId(contact.id); setSearchParams({ con: contact.id }); setNotice(null); setReplyTo(null) }}
                  className={`flex w-auto shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors md:w-full md:gap-3 md:py-2.5 ${activeId === contact.id ? 'bg-violet-600/30' : 'hover:bg-white/5'}`}>
                  {contact.avatar_url
                    ? <img src={contact.avatar_url} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                    : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white">{(contact.display_name ?? contact.username).slice(0,1).toUpperCase()}</span>}
                  <span className="max-w-24 truncate text-sm text-white md:max-w-none md:flex-1">{contact.display_name ?? contact.username}</span>
                  {contact.is_verified && <span className="text-xs text-cyan-300">✓</span>}
                </button>
              )) : <p className="px-2 py-2 text-sm text-slate-400">Aún no tienes amigos. Sigue a alguien en la <Link to="/comunidad" className="text-violet-300 hover:underline">Comunidad</Link>.</p>}
            </div>
          </aside>

          <section className="flex min-h-0 min-w-0 flex-1 flex-col">
            {selected ? (
              <>
                <header className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-3">
                  {selected.avatar_url
                    ? <img src={selected.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                    : <span className="grid h-9 w-9 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white">{(selected.display_name ?? selected.username).slice(0,1).toUpperCase()}</span>}
                  <div className="min-w-0">
                    <p className="truncate font-bold text-white">{selected.display_name ?? selected.username}</p>
                    <p className="text-xs text-slate-500">@{selected.username} · últimos 7 días</p>
                  </div>
                  <Link to={`/perfil/${selected.username}`} className="ml-auto shrink-0 rounded-full border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5">
                    <span className="sm:hidden">Perfil</span><span className="hidden sm:inline">Ver perfil</span>
                  </Link>
                </header>

                <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-6">
                  {messages.map((message) => {
                    const mine = message.sender_id === user.id
                    const gift = giftFrom(message.text)
                    const quoted = message.reply_to ? messages.find((m) => m.id === message.reply_to) : null
                    const pressProps = {
                      onPointerDown: (e: PointerEvent<HTMLDivElement>) => startPress(message, e),
                      onPointerUp: endPress, onPointerLeave: endPress, onPointerCancel: endPress,
                      onContextMenu: (e: MouseEvent<HTMLDivElement>) => { e.preventDefault(); setReplyTo(message) },
                      className: 'select-none',
                    }
                    const quote = quoted && (
                      <div className="mb-1.5 rounded-lg border-l-2 border-violet-300/70 bg-black/25 px-2 py-1 text-[11px] opacity-90">
                        <span className="font-bold">{replyLabel(quoted)}</span>
                        <span className="block truncate">{quoted.kind === 'sticker' ? 'Calcomanía' : quoted.text}</span>
                      </div>
                    )

                    if (message.kind === 'sticker' && message.sticker_url) {
                      const isSaved = savedStickers.some((s) => s.url === message.sticker_url)
                      return (
                        <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div {...pressProps} className={`${pressProps.className} max-w-[80%]`}>
                            {quote}
                            <div className="relative inline-block">
                              <img src={message.sticker_url} alt="Calcomanía" className="h-32 w-32 rounded-xl object-cover sm:h-36 sm:w-36" />
                              <div className="absolute bottom-1 right-1 flex gap-1">
                                {!isSaved && !mine && (
                                  <button type="button" onPointerDown={(e) => e.stopPropagation()}
                                    onClick={() => { void saveSticker(message.sticker_url!).then((err) => err ? setNotice(err) : setNotice('Calcomanía guardada.')) }}
                                    title="Guardar en mis calcomanías" aria-label="Guardar calcomanía"
                                    className="grid h-8 w-8 place-items-center rounded-full bg-black/70 text-sm text-white hover:bg-black/90">＋</button>
                                )}
                                <button type="button" onPointerDown={(e) => e.stopPropagation()}
                                  onClick={() => void downloadSticker(message.sticker_url!)}
                                  title="Descargar" aria-label="Descargar calcomanía"
                                  className="grid h-8 w-8 place-items-center rounded-full bg-black/70 text-sm text-white hover:bg-black/90">⬇</button>
                              </div>
                            </div>
                            <p className={`mt-0.5 text-[10px] text-slate-400 ${mine ? 'text-right' : ''}`}>{timeAgo(message.created_at)}</p>
                          </div>
                        </div>
                      )
                    }

                    if (gift) {
                      return (
                        <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div {...pressProps} className={`${pressProps.className} gift-pop flex items-center gap-3 rounded-2xl border border-amber-300/30 bg-gradient-to-r from-amber-500/20 to-pink-500/20 px-4 py-3`}>
                            {quote}
                            <span className="text-4xl">{gift}</span>
                            <span>
                              <span className="block text-sm font-bold text-amber-100">¡Regalo enviado!</span>
                              <span className="text-[10px] text-amber-200/60">{timeAgo(message.created_at)}</span>
                            </span>
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div {...pressProps} className={`${pressProps.className} max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? 'bg-violet-600 text-white' : 'bg-white/10 text-slate-200'}`}>
                          {quote}
                          <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                          <p className="mt-1 text-right text-[10px] opacity-60">{timeAgo(message.created_at)}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {notice && <p className="shrink-0 px-4 pb-2 text-sm text-violet-200">{notice}</p>}

                {replyTo && (
                  <div className="flex shrink-0 items-center gap-2 border-t border-white/10 px-4 py-2 text-xs text-slate-300">
                    <span aria-hidden="true">↩️</span>
                    <span className="min-w-0 flex-1 truncate">Respondiendo a <strong className="text-violet-200">{replyLabel(replyTo)}</strong>: {replyTo.kind === 'sticker' ? 'Calcomanía' : replyTo.text}</span>
                    <button type="button" onClick={() => setReplyTo(null)} className="shrink-0 rounded-full px-2 py-1 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Cancelar respuesta">✕</button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="safe-bottom flex shrink-0 items-end gap-2 border-t border-white/10 p-3 sm:p-4">
                  <div className="relative">
                    <button type="button" onClick={() => { setShowGifts((v) => !v); setShowStickers(false) }}
                      aria-label="Enviar regalo" title="Enviar regalo"
                      className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 text-2xl hover:bg-white/5">🎁</button>
                    {showGifts && (
                      <div className="absolute bottom-14 left-0 z-20 grid w-56 grid-cols-4 gap-1 rounded-2xl border border-amber-300/20 bg-[var(--av-surface-2)] p-2 shadow-2xl shadow-black/60">
                        {GIFTS.map((emoji) => (
                          <button key={emoji} type="button" onClick={() => sendGift(emoji)}
                            className="grid h-11 place-items-center rounded-xl text-2xl hover:bg-white/10" title={`Enviar ${emoji}`}>{emoji}</button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <button type="button" onClick={() => { setShowStickers((v) => !v); setShowGifts(false); setStickerTab(savedStickers.length ? 'mias' : 'crear') }}
                      aria-label="Calcomanías" title="Calcomanías"
                      className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 text-2xl hover:bg-white/5">🖼️</button>
                    {showStickers && (
                      <div className="absolute bottom-14 left-0 z-20 w-72 rounded-2xl border border-cyan-400/20 bg-[var(--av-surface-2)] p-3 shadow-2xl shadow-black/60">
                        <div className="mb-2 flex gap-1 rounded-lg bg-white/5 p-1">
                          <button type="button" onClick={() => setStickerTab('mias')}
                            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-bold ${stickerTab === 'mias' ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>Mis calcomanías</button>
                          <button type="button" onClick={() => setStickerTab('crear')}
                            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-bold ${stickerTab === 'crear' ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>Crear</button>
                        </div>
                        {stickerTab === 'mias' ? (
                          savedStickers.length > 0 ? (
                            <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto">
                              {savedStickers.map((s) => (
                                <div key={s.id} className="group relative">
                                  <button type="button" onClick={() => sendSavedSticker(s.url)} className="block h-14 w-14 overflow-hidden rounded-lg border border-white/10 hover:border-violet-400">
                                    <img src={s.url} alt="" className="h-full w-full object-cover" />
                                  </button>
                                  <button type="button" onClick={() => void removeSticker(s.id)}
                                    className="absolute -right-1 -top-1 hidden h-5 w-5 place-items-center rounded-full bg-rose-600 text-[10px] text-white group-hover:grid" aria-label="Quitar">✕</button>
                                </div>
                              ))}
                            </div>
                          ) : <p className="py-4 text-center text-xs text-slate-400">Aún no tienes calcomanías guardadas. Toca ＋ en una calcomanía recibida o crea una nueva.</p>
                        ) : (
                          <div>
                            <p className="text-[11px] leading-snug text-slate-400">Elige una imagen y se recorta a cuadrado. Se envía al chat y también se guarda en “Mis calcomanías”.</p>
                            <label className="mt-3 block cursor-pointer rounded-xl bg-violet-600 px-3 py-2 text-center text-xs font-bold text-white hover:bg-violet-500">
                              Elegir imagen
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0] ?? null; e.target.value = ''; if (f) handleStickerFile(f) }} />
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje…"
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none sm:px-4" />
                  <button type="submit" className="shrink-0 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white hover:bg-violet-500 sm:px-5">Enviar</button>
                </form>
              </>
            ) : (
              <div className="grid min-h-0 flex-1 place-items-center text-6xl text-slate-700">💬</div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
