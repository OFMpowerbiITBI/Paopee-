# Paopee — Spec / Dev Handoff

> **เอกสารส่งต่อ dev** — สรุปว่าโปรเจกต์นี้ทำอะไรได้บ้าง สร้างมาแบบไหน และงานที่เหลือ
> อัปเดต: 04/08/2026 · Phase: **UX-first prototype** (frontend + mock data, backend ยังไม่ต่อจริง)

Paopee คือ **marketplace เฟอร์นิเจอร์หลายร้าน** (multi-seller แบบ Shopee) หน้าตาสไตล์ IKEA
ตลาดไทย · ภาษาไทยล้วน · เงินบาท (฿) · ทำเฉพาะ **ฝั่งผู้ซื้อ** (ยังไม่มีเครื่องมือฝั่งผู้ขาย)

## เอกสารที่เกี่ยวข้อง (อ่านคู่กัน)
| ไฟล์ | บทบาท |
|---|---|
| **`SPEC.md`** (ไฟล์นี้) | สภาพจริง as-built + สถาปัตยกรรม — เริ่มที่นี่ |
| `docs/Paopee-spec.md` | design brief เดิม (บรีฟก่อนสร้าง) — feature spec ละเอียดข้อ 4.1–4.12 |
| `docs/Paopee-data-model.md` | โครงสร้างข้อมูล / ตาราง |
| `docs/data-model-review.md` | รีวิว schema: per-customer scope + decision ที่ค้าง (recommend, cart) |
| `supabase_export/README.md` | วิธี import ข้อมูลเข้า Supabase (PostgreSQL) |

---

## 1. Tech stack & สถาปัตยกรรม

- **Frontend:** Vanilla HTML/CSS/JS — **ไม่มี build step, ไม่มี framework, ไม่มี dependency นอก**
- **สถาปัตยกรรม:** **MPA** (Multi-Page App) — 1 หน้า = 1 ไฟล์ `.html` ลิงก์กันด้วย `<a href>` จริง
- **State:** เก็บใน **localStorage** (prefix `paopee`) — user, cart, orders, vouchers, follows
- **ข้อมูล:** mock ทั้งหมดใน `data.js` (global `window.PaopeeData`)
- **รูปสินค้า:** Unsplash (hotlink) → fallback เป็น SVG placeholder อัตโนมัติถ้าโหลดไม่ได้
- **Backend:** ❌ ยังไม่ต่อ — แต่ **เตรียม schema + CSV ไว้แล้ว** ใน `supabase_export/` (พร้อม import เข้า Supabase)

### ลำดับโหลด script (สำคัญ — ห้ามสลับ)
```
ทุกหน้า:                          data.js → storage.js → app.js
เฉพาะหน้าคิดเงิน (cart/checkout/receipt):  + pricing.js  (ต่อท้าย หลัง app.js)
```
- `storage.js` ต้องมาก่อน `app.js` (app.js เรียก `window.Paopee.storage`)
- `pricing.js` โหลด **หลัง** app.js และ **เฉพาะหน้าที่คิดเงิน** เท่านั้น (หน้าอื่นไม่ต้องมี)

ทุกหน้าใช้ pattern เดียวกัน: `<div id="app-header">` + `<div id="app-footer">` ให้ `app.js` เติม header/footer/chatbot อัตโนมัติ แล้วเขียน logic เฉพาะหน้าใน inline `<script>` ท้ายไฟล์

---

## 2. โครงไฟล์

