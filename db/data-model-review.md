# Paopee — Data Model Review (per-customer scope)

> เช็ค `supabase_export/schema.sql` + `Paopee-data-model.md` ว่าเหมาะสมไหม
> โฟกัส: **table ไหนต้องแยกตาม customer** ให้ตรงกับที่แต่ละ module แสดง — ยังไม่แตะ logic
> อัปเดต: 04/08/2026

## สรุปผล
Schema **เหมาะสมเกือบทั้งหมด** — การแยกตาม customer (`user_id`) ทำไว้ถูกในตารางที่ควรแยกครบแล้ว
**ไม่มีตารางไหนที่ควรแยกแต่ลืมแยก** เหลือแค่ **2 decision** (recommend, cart) ซึ่งเป็นเรื่องพฤติกรรม/logic ที่ยังไม่ต้องทำตอนนี้ — เก็บไว้ตัดสินใจตอนต่อ backend จริง

---

## 1. ตารางแบ่งตาม scope

### 🔵 Per-customer — ข้อมูลต่างกันตาม user ที่ login (มี `user_id` แล้ว ✅)
| Table | แสดงใน module | สถานะ |
|---|---|---|
| `addresses` | Checkout, Profile > ที่อยู่ | ✅ ถูก |
| `follows` | Profile > ร้านที่ติดตาม, ปุ่ม Follow | ✅ ถูก |
| `cart_items` | Cart, Checkout | ⚠️ ถูก แต่มีประเด็น (ข้อ 3) |
| `orders` → `order_items`, `order_vouchers` | Order history, ใบเสร็จ | ✅ ถูก (ลูกผูกผ่าน `order_id`) |
| `user_vouchers` | Profile > voucher ของฉัน | ✅ ถูก |
| `reviews` (`user_id` = คนเขียน) | เขียนจาก order ตัวเอง | ✅ ถูก* |

*`reviews` **เขียน** เป็น per-customer แต่ **แสดง** เป็น global (โชว์ทุกรีวิวในหน้าสินค้า) — ถูกต้องแล้ว

### ⚪ Global / shared — ทุกคนเห็นเหมือนกัน (ไม่ต้องมี `user_id`)
`sellers` · `categories` · `subcategories` · `rooms` · `products` (+`variants`/`images`/`rooms`) ·
`vouchers` (แคตตาล็อกกลาง) · `room_scenes` (+`hotspots`) · `banners` · `chatbot_*`

---

## 2. Recommend — decision: personal หรือ global

- **ตอนนี้:** `home_recommendations` เป็น **global curated** (ไม่มี `user_id`) — ทุกคนเห็น section เดียวกัน
- **ปัญหาที่ซ่อนอยู่:** ดีไซน์ตั้งชื่อ section ว่า **"แนะนำสำหรับคุณ"** ซึ่งสื่อว่า per-customer
- **เทียบกับที่แสดงจริง:** mock โชว์เหมือนกันทุกคน → **global ถูกต้องแล้วสำหรับ prototype** ไม่ต้องแก้ schema

**ถ้าวันหน้าจะทำ personalization จริง** (นอก scope ตอนนี้):
- เพิ่ม junction `user_recommendations(user_id, product_id, position)` **หรือ**
- generate ตอน runtime (ไม่เก็บ table)

👉 **ข้อเสนอตอนนี้:** คง global ไว้ แต่ให้ section เป็นแบบ **ไม่-personal** ("ขายดี" / "มาใหม่" / "คัดสรร")
ให้ตรงกับ data ที่มี — เลี่ยงคำว่า "สำหรับคุณ" จนกว่าจะมี logic

---

## 3. Cart — decision: ผูกบัญชี หรือ ระดับเครื่อง

- **Schema:** `cart_items.user_id` เป็น **NOT NULL** = ตะกร้าผูก user (มาตรฐาน backend ✅)
- **แต่พฤติกรรมจริง:** prototype + spec 4.4 = ตะกร้าเก็บ **ระดับเครื่อง (localStorage) ไม่ merge เข้าบัญชี** และหยิบตะกร้าได้ **ก่อน login**
  (`Paopee-data-model.md` เองก็เขียน `userId/deviceId`)
- **ประเด็น:** ถ้าหยิบตะกร้าได้ก่อน login แต่ DB บังคับ `user_id NOT NULL` → ตะกร้าของ guest ไม่มี `user_id` ไปเก็บ

👉 **ตัดสินใจแล้ว → เลือกทาง (ข) Cart ระดับเครื่อง** (04/08/2026)
- schema แก้แล้ว: `cart_items.user_id` เป็น **nullable** + เพิ่มคอลัมน์ `device_id` (คีย์ตะกร้าตอนยังไม่ login)
- `user_id` เว้นว่างตอน guest → เติมเมื่อผูกบัญชี
- ~~(ก) Cart ผูกบัญชี (`user_id NOT NULL`)~~ — ไม่เลือก

---

## 4. Order — ✅ ถูกต้อง ไม่ต้องแก้
`orders.user_id` per-customer · `order_items` เก็บ snapshot (ชื่อ/ราคา ณ ตอนซื้อ) · group ตาม `seller_id`
ตรงกับที่ Order history / ใบเสร็จ แสดงครบ

---

## คำตอบตรงคำถาม: table ไหนต้องแยกตาม customer

| Module | ต้องแยกตาม customer? | สถานะ schema |
|---|---|---|
| **Cart** | ✅ ใช่ | มี `user_id` แล้ว — แต่ต้องเคลียร์ guest cart (ข้อ 3) |
| **Order** | ✅ ใช่ | ✅ ถูกครบ |
| **Recommend** | ⚠️ ตามดีไซน์ควรใช่ / ตอนนี้ยังไม่ต้อง | global พอสำหรับ prototype (ข้อ 2) |
| Address / Follow / Voucher ของฉัน | ✅ ใช่ | ✅ ถูกครบ |
| Catalog / Search / Product / Banner / Chatbot | ❌ ไม่ | global ถูกต้อง |

---

## Action items (เมื่อพร้อมต่อ backend)
- [ ] **Recommend:** ตัดสินใจ personal หรือไม่ — ถ้าไม่ ปรับชื่อ section เลี่ยง "สำหรับคุณ"
- [x] **Cart:** เลือก (ข) ระดับเครื่อง → `cart_items.user_id` nullable + เพิ่ม `device_id` แล้ว (04/08/2026)
- [ ] ที่เหลือ (address / follow / order / voucher / catalog) — ไม่ต้องแก้ scope
