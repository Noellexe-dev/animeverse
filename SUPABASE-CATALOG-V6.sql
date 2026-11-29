-- ============================================================
-- ANIMEVERSE V6 — importación desde AniList sin repetir animes
-- Ejecutar DESPUÉS de SUPABASE-CATALOG-V5.sql
-- Supabase → SQL Editor → New query → pegar todo → Run → Success
-- (No vuelvas a ejecutar V2, V3 ni V5 si ya dieron Success.)
-- ============================================================

-- Guardamos de dónde viene cada anime y si la persona lo editó a mano.
alter table public.animes add column if not exists anilist_id integer;
alter table public.animes add column if not exists source text;
alter table public.animes add column if not exists manually_edited boolean not null default false;

-- El ID de AniList es único: así un mismo anime no se puede agregar dos veces.
create unique index if not exists animes_anilist_id_key
  on public.animes (anilist_id)
  where anilist_id is not null;

-- Los animes que ya existían se marcan como parte del catálogo inicial.
update public.animes
set source = 'seed'
where source is null and anilist_id is null;

-- Listo. En la web: Ajustes → Gestionar catálogo → Traer animes desde AniList.
