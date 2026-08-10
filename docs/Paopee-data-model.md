# Paopee — Data Model (Mock Tables)

> รายการ "table" ทั้งหมดที่ต้องมี เพื่อรองรับทุก feature — **ยังไม่สนใจ logic**
> ในทางปฏิบัติ (localStorage/JSON) บางอันจะ **ฝังซ้อน (nested)** ในตัวแม่ ระบุไว้ในหมายเหตุ

---

## A. รายการ Table ทั้งหมด (20 ตัว)

### กลุ่มสินค้า / ร้าน (Catalog)

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 1 | **sellers** | id, name, logo(svg), banner(svg), rating(avg), followerCount, joinedDate, description | — |
| 2 | **categories** | id, name, icon, image | — |
| 3 | **subcategories** | id, name, categoryId | belongsTo category |
| 4 | **rooms** | id, name (นอน/นั่งเล่น/ออฟฟิศ/ทานข้าว/ครัว), image, icon | — |
| 5 | **products** | id, name, sellerId, categoryId, subcategoryId, roomIds[], basePrice, ratingAvg, reviewCount, stockStatus, description | belongsTo seller/category/subcat; hasMany variants/images/reviews |
| 6 | **product_variants** *(nested ใน product)* | id, productId, optionType(สี/ขนาด), optionValue, price, stockStatus | belongsTo product |
| 7 | **product_images** *(nested ใน product)* | id, productId, svgData, alt, isPrimary | belongsTo product |

### รีวิว

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 8 | **reviews** | id, productId, sellerId, userId, userName, rating(1–5), comment, date | belongsTo product+user; **rating เฉลี่ยของ product/seller คำนวณจาก table นี้** |

### ผู้ใช้ / โปรไฟล์

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 9 | **users** | id, email, password(mock), name, phone, avatar(svg) | — |
| 10 | **addresses** | id, userId, recipientName, phone, addressLine, district, province, zipcode, isDefault | belongsTo user |
| 11 | **follows** | id, userId, sellerId | user ↔ seller (many-to-many) |

### ตะกร้า / คำสั่งซื้อ

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 12 | **cart_items** | id, userId/deviceId, productId, variantId, qty, isSelected | belongsTo product+variant (เก็บใน localStorage) · ⚠️ scope ดู C |
| 13 | **orders** | id, userId, createdAt, status(รอชำระ/กำลังจัดส่ง/สำเร็จ), paymentMethod, totalAmount, appliedVoucherIds[] | belongsTo user; hasMany order_items |
| 14 | **order_items** | id, orderId, sellerId, productId, variantId, productNameSnapshot, priceSnapshot, qty, shippingFee | belongsTo order (snapshot ข้อมูลตอนซื้อ + group ตาม sellerId) |

### Voucher

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 15 | **vouchers** | id, code, type(platform/seller/shipping), sellerId(ถ้า seller), discountKind(%/บาท), discountValue, maxDiscount, minSpend, expiry | seller type → belongsTo seller |
| 16 | **user_vouchers** *(collected)* | id, userId, voucherId, isUsed | user ↔ voucher |

### เนื้อหา Discovery / Merchandising

| # | Table | Fields หลัก | ความสัมพันธ์ |
|---|---|---|---|
| 17 | **room_scenes** | id, roomId, title, sceneImage(svg), hotspots[] | belongsTo room |
| 18 | **room_scene_hotspots** *(nested ใน room_scenes)* | id, sceneId, productId, x%, y% | belongsTo scene → product |
| 19 | **home_recommendations** | id, sectionTitle (เช่น "แนะนำสำหรับคุณ"/"ขายดี"/"มาใหม่"), productIds[] | curated → products *(logic ค่อยว่า)* · ⚠️ scope ดู C |
| 20 | **banners** | id, title, image(svg), link | โปรโมชันหน้า Home |

### เสริม

| Table | หมายเหตุ |
|---|---|
| **chatbot_scripts** | คู่ถาม-ตอบ mock (keyword → คำตอบ) สำหรับ chatbot เปลือก UX |
| Room Simulation | ❌ ไม่มี table — เป็น placeholder อย่างเดียว |

