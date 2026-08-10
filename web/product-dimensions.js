/**
 * ขนาดสินค้าสำหรับ Paopee — data.js ไม่มีข้อมูลขนาด
 * ==========================================================================
 *
 * data.js เก็บ id ชื่อ ราคา คะแนน สต็อก และตัวเลือกสี แต่ไม่มี กว้าง ลึก สูง เลย
 * ซึ่งเป็นข้อมูลที่ขาดไม่ได้ถ้าจะจำลองห้องตามสัดส่วนจริง
 *
 * ⚠️ ตัวเลขในไฟล์นี้เป็น "ค่าประมาณ" ทั้งหมด — dimSource: 'estimated'
 *    อ้างอิงจากขนาดมาตรฐานของเฟอร์นิเจอร์แต่ละประเภทในท้องตลาด
 *    ยังไม่ได้วัดจากสินค้าจริง จึงห้ามนำไปใช้อ้างอิงกับลูกค้า
 *
 *    เมื่อได้ขนาดจริงจากผู้ขายแล้ว ให้แก้ตัวเลขและเปลี่ยนเป็น
 *    dimSource: 'seller_spec' หรือ 'measured' แล้วป้ายเตือนจะหายไปเอง
 *
 * หน่วยเป็นเซนติเมตร ตรงกับที่ผู้ขายกรอกกันทั่วไป
 * roomsim3d จะแปลงเป็นเมตรที่จุดเดียวตอนโหลด
 *
 * ความหมายของแต่ละช่อง
 *   w, d, h        ขนาดตอนประกอบเสร็จตั้งใช้งาน  (ไม่ใช่ขนาดกล่อง)
 *   fw, fd         พื้นที่พื้นที่กินจริง เว้นว่างได้ถ้าเท่ากับ w, d
 *                  (ขาแฉกเก้าอี้ทำงานกว้างกว่าตัวเบาะ)
 *   clearFront     ระยะที่ต้องเว้นด้านหน้า เช่น ดึงลิ้นชัก ถอยเก้าอี้
 *   shape          รูปทรงที่ใช้วาด ดู furniture-shapes.js
 *   place          floor (ตั้งพื้น) | wall (แขวนผนัง) | ceiling (ห้อยเพดาน)
 *   color          สีหลัก ใช้ระบายโมเดล
 */
