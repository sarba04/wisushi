-- =====================================================================
-- WITISUSHI — back office (/admin). À exécuter APRÈS schema.sql. Idempotent.
-- Principe : seuls les comptes listés dans public.admins peuvent modérer les avis
-- et modifier la carte. Les inscriptions publiques sont désactivées (config Auth).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Administrateurs
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Vrai si l'utilisateur connecté est administrateur. SECURITY DEFINER : lit admins sans l'exposer.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Un admin peut vérifier son propre statut (écran de connexion).
drop policy if exists "admin reads self" on public.admins;
create policy "admin reads self" on public.admins for select to authenticated using (user_id = auth.uid());
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------
-- Avis : lecture de tous les statuts, changement de statut, suppression (admins seulement)
-- ip_hash et consent restent invisibles, même pour l'admin.
-- ---------------------------------------------------------------------
grant select (id, created_at, rating, display_name, product_id, comment, photo_path, status) on public.reviews to authenticated;
grant update (status) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;

drop policy if exists "admin read reviews" on public.reviews;
create policy "admin read reviews" on public.reviews for select to authenticated using (public.is_admin());
drop policy if exists "admin update reviews" on public.reviews;
create policy "admin update reviews" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin delete reviews" on public.reviews for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Carte (produits) : lecture publique, écriture admins. Le site la lit au build.
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (char_length(name) between 2 and 60),
  pieces      int2 not null default 6 check (pieces between 1 and 99),
  price       int4 not null check (price between 1 and 100000),
  currency    text not null default 'DH',
  description text not null default '' check (char_length(description) <= 240),
  image       text not null default '',
  image_alt   text not null default '' check (char_length(image_alt) <= 160),
  focal_point text not null default '50% 50%',
  badge       text not null default '' check (char_length(badge) <= 24),
  available   bool not null default true,
  sort_order  int2 not null default 0,
  updated_at  timestamptz not null default now()
);
alter table public.products enable row level security;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select to anon, authenticated using (true);
drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Carte de départ (identique à src/data/products.json). N'écrase jamais une ligne existante.
insert into public.products (id, name, pieces, price, image, image_alt, focal_point, sort_order) values
  ('crunchy-truite-avocat', 'Crunchy Truite Avocat', 6, 120, 'sushi-01', 'Pièces de sushi crunchy à la truite et à l''avocat, vues de près', '50% 40%', 1),
  ('crunchy-thon-avocat', 'Crunchy Thon Avocat', 6, 160, '', '', '50% 50%', 2),
  ('makis-thon-frit-avocat', 'Makis Thon Frit Avocat', 6, 110, '', '', '50% 50%', 3),
  ('makis-truite-frite-avocat', 'Makis Truite Frite Avocat', 6, 95, '', '', '50% 50%', 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Storage
-- product-photos : lecture publique, écriture / suppression admins (WebP ≤ 2 Mo)
-- review-photos  : les admins peuvent supprimer la photo d'un avis supprimé
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-photos', 'product-photos', true, 2097152, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp'];

drop policy if exists "product photos public read" on storage.objects;
create policy "product photos public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'product-photos');
drop policy if exists "product photos admin insert" on storage.objects;
create policy "product photos admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-photos' and public.is_admin());
drop policy if exists "product photos admin update" on storage.objects;
create policy "product photos admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-photos' and public.is_admin());
drop policy if exists "product photos admin delete" on storage.objects;
create policy "product photos admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "review photos admin read" on storage.objects;
create policy "review photos admin read" on storage.objects
  for select to authenticated using (bucket_id = 'review-photos' and public.is_admin());
drop policy if exists "review photos admin delete" on storage.objects;
create policy "review photos admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'review-photos' and public.is_admin());
