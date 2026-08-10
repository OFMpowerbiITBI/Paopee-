/**
 * ฉากห้องสำหรับส่วน "จัดห้องแบบนี้สิ"
 * ==========================================================================
 *
 * ใช้ภาพถ่ายจริง แล้วแสดงสินค้าเป็นแถวการ์ดใต้ภาพ
 *
 * ทำไมไม่ใช้จุดปักบนภาพแบบ IKEA: จุดต้องมีพิกัด x y ที่ตรงกับตำแหน่งสินค้า
 * ในภาพ ซึ่งต้องมีคนเห็นภาพก่อนถึงจะวางได้ ใส่พิกัดมั่วแล้วจุดจะไปชี้กำแพงเปล่า
 * แถวการ์ดใต้ภาพไม่ต้องใช้พิกัด จึงใช้ภาพถ่ายอะไรก็ได้ทันที
 *
 * ถ้าอยากได้จุดปักบนภาพ ใช้ tools/hotspot-editor.html วางจุดเองแล้วเติม
 * hotspots: [{ productId, x, y }] เข้ามาในแต่ละฉาก ระบบจะแสดงจุดให้อัตโนมัติ
 */
(function () {
  'use strict';

  var SCENES = [
  {
    id: 'rs1',
    roomId: 'r_living',
    title: 'ห้องนั่งเล่นโทนอบอุ่น',
    // ภาพถ่ายจริงจาก Unsplash — ใช้ token ชุดเดียวกับที่ web/app.js ใช้อยู่แล้ว
    // จึงมั่นใจได้ว่าโหลดขึ้นจริง ไม่ใช่ token ที่เดามาแล้วอาจตาย
    photo: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1400&h=620&fit=crop&q=80',
    // ภาพสำรองเมื่อออฟไลน์หรือ Unsplash ล่ม
    fallback: 'images/rs1.jpg',
    products: [
      'p01',
      'p02',
      'p03',
      'p10',
      'p16'
    ],
  },
  {
    id: 'rs2',
    roomId: 'r_bed',
    title: 'ห้องนอนสแกนดิเนเวียน',
    // ภาพถ่ายจริงจาก Unsplash — ใช้ token ชุดเดียวกับที่ web/app.js ใช้อยู่แล้ว
    // จึงมั่นใจได้ว่าโหลดขึ้นจริง ไม่ใช่ token ที่เดามาแล้วอาจตาย
    photo: 'https://images.unsplash.com/photo-1635594202056-9ea3b497e5c0?w=1400&h=620&fit=crop&q=80',
    // ภาพสำรองเมื่อออฟไลน์หรือ Unsplash ล่ม
    fallback: 'images/rs2.jpg',
    products: [
      'p07',
      'p09',
      'p11',
      'p17',
      'p22'
    ],
  },
  {
    id: 'rs3',
    roomId: 'r_work',
    title: 'มุมทำงานที่บ้าน',
    // ภาพถ่ายจริงจาก Unsplash — ใช้ token ชุดเดียวกับที่ web/app.js ใช้อยู่แล้ว
    // จึงมั่นใจได้ว่าโหลดขึ้นจริง ไม่ใช่ token ที่เดามาแล้วอาจตาย
    photo: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1400&h=620&fit=crop&q=80',
    // ภาพสำรองเมื่อออฟไลน์หรือ Unsplash ล่ม
    fallback: 'images/rs3.jpg',
    products: [
      'p18',
      'p19',
      'p20',
      'p27'
    ],
  },
  {
    id: 'rs4',
    roomId: 'r_dining',
    title: 'ห้องทานข้าวไม้แท้',
    // ภาพถ่ายจริงจาก Unsplash — ใช้ token ชุดเดียวกับที่ web/app.js ใช้อยู่แล้ว
    // จึงมั่นใจได้ว่าโหลดขึ้นจริง ไม่ใช่ token ที่เดามาแล้วอาจตาย
    photo: 'https://images.unsplash.com/photo-1487015307662-6ce6210680f1?w=1400&h=620&fit=crop&q=80',
    // ภาพสำรองเมื่อออฟไลน์หรือ Unsplash ล่ม
    fallback: 'images/rs4.jpg',
    products: [
      'p04',
      'p05',
      'p29',
      'p12'
    ],
  }
  ];

  window.Paopee = window.Paopee || {};
  window.Paopee.scenes = SCENES;
})();
