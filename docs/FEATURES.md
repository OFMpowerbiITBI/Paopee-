# Paopee — Features Checklist

> Checklist สั้นไว้ track progress เร็ว ๆ · รายละเอียด/สถาปัตยกรรมดู [`SPEC.md`](SPEC.md)
> อัปเดต: 04/08/2026 · `✅` เสร็จ · `⚠️` เปลือก/placeholder · `⬜` ยังไม่ทำ

## Auth & Account
- [x] สมัคร (email + password + ยืนยัน) — ไม่มี OTP/email verify
- [x] เข้าสู่ระบบ / ออกจากระบบ
- [x] บังคับ login ก่อน checkout (browse/หยิบตะกร้าได้ก่อน)
- [x] Profile — ข้อมูลบัญชี (แก้ชื่อ/เบอร์/รูป)
- [x] Profile — ที่อยู่ของฉัน (เพิ่ม/แก้/ลบ/ตั้ง default)
- [x] Profile — เปลี่ยนรหัสผ่าน
- [ ] ⬜ Auth จริง (Supabase Auth แทน mock password)

## Discovery
- [x] Home — หมวดหมู่ + แนะนำ + โปรโมชัน + ช้อปตามห้อง
- [x] Category / Sub-category — grid + filter + sort
- [x] Search — ผลค้นหา + filter + sort
- [x] Shop by Room — browse ตามห้อง
- [x] Room scene hotspot — คลิกจุดในรูป → สินค้า
- [x] Recommend section บน Home (UI)

## Product
- [x] Product detail — รูป / ราคา / รีวิว
- [x] Variant (สี/ขนาด, ราคาต่างกันได้)
- [x] สถานะสต็อก มีของ/ของหมด (ของหมด disable ปุ่ม) — mock ไม่หักจริง
- [x] ดาวเรตติ้งบนการ์ด + หัวร้าน (เฉลี่ยจากรีวิว)
- [ ] ⬜ หักสต็อกจริง

## Cart & Checkout
- [x] Cart — จัดกลุ่มตามร้าน + subtotal ต่อร้าน
- [x] Cart — checkbox เลือกชิ้นที่จะจ่าย (ข้ามร้านได้)
- [x] Cart — ปรับจำนวน / ลบ / เปลี่ยน variant
- [x] Checkout — เลือก/เพิ่มที่อยู่จัดส่ง
- [x] Checkout — สรุปตามร้าน + ค่าส่ง (mock ตายตัว)
- [x] Checkout — ช่องใส่ voucher
- [x] Checkout — วิธีจ่าย (COD/โอน/บัตร/e-wallet) — mock กดผ่าน
- [x] Order success + บันทึกลง history
- [x] สถานะออเดอร์ mock: รอชำระ → กำลังจัดส่ง → สำเร็จ
- [ ] ⬜ Payment gateway จริง
- [ ] ⬜ Guest checkout (จงใจไม่ทำ)

## Voucher
- [x] 3 ประเภท: Platform / Seller / Shipping
- [x] ส่วนลด `%` หรือ `บาทตายตัว` + เงื่อนไขซื้อขั้นต่ำ
- [x] Voucher Center — collect เข้าบัญชี
- [x] กรอกโค้ดตอน checkout
- [x] กติกาซ้อน (Platform 1 + Shipping 1 + Seller 1/ร้าน)
- [x] Profile — voucher ของฉัน

## Seller & Review
- [x] Seller storefront read-only (หัวร้าน/สินค้า/voucher)
- [x] ปุ่ม Follow ร้าน (toggle + follower count)
- [x] Profile — ร้านที่ติดตาม
- [x] รีวิวหลังซื้อ (ดาว 1–5 + คอมเมนต์) จาก order ที่ "สำเร็จ"
- [x] รีวิว mock ตั้งต้น + รีวิว user ต่อท้าย
- [ ] ⬜ แนบรูปในรีวิว (จงใจไม่ทำ)

## Order & Receipt
- [x] ประวัติคำสั่งซื้อ + filter ตามสถานะ
- [x] Export ใบเสร็จ PDF (print-to-PDF, ไม่ใช้ lib นอก)

## Global / Other
- [x] Header/footer/chatbot auto-mount ทุกหน้า
- [x] ปุ่มแชทลอยทุกหน้า
- [ ] ⚠️ AI Chatbot — เปลือก UX + คำตอบ scripted (ยังไม่ต่อ LLM)
- [ ] ⚠️ Room Simulation — หน้า placeholder "กำลังจะมา" (ยังไม่มี logic)
- [x] Empty states (ตะกร้าว่าง / ค้นหาไม่เจอ / ยังไม่มีออเดอร์ / ยังไม่มี voucher)
- [x] Responsive (ไม่พังบนจอเล็ก)

## Design / UI reskin
- [x] Design tokens เดิม (navy/ครีม/ทอง) — `tokens.css`
- [x] Prototype Home สไตล์ minimal — `home-minimal.html`
- [ ] ⬜ ถอด minimal เป็น `tokens.css` จริง
- [ ] ⬜ Reskin ทุกหน้าเป็น minimal

## Backend readiness
- [x] Schema PostgreSQL/Supabase — `supabase_export/schema.sql`
- [x] CSV ทุกตารางพร้อม import — `supabase_export/csv/`
- [x] Storage seam (adapter สลับ backend ได้) — `storage.js`
- [ ] ⬜ Import เข้า Supabase จริง
- [ ] ⬜ เขียน Supabase adapter แทน localStorage
- [ ] ⬜ เติมรูปจริง (คอลัมน์รูปใน DB เว้นว่าง)
