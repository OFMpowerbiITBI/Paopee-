# Paopee — Design Tokens

> ใช้ชุดเดียวกันทั้ง **เว็บ** (คัดลอกบล็อก CSS `:root` ไปวาง) และ **Figma** (ตั้งชื่อ Style ตามคอลัมน์ "Figma Style")
> modern + premium · navy + cream + gold

---

## 1) สี (Color)

| Token (CSS) | ค่า | ใช้ตรงไหน | Figma Style |
|---|---|---|---|
| `--c-bg` | `#FAF8F4` | พื้นหลังหลัก (ครีม) | color/bg/base |
| `--c-surface` | `#FFFFFF` | การ์ด/พื้นผิว | color/bg/surface |
| `--c-surface-2` | `#F1EDE6` | พื้นผิวรอง/hover เบา ๆ | color/bg/surface-2 |
| `--c-ink` | `#1C1A17` | ตัวอักษรหลัก (ชาร์โคล) | color/ink/primary |
| `--c-ink-2` | `#55504A` | ตัวอักษรรอง | color/ink/muted |
| `--c-ink-3` | `#8A857D` | ตัวอักษรจาง/placeholder | color/ink/subtle |
| `--c-primary` | `#1B2A4A` | สีหลัก navy (ปุ่ม/ลิงก์/หัวข้อเน้น) | color/primary/navy |
| `--c-primary-hover` | `#142138` | navy เข้มตอน hover | color/primary/navy-hover |
| `--c-primary-soft` | `#E7EAF0` | พื้น tint navy (แท็ก/badge) | color/primary/soft |
| `--c-accent` | `#B9975B` | accent ทอง (เส้น/ไอคอน/แต้มหรู) | color/accent/gold |
| `--c-accent-hover` | `#A6844A` | ทองเข้ม hover | color/accent/gold-hover |
| `--c-accent-soft` | `#F2EAD9` | พื้น tint ทอง | color/accent/soft |
| `--c-border` | `#E4DFD6` | เส้นขอบ/เส้นคั่น | color/border/default |
| `--c-border-strong` | `#CFC8BC` | ขอบเน้น/input | color/border/strong |
| `--c-star` | `#E0A526` | ดาวเรตติ้ง | color/feedback/star |
| `--c-sale` | `#B23A3A` | ป้ายลดราคา/ราคาโปรฯ | color/feedback/sale |
| `--c-success` | `#2E7D4F` | สำเร็จ/มีของ | color/feedback/success |
| `--c-warning` | `#C77D2E` | รอดำเนินการ | color/feedback/warning |
| `--c-danger` | `#C0392B` | ลบ/ผิดพลาด/ของหมด | color/feedback/danger |

---

## 2) ตัวอักษร (Typography)

**ฟอนต์ (ไม่โหลดจากนอก — ใช้ system stack):**
- Serif (หัวข้อ): `Georgia, 'Times New Roman', 'Noto Serif Thai', serif`
- Sans (เนื้อหา): `system-ui, -apple-system, 'Segoe UI', 'Noto Sans Thai', Arial, sans-serif`

**Type scale (desktop):**

| Token | ฟอนต์ | ขนาด / line-height / weight | ใช้ตรงไหน | Figma Style |
|---|---|---|---|---|
| Display | serif | 40 / 1.15 / 600 | hero หน้าแรก | text/display |
| H1 | serif | 32 / 1.2 / 600 | ชื่อหน้า | text/h1 |
| H2 | serif | 24 / 1.25 / 600 | หัวข้อ section | text/h2 |
| H3 | sans | 20 / 1.3 / 600 | ชื่อการ์ด/หัวย่อย | text/h3 |
| Body-L | sans | 18 / 1.6 / 400 | ราคาเด่น/คำอธิบายยาว | text/body-lg |
| Body | sans | 16 / 1.6 / 400 | เนื้อหาหลัก | text/body |
| Body-S | sans | 14 / 1.5 / 400 | ข้อความรอง | text/body-sm |
| Caption | sans | 12 / 1.4 / 500 | ป้าย/แท็ก/meta | text/caption |
| Price | sans | 20 / 1.2 / 700 | ราคาสินค้า | text/price |

Weights: 400 regular · 500 medium · 600 semibold · 700 bold

---

## 3) Spacing (base 4px)

