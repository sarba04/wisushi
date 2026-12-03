-- =====================================================================
-- WITISUSHI — schéma des avis clients (Supabase / PostgreSQL)
-- À exécuter une fois dans Supabase > SQL Editor. Idempotent.
-- =====================================================================

create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  rating       int2 not null check (rating between 1 and 5),
  display_name text not null check (char_length(display_name) between 2 and 40),
  product_id   text null,
  comment      text not null check (char_length(comment) between 20 and 500),
  photo_path   text null,
  consent      bool not null default false,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  -- Empreinte SHA-256 salée de l'IP (limite 3 envois / jour). Jamais lisible publiquement.
  ip_hash      text null
);

create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);
create index if not exists reviews_ip_created_idx on public.reviews (ip_hash, created_at desc);

-- ---------------------------------------------------------------------
-- Row Level Security
-- anon : INSERT seulement en 'pending' avec consentement ; SELECT seulement 'approved'.
-- Aucun UPDATE / DELETE public. (La Netlify Function utilise la clé service, qui contourne RLS.)
-- ---------------------------------------------------------------------
alter table public.reviews enable row level security;

drop policy if exists "anon insert pending" on public.reviews;
create policy "anon insert pending" on public.reviews
  for insert to anon
  with check (status = 'pending' and consent = true);

drop policy if exists "anon read approved" on public.reviews;
create policy "anon read approved" on public.reviews
  for select to anon
  using (status = 'approved');

-- Colonnes : anon ne lit jamais ip_hash ni consent, et ne peut pas choisir status.
revoke all on public.reviews from anon, authenticated;
grant select (id, created_at, rating, display_name, product_id, comment, photo_path, status) on public.reviews to anon;
grant insert (rating, display_name, product_id, comment, photo_path, consent) on public.reviews to anon;

-- ---------------------------------------------------------------------
-- Storage : bucket public en lecture, écriture anonyme limitée à image/webp ≤ 1,5 Mo
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-photos', 'review-photos', true, 1572864, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 1572864, allowed_mime_types = array['image/webp'];

drop policy if exists "review photos public read" on storage.objects;
create policy "review photos public read" on storage.objects
  for select to anon using (bucket_id = 'review-photos');

drop policy if exists "review photos anon upload webp" on storage.objects;
create policy "review photos anon upload webp" on storage.objects
  for insert to anon
  with check (bucket_id = 'review-photos' and lower(storage.extension(name)) = 'webp');
