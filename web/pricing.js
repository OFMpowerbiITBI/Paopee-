/* =====================================================================
 * Paopee — pricing.js  (deep module: กติกาคิดเงินทั้งบิล — single source of truth)
 *
 * pure function ไม่แตะ window / DOM / localStorage / PaopeeData
 *   priceCart(rows, vouchers, config?) -> breakdown
 *
 *   rows      = [{ price, qty, sellerId }]                         // page resolve cart→rows มาก่อน
 *   vouchers  = { platform?, shipping?, seller?: { [sellerId]: v } } // voucher ที่ผู้ใช้เลือก
 *   config    = { freeShipMin = 2000, shipFee = 40 }              // มี default, override ได้ (เผื่อ Supabase)
 *
 *   breakdown = {                                                  // = snapshot ที่เก็บลง order (ชื่อฟิลด์ตรงกับที่ receipt/order เก็บอยู่แล้ว)
 *     subtotal, shippingTotal,
 *     platformDiscount, shippingDiscount, sellerDiscount, discountTotal,
 *     grandTotal,                                                  // ปัดเศษ + clamp ≥ 0 ในตัวหมด
 *     groups: [{ sellerId, sub, ship, sellerDiscount }]
 *   }
 *
 * voucher object: { discountKind: '%' | อื่น(=จำนวนเงิน), discountValue, maxDiscount?, minSpend? }
 * ===================================================================== */
(function (root, factory) {
  var api = factory();
  // browser: แนบเข้า namespace Paopee
  if (typeof window !== 'undefined') { window.Paopee = window.Paopee || {}; window.Paopee.pricing = api; }
  // node (เฟส Supabase/build ค่อยใช้ node:test): export ได้เลย
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
}(this, function () {
  'use strict';

  var DEFAULTS = { freeShipMin: 2000, shipFee: 40 };

  // ส่วนลดจาก voucher หนึ่งใบ เทียบกับ base — รวม eligibility (minSpend), cap (maxDiscount), cap เพิ่ม, ปัดเศษ
  function voucherDiscount(v, base, cap) {
    if (!v) return 0;
    if (base < (v.minSpend || 0)) return 0;                 // ไม่ถึงขั้นต่ำ → ไม่ลด
    var raw = v.discountKind === '%' ? base * v.discountValue / 100 : v.discountValue;
    if (v.maxDiscount != null) raw = Math.min(raw, v.maxDiscount);
    if (cap != null) raw = Math.min(raw, cap);
    return Math.round(Math.max(0, raw));
  }

  function priceCart(rows, vouchers, config) {
    rows = rows || [];
    vouchers = vouchers || {};
    var cfg = { freeShipMin: DEFAULTS.freeShipMin, shipFee: DEFAULTS.shipFee };
    if (config) {
      if (config.freeShipMin != null) cfg.freeShipMin = config.freeShipMin;
      if (config.shipFee != null) cfg.shipFee = config.shipFee;
    }
    var sellerV = vouchers.seller || {};

    // ---- จัดกลุ่มตามร้าน + subtotal/ค่าส่งรายร้าน ----
    var order = [], map = {};
    rows.forEach(function (r) {
      var sid = r.sellerId;
      if (!map[sid]) { map[sid] = { sellerId: sid, sub: 0, ship: 0, sellerDiscount: 0 }; order.push(map[sid]); }
      map[sid].sub += (r.price || 0) * (r.qty || 0);
    });
    var subtotal = 0, shippingTotal = 0, sellerDiscount = 0;
    order.forEach(function (g) {
      g.ship = g.sub >= cfg.freeShipMin ? 0 : cfg.shipFee;
      g.sellerDiscount = voucherDiscount(sellerV[g.sellerId], g.sub);
      subtotal += g.sub;
      shippingTotal += g.ship;
      sellerDiscount += g.sellerDiscount;
    });

    // ---- ส่วนลดทั้งบิล / ค่าส่ง (base = subtotal; ส่วนลดค่าส่ง cap ที่ shippingTotal) ----
    var platformDiscount = voucherDiscount(vouchers.platform, subtotal);
    var shippingDiscount = voucherDiscount(vouchers.shipping, subtotal, shippingTotal);
    var discountTotal = platformDiscount + shippingDiscount + sellerDiscount;
    var grandTotal = Math.max(0, subtotal + shippingTotal - discountTotal);

    return {
      subtotal: subtotal,
      shippingTotal: shippingTotal,
      platformDiscount: platformDiscount,
      shippingDiscount: shippingDiscount,
      sellerDiscount: sellerDiscount,
      discountTotal: discountTotal,
      grandTotal: grandTotal,
      groups: order
    };
  }

  return { priceCart: priceCart, voucherDiscount: voucherDiscount, DEFAULTS: DEFAULTS };
}));
