-- ============================================
-- ESQUEMA: Menú Digital
-- Ejecutar en Supabase SQL Editor (Database > SQL Editor)
-- ============================================

-- Extensión para UUIDs
create extension if not exists "pgcrypto";

-- ============================================
-- TABLA: categories (Desayuno, Almuerzo, Cena, Bebidas, etc.)
-- ============================================
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================
-- TABLA: tags (Dulce, Salado, Frío, Caliente, Vegano, etc.)
-- ============================================
create table tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ============================================
-- TABLA: products
-- ============================================
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null default 0,
  image_url text,
  category_id uuid references categories(id) on delete set null,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_products_category on products(category_id);
create index idx_products_available on products(is_available);

-- ============================================
-- TABLA: product_tags (relación muchos a muchos)
-- ============================================
create table product_tags (
  product_id uuid references products(id) on delete cascade,
  tag_id uuid references tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

-- ============================================
-- TABLA: combos
-- ============================================
create table combos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null default 0,
  image_url text,
  is_available boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- TABLA: combo_products (qué productos incluye cada combo)
-- ============================================
create table combo_products (
  combo_id uuid references combos(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  quantity int not null default 1,
  primary key (combo_id, product_id)
);

-- ============================================
-- TRIGGER: updated_at automático
-- ============================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at before update on products
  for each row execute function set_updated_at();

create trigger combos_updated_at before update on combos
  for each row execute function set_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- Lectura pública (menú), escritura solo autenticado (ABM)
-- ============================================
alter table categories enable row level security;
alter table tags enable row level security;
alter table products enable row level security;
alter table product_tags enable row level security;
alter table combos enable row level security;
alter table combo_products enable row level security;

-- Lectura pública para todas las tablas
create policy "public_read_categories" on categories for select using (true);
create policy "public_read_tags" on tags for select using (true);
create policy "public_read_products" on products for select using (true);
create policy "public_read_product_tags" on product_tags for select using (true);
create policy "public_read_combos" on combos for select using (true);
create policy "public_read_combo_products" on combo_products for select using (true);

-- Escritura solo para usuarios autenticados (dueño del restaurante con login)
create policy "auth_write_categories" on categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth_write_tags" on tags for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth_write_products" on products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth_write_product_tags" on product_tags for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth_write_combos" on combos for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth_write_combo_products" on combo_products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================
-- DATOS DE EJEMPLO (categorías y tags base)
-- ============================================
insert into categories (name, slug, sort_order) values
  ('Desayuno', 'desayuno', 1),
  ('Almuerzo', 'almuerzo', 2),
  ('Cena', 'cena', 3),
  ('Postres', 'postres', 4),
  ('Bebidas', 'bebidas', 5);

insert into tags (name, slug) values
  ('Dulce', 'dulce'),
  ('Salado', 'salado'),
  ('Frío', 'frio'),
  ('Caliente', 'caliente'),
  ('Vegetariano', 'vegetariano'),
  ('Sin TACC', 'sin-tacc'),
  ('Picante', 'picante');

-- ============================================
-- STORAGE: bucket para imágenes de productos
-- Ejecutar esto en Storage > New bucket, o vía SQL:
-- ============================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "public_read_images" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "auth_upload_images" on storage.objects
  for insert with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "auth_update_images" on storage.objects
  for update using (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "auth_delete_images" on storage.objects
  for delete using (bucket_id = 'product-images' and auth.role() = 'authenticated');