| Token | ค่า | | Token | ค่า |
|---|---|---|---|---|
| `--space-1` | 4px | | `--space-6` | 24px |
| `--space-2` | 8px | | `--space-7` | 32px |
| `--space-3` | 12px | | `--space-8` | 40px |
| `--space-4` | 16px | | `--space-9` | 48px |
| `--space-5` | 20px | | `--space-10` | 64px |

Figma: ตั้งเป็น Variables ชุด `space/1..10` แล้วใช้กับ auto-layout gap/padding

---

## 4) Radius / Shadow / Layout

| Token | ค่า | ใช้ |
|---|---|---|
| `--radius-sm` | 6px | ปุ่ม/input |
| `--radius-md` | 10px | การ์ด |
| `--radius-lg` | 16px | การ์ดใหญ่/modal |
| `--radius-pill` | 999px | แท็ก/chip/badge |
| `--shadow-sm` | `0 1px 2px rgba(28,26,23,.06)` | การ์ดปกติ |
| `--shadow-md` | `0 4px 16px rgba(28,26,23,.08)` | การ์ด hover/dropdown |
| `--shadow-lg` | `0 12px 32px rgba(28,26,23,.12)` | modal/popover |
| `--container` | 1200px | ความกว้าง content สูงสุด |
| `--gutter` | 24px | ระยะขอบซ้าย-ขวา |

**Breakpoints:** mobile `<640` · tablet `640–1024` · desktop `>1024`
**Grid สินค้า:** desktop 4 คอลัมน์ · tablet 3 · mobile 2

---

## 5) บล็อก CSS พร้อมวาง (คัดลอกไปใส่ `<style>` บนสุดของทุกหน้า)

```css
:root{
  /* color */
  --c-bg:#FAF8F4; --c-surface:#FFFFFF; --c-surface-2:#F1EDE6;
  --c-ink:#1C1A17; --c-ink-2:#55504A; --c-ink-3:#8A857D;
  --c-primary:#1B2A4A; --c-primary-hover:#142138; --c-primary-soft:#E7EAF0;
  --c-accent:#B9975B; --c-accent-hover:#A6844A; --c-accent-soft:#F2EAD9;
  --c-border:#E4DFD6; --c-border-strong:#CFC8BC;
  --c-star:#E0A526; --c-sale:#B23A3A; --c-success:#2E7D4F; --c-warning:#C77D2E; --c-danger:#C0392B;
  /* type */
  --font-serif:Georgia,'Times New Roman','Noto Serif Thai',serif;
  --font-sans:system-ui,-apple-system,'Segoe UI','Noto Sans Thai',Arial,sans-serif;
  /* space */
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:20px;
  --space-6:24px; --space-7:32px; --space-8:40px; --space-9:48px; --space-10:64px;
  /* radius/shadow/layout */
  --radius-sm:6px; --radius-md:10px; --radius-lg:16px; --radius-pill:999px;
  --shadow-sm:0 1px 2px rgba(28,26,23,.06);
  --shadow-md:0 4px 16px rgba(28,26,23,.08);
  --shadow-lg:0 12px 32px rgba(28,26,23,.12);
  --container:1200px; --gutter:24px;
}
*{box-sizing:border-box}
body{margin:0;background:var(--c-bg);color:var(--c-ink);font-family:var(--font-sans);font-size:16px;line-height:1.6}
h1,h2,h3,.serif{font-family:var(--font-serif)}
h1{font-size:32px;line-height:1.2;font-weight:600}
h2{font-size:24px;line-height:1.25;font-weight:600}
h3{font-size:20px;line-height:1.3;font-weight:600;font-family:var(--font-sans)}
a{color:var(--c-primary);text-decoration:none}
.price{font-size:20px;font-weight:700}
.container{max-width:var(--container);margin:0 auto;padding:0 var(--gutter)}
.btn{font:inherit;border:0;border-radius:var(--radius-sm);padding:12px 20px;cursor:pointer;font-weight:600}
.btn-primary{background:var(--c-primary);color:#fff}
.btn-primary:hover{background:var(--c-primary-hover)}
.btn-outline{background:transparent;border:1px solid var(--c-border-strong);color:var(--c-ink)}
.card{background:var(--c-surface);border:1px solid var(--c-border);border-radius:var(--radius-md);box-shadow:var(--shadow-sm)}
```
