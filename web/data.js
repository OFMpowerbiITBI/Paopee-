/* =====================================================================
 * Paopee — Mock Data (frontend prototype)
 * ทุก table อยู่ในไฟล์เดียว ใช้ร่วมกับ Claude design (HTML/JS artifact) ได้เลย
 * รูปสินค้า = SVG placeholder (data-URI) สร้างจาก helper ph() — ไม่โหลดรูปนอก
 *   → ภายหลังสลับเป็นรูปจริงได้ โดยแก้ field `image` เป็น URL/path
 * ค่าสี: navy #1B2A4A · ครีม #FAF8F4 · ชาร์โคล #1C1A17 · ทอง #B9975B
 * ===================================================================== */

/* ---------- helper: สร้างรูป SVG placeholder เป็น data-URI ---------- */
// escape อักขระพิเศษของ XML (เช่น & < >) กันข้อความอย่าง "โซฟา & ผ้านุ่ม" ทำ SVG พัง
function xmlEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
  });
}
function ph({ label = '', sub = '', bg = '#1B2A4A', fg = '#FAF8F4', accent = '#B9975B' } = {}) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 600 450'>` +
    `<rect width='600' height='450' fill='${bg}'/>` +
    `<rect x='24' y='24' width='552' height='402' fill='none' stroke='${accent}' stroke-width='1.5' opacity='0.5'/>` +
    `<text x='300' y='215' fill='${fg}' font-family='Georgia,serif' font-size='34' text-anchor='middle'>${xmlEsc(label)}</text>` +
    `<text x='300' y='255' fill='${accent}' font-family='Arial,sans-serif' font-size='18' text-anchor='middle'>${xmlEsc(sub)}</text>` +
    `</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
// รูปแบนเนอร์/scene (แนวนอน)
function phWide({ label = '', sub = '', bg = '#1B2A4A', fg = '#FAF8F4', accent = '#B9975B' } = {}) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='500' viewBox='0 0 1200 500'>` +
    `<rect width='1200' height='500' fill='${bg}'/>` +
    `<text x='600' y='250' fill='${fg}' font-family='Georgia,serif' font-size='48' text-anchor='middle'>${xmlEsc(label)}</text>` +
    `<text x='600' y='300' fill='${accent}' font-family='Arial,sans-serif' font-size='22' text-anchor='middle'>${xmlEsc(sub)}</text>` +
    `</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* ====================== 1. sellers (6 ร้าน) ====================== */
const sellers = [
  { id: 's1', name: 'บ้านหมู่ Studio',  logo: ph({ label: 'บ้านหมู่', bg: '#1B2A4A' }), banner: phWide({ label: 'บ้านหมู่ Studio', sub: 'Modern minimal furniture' }), rating: 4.8, followerCount: 12840, joinedDate: '2022-03-15', description: 'เฟอร์นิเจอร์มินิมอลสำหรับบ้านยุคใหม่' },
  { id: 's2', name: 'TeakCraft',        logo: ph({ label: 'TeakCraft', bg: '#2F3A2E' }), banner: phWide({ label: 'TeakCraft', sub: 'งานไม้สักแท้ แฮนด์เมด', bg: '#2F3A2E' }), rating: 4.9, followerCount: 8320, joinedDate: '2021-08-01', description: 'งานไม้สักแท้ ทำมือทุกชิ้น' },
  { id: 's3', name: 'NordRoom',         logo: ph({ label: 'NordRoom', bg: '#3B5B7A' }), banner: phWide({ label: 'NordRoom', sub: 'Scandinavian living', bg: '#3B5B7A' }), rating: 4.7, followerCount: 21500, joinedDate: '2020-11-20', description: 'สไตล์สแกนดิเนเวียน เรียบ อบอุ่น' },
  { id: 's4', name: 'Lumina Light',     logo: ph({ label: 'Lumina', bg: '#4A3B2A' }), banner: phWide({ label: 'Lumina Light', sub: 'โคมไฟดีไซน์', bg: '#4A3B2A' }), rating: 4.6, followerCount: 5410, joinedDate: '2023-01-10', description: 'โคมไฟและงานแสงเพื่อบรรยากาศ' },
  { id: 's5', name: 'Cozy Living',      logo: ph({ label: 'Cozy', bg: '#5A4A4A' }), banner: phWide({ label: 'Cozy Living', sub: 'โซฟา & ผ้านุ่ม', bg: '#5A4A4A' }), rating: 4.8, followerCount: 17200, joinedDate: '2021-05-05', description: 'โซฟาและของนุ่ม ๆ เพื่อการพักผ่อน' },
  { id: 's6', name: 'Stack Studio',     logo: ph({ label: 'Stack', bg: '#2A3B3A' }), banner: phWide({ label: 'Stack Studio', sub: 'จัดเก็บอย่างมีสไตล์', bg: '#2A3B3A' }), rating: 4.5, followerCount: 6890, joinedDate: '2022-09-12', description: 'ชั้นวางและระบบจัดเก็บ' },
  { id: 's7', name: 'Atelier Noir',     logo: ph({ label: 'Atelier', bg: '#23262C' }), banner: phWide({ label: 'Atelier Noir', sub: 'Modern luxe · หนัง & ทองเหลือง', bg: '#23262C' }), rating: 4.9, followerCount: 9640, joinedDate: '2023-02-18', description: 'เฟอร์นิเจอร์โมเดิร์นหรู หนังแท้และงานทองเหลือง' },
  { id: 's8', name: 'Baan Rattan',      logo: ph({ label: 'Baan', bg: '#6B5638' }), banner: phWide({ label: 'Baan Rattan', sub: 'งานไม้ & สานมือธรรมชาติ', bg: '#6B5638' }), rating: 4.7, followerCount: 7250, joinedDate: '2022-12-05', description: 'งานไม้ธรรมชาติและเครื่องสานทำมือ อบอุ่นแบบร่วมสมัย' },
];

/* ====================== 2. categories (7) ====================== */
const categories = [
  { id: 'c_sofa',    name: 'โซฟา',          icon: '🛋️', image: ph({ label: 'โซฟา' }) },
  { id: 'c_bed',     name: 'เตียง & ที่นอน', icon: '🛏️', image: ph({ label: 'เตียง' }) },
  { id: 'c_table',   name: 'โต๊ะ',          icon: '🪑', image: ph({ label: 'โต๊ะ' }) },
  { id: 'c_chair',   name: 'เก้าอี้',        icon: '🪑', image: ph({ label: 'เก้าอี้' }) },
  { id: 'c_storage', name: 'ตู้ & ชั้นวาง',  icon: '🗄️', image: ph({ label: 'ตู้ & ชั้นวาง' }) },
  { id: 'c_light',   name: 'โคมไฟ',         icon: '💡', image: ph({ label: 'โคมไฟ' }) },
  { id: 'c_decor',   name: 'ของแต่งบ้าน',    icon: '🖼️', image: ph({ label: 'ของแต่งบ้าน' }) },
];

/* ====================== 3. subcategories ====================== */
const subcategories = [
  // โซฟา
  { id: 'sc_sofa2', name: 'โซฟา 2 ที่นั่ง', categoryId: 'c_sofa' },
  { id: 'sc_sofa3', name: 'โซฟา 3 ที่นั่ง', categoryId: 'c_sofa' },
  { id: 'sc_sofabed', name: 'โซฟาเบด', categoryId: 'c_sofa' },
  { id: 'sc_armchair', name: 'อาร์มแชร์', categoryId: 'c_sofa' },
  // เตียง
  { id: 'sc_bed_single', name: 'เตียงเดี่ยว', categoryId: 'c_bed' },
  { id: 'sc_bed_double', name: 'เตียงคู่', categoryId: 'c_bed' },
  { id: 'sc_mattress', name: 'ที่นอน', categoryId: 'c_bed' },
  // โต๊ะ
  { id: 'sc_coffee', name: 'โต๊ะกาแฟ', categoryId: 'c_table' },
  { id: 'sc_dining_table', name: 'โต๊ะทานข้าว', categoryId: 'c_table' },
  { id: 'sc_desk', name: 'โต๊ะทำงาน', categoryId: 'c_table' },
  // เก้าอี้
  { id: 'sc_dining_chair', name: 'เก้าอี้ทานข้าว', categoryId: 'c_chair' },
  { id: 'sc_office_chair', name: 'เก้าอี้ทำงาน', categoryId: 'c_chair' },
  { id: 'sc_stool', name: 'สตูล', categoryId: 'c_chair' },
  // ตู้ & ชั้นวาง
  { id: 'sc_wardrobe', name: 'ตู้เสื้อผ้า', categoryId: 'c_storage' },
  { id: 'sc_bookshelf', name: 'ชั้นวางหนังสือ', categoryId: 'c_storage' },
  { id: 'sc_drawer', name: 'ตู้ลิ้นชัก', categoryId: 'c_storage' },
  // โคมไฟ
  { id: 'sc_floor_lamp', name: 'โคมไฟตั้งพื้น', categoryId: 'c_light' },
  { id: 'sc_table_lamp', name: 'โคมไฟตั้งโต๊ะ', categoryId: 'c_light' },
  { id: 'sc_ceiling_lamp', name: 'โคมไฟเพดาน', categoryId: 'c_light' },
  // ของแต่งบ้าน
  { id: 'sc_rug', name: 'พรม', categoryId: 'c_decor' },
  { id: 'sc_cushion', name: 'หมอนอิง', categoryId: 'c_decor' },
  { id: 'sc_mirror', name: 'กระจก', categoryId: 'c_decor' },
];

/* ====================== 4. rooms (Shop by Room) ====================== */
const rooms = [
  { id: 'r_bed',    name: 'ห้องนอน',     icon: '🛏️', image: ph({ label: 'ห้องนอน' }) },
  { id: 'r_living', name: 'ห้องนั่งเล่น', icon: '🛋️', image: ph({ label: 'ห้องนั่งเล่น' }) },
  { id: 'r_work',   name: 'ห้องทำงาน',   icon: '💻', image: ph({ label: 'ห้องทำงาน' }) },
  { id: 'r_dining', name: 'ห้องทานข้าว', icon: '🍽️', image: ph({ label: 'ห้องทานข้าว' }) },
  { id: 'r_kitchen',name: 'ห้องครัว',    icon: '🍳', image: ph({ label: 'ห้องครัว' }) },
];

/* ====================== 5-7. products (+ variants + images) ====================== */
// helper สร้าง object รูปของ product
const img = (label, sub, bg) => ({ svgData: ph({ label, sub, bg }), alt: label, isPrimary: false });

const products = [
  // ---- s1 บ้านหมู่ ----
  { id: 'p01', name: 'โซฟา 3 ที่นั่ง รุ่น Muji', sellerId: 's1', categoryId: 'c_sofa', subcategoryId: 'sc_sofa3', roomIds: ['r_living'], basePrice: 18900, ratingAvg: 4.8, reviewCount: 3, stockStatus: 'in_stock',
    description: 'โซฟา 3 ที่นั่ง โครงไม้จริง เบาะแน่นนั่งสบาย ผ้าถอดซักได้',
    variants: [
      { id: 'p01v1', optionType: 'สี', optionValue: 'เทาอ่อน', price: 18900, stockStatus: 'in_stock' },
      { id: 'p01v2', optionType: 'สี', optionValue: 'น้ำเงินเข้ม', price: 19900, stockStatus: 'in_stock' },
      { id: 'p01v3', optionType: 'สี', optionValue: 'ครีม', price: 18900, stockStatus: 'out_of_stock' },
    ],
    images: [{ ...img('โซฟา Muji', 'เทาอ่อน'), isPrimary: true }, img('โซฟา Muji', 'มุมข้าง')] },

  { id: 'p02', name: 'โต๊ะกาแฟ ไม้โอ๊ค รุ่น Nara', sellerId: 's1', categoryId: 'c_table', subcategoryId: 'sc_coffee', roomIds: ['r_living'], basePrice: 4500, ratingAvg: 4.7, reviewCount: 2, stockStatus: 'in_stock',
    description: 'โต๊ะกาแฟไม้โอ๊ค ดีไซน์เรียบ มีชั้นวางด้านล่าง',
    variants: [
      { id: 'p02v1', optionType: 'ขนาด', optionValue: 'S (80ซม.)', price: 4500, stockStatus: 'in_stock' },
      { id: 'p02v2', optionType: 'ขนาด', optionValue: 'L (120ซม.)', price: 5900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โต๊ะกาแฟ Nara', 'ไม้โอ๊ค'), isPrimary: true }] },

  { id: 'p03', name: 'ชั้นวางหนังสือ 5 ชั้น รุ่น Loft', sellerId: 's1', categoryId: 'c_storage', subcategoryId: 'sc_bookshelf', roomIds: ['r_living', 'r_work'], basePrice: 3900, ratingAvg: 4.6, reviewCount: 1, stockStatus: 'in_stock',
    description: 'ชั้นวางหนังสือ 5 ชั้น โครงเหล็ก + ไม้ สไตล์ลอฟท์',
    variants: [
      { id: 'p03v1', optionType: 'สี', optionValue: 'ดำ-ไม้', price: 3900, stockStatus: 'in_stock' },
      { id: 'p03v2', optionType: 'สี', optionValue: 'ขาว-ไม้', price: 3900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('ชั้นวาง Loft', '5 ชั้น'), isPrimary: true }] },

  // ---- s2 TeakCraft ----
  { id: 'p04', name: 'โต๊ะทานข้าวไม้สัก 6 ที่นั่ง', sellerId: 's2', categoryId: 'c_table', subcategoryId: 'sc_dining_table', roomIds: ['r_dining'], basePrice: 24500, ratingAvg: 4.9, reviewCount: 4, stockStatus: 'in_stock',
    description: 'โต๊ะทานข้าวไม้สักแท้ 6 ที่นั่ง งานทำมือ ผิวเคลือบน้ำมันธรรมชาติ',
    variants: [
      { id: 'p04v1', optionType: 'ขนาด', optionValue: '6 ที่นั่ง', price: 24500, stockStatus: 'in_stock' },
      { id: 'p04v2', optionType: 'ขนาด', optionValue: '8 ที่นั่ง', price: 31000, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โต๊ะไม้สัก', '6 ที่นั่ง', '#2F3A2E'), isPrimary: true }] },

  { id: 'p05', name: 'เก้าอี้ทานข้าวไม้สัก (เซ็ต 2 ตัว)', sellerId: 's2', categoryId: 'c_chair', subcategoryId: 'sc_dining_chair', roomIds: ['r_dining'], basePrice: 6800, ratingAvg: 4.8, reviewCount: 2, stockStatus: 'in_stock',
    description: 'เก้าอี้ไม้สักแท้ เบาะหนัง PU เซ็ต 2 ตัว',
    variants: [
      { id: 'p05v1', optionType: 'สี', optionValue: 'เบาะน้ำตาล', price: 6800, stockStatus: 'in_stock' },
      { id: 'p05v2', optionType: 'สี', optionValue: 'เบาะครีม', price: 6800, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('เก้าอี้ไม้สัก', 'เซ็ต 2 ตัว', '#2F3A2E'), isPrimary: true }] },

  { id: 'p06', name: 'ตู้ลิ้นชักไม้สัก 4 ชั้น', sellerId: 's2', categoryId: 'c_storage', subcategoryId: 'sc_drawer', roomIds: ['r_bed'], basePrice: 12900, ratingAvg: 5.0, reviewCount: 1, stockStatus: 'in_stock',
    description: 'ตู้ลิ้นชักไม้สัก 4 ชั้น มือจับทองเหลือง',
    variants: [{ id: 'p06v1', optionType: 'สี', optionValue: 'ธรรมชาติ', price: 12900, stockStatus: 'in_stock' }],
    images: [{ ...img('ตู้ลิ้นชักไม้สัก', '4 ชั้น', '#2F3A2E'), isPrimary: true }] },

  // ---- s3 NordRoom ----
  { id: 'p07', name: 'เตียงนอน 6 ฟุต หัวเตียงบุผ้า รุ่น Fjord', sellerId: 's3', categoryId: 'c_bed', subcategoryId: 'sc_bed_double', roomIds: ['r_bed'], basePrice: 15900, ratingAvg: 4.7, reviewCount: 3, stockStatus: 'in_stock',
    description: 'เตียง 6 ฟุต หัวเตียงบุผ้านุ่ม สไตล์สแกนดิเนเวียน',
    variants: [
      { id: 'p07v1', optionType: 'สี', optionValue: 'เทา', price: 15900, stockStatus: 'in_stock' },
      { id: 'p07v2', optionType: 'สี', optionValue: 'เบจ', price: 15900, stockStatus: 'in_stock' },
      { id: 'p07v3', optionType: 'ขนาด', optionValue: '5 ฟุต', price: 13900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('เตียง Fjord', '6 ฟุต', '#3B5B7A'), isPrimary: true }] },

  { id: 'p08', name: 'อาร์มแชร์ผ้า รุ่น Oslo', sellerId: 's3', categoryId: 'c_sofa', subcategoryId: 'sc_armchair', roomIds: ['r_living', 'r_bed'], basePrice: 8900, ratingAvg: 4.6, reviewCount: 2, stockStatus: 'in_stock',
    description: 'เก้าอี้อาร์มแชร์ ขาไม้ เบาะผ้า นั่งสบาย',
    variants: [
      { id: 'p08v1', optionType: 'สี', optionValue: 'เขียวเซจ', price: 8900, stockStatus: 'in_stock' },
      { id: 'p08v2', optionType: 'สี', optionValue: 'เทาอ่อน', price: 8900, stockStatus: 'in_stock' },
      { id: 'p08v3', optionType: 'สี', optionValue: 'มัสตาร์ด', price: 9400, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('อาร์มแชร์ Oslo', 'เขียวเซจ', '#3B5B7A'), isPrimary: true }] },

  { id: 'p09', name: 'โต๊ะข้างเตียง รุ่น Bergen', sellerId: 's3', categoryId: 'c_table', subcategoryId: 'sc_coffee', roomIds: ['r_bed'], basePrice: 2900, ratingAvg: 4.5, reviewCount: 1, stockStatus: 'in_stock',
    description: 'โต๊ะข้างเตียง 2 ลิ้นชัก ขาไม้เรียว',
    variants: [{ id: 'p09v1', optionType: 'สี', optionValue: 'ขาว', price: 2900, stockStatus: 'in_stock' }],
    images: [{ ...img('โต๊ะข้าง Bergen', '', '#3B5B7A'), isPrimary: true }] },

  // ---- s4 Lumina ----
  { id: 'p10', name: 'โคมไฟตั้งพื้น รุ่น Arc', sellerId: 's4', categoryId: 'c_light', subcategoryId: 'sc_floor_lamp', roomIds: ['r_living'], basePrice: 3400, ratingAvg: 4.7, reviewCount: 2, stockStatus: 'in_stock',
    description: 'โคมไฟตั้งพื้นทรงโค้ง โป๊ะผ้า ให้แสงนวลตา',
    variants: [
      { id: 'p10v1', optionType: 'สี', optionValue: 'ทองเหลือง', price: 3400, stockStatus: 'in_stock' },
      { id: 'p10v2', optionType: 'สี', optionValue: 'ดำ', price: 3200, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โคมไฟ Arc', 'ตั้งพื้น', '#4A3B2A'), isPrimary: true }] },

  { id: 'p11', name: 'โคมไฟตั้งโต๊ะ รุ่น Globe', sellerId: 's4', categoryId: 'c_light', subcategoryId: 'sc_table_lamp', roomIds: ['r_bed', 'r_work'], basePrice: 1590, ratingAvg: 4.4, reviewCount: 1, stockStatus: 'out_of_stock',
    description: 'โคมไฟตั้งโต๊ะทรงกลม แก้วฝ้า ไฟวอร์มไวท์',
    variants: [{ id: 'p11v1', optionType: 'สี', optionValue: 'ขาว', price: 1590, stockStatus: 'out_of_stock' }],
    images: [{ ...img('โคมไฟ Globe', 'ตั้งโต๊ะ', '#4A3B2A'), isPrimary: true }] },

  { id: 'p12', name: 'โคมไฟเพดาน รุ่น Halo', sellerId: 's4', categoryId: 'c_light', subcategoryId: 'sc_ceiling_lamp', roomIds: ['r_dining', 'r_living'], basePrice: 4900, ratingAvg: 4.8, reviewCount: 2, stockStatus: 'in_stock',
    description: 'โคมไฟเพดานวงแหวน LED ปรับแสงได้ 3 ระดับ',
    variants: [
      { id: 'p12v1', optionType: 'ขนาด', optionValue: '40ซม.', price: 4900, stockStatus: 'in_stock' },
      { id: 'p12v2', optionType: 'ขนาด', optionValue: '60ซม.', price: 6500, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โคมไฟ Halo', 'เพดาน', '#4A3B2A'), isPrimary: true }] },

  // ---- s5 Cozy Living ----
  { id: 'p13', name: 'โซฟาเบด 2 ที่นั่ง รุ่น Nap', sellerId: 's5', categoryId: 'c_sofa', subcategoryId: 'sc_sofabed', roomIds: ['r_living'], basePrice: 13900, ratingAvg: 4.8, reviewCount: 4, stockStatus: 'in_stock',
    description: 'โซฟาเบดปรับนอนได้ ผ้ากำมะหยี่ พร้อมหมอน 2 ใบ',
    variants: [
      { id: 'p13v1', optionType: 'สี', optionValue: 'เขียวเข้ม', price: 13900, stockStatus: 'in_stock' },
      { id: 'p13v2', optionType: 'สี', optionValue: 'น้ำเงิน', price: 13900, stockStatus: 'in_stock' },
      { id: 'p13v3', optionType: 'สี', optionValue: 'เทา', price: 13900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โซฟาเบด Nap', 'กำมะหยี่', '#5A4A4A'), isPrimary: true }] },

  { id: 'p14', name: 'โซฟา 2 ที่นั่ง รุ่น Cloud', sellerId: 's5', categoryId: 'c_sofa', subcategoryId: 'sc_sofa2', roomIds: ['r_living'], basePrice: 15900, ratingAvg: 4.9, reviewCount: 3, stockStatus: 'in_stock',
    description: 'โซฟา 2 ที่นั่งเบาะนุ่มพิเศษ ผ้ากันเปื้อน',
    variants: [
      { id: 'p14v1', optionType: 'สี', optionValue: 'ครีม', price: 15900, stockStatus: 'in_stock' },
      { id: 'p14v2', optionType: 'สี', optionValue: 'เทาควันบุหรี่', price: 15900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โซฟา Cloud', '2 ที่นั่ง', '#5A4A4A'), isPrimary: true }] },

  { id: 'p15', name: 'หมอนอิง เซ็ต 4 ใบ', sellerId: 's5', categoryId: 'c_decor', subcategoryId: 'sc_cushion', roomIds: ['r_living', 'r_bed'], basePrice: 890, ratingAvg: 4.6, reviewCount: 5, stockStatus: 'in_stock',
    description: 'หมอนอิงผ้าลินิน เซ็ต 4 ใบ ปลอกถอดซักได้',
    variants: [
      { id: 'p15v1', optionType: 'สี', optionValue: 'โทนเอิร์ธ', price: 890, stockStatus: 'in_stock' },
      { id: 'p15v2', optionType: 'สี', optionValue: 'โทนน้ำเงิน', price: 890, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('หมอนอิง', 'เซ็ต 4 ใบ', '#5A4A4A'), isPrimary: true }] },

  { id: 'p16', name: 'พรมทอมือ 160x230 ซม.', sellerId: 's5', categoryId: 'c_decor', subcategoryId: 'sc_rug', roomIds: ['r_living', 'r_bed'], basePrice: 3200, ratingAvg: 4.7, reviewCount: 2, stockStatus: 'in_stock',
    description: 'พรมทอมือลายเรขาคณิต ขนนุ่ม',
    variants: [
      { id: 'p16v1', optionType: 'สี', optionValue: 'ครีม-เทา', price: 3200, stockStatus: 'in_stock' },
      { id: 'p16v2', optionType: 'ขนาด', optionValue: '200x300 ซม.', price: 4800, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('พรมทอมือ', '160x230', '#5A4A4A'), isPrimary: true }] },

  // ---- s6 Stack Studio ----
  { id: 'p17', name: 'ตู้เสื้อผ้า 3 บาน รุ่น Grid', sellerId: 's6', categoryId: 'c_storage', subcategoryId: 'sc_wardrobe', roomIds: ['r_bed'], basePrice: 16900, ratingAvg: 4.5, reviewCount: 2, stockStatus: 'in_stock',
    description: 'ตู้เสื้อผ้า 3 บาน มีกระจก + ลิ้นชักในตัว',
    variants: [
      { id: 'p17v1', optionType: 'สี', optionValue: 'ขาว', price: 16900, stockStatus: 'in_stock' },
      { id: 'p17v2', optionType: 'สี', optionValue: 'วอลนัท', price: 17900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('ตู้เสื้อผ้า Grid', '3 บาน', '#2A3B3A'), isPrimary: true }] },

  { id: 'p18', name: 'โต๊ะทำงาน รุ่น Focus', sellerId: 's6', categoryId: 'c_table', subcategoryId: 'sc_desk', roomIds: ['r_work'], basePrice: 5490, ratingAvg: 4.7, reviewCount: 3, stockStatus: 'in_stock',
    description: 'โต๊ะทำงาน 120ซม. มีชั้นวางของ + รูร้อยสายไฟ',
    variants: [
      { id: 'p18v1', optionType: 'สี', optionValue: 'ไม้อ่อน', price: 5490, stockStatus: 'in_stock' },
      { id: 'p18v2', optionType: 'สี', optionValue: 'ดำ', price: 5490, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โต๊ะทำงาน Focus', '120ซม.', '#2A3B3A'), isPrimary: true }] },

  { id: 'p19', name: 'เก้าอี้ทำงานเออร์โกโนมิก รุ่น Support', sellerId: 's6', categoryId: 'c_chair', subcategoryId: 'sc_office_chair', roomIds: ['r_work'], basePrice: 6900, ratingAvg: 4.8, reviewCount: 6, stockStatus: 'in_stock',
    description: 'เก้าอี้ทำงานรองรับสรีระ ปรับระดับได้ พนักพิงตาข่าย',
    variants: [
      { id: 'p19v1', optionType: 'สี', optionValue: 'ดำ', price: 6900, stockStatus: 'in_stock' },
      { id: 'p19v2', optionType: 'สี', optionValue: 'เทา', price: 6900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('เก้าอี้ Support', 'เออร์โกฯ', '#2A3B3A'), isPrimary: true }] },

  { id: 'p20', name: 'ชั้นวางของ 3 ช่อง รุ่น Cube', sellerId: 's6', categoryId: 'c_storage', subcategoryId: 'sc_bookshelf', roomIds: ['r_living', 'r_work'], basePrice: 2490, ratingAvg: 4.4, reviewCount: 1, stockStatus: 'in_stock',
    description: 'ชั้นวางของ 3 ช่อง ประกอบง่าย ต่อขยายได้',
    variants: [
      { id: 'p20v1', optionType: 'สี', optionValue: 'ขาว', price: 2490, stockStatus: 'in_stock' },
      { id: 'p20v2', optionType: 'สี', optionValue: 'ไม้', price: 2490, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('ชั้นวาง Cube', '3 ช่อง', '#2A3B3A'), isPrimary: true }] },

  // ---- เพิ่มความหลากหลาย ----
  { id: 'p21', name: 'สตูลบาร์ ไม้ + หนัง (เซ็ต 2 ตัว)', sellerId: 's2', categoryId: 'c_chair', subcategoryId: 'sc_stool', roomIds: ['r_kitchen', 'r_dining'], basePrice: 4900, ratingAvg: 4.6, reviewCount: 2, stockStatus: 'in_stock',
    description: 'สตูลบาร์ปรับความสูงได้ เบาะหนังแท้ เซ็ต 2 ตัว',
    variants: [{ id: 'p21v1', optionType: 'สี', optionValue: 'น้ำตาล', price: 4900, stockStatus: 'in_stock' }],
    images: [{ ...img('สตูลบาร์', 'เซ็ต 2', '#2F3A2E'), isPrimary: true }] },

  { id: 'p22', name: 'กระจกแต่งตัวทรงกลม รุ่น Luna', sellerId: 's4', categoryId: 'c_decor', subcategoryId: 'sc_mirror', roomIds: ['r_bed'], basePrice: 2200, ratingAvg: 4.7, reviewCount: 3, stockStatus: 'in_stock',
    description: 'กระจกทรงกลมขอบทองเหลือง เส้นผ่านศูนย์กลาง 60ซม.',
    variants: [
      { id: 'p22v1', optionType: 'สี', optionValue: 'ทองเหลือง', price: 2200, stockStatus: 'in_stock' },
      { id: 'p22v2', optionType: 'สี', optionValue: 'ดำ', price: 2000, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('กระจก Luna', 'ทรงกลม', '#4A3B2A'), isPrimary: true }] },

  { id: 'p23', name: 'เตียงเดี่ยว 3.5 ฟุต รุ่น Mini', sellerId: 's3', categoryId: 'c_bed', subcategoryId: 'sc_bed_single', roomIds: ['r_bed'], basePrice: 8900, ratingAvg: 4.5, reviewCount: 1, stockStatus: 'in_stock',
    description: 'เตียงเดี่ยว 3.5 ฟุต โครงไม้ พร้อมพื้นระแนง',
    variants: [{ id: 'p23v1', optionType: 'สี', optionValue: 'ธรรมชาติ', price: 8900, stockStatus: 'in_stock' }],
    images: [{ ...img('เตียง Mini', '3.5 ฟุต', '#3B5B7A'), isPrimary: true }] },

  { id: 'p24', name: 'ที่นอนพ็อกเก็ตสปริง 6 ฟุต', sellerId: 's5', categoryId: 'c_bed', subcategoryId: 'sc_mattress', roomIds: ['r_bed'], basePrice: 11900, ratingAvg: 4.9, reviewCount: 4, stockStatus: 'in_stock',
    description: 'ที่นอนพ็อกเก็ตสปริง หนา 25ซม. รองรับสรีระ',
    variants: [
      { id: 'p24v1', optionType: 'ขนาด', optionValue: '5 ฟุต', price: 9900, stockStatus: 'in_stock' },
      { id: 'p24v2', optionType: 'ขนาด', optionValue: '6 ฟุต', price: 11900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('ที่นอนพ็อกเก็ต', '6 ฟุต', '#5A4A4A'), isPrimary: true }] },

  // ---- s7 Atelier Noir (โมเดิร์นหรู หนัง + ทองเหลือง) ----
  { id: 'p25', name: 'โซฟาหนังแท้ 3 ที่นั่ง รุ่น Noir', sellerId: 's7', categoryId: 'c_sofa', subcategoryId: 'sc_sofa3', roomIds: ['r_living'], basePrice: 32900, ratingAvg: 4.9, reviewCount: 3, stockStatus: 'in_stock',
    description: 'โซฟาหนังแท้ 3 ที่นั่ง ดีไซน์ปุ่มกด (Chesterfield) โครงไม้จริง ขาทองเหลืองรมดำ',
    variants: [
      { id: 'p25v1', optionType: 'สี', optionValue: 'น้ำตาลคอนญัก', price: 32900, stockStatus: 'in_stock' },
      { id: 'p25v2', optionType: 'สี', optionValue: 'ดำ', price: 32900, stockStatus: 'in_stock' },
      { id: 'p25v3', optionType: 'สี', optionValue: 'เขียวมรกต', price: 34900, stockStatus: 'out_of_stock' },
    ],
    images: [{ ...img('โซฟาหนัง Noir', 'คอนญัก', '#23262C'), isPrimary: true }, img('โซฟาหนัง Noir', 'มุมข้าง', '#23262C')] },

  { id: 'p26', name: 'อาร์มแชร์หนังปุ่มกด รุ่น Chester', sellerId: 's7', categoryId: 'c_sofa', subcategoryId: 'sc_armchair', roomIds: ['r_living', 'r_work'], basePrice: 15900, ratingAvg: 4.8, reviewCount: 2, stockStatus: 'in_stock',
    description: 'อาร์มแชร์หนังแท้บุปุ่มกด นั่งสบาย เหมาะกับมุมอ่านหนังสือ',
    variants: [
      { id: 'p26v1', optionType: 'สี', optionValue: 'น้ำตาลวินเทจ', price: 15900, stockStatus: 'in_stock' },
      { id: 'p26v2', optionType: 'สี', optionValue: 'ทอฟฟี่', price: 15900, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('อาร์มแชร์ Chester', 'หนังแท้', '#23262C'), isPrimary: true }] },

  { id: 'p27', name: 'โคมไฟตั้งพื้นทองเหลือง รุ่น Arc', sellerId: 's7', categoryId: 'c_light', subcategoryId: 'sc_floor_lamp', roomIds: ['r_living'], basePrice: 4900, ratingAvg: 4.7, reviewCount: 2, stockStatus: 'in_stock',
    description: 'โคมไฟตั้งพื้นโค้ง โครงทองเหลือง ฐานหินอ่อน ให้แสงนวลอบอุ่น',
    variants: [
      { id: 'p27v1', optionType: 'สี', optionValue: 'ทองเหลือง', price: 4900, stockStatus: 'in_stock' },
      { id: 'p27v2', optionType: 'สี', optionValue: 'ดำด้าน', price: 4600, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โคมไฟ Arc', 'ทองเหลือง', '#23262C'), isPrimary: true }] },

  { id: 'p28', name: 'โต๊ะกลางหินอ่อน รุ่น Slate', sellerId: 's7', categoryId: 'c_table', subcategoryId: 'sc_coffee', roomIds: ['r_living'], basePrice: 8900, ratingAvg: 4.8, reviewCount: 1, stockStatus: 'in_stock',
    description: 'โต๊ะกลางท็อปหินอ่อนแท้ ขาทองเหลือง ดีไซน์มินิมอลหรู',
    variants: [
      { id: 'p28v1', optionType: 'สี', optionValue: 'ขาว-ทอง', price: 8900, stockStatus: 'in_stock' },
      { id: 'p28v2', optionType: 'สี', optionValue: 'ดำ-ทอง', price: 9500, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โต๊ะกลาง Slate', 'หินอ่อน', '#23262C'), isPrimary: true }] },

  // ---- s8 Baan Rattan (งานไม้ & สานมือธรรมชาติ) ----
  { id: 'p29', name: 'เก้าอี้ไม้ทรงโค้ง รุ่น Nature', sellerId: 's8', categoryId: 'c_chair', subcategoryId: 'sc_dining_chair', roomIds: ['r_dining', 'r_work'], basePrice: 3200, ratingAvg: 4.6, reviewCount: 2, stockStatus: 'in_stock',
    description: 'เก้าอี้ไม้จริงทรงโค้งรับหลัง งานเข้าไม้เนียน ผิวเคลือบน้ำมันธรรมชาติ',
    variants: [
      { id: 'p29v1', optionType: 'สี', optionValue: 'ไม้ธรรมชาติ', price: 3200, stockStatus: 'in_stock' },
      { id: 'p29v2', optionType: 'สี', optionValue: 'วอลนัท', price: 3400, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('เก้าอี้ Nature', 'ไม้โค้ง', '#6B5638'), isPrimary: true }] },

  { id: 'p30', name: 'ชั้นวางหนังสือไม้ 4 ชั้น รุ่น Canyon', sellerId: 's8', categoryId: 'c_storage', subcategoryId: 'sc_bookshelf', roomIds: ['r_living', 'r_work'], basePrice: 5900, ratingAvg: 4.7, reviewCount: 1, stockStatus: 'in_stock',
    description: 'ชั้นวางหนังสือไม้จริง 4 ชั้น ดีไซน์อบอุ่น รับน้ำหนักดี',
    variants: [{ id: 'p30v1', optionType: 'สี', optionValue: 'ไม้ธรรมชาติ', price: 5900, stockStatus: 'in_stock' }],
    images: [{ ...img('ชั้นวาง Canyon', '4 ชั้น', '#6B5638'), isPrimary: true }] },

  { id: 'p31', name: 'โคมไฟเพดานหวายสาน รุ่น Nest', sellerId: 's8', categoryId: 'c_light', subcategoryId: 'sc_ceiling_lamp', roomIds: ['r_living', 'r_dining'], basePrice: 2490, ratingAvg: 4.8, reviewCount: 3, stockStatus: 'in_stock',
    description: 'โคมไฟเพดานหวายสานมือ ทรงกลม ให้เงาแสงสวยเป็นลวดลายธรรมชาติ',
    variants: [
      { id: 'p31v1', optionType: 'ขนาด', optionValue: 'S (30ซม.)', price: 2490, stockStatus: 'in_stock' },
      { id: 'p31v2', optionType: 'ขนาด', optionValue: 'L (45ซม.)', price: 3290, stockStatus: 'in_stock' },
    ],
    images: [{ ...img('โคมไฟ Nest', 'หวายสาน', '#6B5638'), isPrimary: true }] },

  { id: 'p32', name: 'กระจกกลมขอบไม้ รุ่น Sol', sellerId: 's8', categoryId: 'c_decor', subcategoryId: 'sc_mirror', roomIds: ['r_bed', 'r_living'], basePrice: 2600, ratingAvg: 4.7, reviewCount: 2, stockStatus: 'in_stock',
    description: 'กระจกทรงกลมขอบไม้จริง เส้นผ่านศูนย์กลาง 70ซม. เพิ่มความอบอุ่นให้ผนัง',
    variants: [{ id: 'p32v1', optionType: 'สี', optionValue: 'ไม้ธรรมชาติ', price: 2600, stockStatus: 'in_stock' }],
    images: [{ ...img('กระจก Sol', 'ขอบไม้', '#6B5638'), isPrimary: true }] },
];

/* ====================== 8. reviews ====================== */
// mock ตั้งต้น — rating เฉลี่ยของ product/seller คำนวณจาก table นี้ได้ (หรือใช้ ratingAvg ที่ใส่ไว้)
const reviews = [
  { id: 'rv01', productId: 'p01', sellerId: 's1', userId: 'u2', userName: 'พิมพ์ชนก', rating: 5, comment: 'นั่งสบายมาก ผ้าถอดซักได้จริง คุ้มค่า', date: '2026-06-12' },
  { id: 'rv02', productId: 'p01', sellerId: 's1', userId: 'u3', userName: 'ธนกร', rating: 4, comment: 'สวยดี แต่ประกอบเองนานหน่อย', date: '2026-05-30' },
  { id: 'rv03', productId: 'p01', sellerId: 's1', userId: 'u4', userName: 'Aomsin', rating: 5, comment: 'สีน้ำเงินสวยกว่าในรูปอีก', date: '2026-07-02' },
  { id: 'rv04', productId: 'p04', sellerId: 's2', userId: 'u2', userName: 'พิมพ์ชนก', rating: 5, comment: 'ไม้สักแท้ งานเนี้ยบมาก ส่งไว', date: '2026-06-20' },
  { id: 'rv05', productId: 'p04', sellerId: 's2', userId: 'u5', userName: 'วีรภัทร', rating: 5, comment: 'ใหญ่จุใจ 8 ที่นั่งนั่งสบาย', date: '2026-07-15' },
  { id: 'rv06', productId: 'p07', sellerId: 's3', userId: 'u3', userName: 'ธนกร', rating: 5, comment: 'หัวเตียงนุ่มดี พิงอ่านหนังสือได้', date: '2026-06-01' },
  { id: 'rv07', productId: 'p07', sellerId: 's3', userId: 'u4', userName: 'Aomsin', rating: 4, comment: 'ดีแต่กล่องใหญ่มาก ขนขึ้นคอนโดลำบาก', date: '2026-05-18' },
  { id: 'rv08', productId: 'p13', sellerId: 's5', userId: 'u5', userName: 'วีรภัทร', rating: 5, comment: 'ปรับเป็นเตียงได้จริง แขกมานอนสบาย', date: '2026-07-08' },
  { id: 'rv09', productId: 'p19', sellerId: 's6', userId: 'u2', userName: 'พิมพ์ชนก', rating: 5, comment: 'นั่งทำงานทั้งวันไม่ปวดหลัง', date: '2026-07-20' },
  { id: 'rv10', productId: 'p19', sellerId: 's6', userId: 'u3', userName: 'ธนกร', rating: 4, comment: 'ดีในราคานี้ ล้อลื่นดี', date: '2026-06-25' },
  { id: 'rv11', productId: 'p15', sellerId: 's5', userId: 'u4', userName: 'Aomsin', rating: 5, comment: 'ผ้าลินินเนื้อดี คุ้มมากสำหรับ 4 ใบ', date: '2026-07-11' },
  { id: 'rv12', productId: 'p24', sellerId: 's5', userId: 'u5', userName: 'วีรภัทร', rating: 5, comment: 'นอนหลับสบายขึ้นเยอะ ไม่ยวบ', date: '2026-07-28' },
  // ---- s7 Atelier Noir ----
  { id: 'rv13', productId: 'p25', sellerId: 's7', userId: 'u2', userName: 'พิมพ์ชนก', rating: 5, comment: 'หนังแท้กลิ่นหอม งานเนี้ยบเกินราคา ขาทองเหลืองสวยมาก', date: '2026-07-22' },
  { id: 'rv14', productId: 'p25', sellerId: 's7', userId: 'u3', userName: 'ธนกร', rating: 5, comment: 'สีคอนญักสวยจริง นั่งแล้วดูห้องหรูขึ้นเลย', date: '2026-07-30' },
  { id: 'rv15', productId: 'p26', sellerId: 's7', userId: 'u4', userName: 'Aomsin', rating: 5, comment: 'มุมอ่านหนังสือในฝัน นั่งสบายมาก', date: '2026-07-19' },
  { id: 'rv16', productId: 'p27', sellerId: 's7', userId: 'u5', userName: 'วีรภัทร', rating: 4, comment: 'แสงนวลอบอุ่นดี ฐานหินหนักแน่นไม่ล้ม', date: '2026-06-28' },
  { id: 'rv17', productId: 'p28', sellerId: 's7', userId: 'u2', userName: 'พิมพ์ชนก', rating: 5, comment: 'ท็อปหินอ่อนแท้ ลายสวยไม่ซ้ำ คุ้มมาก', date: '2026-07-25' },
  // ---- s8 Baan Rattan ----
  { id: 'rv18', productId: 'p29', sellerId: 's8', userId: 'u3', userName: 'ธนกร', rating: 5, comment: 'ทรงโค้งรับหลังดีจริง งานไม้เนียนมาก', date: '2026-07-14' },
  { id: 'rv19', productId: 'p30', sellerId: 's8', userId: 'u4', userName: 'Aomsin', rating: 5, comment: 'ไม้จริงแข็งแรง วางหนังสือเต็มไม่แอ่น', date: '2026-07-05' },
  { id: 'rv20', productId: 'p31', sellerId: 's8', userId: 'u5', userName: 'วีรภัทร', rating: 5, comment: 'เงาแสงจากหวายสวยมาก ห้องอบอุ่นขึ้นเยอะ', date: '2026-07-17' },
  { id: 'rv21', productId: 'p32', sellerId: 's8', userId: 'u2', userName: 'พิมพ์ชนก', rating: 4, comment: 'ขอบไม้สวยเข้ากับผนัง ขนาดกำลังดี', date: '2026-06-30' },
];

/* ====================== 9. users ====================== */
// password เป็น mock เท่านั้น (prototype — ห้ามใช้แนวนี้กับของจริง)
const users = [
  { id: 'u1', email: 'demo@paopee.com', password: '123456', name: 'ผู้ใช้ทดลอง', phone: '0812345678', avatar: ph({ label: 'U', bg: '#1B2A4A' }) },
  { id: 'u2', email: 'pim@example.com', password: '123456', name: 'พิมพ์ชนก', phone: '0899990000', avatar: ph({ label: 'P', bg: '#3B5B7A' }) },
];

/* ====================== 10. addresses ====================== */
const addresses = [
  { id: 'a1', userId: 'u1', recipientName: 'ผู้ใช้ทดลอง', phone: '0812345678', addressLine: '99/1 คอนโด The Line ชั้น 12', district: 'วัฒนา', province: 'กรุงเทพมหานคร', zipcode: '10110', isDefault: true },
  { id: 'a2', userId: 'u1', recipientName: 'ผู้ใช้ทดลอง (ที่ทำงาน)', phone: '0812345678', addressLine: 'เลขที่ 1 อาคาร A ถนนสาทร', district: 'สาทร', province: 'กรุงเทพมหานคร', zipcode: '10120', isDefault: false },
];

/* ====================== 11. follows (user ↔ seller) ====================== */
const follows = [
  { id: 'f1', userId: 'u1', sellerId: 's2' },
  { id: 'f2', userId: 'u1', sellerId: 's5' },
];

/* ====================== 12. cart_items (localStorage) ====================== */
const cart_items = [
  { id: 'ci1', userId: 'u1', productId: 'p08', variantId: 'p08v1', qty: 1, isSelected: true },
  { id: 'ci2', userId: 'u1', productId: 'p15', variantId: 'p15v1', qty: 2, isSelected: true },
  { id: 'ci3', userId: 'u1', productId: 'p10', variantId: 'p10v1', qty: 1, isSelected: false },
];

/* ====================== 13-14. orders + order_items ====================== */
const orders = [
  { id: 'o1001', userId: 'u1', createdAt: '2026-07-15T10:20:00', status: 'สำเร็จ', paymentMethod: 'บัตรเครดิต', addressId: 'a1', appliedVoucherIds: ['vc_plat1'], totalAmount: 19430 },
  { id: 'o1002', userId: 'u1', createdAt: '2026-07-28T14:05:00', status: 'กำลังจัดส่ง', paymentMethod: 'เก็บเงินปลายทาง', addressId: 'a1', appliedVoucherIds: ['vc_ship1'], totalAmount: 6900 },
  { id: 'o1003', userId: 'u1', createdAt: '2026-08-01T09:00:00', status: 'รอชำระ', paymentMethod: 'โอนผ่านธนาคาร', addressId: 'a2', appliedVoucherIds: [], totalAmount: 4500 },
];
const order_items = [
  // o1001 (สำเร็จ — รีวิวได้)
  { id: 'oi1', orderId: 'o1001', sellerId: 's1', productId: 'p01', variantId: 'p01v2', productNameSnapshot: 'โซฟา 3 ที่นั่ง รุ่น Muji (น้ำเงินเข้ม)', priceSnapshot: 19900, qty: 1, shippingFee: 0 },
  // o1002 (กำลังจัดส่ง)
  { id: 'oi2', orderId: 'o1002', sellerId: 's6', productId: 'p19', variantId: 'p19v1', productNameSnapshot: 'เก้าอี้ทำงานเออร์โกโนมิก รุ่น Support (ดำ)', priceSnapshot: 6900, qty: 1, shippingFee: 60 },
  // o1003 (รอชำระ)
  { id: 'oi3', orderId: 'o1003', sellerId: 's1', productId: 'p02', variantId: 'p02v1', productNameSnapshot: 'โต๊ะกาแฟ ไม้โอ๊ค รุ่น Nara (S 80ซม.)', priceSnapshot: 4500, qty: 1, shippingFee: 40 },
];

/* ====================== 15. vouchers ====================== */
const vouchers = [
  // platform
  { id: 'vc_plat1', code: 'PAOPEE100', type: 'platform', sellerId: null, discountKind: 'บาท', discountValue: 100, maxDiscount: 100, minSpend: 1000, expiry: '2026-12-31' },
  { id: 'vc_plat2', code: 'NEW10', type: 'platform', sellerId: null, discountKind: '%', discountValue: 10, maxDiscount: 500, minSpend: 2000, expiry: '2026-12-31' },
  // shipping
  { id: 'vc_ship1', code: 'FREESHIP', type: 'shipping', sellerId: null, discountKind: 'บาท', discountValue: 60, maxDiscount: 60, minSpend: 0, expiry: '2026-12-31' },
  { id: 'vc_ship2', code: 'SHIP40', type: 'shipping', sellerId: null, discountKind: 'บาท', discountValue: 40, maxDiscount: 40, minSpend: 500, expiry: '2026-12-31' },
  // seller
  { id: 'vc_s2', code: 'TEAK5', type: 'seller', sellerId: 's2', discountKind: '%', discountValue: 5, maxDiscount: 1500, minSpend: 5000, expiry: '2026-10-31' },
  { id: 'vc_s5', code: 'COZY300', type: 'seller', sellerId: 's5', discountKind: 'บาท', discountValue: 300, maxDiscount: 300, minSpend: 3000, expiry: '2026-11-30' },
  { id: 'vc_s1', code: 'BAAN200', type: 'seller', sellerId: 's1', discountKind: 'บาท', discountValue: 200, maxDiscount: 200, minSpend: 2000, expiry: '2026-11-15' },
];

/* ====================== 16. user_vouchers (collected) ====================== */
const user_vouchers = [
  { id: 'uv1', userId: 'u1', voucherId: 'vc_plat1', isUsed: true },
  { id: 'uv2', userId: 'u1', voucherId: 'vc_ship1', isUsed: true },
  { id: 'uv3', userId: 'u1', voucherId: 'vc_plat2', isUsed: false },
  { id: 'uv4', userId: 'u1', voucherId: 'vc_s5', isUsed: false },
];

/* ====================== 17-18. room_scenes (+ hotspots) ====================== */
// hotspots: x/y เป็น % ของรูป → ชี้ไป productId
const room_scenes = [
  { id: 'rs1', roomId: 'r_living', title: 'ห้องนั่งเล่นโทนอบอุ่น', sceneImage: phWide({ label: 'ห้องนั่งเล่น', sub: 'คลิกจุดเพื่อดูสินค้า' }),
    hotspots: [
      { id: 'h1', productId: 'p01', x: 35, y: 60 },
      { id: 'h2', productId: 'p02', x: 55, y: 78 },
      { id: 'h3', productId: 'p10', x: 80, y: 40 },
      { id: 'h4', productId: 'p16', x: 50, y: 90 },
    ] },
  { id: 'rs2', roomId: 'r_bed', title: 'ห้องนอนสแกนดิเนเวียน', sceneImage: phWide({ label: 'ห้องนอน', sub: 'คลิกจุดเพื่อดูสินค้า', bg: '#3B5B7A' }),
    hotspots: [
      { id: 'h5', productId: 'p07', x: 45, y: 62 },
      { id: 'h6', productId: 'p09', x: 22, y: 58 },
      { id: 'h7', productId: 'p22', x: 78, y: 45 },
    ] },
  { id: 'rs3', roomId: 'r_work', title: 'มุมทำงานที่บ้าน', sceneImage: phWide({ label: 'ห้องทำงาน', sub: 'คลิกจุดเพื่อดูสินค้า', bg: '#2A3B3A' }),
    hotspots: [
      { id: 'h8', productId: 'p18', x: 50, y: 65 },
      { id: 'h9', productId: 'p19', x: 40, y: 55 },
      { id: 'h10', productId: 'p20', x: 78, y: 50 },
    ] },
  { id: 'rs4', roomId: 'r_dining', title: 'ห้องทานข้าวไม้แท้', sceneImage: phWide({ label: 'ห้องทานข้าว', sub: 'คลิกจุดเพื่อดูสินค้า', bg: '#2F3A2E' }),
    hotspots: [
      { id: 'h11', productId: 'p04', x: 50, y: 68 },
      { id: 'h12', productId: 'p05', x: 30, y: 72 },
      { id: 'h13', productId: 'p12', x: 55, y: 25 },
    ] },
];

/* ====================== 19. home_recommendations (curated) ====================== */
// logic แนะนำจริงค่อยทำ — ตอนนี้ curate ไว้ล่วงหน้าเพื่อแสดงผล
const home_recommendations = [
  { id: 'hr1', sectionTitle: 'แนะนำสำหรับคุณ', productIds: ['p01', 'p08', 'p13', 'p18', 'p24', 'p10'] },
  { id: 'hr2', sectionTitle: 'ขายดีประจำสัปดาห์', productIds: ['p19', 'p04', 'p15', 'p07', 'p14'] },
  { id: 'hr3', sectionTitle: 'มาใหม่ · โมเดิร์นพรีเมียม', productIds: ['p25', 'p26', 'p28', 'p31', 'p29', 'p32', 'p27', 'p30'] },
];

/* ====================== 20. banners (โปรโมชันหน้า Home) ====================== */
const banners = [
  { id: 'b1', title: 'ลดต้อนรับบ้านใหม่ สูงสุด 30%', image: phWide({ label: 'Paopee', sub: 'ลดต้อนรับบ้านใหม่ สูงสุด 30%' }), link: '/promo/new-home' },
  { id: 'b2', title: 'ส่งฟรีทั่วประเทศ เมื่อครบ 1,500฿', image: phWide({ label: 'ส่งฟรีทั่วไทย', sub: 'เมื่อช้อปครบ 1,500฿', bg: '#2F3A2E' }), link: '/promo/freeship' },
  { id: 'b3', title: 'คอลเลกชันไม้สักแท้ TeakCraft', image: phWide({ label: 'TeakCraft Collection', sub: 'งานไม้สักทำมือ', bg: '#4A3B2A' }), link: '/seller/s2' },
];

/* ====================== เสริม: chatbot_scripts (mock) ====================== */
const chatbot_scripts = [
  { id: 'bot1', keywords: ['สวัสดี', 'หวัดดี', 'hello'], reply: 'สวัสดีค่ะ! Paopee ยินดีให้บริการ อยากหาเฟอร์นิเจอร์ห้องไหนดีคะ 😊' },
  { id: 'bot2', keywords: ['ส่ง', 'จัดส่ง', 'ค่าส่ง'], reply: 'ค่าจัดส่งเริ่มต้น 0–60฿ ต่อร้านค่ะ และมีโค้ดส่งฟรี FREESHIP ให้เก็บที่หน้า Voucher ด้วยนะคะ' },
  { id: 'bot3', keywords: ['คืน', 'เปลี่ยน', 'รับประกัน'], reply: 'สินค้าเปลี่ยน/คืนได้ภายใน 7 วันหากชำรุดจากการขนส่งค่ะ' },
  { id: 'bot4', keywords: ['โซฟา'], reply: 'ตอนนี้โซฟาขายดีคือรุ่น Cloud และ Nap (โซฟาเบด) ค่ะ อยากได้กี่ที่นั่งดีคะ?' },
  { id: 'bot5', keywords: ['โค้ด', 'ส่วนลด', 'voucher', 'คูปอง'], reply: 'เก็บโค้ดส่วนลดได้ที่หน้า Voucher Center เลยค่ะ มีทั้งลดทั้งบิล ลดค่าส่ง และส่วนลดร้านค้า' },
  { id: 'bot_default', keywords: [], reply: 'ขอโทษค่ะ ยังตอบคำถามนี้ไม่ได้ (เดโม) ลองถามเรื่องสินค้า การจัดส่ง หรือส่วนลดได้นะคะ' },
];

/* ====================== export ====================== */
const PaopeeData = {
  sellers, categories, subcategories, rooms, products, reviews,
  users, addresses, follows, cart_items, orders, order_items,
  vouchers, user_vouchers, room_scenes, home_recommendations, banners, chatbot_scripts,
};

if (typeof module !== 'undefined' && module.exports) module.exports = PaopeeData;
if (typeof window !== 'undefined') window.PaopeeData = PaopeeData;
