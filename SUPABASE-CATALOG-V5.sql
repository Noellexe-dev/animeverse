-- ============================================================
-- ANIMEVERSE V5 — catálogo editable, portadas y fotos de perfil
-- Ejecutar DESPUÉS de SUPABASE-SETUP-V2.sql y SUPABASE-ADMIN-V3.sql
-- Supabase → SQL Editor → New query → pegar todo → Run
-- (Si alguno de esos SQL ya dio Success, no lo vuelvas a ejecutar.)
-- ============================================================

-- ------------------------------------------------------------
-- 1. Ayuda para reconocer a la administradora y a los mods
-- ------------------------------------------------------------
alter table public.profiles add column if not exists role text not null default 'user';
alter table public.profiles add column if not exists avatar_url text;

create or replace function public.is_staff()
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'mod')
  );
$$;

grant execute on function public.is_staff() to anon, authenticated;

-- ------------------------------------------------------------
-- 2. Tabla del catálogo
-- ------------------------------------------------------------
create table if not exists public.animes (
  id text primary key,
  title text not null,
  japanese_title text,
  romaji text,
  english_title text,
  synopsis text,
  genres text[] not null default '{}',
  year integer,
  episodes integer,
  rating numeric not null default 0,
  studio text,
  creator text,
  image text,
  status text not null default 'Estrenado',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Si una base antigua tenía otra columna de imagen, se conserva.
alter table public.animes add column if not exists romaji text;
alter table public.animes add column if not exists english_title text;
alter table public.animes add column if not exists creator text;
alter table public.animes add column if not exists image text;
alter table public.animes add column if not exists image_url text;
update public.animes set image = image_url where (image is null or image = '') and image_url is not null;

create index if not exists animes_title_idx on public.animes(title);

-- ------------------------------------------------------------
-- 3. Permisos: todos pueden ver; solo admin/mods pueden editar
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.animes to anon, authenticated;

alter table public.animes enable row level security;

drop policy if exists "animes_select" on public.animes;
create policy "animes_select" on public.animes for select using (true);

drop policy if exists "animes_insert" on public.animes;
create policy "animes_insert" on public.animes for insert with check (public.is_staff());

drop policy if exists "animes_update" on public.animes;
create policy "animes_update" on public.animes for update
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "animes_delete" on public.animes;
create policy "animes_delete" on public.animes for delete using (public.is_staff());

-- ------------------------------------------------------------
-- 4. Imágenes: portadas de animes y fotos de perfil
--    Las fotos se suben a la misma carpeta pública post-images.
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists "post_images_read" on storage.objects;
create policy "post_images_read" on storage.objects for select
using (bucket_id = 'post-images');

drop policy if exists "post_images_insert" on storage.objects;
create policy "post_images_insert" on storage.objects for insert
with check (bucket_id = 'post-images' and auth.role() = 'authenticated');

drop policy if exists "post_images_delete" on storage.objects;
create policy "post_images_delete" on storage.objects for delete
using (bucket_id = 'post-images' and auth.uid()::text = (storage.foldername(name))[1]);

-- ------------------------------------------------------------
-- 5. Actualizaciones en vivo del catálogo
-- ------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.animes;
exception when duplicate_object then null;
end $$;

-- Listo. Vuelve a la web, entra como administradora o mod y abre:
-- Ajustes → Gestionar catálogo → Traer catálogo inicial (solo la primera vez).