```
paopee_v2/
├── data.js            # mock data ทุกตาราง (sellers, products, orders, vouchers, ...)
├── storage.js         # storage seam: localStorageAdapter + createState (per-user scope + seed)
├── pricing.js         # money math ทั้งหมด (subtotal, ค่าส่ง, ส่วนลด voucher, รวมบิล)
├── app.js             # helper ร่วมทุกหน้า: fmtBaht, data accessors, productCard, header/footer, chatbot
├── tokens.css         # design tokens (สี/ฟอนต์/spacing) — navy/ครีม/ทอง
│
├── index.html         # Home
├── product.html       # รายละเอียดสินค้า (variant/รีวิว/หยิบตะกร้า)
├── category.html      # grid + filter + sort (ใช้ซ้ำสำหรับหมวด/หน้าร้าน)
├── search.html        # ผลค้นหา
├── room.html          # ช้อปตามห้อง + room scene hotspot
├── roomsim.html       # จำลองจัดห้อง (placeholder — ยังไม่มี logic)
├── cart.html          # ตะกร้า จัดกลุ่มตามร้าน
├── checkout.html      # ที่อยู่ / สรุปตามร้าน / voucher / วิธีจ่าย
├── receipt.html       # ใบเสร็จ (print-to-PDF)
├── orders.html        # ประวัติคำสั่งซื้อ
├── profile.html       # โปรไฟล์ (6 เมนู)
├── login.html         # สมัคร / เข้าสู่ระบบ
├── voucher.html       # Voucher Center
├── seller.html        # หน้าร้าน read-only + follow
├── review.html        # ให้คะแนนหลังซื้อ
├── home-minimal.html  # prototype reskin สไตล์ minimal (ดูข้อ 5)
│
├── pricing.test.html  # test harness (เปิดในเบราว์เซอร์)
└── storage.test.html  # test harness (เปิดในเบราว์เซอร์)

supabase_export/
├── schema.sql         # CREATE TABLE ทั้งหมด (PostgreSQL/Supabase)
├── csv/               # 1 ไฟล์/ตาราง พร้อม import
└── README.md          # วิธี import + ลำดับตาราง (แม่ก่อนลูก)
```

---

## 3. โมดูลหลัก (seam ที่ต้องรู้ก่อนแก้)

### `pricing.js` — single source of truth เรื่องเงิน
คำนวณเงินทุกอย่างอยู่ที่นี่ที่เดียว: subtotal ต่อร้าน, ค่าส่ง, ส่วนลด voucher (3 ประเภท), ยอดรวมบิล
**อย่าคำนวณเงินเองในหน้าใด ๆ** — เรียกผ่าน `Paopee.pricing.*`

### `storage.js` — storage seam
แยก **adapter** (ตอนนี้ = localStorage) ออกจาก **state logic** (`createState`: per-user scope + seed + accessors)
ออกแบบให้ **สลับ backend เป็น Supabase ได้โดยไม่แตะหน้าไหน** — แค่เปลี่ยน adapter
เข้าถึงผ่าน `Paopee.state.*` (เช่น `getUser()`, `cartCount()`, ...)

### `app.js` — helper ร่วม
`Paopee.fmtBaht()`, `Paopee.data.*` (ดึงข้อมูลจาก mock), `Paopee.productCard()` (การ์ดสินค้า reuse), header/footer/chatbot auto-mount, `Paopee.reset()` (ล้าง state ตอนเดโม)

---

## 4. Features (สภาพจริง)

| # | Feature | สถานะ |
|---|---|---|
| 4.1 | **Register / Login** — email+password, ต้อง login ก่อน checkout, ไม่มี guest/OTP | ✅ |
| 4.2 | **Discovery** — Home / Category / Sub-category / Search / Filter / Sort | ✅ |
| | Shop by Room + Room scene hotspot (คลิกจุดในรูป → สินค้า) | ✅ |
| 4.3 | **Product** — variant (สี/ขนาด, ราคาต่างกันได้), สถานะสต็อก (mock ไม่หักจริง), ดาวเรตติ้ง | ✅ |
| 4.4 | **Cart** — จัดกลุ่มตามร้าน, checkbox เลือกจ่าย, ปรับจำนวน/ลบ/เปลี่ยน variant | ✅ |
| 4.5 | **Checkout** — ที่อยู่ / สรุปตามร้าน / ค่าส่ง mock / วิธีจ่าย (COD/โอน/บัตร/e-wallet — กดผ่านเลย) | ✅ |
| | สถานะออเดอร์ mock: รอชำระ → กำลังจัดส่ง → สำเร็จ | ✅ |
| 4.6 | **Voucher** — 3 ประเภท (Platform/Seller/Shipping), collect + กรอกโค้ด, กติกาซ้อน (stacking) | ✅ |
| 4.7 | **Profile** — 6 เมนู (บัญชี/ที่อยู่/คำสั่งซื้อ/voucher/รหัสผ่าน/ร้านที่ติดตาม) | ✅ |
| 4.8 | **Seller storefront** read-only + ปุ่ม Follow | ✅ |
| 4.9 | **Review** — รีวิวได้เฉพาะหลังซื้อ (ดาว 1–5 + คอมเมนต์, ไม่แนบรูป) | ✅ |
| 4.10 | **AI Chatbot** — เปลือก UX + คำตอบ scripted (mock keyword match) | ✅ shell |
| 4.11 | **Room Simulation** — หน้า placeholder "กำลังจะมา" | ⚠️ placeholder |
| 4.12 | **Export ใบเสร็จ PDF** — `window.print()` → Save as PDF (ไม่ใช้ lib นอก) | ✅ |