(function () {
  'use strict';

  var DIMENSIONS = {
    // ---------- โซฟา / อาร์มแชร์ ----------
    p01: { w: 210, d: 88, h: 82, clearFront: 45, shape: 'sofa', color: '#B9B3A8' }, // โซฟา 3 ที่นั่ง Muji
    p08: { w: 78, d: 82, h: 86, clearFront: 40, shape: 'armchair', color: '#9FAEB5' }, // อาร์มแชร์ Oslo
    p13: { w: 160, d: 90, h: 78, clearFront: 90, shape: 'sofa', color: '#A8A79C' }, // โซฟาเบด Nap — เว้นหน้าเยอะเพราะกางออกได้
    p14: { w: 158, d: 86, h: 80, clearFront: 45, shape: 'sofa', color: '#C4C0B6' }, // โซฟา 2 ที่นั่ง Cloud
    p25: { w: 215, d: 92, h: 80, clearFront: 45, shape: 'sofa', color: '#3E3A36' }, // โซฟาหนัง Noir
    p26: { w: 84, d: 88, h: 92, clearFront: 40, shape: 'armchair', color: '#6B4A3A' }, // อาร์มแชร์หนัง Chester

    // ---------- โต๊ะ ----------
    p02: { w: 110, d: 60, h: 42, clearFront: 30, shape: 'coffee-table', color: '#B08A5E' }, // โต๊ะกาแฟ Nara
    p04: { w: 180, d: 90, h: 75, clearFront: 70, shape: 'dining-table', color: '#8A6440' }, // โต๊ะทานข้าวไม้สัก
    p09: { w: 45, d: 40, h: 55, clearFront: 40, shape: 'side-table', color: '#B08A5E' }, // โต๊ะข้างเตียง Bergen
    p18: { w: 120, d: 60, h: 75, clearFront: 60, shape: 'desk', color: '#C2A277' }, // โต๊ะทำงาน Focus
    p28: { w: 100, d: 100, h: 38, clearFront: 30, shape: 'round-table', color: '#D6D3CC' }, // โต๊ะกลางหินอ่อน Slate

    // ---------- เก้าอี้ / สตูล ----------
    p05: { w: 45, d: 52, h: 88, clearFront: 45, shape: 'dining-chair', color: '#8A6440' }, // เก้าอี้ทานข้าว (ต่อตัว)
    p19: { w: 66, d: 66, h: 112, fw: 70, fd: 70, clearBack: 30, shape: 'office-chair', color: '#4E565B' }, // เก้าอี้ทำงาน Support
    p21: { w: 40, d: 40, h: 72, fw: 44, fd: 44, shape: 'bar-stool', color: '#6B4A3A' }, // สตูลบาร์ (ต่อตัว)
    p29: { w: 48, d: 52, h: 80, clearFront: 45, shape: 'dining-chair', color: '#C2A277' }, // เก้าอี้ไม้ทรงโค้ง Nature

    // ---------- ตู้ / ชั้นวาง ----------
    p03: { w: 80, d: 30, h: 180, clearFront: 35, shape: 'bookshelf', color: '#8C7B68' }, // ชั้นหนังสือ 5 ชั้น Loft
    p06: { w: 80, d: 45, h: 100, clearFront: 55, shape: 'drawer-chest', color: '#8A6440' }, // ตู้ลิ้นชัก 4 ชั้น
    p17: { w: 150, d: 58, h: 200, clearFront: 60, shape: 'wardrobe', color: '#B5AFA4' }, // ตู้เสื้อผ้า 3 บาน Grid
    p20: { w: 110, d: 35, h: 38, clearFront: 30, shape: 'cube-shelf', color: '#C2A277' }, // ชั้นวาง 3 ช่อง Cube
    p30: { w: 70, d: 30, h: 140, clearFront: 35, shape: 'bookshelf', color: '#A57C52' }, // ชั้นหนังสือไม้ 4 ชั้น Canyon

    // ---------- เตียง / ที่นอน ----------
    p07: { w: 193, d: 213, h: 110, clearFront: 60, shape: 'bed', color: '#9AA3AB' }, // เตียง 6 ฟุต Fjord (หัวเตียงสูง)
    p23: { w: 113, d: 203, h: 95, clearFront: 60, shape: 'bed', color: '#B5AFA4' }, // เตียงเดี่ยว 3.5 ฟุต Mini
    p24: { w: 180, d: 200, h: 25, shape: 'mattress', color: '#E8E4DC' }, // ที่นอนพ็อกเก็ตสปริง 6 ฟุต

    // ---------- โคมไฟ ----------
    p10: { w: 45, d: 45, h: 180, fw: 32, fd: 32, shape: 'floor-lamp', color: '#5C5A55' }, // โคมไฟตั้งพื้น Arc
    p11: { w: 28, d: 28, h: 45, shape: 'table-lamp', color: '#D8D3C8' }, // โคมไฟตั้งโต๊ะ Globe
    p12: { w: 40, d: 40, h: 30, place: 'ceiling', shape: 'ceiling-lamp', color: '#D8D3C8' }, // โคมไฟเพดาน Halo
    p27: { w: 50, d: 50, h: 195, fw: 34, fd: 34, shape: 'floor-lamp', color: '#B9975B' }, // โคมไฟตั้งพื้นทองเหลือง Arc
    p31: { w: 45, d: 45, h: 35, place: 'ceiling', shape: 'ceiling-lamp', color: '#C2A277' }, // โคมไฟหวายสาน Nest

    // ---------- ของแต่งบ้าน ----------
    p15: { w: 45, d: 15, h: 45, shape: 'pillow', color: '#C9BFAE' }, // หมอนอิง เซ็ต 4 (ต่อใบ)
    p16: { w: 160, d: 230, h: 1, shape: 'rug', color: '#BFAE95' }, // พรมทอมือ 160x230 — ขนาดอยู่ในชื่อสินค้าอยู่แล้ว
    p22: { w: 70, d: 4, h: 70, place: 'wall', shape: 'round-mirror', color: '#CDD6D9' }, // กระจกกลม Luna
    p32: { w: 60, d: 5, h: 60, place: 'wall', shape: 'round-mirror', color: '#B08A5E' }, // กระจกกลมขอบไม้ Sol
  };

  /** ค่าเริ่มต้นสำหรับสินค้าที่ยังไม่มีในตาราง — วาดเป็นกล่องขนาดกลาง */
  var FALLBACK = { w: 60, d: 60, h: 60, shape: 'box', color: '#B5AFA4' };

  /**
   * คืนขนาดของสินค้าเป็นเมตร พร้อมข้อมูลประกอบ
   * นี่คือจุดเดียวที่แปลง ซม. -> ม. ถ้าเจอค่าเป็น ซม. หลังจากนี้แปลว่าผิด
   */
  function dimsFor(productId) {
    var raw = DIMENSIONS[productId];
    var estimated = !raw;
    var d = raw || FALLBACK;
    var cm = function (v) { return (v || 0) / 100; };
    return {
      productId: productId,
      size: { w: cm(d.w), d: cm(d.d), h: cm(d.h) },
      footprint: { w: cm(d.fw || d.w), d: cm(d.fd || d.d) },
      clearance: { front: cm(d.clearFront), back: cm(d.clearBack) },
      shape: d.shape || 'box',
      place: d.place || 'floor',
      color: d.color || FALLBACK.color,
      // ทั้งหมดยังเป็นค่าประมาณ ยังไม่มีตัวไหนวัดจากของจริง
      dimSource: 'estimated',
      dimVerified: false,
      isFallback: estimated,
    };
  }

  function hasDims(productId) {
    return Object.prototype.hasOwnProperty.call(DIMENSIONS, productId);
  }

  window.Paopee = window.Paopee || {};
  window.Paopee.dimensions = {
    table: DIMENSIONS,
    dimsFor: dimsFor,
    hasDims: hasDims,
    count: Object.keys(DIMENSIONS).length,
  };
})();
