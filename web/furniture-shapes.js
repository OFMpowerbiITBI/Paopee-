/**
 * รูปทรงเฟอร์นิเจอร์แบบพารามิเตอร์ สำหรับ Paopee
 * ==========================================================================
 *
 * ประกอบสินค้าขึ้นจากกล่องและทรงกระบอก โดยคำนวณทุกชิ้นจากขนาดจริงของสินค้า
 *
 * ทำไมไม่ใช้กล่องทึบใบเดียว: มันถูกต้องตามขนาดก็จริง แต่ดูเป็นลังไม้
 * ลูกค้าแยกไม่ออกว่าอันไหนโซฟาอันไหนตู้ ส่วนโมเดล 3 มิติจริงก็ต้องมีไฟล์ต่อ SKU
 * วิธีนี้อยู่ตรงกลาง — ดูออกว่าเป็นเฟอร์นิเจอร์ ไม่ต้องมีไฟล์ และขนาดตรงข้อมูล 100%
 *
 * กติกาที่ห้ามผิด: ผลรวมของทุกชิ้นต้องไม่เกินขนาดที่ประกาศไว้
 * สวยแค่ไหนก็ไร้ค่าถ้ารูปทรงเลิกตรงกับตัวเลขที่ใช้คำนวณพื้นที่
 *
 * หน่วยเป็นเมตร จุดกำเนิดอยู่กลางฐานระดับพื้น ชิ้นที่ y = 0 จึงวางแตะพื้นพอดี
 * โทนสี  main = สีหลัก · dark = ขา/โครง · light = เบาะ/หน้าบาน · glass = กระจก
 */