> รายละเอียด business rule แต่ละข้อดู `docs/Paopee-spec.md` section 4

---

## 5. Design system — มี 2 ทิศทาง (ต้องรู้ก่อนแตะ UI)

1. **ทิศทางเดิม (ที่ทุกหน้าใช้อยู่ตอนนี้):** navy `#1B2A4A` + ครีม `#FAF8F4` + ทอง `#B9975B`, หัวข้อ serif — token อยู่ที่ `tokens.css`
2. **ทิศทางใหม่ที่อนุมัติแล้ว (กำลัง reskin):** **minimal/official** — ink `#1A1E28` + bronze hairline `#9A7B43` + paper `#F6F4F0`, **sans ล้วน, ไม่มี emoji (ใช้ SVG line icon)**, เน้น whitespace + hairline


⚠️ **อย่าแก้ `index.html` / `tokens.css` เดิมทับ** จนกว่าจะตกลงเรื่อง reskin

---

## 6. วิธีรัน & ทดสอบ

- **รัน:** เปิดไฟล์ `.html` ในเบราว์เซอร์ตรง ๆ (ไม่ต้องมี server) — เริ่มที่ `paopee/index.html`
- **เครื่อง dev นี้ไม่มี Node/Deno/Bun** → verify ด้วย **headless Chrome screenshot**
  (`--headless=new --screenshot=out.png --window-size=W,H --allow-file-access-from-files --user-data-dir=<temp> file:///...` — encode space เป็น `%20`)
- **Unit test:** เปิด `pricing.test.html` / `storage.test.html` ในเบราว์เซอร์ (self-contained harness)
- **ล้าง state ตอนเดโม:** เรียก `Paopee.reset()` ใน console

### flow ทดสอบหลัก
สมัคร → login → หยิบตะกร้า → checkout → order → พิมพ์ใบเสร็จ (Ctrl+P → Save as PDF)
เสริม: เก็บ+ใช้ voucher, follow ร้าน, รีวิวจาก order ที่ "สำเร็จ", empty states (ตะกร้าว่าง/ค้นหาไม่เจอ/ยังไม่มีออเดอร์)

---

## 7. Out of scope (ยังไม่ทำรอบนี้)

❌ Backend / API จริง (มีแต่ schema+CSV เตรียมไว้) · ❌ Payment gateway จริง · ❌ ฝั่งผู้ขาย (สร้างสินค้า/จัดการออเดอร์)
❌ หักสต็อกจริง · ❌ Guest checkout · ❌ Merge cart ตอน login · ❌ Wishlist · ❌ แนบรูปรีวิว
❌ OTP / email verification / 2 ภาษา · ❌ AI จริงใน chatbot · ❌ logic ใน room simulation

---

## 8. งานที่เหลือ / next steps สำหรับ dev ที่รับต่อ

1. **Reskin UI** ให้ครบตามทิศทาง minimal (ถอด `home-minimal.html` → `tokens.css` จริง → ไล่ทุกหน้า)
2. **ต่อ backend จริง:** import `supabase_export/` เข้า Supabase → เขียน Supabase adapter ใน `storage.js` (seam พร้อมแล้ว) → เปลี่ยน mock เป็น query จริง
3. **Auth จริง:** แทน mock password ด้วย Supabase Auth
4. **เติมรูปจริง:** คอลัมน์รูปใน DB เว้นว่างไว้ (prototype ใช้ SVG runtime) → ใส่ URL / Supabase Storage
5. **เติม logic จริง:** Room Simulation, AI Chatbot (ต่อ LLM), การหักสต็อก

> **หมายเหตุข้อมูล:** ข้อมูลทั้งหมดเป็น **mock/synthetic ไม่มี PII จริง** — ถ้าจะต่อข้อมูลลูกค้าจริง ต้องผ่าน PDPA review ก่อน
