-- =====================================================================
-- Paopee — Furniture Marketplace : PostgreSQL / Supabase schema
-- Generated from the prototype data.js (mock/synthetic data)
-- Dialect: PostgreSQL (Supabase). Business timezone: Asia/Bangkok.
-- Currency: THB (numeric). Dates: DATE. Timestamps: TIMESTAMP (local Bangkok).
-- Run this BEFORE importing the CSVs. Import order = order of tables below.
-- IDs are text keys carried over from the prototype (e.g. 's1','p01').
-- Image/logo/banner/avatar/scene_image columns are intentionally EMPTY in the
--   CSVs (prototype used runtime-generated SVG placeholders). Fill later with
--   real URLs or Supabase Storage paths.
-- =====================================================================

-- ---------- parents ----------
create table if not exists users (
  id        text primary key,
  email     text unique not null,
  password  text,                       -- prototype only; use Supabase Auth in production
  name      text not null,
  phone     text,
  avatar    text
);

create table if not exists sellers (
  id             text primary key,
  name           text not null,
  logo           text,
  banner         text,
  rating         numeric(2,1),
  follower_count integer default 0,
  joined_date    date,
  description    text
);

create table if not exists categories (
  id    text primary key,
  name  text not null,
  icon  text,
  image text
);

create table if not exists subcategories (
  id          text primary key,
  name        text not null,
  category_id text not null references categories(id)
);

create table if not exists rooms (
  id    text primary key,
  name  text not null,
  icon  text,
  image text
);

create table if not exists vouchers (
  id             text primary key,
  code           text not null,
  type           text not null,          -- platform | shipping | seller
  seller_id      text references sellers(id),   -- null for platform/shipping
  discount_kind  text not null,          -- 'บาท' (THB) | '%'
  discount_value numeric(12,2) not null,
  max_discount   numeric(12,2),
  min_spend      numeric(12,2) default 0,
  expiry         date
);

-- ---------- products ----------
create table if not exists products (
  id             text primary key,
  name           text not null,
  seller_id      text not null references sellers(id),
  category_id    text not null references categories(id),
  subcategory_id text references subcategories(id),
  base_price     numeric(12,2) not null,
  rating_avg     numeric(2,1),
  review_count   integer default 0,
  stock_status   text,                   -- in_stock | out_of_stock
  description    text
);

create table if not exists product_variants (
  id           text primary key,
  product_id   text not null references products(id) on delete cascade,
  option_type  text,                     -- e.g. สี / ขนาด
  option_value text,
  price        numeric(12,2) not null,
  stock_status text
);

create table if not exists product_images (
  id         text primary key,
  product_id text not null references products(id) on delete cascade,
  alt        text,
  is_primary boolean default false,
  image      text,
  sort_order integer default 1
);

create table if not exists product_rooms (
  product_id text not null references products(id) on delete cascade,
  room_id    text not null references rooms(id),
  primary key (product_id, room_id)
);

-- ---------- user-owned ----------
create table if not exists addresses (
  id             text primary key,
  user_id        text not null references users(id) on delete cascade,
  recipient_name text,
  phone          text,
  address_line   text,
  district       text,
  province       text,
  zipcode        text,
  is_default     boolean default false
);

create table if not exists follows (
  id        text primary key,
  user_id   text not null references users(id) on delete cascade,
  seller_id text not null references sellers(id),
  unique (user_id, seller_id)
);

create table if not exists cart_items (
  id          text primary key,
  user_id     text references users(id) on delete cascade,  -- nullable: cart ระดับเครื่อง/guest (ยังไม่ login) → เติม user_id เมื่อผูกบัญชี
  device_id   text,                                          -- คีย์ตะกร้าระดับเครื่อง/เซสชันตอนยังไม่ login
  product_id  text not null references products(id),
  variant_id  text references product_variants(id),
  qty         integer not null default 1,
  is_selected boolean default true
);

create table if not exists reviews (
  id         text primary key,
  product_id text not null references products(id) on delete cascade,
  seller_id  text references sellers(id),
  user_id    text references users(id),
  user_name  text,
  rating     integer check (rating between 1 and 5),
  comment    text,
  date       date
);

-- ---------- orders ----------
create table if not exists orders (
  id             text primary key,
  user_id        text not null references users(id),
  created_at     timestamp,              -- Asia/Bangkok local time
  status         text,                   -- รอชำระ | กำลังจัดส่ง | สำเร็จ
  payment_method text,
  address_id     text references addresses(id),
  total_amount   numeric(12,2)
);

create table if not exists order_items (
  id                    text primary key,
  order_id              text not null references orders(id) on delete cascade,
  seller_id             text references sellers(id),
  product_id            text references products(id),
  variant_id            text references product_variants(id),
  product_name_snapshot text,
  price_snapshot        numeric(12,2),
  qty                   integer not null default 1,
  shipping_fee          numeric(12,2) default 0
);

create table if not exists order_vouchers (
  order_id   text not null references orders(id) on delete cascade,
  voucher_id text not null references vouchers(id),
  primary key (order_id, voucher_id)
);

create table if not exists user_vouchers (
  id         text primary key,
  user_id    text not null references users(id) on delete cascade,
  voucher_id text not null references vouchers(id),
  is_used    boolean default false
);

-- ---------- content / marketing ----------
create table if not exists room_scenes (
  id          text primary key,
  room_id     text references rooms(id),
  title       text,
  scene_image text
);

create table if not exists room_scene_hotspots (
  id         text primary key,
  scene_id   text not null references room_scenes(id) on delete cascade,
  product_id text references products(id),
  x          numeric(5,2),
  y          numeric(5,2)
);

create table if not exists home_recommendations (
  id            text primary key,
  section_title text
);

create table if not exists home_recommendation_items (
  rec_id     text not null references home_recommendations(id) on delete cascade,
  product_id text not null references products(id),
  position   integer,
  primary key (rec_id, product_id)
);

create table if not exists banners (
  id    text primary key,
  title text,
  image text,
  link  text
);

create table if not exists chatbot_scripts (
  id    text primary key,
  reply text
);

create table if not exists chatbot_script_keywords (
  script_id text not null references chatbot_scripts(id) on delete cascade,
  keyword   text not null,
  primary key (script_id, keyword)
);