---

## B. Feature → ใช้ Table ไหนบ้าง

| Feature | ดึงข้อมูลจาก table |
|---|---|
| **Register / Login** | users |
| **Home** | banners, home_recommendations→products, categories, rooms, room_scenes, sellers |
| **Category / Sub-category** | categories, subcategories, products, sellers, reviews *(rating)* |
| **Search** | products, sellers |
| **Shop by Room** | rooms, room_scenes(+hotspots), products |
| **Recommend product** | **home_recommendations → products** *(ตอนนี้เป็น list curated ไว้; logic ค่อยว่า)* |
| **Room scene "ในห้องนี้มีอะไร"** | **room_scenes + hotspots → products** |
| **Product detail** | products, product_variants, product_images, sellers, reviews |
| **Cart** | cart_items → products/variants, sellers *(จัดกลุ่มตาม sellerId)* |
| **Checkout** | cart_items, addresses, users, vouchers/user_vouchers, sellers *(ค่าส่งต่อร้าน)* |
| **Purchase / Order success** | orders, order_items |
| **Order history + สถานะ** | orders, order_items |
| **Export ใบเสร็จ PDF** *(print-to-PDF)* | orders, order_items, addresses, users, sellers *(ไม่ต้องเพิ่ม table)* |
| **Voucher Center / get coupon** | vouchers, user_vouchers |
| **User Profile** | users, addresses, orders, user_vouchers, follows→sellers |
| **Seller storefront** | sellers, products, vouchers *(seller)*, reviews, follows |
| **Follow ร้าน** | follows, sellers |
| **Review** | reviews *(เขียนจาก order ที่สำเร็จ)*, products, users |
| **AI Chatbot** | chatbot_scripts |
| **Room Simulation** | — *(placeholder)* |

---

## C. จุดออกแบบที่ควรรู้ (ไม่ใช่ logic แต่กระทบโครงสร้าง)

- **rating ของ product/seller** ไม่เก็บเป็นตัวเลขตายตัว → **คำนวณจาก `reviews`** (แต่ใส่ค่า mock ตั้งต้นไว้ใน field `ratingAvg`/`reviewCount` ได้เพื่อความง่ายตอนแสดง)
- **order_items เก็บ snapshot** (ชื่อ/ราคา ณ ตอนซื้อ) ไม่ผูกราคาปัจจุบัน — กันราคาสินค้าเปลี่ยนแล้วประวัติเพี้ยน
- **variants & images & hotspots** = ฝัง (nested array) ในตัวแม่ ไม่ต้องแยกไฟล์
- **cart_items** อยู่ใน localStorage ระดับเครื่อง (ไม่ merge บัญชี)
  - ✅ **decision (per-customer scope) — เลือกทาง (ข) ระดับเครื่อง (04/08/2026):** `cart_items.user_id` เป็น **nullable** + เพิ่มคอลัมน์ `device_id` แล้วใน schema (guest หยิบก่อน login ได้, เติม `user_id` เมื่อผูกบัญชี)
- **home_recommendations / room_scenes** = ข้อมูล "จัดวางไว้เอง (curated)" ล่วงหน้า เพราะ logic แนะนำจริงยังไม่ทำ
  - ⚠️ **decision ค้าง (per-customer scope):** `home_recommendations` เป็น **global** (ทุกคนเห็นเหมือนกัน) ซึ่งพอสำหรับ prototype — แต่ถ้า section ใช้ชื่อ "แนะนำสำหรับคุณ" จะสื่อว่า personal ตอนนี้แนะนำเลี่ยงคำนั้น (ใช้ "ขายดี/มาใหม่/คัดสรร") จนกว่าจะทำ personalization จริง (ค่อยเพิ่ม junction `user_recommendations` หรือ generate runtime)

> รายละเอียดการเช็ค per-customer scope ทั้งหมด (ทุก module + ตารางสรุป) ดู [`data-model-review.md`](data-model-review.md)
