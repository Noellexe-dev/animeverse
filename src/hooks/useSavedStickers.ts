import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export interface SavedSticker {
  id: string
  url: string
  created_at: string
}

export function useSavedStickers() {
  const { user } = useAuth()
  const [stickers, setStickers] = useState<SavedSticker[]>([])

  const load = useCallback(async () => {
    if (!supabase || !user) { setStickers([]); return }
    const { data } = await supabase
      .from('saved_stickers')
      .select('id,url,created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setStickers((data ?? []) as SavedSticker[])
  }, [user?.id])

  useEffect(() => { void load() }, [load])

  const save = useCallback(async (url: string): Promise<string | null> => {
    if (!supabase || !user) return 'Inicia sesión.'
    if (stickers.some((s) => s.url === url)) return null
    const { error } = await supabase.from('saved_stickers').insert({ user_id: user.id, url })
    if (error) return error.message
    await load()
    return null
  }, [user, stickers, load])

  const remove = useCallback(async (id: string) => {
    if (!supabase) return
    await supabase.from('saved_stickers').delete().eq('id', id)
    setStickers((current) => current.filter((s) => s.id !== id))
  }, [])

  return { stickers, save, remove, reload: load }
}