(function () {
  'use strict';

  function box(pos, size, tone, rotY) {
    return { kind: 'box', pos: pos, size: size, tone: tone || 'main', rotY: rotY || 0 };
  }
  function cyl(pos, radius, height, tone, axis) {
    return {
      kind: 'cyl', pos: pos, radius: radius, height: height,
      tone: tone || 'dark', axis: axis || 'y',
    };
  }

  /** ขาสี่ต้น + หน้าโต๊ะ ใช้ร่วมกันทุกแบบที่เป็นโต๊ะ */
  function tableParts(w, d, h, topT, legT) {
    topT = topT || 0.04;
    legT = legT || 0.06;
    var legH = h - topT;
    var inset = Math.min(0.07, w / 6, d / 6);
    var lx = w / 2 - inset - legT / 2;
    var lz = d / 2 - inset - legT / 2;
    return [
      box([0, h - topT / 2, 0], [w, topT, d], 'main'),
      box([-lx, legH / 2, -lz], [legT, legH, legT], 'dark'),
      box([lx, legH / 2, -lz], [legT, legH, legT], 'dark'),
      box([-lx, legH / 2, lz], [legT, legH, legT], 'dark'),
      box([lx, legH / 2, lz], [legT, legH, legT], 'dark'),
    ];
  }

  /** ตัวตู้ + หน้าบานเรียงตามแนวตั้ง ใช้กับลิ้นชักและตู้ */
  function drawerFronts(w, d, h, count, gap) {
    gap = gap || 0.012;
    var parts = [];
    var slot = (h - gap * (count + 1)) / count;
    for (var i = 0; i < count; i++) {
      var y = gap + slot / 2 + i * (slot + gap);
      // หน้าบานและมือจับฝังอยู่ในความลึกที่ประกาศไว้ ไม่ยื่นออกมา
      parts.push(box([0, y, d / 2 - 0.012], [w - gap * 2, slot, 0.018], 'light'));
      parts.push(box([0, y, d / 2 - 0.006], [Math.min(w * 0.3, 0.2), 0.016, 0.012], 'dark'));
    }
    return parts;
  }

  /** โซฟาและอาร์มแชร์ต่างกันแค่จำนวนที่นั่ง จึงใช้ตัวสร้างเดียวกัน */
  function seatingParts(w, d, h, seats) {
    var seatH = h * 0.46;
    var armW = Math.min(0.17, w * 0.13);
    var backT = Math.min(0.18, d * 0.22);
    var parts = [
      // ฐานและขา
      box([0, 0.06, 0], [w, 0.12, d], 'dark'),
      box([0, seatH * 0.62, 0.01], [w, seatH * 0.86, d * 0.94], 'main'),
      // พนักพิง
      box([0, seatH + (h - seatH) / 2, -d / 2 + backT / 2], [w, h - seatH, backT], 'main'),
      // ที่วางแขน
      box([-w / 2 + armW / 2, seatH + 0.09, 0.02], [armW, 0.26, d * 0.92], 'main'),
      box([w / 2 - armW / 2, seatH + 0.09, 0.02], [armW, 0.26, d * 0.92], 'main'),
    ];
    // เบาะรองนั่งแยกใบ ทำให้นับที่นั่งได้ด้วยตา
    var innerW = w - armW * 2;
    var cushion = (innerW - 0.02 * (seats + 1)) / seats;
    for (var i = 0; i < seats; i++) {
      var x = -innerW / 2 + 0.02 + cushion / 2 + i * (cushion + 0.02);
      parts.push(box([x, seatH + 0.05, 0.04], [cushion, 0.1, d * 0.72], 'light'));
    }
    return parts;
  }

  var BUILDERS = {
    // ---------- ที่นั่ง ----------
    sofa: function (s) {
      var seats = Math.max(2, Math.round(s.w / 0.72));
      return seatingParts(s.w, s.d, s.h, seats);
    },
    armchair: function (s) { return seatingParts(s.w, s.d, s.h, 1); },

    'dining-chair': function (s) {
      var w = s.w, d = s.d, h = s.h;
      var seatY = h * 0.5;
      var legT = 0.035;
      var lx = w / 2 - legT;
      var lz = d / 2 - legT;
      return [
        box([0, seatY, 0.01], [w * 0.94, 0.06, d * 0.9], 'light'),
        box([0, seatY + (h - seatY) / 2, -d / 2 + 0.04], [w * 0.86, h - seatY, 0.06], 'main'),
        box([-lx, seatY / 2, -lz], [legT, seatY, legT], 'dark'),
        box([lx, seatY / 2, -lz], [legT, seatY, legT], 'dark'),
        box([-lx, seatY / 2, lz], [legT, seatY, legT], 'dark'),
        box([lx, seatY / 2, lz], [legT, seatY, legT], 'dark'),
      ];
    },

    'office-chair': function (s) {
      var w = s.w, d = s.d, h = s.h;
      var seatY = h * 0.4;
      var seatW = w * 0.82;
      var parts = [
        box([0, seatY, 0.02], [seatW, 0.09, d * 0.8], 'light'),
        box([0, seatY + (h - seatY) / 2, -d / 2 + 0.07], [seatW * 0.9, h - seatY, 0.07], 'main'),
        cyl([0, seatY / 2, 0], 0.035, seatY, 'dark'),
      ];
      // ขาแฉก 5 แฉก คือจุดที่ทำให้ดูออกทันทีว่าเป็นเก้าอี้สำนักงาน
      var span = s.footprint.w / 2 - 0.03;
      for (var i = 0; i < 5; i++) {
        var a = (i / 5) * Math.PI * 2;
        parts.push(box(
          [Math.sin(a) * span * 0.55, 0.045, Math.cos(a) * span * 0.55],
          [0.05, 0.03, span], 'dark', a
        ));
        parts.push(cyl(
          [Math.sin(a) * span, 0.025, Math.cos(a) * span], 0.025, 0.02, 'dark', 'z'
        ));
      }
      var ax = seatW / 2 + 0.01;
      [-1, 1].forEach(function (sx) {
        parts.push(box([sx * ax, seatY + 0.11, 0.03], [0.05, 0.19, 0.05], 'dark'));
        parts.push(box([sx * ax, seatY + 0.21, 0.05], [0.06, 0.03, 0.2], 'light'));
      });
      return parts;
    },

    'bar-stool': function (s) {
      var w = s.w, h = s.h;
      var seatT = 0.07;
      return [
        cyl([0, h - seatT / 2, 0], w / 2, seatT, 'light'),
        cyl([0, (h - seatT) / 2, 0], 0.035, h - seatT, 'dark'),
        cyl([0, 0.02, 0], s.footprint.w / 2 * 0.9, 0.04, 'dark'),
        cyl([0, h * 0.28, 0], w / 2 * 0.62, 0.02, 'dark'),
      ];
    },

    // ---------- โต๊ะ ----------
    desk: function (s) { return tableParts(s.w, s.d, s.h); },
    'dining-table': function (s) { return tableParts(s.w, s.d, s.h, 0.05, 0.08); },
    'coffee-table': function (s) {
      var parts = tableParts(s.w, s.d, s.h, 0.04, 0.05);
      // ชั้นวางด้านล่าง ตามที่รายละเอียดสินค้าระบุ
      parts.push(box([0, s.h * 0.28, 0], [s.w - 0.16, 0.025, s.d - 0.12], 'main'));
      return parts;
    },
    'side-table': function (s) {
      var parts = tableParts(s.w, s.d, s.h, 0.035, 0.04);
      parts.push(box([0, s.h * 0.3, 0], [s.w - 0.1, 0.02, s.d - 0.08], 'main'));
      return parts;
    },
    'round-table': function (s) {
      var topT = 0.05;
      var r = s.w / 2;
      return [
        cyl([0, s.h - topT / 2, 0], r, topT, 'main'),
        cyl([0, (s.h - topT) / 2, 0], 0.07, s.h - topT, 'dark'),
        cyl([0, 0.02, 0], r * 0.55, 0.04, 'dark'),
      ];
    },

    // ---------- ตู้และชั้นวาง ----------
    bookshelf: function (s) {
      var w = s.w, d = s.d, h = s.h;
      var tiers = Math.max(3, Math.min(6, Math.round(h / 0.36)));
      var side = 0.022;
      var parts = [
        box([-w / 2 + side / 2, h / 2, 0], [side, h, d], 'dark'),
        box([w / 2 - side / 2, h / 2, 0], [side, h, d], 'dark'),
        box([0, h / 2, -d / 2 + 0.008], [w - side * 2, h, 0.014], 'light'),
      ];
      for (var i = 0; i < tiers; i++) {
        var y = i === 0 ? 0.02 : (h - 0.05) * (i / (tiers - 1)) + 0.02;
        parts.push(box([0, y, 0], [w - side * 2, 0.026, d], 'main'));
      }
      parts.push(box([0, h - 0.013, 0], [w - side * 2, 0.026, d], 'main'));
      return parts;
    },

    'cube-shelf': function (s) {
      var w = s.w, d = s.d, h = s.h;
      var cubes = Math.max(2, Math.round(w / (h * 0.95)));
      var t = 0.022;
      var parts = [
        box([0, t / 2, 0], [w, t, d], 'main'),
        box([0, h - t / 2, 0], [w, t, d], 'main'),
        box([0, h / 2, -d / 2 + 0.007], [w, h, 0.012], 'light'),
      ];
      for (var i = 0; i <= cubes; i++) {
        var x = -w / 2 + (w / cubes) * i;
        parts.push(box([Math.max(-w / 2 + t / 2, Math.min(w / 2 - t / 2, x)), h / 2, 0], [t, h, d], 'dark'));
      }
      return parts;
    },

    'drawer-chest': function (s) {
      var drawers = Math.max(2, Math.min(5, Math.round(s.h / 0.26)));
      return [box([0, s.h / 2, -0.008], [s.w, s.h, s.d - 0.016], 'main')]
        .concat(drawerFronts(s.w, s.d, s.h, drawers));
    },

    wardrobe: function (s) {
      var w = s.w, d = s.d, h = s.h;
      var doors = Math.max(2, Math.round(w / 0.55));
      var gap = 0.014;
      var parts = [box([0, h / 2, -0.008], [w, h, d - 0.016], 'main')];
      var leaf = (w - gap * (doors + 1)) / doors;
      for (var i = 0; i < doors; i++) {
        var x = -w / 2 + gap + leaf / 2 + i * (leaf + gap);
        parts.push(box([x, h / 2, d / 2 - 0.013], [leaf, h - gap * 2, 0.018], 'light'));
        parts.push(box([x + leaf * 0.36, h * 0.48, d / 2 - 0.006], [0.016, 0.14, 0.012], 'dark'));
      }
      return parts;
    },

    // ---------- เตียง ----------
    bed: function (s) {
      var w = s.w, d = s.d, h = s.h;
      var mattressH = 0.28;
      var frameH = 0.24;
      var headT = Math.min(0.1, d * 0.06);
      return [
        // โครงเตียง
        box([0, frameH / 2, headT / 2], [w, frameH, d - headT], 'dark'),
        // ที่นอน
        box([0, frameH + mattressH / 2, headT / 2], [w - 0.04, mattressH, d - headT - 0.04], 'light'),
        // หัวเตียงบุผ้า สูงถึงยอดตามที่ประกาศไว้
        box([0, h / 2, -d / 2 + headT / 2], [w, h, headT], 'main'),
        // หมอนสองใบ ทำให้ดูออกทันทีว่าหันหัวไปทางไหน
        box([-w * 0.23, frameH + mattressH + 0.05, -d / 2 + headT + 0.24], [w * 0.4, 0.1, 0.34], 'light'),
        box([w * 0.23, frameH + mattressH + 0.05, -d / 2 + headT + 0.24], [w * 0.4, 0.1, 0.34], 'light'),
      ];
    },

    mattress: function (s) {
      return [
        box([0, s.h / 2, 0], [s.w, s.h, s.d], 'light'),
        box([0, s.h * 0.5, 0], [s.w - 0.06, s.h * 0.5, s.d - 0.06], 'main'),
      ];
    },

    // ---------- โคมไฟ ----------
    'floor-lamp': function (s) {
      var h = s.h;
      var shadeR = s.w / 2;
      var baseR = s.footprint.w / 2;
      return [
        cyl([0, 0.02, 0], baseR, 0.04, 'dark'),
        cyl([0, (h - 0.3) / 2, 0], 0.02, h - 0.3, 'dark'),
        cyl([0, h - 0.15, 0], shadeR, 0.3, 'light'),
      ];
    },

    'table-lamp': function (s) {
      var h = s.h;
      return [
        cyl([0, 0.015, 0], s.w / 2 * 0.6, 0.03, 'dark'),
        cyl([0, h * 0.4, 0], 0.018, h * 0.7, 'dark'),
        cyl([0, h - h * 0.22, 0], s.w / 2, h * 0.44, 'light'),
      ];
    },

    'ceiling-lamp': function (s) {
      // ห้อยจากเพดาน จุดกำเนิดยังอยู่ที่พื้นเพื่อให้ระบบวางเหมือนกันหมด
      // roomsim จะยกขึ้นไปเองตามความสูงผนัง
      return [
        cyl([0, s.h - s.h * 0.35, 0], s.w / 2, s.h * 0.7, 'light'),
        cyl([0, s.h - 0.02, 0], 0.012, 0.04, 'dark'),
      ];
    },

    // ---------- ของแต่งบ้าน ----------
    rug: function (s) {
      // พรมแบนราบ ยกขึ้นนิดเดียวไม่ให้ซ้อนกับพื้นจนกะพริบ
      return [box([0, Math.max(s.h, 0.008) / 2, 0], [s.w, Math.max(s.h, 0.008), s.d], 'main')];
    },

    pillow: function (s) {
      // แผ่นในเยื้องมาข้างหน้าเล็กน้อยไม่ให้ผิวซ้อนกันจนกะพริบ
      // แต่ต้องยังอยู่ในความลึกที่ประกาศไว้พอดี ไม่ยื่นเกิน
      return [
        box([0, s.h / 2, 0], [s.w, s.h, s.d], 'main'),
        box([0, s.h / 2, 0.002], [s.w - 0.06, s.h - 0.06, s.d - 0.004], 'light'),
      ];
    },

    'round-mirror': function (s) {
      return [
        cyl([0, s.h / 2, 0], s.w / 2, Math.max(s.d, 0.03), 'main', 'z'),
        cyl([0, s.h / 2, 0.004], s.w / 2 - 0.035, Math.max(s.d, 0.03) * 0.6, 'glass', 'z'),
      ];
    },

    box: function (s) { return [box([0, s.h / 2, 0], [s.w, s.h, s.d], 'main')]; },
  };

  /** สร้างรายการชิ้นส่วนจากข้อมูลขนาดของสินค้า */
  function partsFor(dims) {
    var builder = BUILDERS[dims.shape] || BUILDERS.box;
    var s = {
      w: dims.size.w, d: dims.size.d, h: dims.size.h,
      footprint: dims.footprint,
    };
    return builder(s);
  }

  /** กรอบรวมของทุกชิ้น ใช้ตรวจว่ารูปทรงยังตรงกับขนาดที่ประกาศไว้ */
  function partsBounds(parts) {
    var b = {
      minX: Infinity, maxX: -Infinity,
      minY: Infinity, maxY: -Infinity,
      minZ: Infinity, maxZ: -Infinity,
    };
    parts.forEach(function (p) {
      var hx, hy, hz;
      if (p.kind === 'box') {
        var c = Math.abs(Math.cos(p.rotY || 0));
        var sn = Math.abs(Math.sin(p.rotY || 0));
        hx = (p.size[0] * c + p.size[2] * sn) / 2;
        hy = p.size[1] / 2;
        hz = (p.size[0] * sn + p.size[2] * c) / 2;
      } else if (p.axis === 'z') {
        hx = p.radius; hy = p.radius; hz = p.height / 2;
      } else {
        hx = p.radius; hy = p.height / 2; hz = p.radius;
      }
      b.minX = Math.min(b.minX, p.pos[0] - hx); b.maxX = Math.max(b.maxX, p.pos[0] + hx);
      b.minY = Math.min(b.minY, p.pos[1] - hy); b.maxY = Math.max(b.maxY, p.pos[1] + hy);
      b.minZ = Math.min(b.minZ, p.pos[2] - hz); b.maxZ = Math.max(b.maxZ, p.pos[2] + hz);
    });
    return b;
  }

  window.Paopee = window.Paopee || {};
  window.Paopee.shapes = {
    partsFor: partsFor,
    partsBounds: partsBounds,
    builders: Object.keys(BUILDERS),
  };
})();
