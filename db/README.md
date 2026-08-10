# Paopee — Supabase / PostgreSQL export

แปลงข้อมูลทั้งหมดจาก prototype (`paopee_v2/data.js`) เป็นฐานข้อมูลเชิงสัมพันธ์
พร้อม import เข้า **Supabase** (PostgreSQL)

> ข้อมูลทั้งหมดเป็น mock/synthetic จาก prototype — ไม่มี PII จริง

## โครงไฟล์
- `schema.sql` — `CREATE TABLE` ทั้งหมด (PK/FK/ชนิดข้อมูล) สำหรับ PostgreSQL/Supabase
- `csv/` — 1 ไฟล์ต่อ 1 ตาราง (UTF-8 with BOM เปิดใน Excel อ่านไทยได้เลย)

## วิธี import เข้า Supabase
1. เปิด Supabase → **SQL Editor** → รัน `schema.sql` ให้ครบ (สร้างตาราง + FK)
2. ไป **Table Editor** → เลือกตาราง → **Insert → Import data from CSV** → อัปโหลดไฟล์จาก `csv/`
3. **สำคัญ: import ตามลำดับด้านล่าง** (ตารางแม่ก่อนตารางลูก ไม่งั้น FK จะ error)

### ลำดับการ import
 1. `users` (5 rows)
 2. `sellers` (8 rows)
 3. `categories` (7 rows)
 4. `subcategories` (22 rows)
 5. `rooms` (5 rows)
 6. `vouchers` (7 rows)
 7. `products` (32 rows)
 8. `product_variants` (62 rows)
 9. `product_images` (34 rows)
10. `product_rooms` (45 rows)
11. `addresses` (2 rows)
12. `follows` (2 rows)
13. `cart_items` (3 rows)
14. `reviews` (21 rows)
15. `orders` (3 rows)
16. `order_items` (3 rows)
17. `order_vouchers` (2 rows)
18. `user_vouchers` (4 rows)
19. `room_scenes` (4 rows)
20. `room_scene_hotspots` (13 rows)
21. `home_recommendations` (3 rows)
22. `home_recommendation_items` (19 rows)
23. `banners` (3 rows)
24. `chatbot_scripts` (6 rows)
25. `chatbot_script_keywords` (14 rows)

## หมายเหตุสำคัญ (ต้องอ่าน)
- **คอลัมน์รูปภาพว่าง** — `sellers.logo/banner`, `categories.image`, `rooms.image`,
  `products` (ดูตาราง `product_images`), `users.avatar`, `room_scenes.scene_image`,
  `banners.image` ถูกเว้นว่างไว้ เพราะ prototype ใช้รูป SVG ที่ generate ตอน runtime
  → ค่อยเติม URL จริง หรือ path ของ Supabase Storage ภายหลัง
- **แตกตารางย่อยจาก nested arrays**:
  - `products.variants` → `product_variants`
  - `products.images` → `product_images`
  - `products.roomIds` → `product_rooms` (junction M:N)
  - `orders.appliedVoucherIds` → `order_vouchers` (junction)
  - `home_recommendations.productIds` → `home_recommendation_items`
  - `room_scenes.hotspots` → `room_scene_hotspots`
  - `chatbot_scripts.keywords` → `chatbot_script_keywords`
- **users เพิ่ม 3 คน** — u3 (ธนกร), u4 (Aomsin), u5 (วีรภัทร) เป็นผู้รีวิวที่ prototype
  เก็บชื่อไว้ใน review แบบ denormalized (ไม่มีใน users เดิม) เติมให้เพื่อให้ FK
  `reviews.user_id → users.id` สมบูรณ์ (email เป็น placeholder `<id>@example.com`)
- **timezone** — `orders.created_at` เป็นเวลาท้องถิ่น Asia/Bangkok (ชนิด `timestamp` ไม่มี tz)
- **เงิน** — คอลัมน์ราคาเป็น `numeric` หน่วย THB
- **password** — เป็น mock ล้วน (prototype) production ควรใช้ Supabase Auth แทน
- **BOM** — CSV เป็น UTF-8 with BOM (เพื่อ Excel) หาก import ด้วย `psql \copy` แล้ว
  header เพี้ยน ให้ re-save เป็น UTF-8 ไม่มี BOM ก่อน
