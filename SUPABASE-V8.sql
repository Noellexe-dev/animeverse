-- ============================================================
-- ANIMEVERSE V8 — respuestas en chats, calcomanías, banner y redes
-- Ejecutar DESPUÉS de V2 -> V3 -> V5 -> V6 (si ya dieron Success,
-- no las vuelvas a ejecutar). Este SQL es seguro de repetir.
-- Supabase → SQL Editor → New query → pegar todo → Run → Success
-- ============================================================

-- No borra ni modifica mensajes, cuentas ni publicaciones existentes.
-- Solo agrega columnas nuevas con valores por defecto inofensivos.

-- ------------------------------------------------------------
-- 1. Respuestas y calcomanías en mensajes
-- ------------------------------------------------------------
alter table public.messages add column if not exists reply_to uuid;
alter table public.messages add column if not exists kind text not null default 'text';
alter table public.messages add column if not exists sticker_url text;

do $$
begin
  alter table public.messages
    add constraint messages_reply_to_fkey
    foreign key (reply_to) references public.messages(id) on delete set null;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.messages
    add constraint messages_kind_check
    check (kind in ('text', 'gift', 'sticker'));
exception when duplicate_object then null;
end $$;

create index if not exists messages_reply_to_idx on public.messages(reply_to);

comment on column public.messages.reply_to is
  'ID del mensaje al que se responde; NULL si no es respuesta';
comment on column public.messages.kind is
  'text | gift | sticker';
comment on column public.messages.sticker_url is
  'URL de la calcomanía cuadrada; se borra con el mensaje a los 7 días';

-- La limpieza de 7 días de V2 ya elimina estos mensajes también.
-- No hace falta cambiar cleanup_old_messages().

-- ------------------------------------------------------------
-- 2. Calcomanías: carpeta pública temporal (no es un álbum en la app)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('sticker-images', 'sticker-images', true)
on conflict (id) do update set public = true;

drop policy if exists "sticker_images_read" on storage.objects;
create policy "sticker_images_read" on storage.objects for select
using (bucket_id = 'sticker-images');

drop policy if exists "sticker_images_insert" on storage.objects;
create policy "sticker_images_insert" on storage.objects for insert
with check (bucket_id = 'sticker-images' and auth.role() = 'authenticated');

drop policy if exists "sticker_images_delete" on storage.objects;
create policy "sticker_images_delete" on storage.objects for delete
using (bucket_id = 'sticker-images' and auth.uid()::text = (storage.foldername(name))[1]);

-- ------------------------------------------------------------
-- 3. Portada y redes sociales en cada perfil (opcional)
-- ------------------------------------------------------------
alter table public.profiles add column if not exists banner_url text;
alter table public.profiles add column if not exists banner_position text not null default '50% 50%';
alter table public.profiles add column if not exists social_links jsonb not null default '[]'::jsonb;

update public.profiles
set social_links = '[]'::jsonb
where social_links is null;

comment on column public.profiles.banner_url is
  'Imagen de portada del perfil; opcional';
comment on column public.profiles.banner_position is
  'Posición del recorte de portada, formato "X% Y%"';
comment on column public.profiles.social_links is
  'Array de {label,url} elegidos por cada persona; opcional';

-- ------------------------------------------------------------
-- 4. Calcomanías guardadas (como WhatsApp: colección personal)
-- ------------------------------------------------------------
create table if not exists public.saved_stickers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_stickers_user_idx on public.saved_stickers(user_id, created_at desc);

alter table public.saved_stickers enable row level security;

drop policy if exists "saved_stickers_select" on public.saved_stickers;
create policy "saved_stickers_select" on public.saved_stickers
  for select using (auth.uid() = user_id);

drop policy if exists "saved_stickers_insert" on public.saved_stickers;
create policy "saved_stickers_insert" on public.saved_stickers
  for insert with check (auth.uid() = user_id);

drop policy if exists "saved_stickers_delete" on public.saved_stickers;
create policy "saved_stickers_delete" on public.saved_stickers
  for delete using (auth.uid() = user_id);

grant select, insert, delete on public.saved_stickers to authenticated;
