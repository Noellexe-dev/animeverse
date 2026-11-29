import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Message, Profile } from '../types'

type MessageKind = 'text' | 'gift' | 'sticker'

interface SendOptions {
  replyTo?: string | null
  kind?: MessageKind
  stickerUrl?: string | null
}

/** Recorta cualquier imagen a un cuadrado de 512x512 para usarla de calcomanía. */
async function squareImage(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('No se pudo leer la imagen.'))
      image.src = url
    })
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Tu navegador no puede crear calcomanías.')
    context.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      512,
      512,
    )
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo crear la calcomanía.')), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function useChats() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Profile[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)

  const loadContacts = useCallback(async () => {
    if (!supabase || !user) {
      setContacts([])
      return
    }
    const [followingRes, followersRes] = await Promise.all([
      supabase.from('follows').select('following_id').eq('follower_id', user.id),
      supabase.from('follows').select('follower_id').eq('following_id', user.id),
    ])
    const mutual = (followingRes.data ?? []).map((row) => row.following_id as string)
      .filter((id) => (followersRes.data ?? []).some((row) => row.follower_id === id))
    if (mutual.length === 0) {
      setContacts([])
      return
    }
    const { data } = await supabase
      .from('profiles')
      .select('id,username,display_name,avatar_url,is_public,is_verified')
      .in('id', mutual)
    setContacts((data ?? []) as Profile[])
  }, [user?.id])

  // Borra los archivos de calcomanías que ya cumplen 7 días. Los mensajes los
  // elimina cleanup_old_messages() en Supabase; aquí se limpia el almacenamiento.
  const cleanupStickers = useCallback(async () => {
    if (!supabase || !user) return
    const folder = `stickers/${user.id}`
    const { data } = await supabase.storage.from('sticker-images').list(folder)
    const limit = Date.now() - 7 * 24 * 60 * 60 * 1000
    const old = (data ?? [])
      .filter((item) => {
        const created = Number(item.name.split('-')[0])
        return Number.isFinite(created) && created < limit
      })
      .map((item) => `${folder}/${item.name}`)
    if (old.length > 0) await supabase.storage.from('sticker-images').remove(old)
  }, [user?.id])

  useEffect(() => {
    void (async () => {
      if (supabase) {
        await supabase.rpc('cleanup_old_messages')
        await cleanupStickers()
      }
      await loadContacts()
      setLoading(false)
    })()
  }, [loadContacts, cleanupStickers])

  const loadMessages = useCallback(async (otherId: string) => {
    if (!supabase || !user) return
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${otherId}),and(sender_id.eq.${otherId},recipient_id.eq.${user.id})`)
      .order('created_at', { ascending: true })
    setMessages((data ?? []) as Message[])
  }, [user?.id])

  useEffect(() => {
    if (activeId) void loadMessages(activeId)
    else setMessages([])
  }, [activeId, loadMessages])

  useEffect(() => {
    const client = supabase
    if (!client || !activeId) return
    const channel = client
      .channel(`animeverse-chat-${activeId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => void loadMessages(activeId))
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'messages' }, () => void loadMessages(activeId))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, () => void loadMessages(activeId))
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [activeId, loadMessages])

  const insertMessage = useCallback(async (
    recipientId: string,
    text: string,
    options: SendOptions = {},
  ): Promise<string | null> => {
    if (!supabase || !user) return 'Inicia sesión para chatear.'
    const { error } = await supabase.from('messages').insert({
      sender_id: user.id,
      recipient_id: recipientId,
      text,
      reply_to: options.replyTo ?? null,
      kind: options.kind ?? 'text',
      sticker_url: options.stickerUrl ?? null,
    })
    if (error) return error.message
    await loadMessages(recipientId)
    return null
  }, [user, loadMessages])

  const sendMessage = useCallback(async (
    recipientId: string,
    text: string,
    options: SendOptions = {},
  ): Promise<string | null> => {
    const clean = text.trim()
    if (!clean) return null
    return insertMessage(recipientId, clean, options)
  }, [insertMessage])

  const sendSticker = useCallback(async (recipientId: string, file: File, replyTo?: string | null): Promise<string | null> => {
    if (!supabase || !user) return 'Inicia sesión para chatear.'
    try {
      const blob = await squareImage(file)
      const path = `stickers/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.png`
      const { error: uploadError } = await supabase.storage.from('sticker-images').upload(path, blob, {
        contentType: 'image/png',
        upsert: true,
      })
      if (uploadError) return `No se pudo enviar la calcomanía: ${uploadError.message}`
      const url = supabase.storage.from('sticker-images').getPublicUrl(path).data.publicUrl
      // Guardar en la colección personal (como WhatsApp)
      await supabase.from('saved_stickers').insert({ user_id: user.id, url })
      return await insertMessage(recipientId, url, { kind: 'sticker', stickerUrl: url, replyTo })
    } catch (error) {
      return error instanceof Error ? error.message : 'No se pudo enviar la calcomanía.'
    }
  }, [user, insertMessage])

  return { contacts, messages, loading, activeId, setActiveId, sendMessage, sendSticker, reload: loadContacts }
}
