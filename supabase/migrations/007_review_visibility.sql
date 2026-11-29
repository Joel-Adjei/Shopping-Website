-- Allow admins to hide/show reviews and add reviews on any product.
-- Apply after 005_product_reviews.sql.

alter table public.product_reviews
  add column if not exists is_hidden boolean not null default false;

grant update (is_hidden) on public.product_reviews to authenticated;

drop policy if exists "product_reviews_public_read" on public.product_reviews;
create policy "product_reviews_public_read" on public.product_reviews
for select to anon, authenticated
using (not is_hidden or (select public.is_admin()));

drop policy if exists "product_reviews_public_insert" on public.product_reviews;
create policy "product_reviews_public_insert" on public.product_reviews
for insert to anon, authenticated
with check (
  (select public.is_admin())
  or exists (
    select 1 from public.products p
    where p.id = product_id and p.is_active
  )
);

drop policy if exists "product_reviews_admin_update" on public.product_reviews;
create policy "product_reviews_admin_update" on public.product_reviews
for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
