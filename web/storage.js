/* =====================================================================
 * Paopee — storage.js  (storage seam: adapter สลับได้ + createState)
 * โหลดหลัง data.js, ก่อน app.js:
 *   <script src="data.js"></script><script src="storage.js"></script><script src="app.js"></script>
 *
 * แยก "ที่เก็บข้อมูล" (adapter) ออกจาก "ตรรกะ state" (createState)
 * เพื่อให้ call site (ทุกหน้า) ไม่ต้องรู้ว่าข้อมูลอยู่ที่ไหน:
 *
 *   StorageAdapter — key→value store (sync). ปัจจุบัน localStorage; เทสใช้ in-memory
 *     get(key)      -> value | null          (parse JSON ในตัว)
 *     set(key, v)   -> void                  (stringify JSON ในตัว)
 *     remove(key)   -> void
 *     clear()       -> void                  (ลบเฉพาะ key ที่ adapter นี้เป็นเจ้าของ)
 *
 *   createState(adapter, { data, seed = true }) -> state
 *     คืน object หน้าตาเดิมของ Paopee.state (sync ทั้งหมด) โดยเก็บ:
 *       - per-user scope  key + '__' + uid()   (สลับ user แล้วไม่เห็นของคนก่อน)
 *       - seed mock ครั้งแรกจาก data (gate ด้วย flag 'seeded4'), เขียนผ่าน adapter
 *
 * ─────────────────────────────────────────────────────────────────────
 * NOTE ถึงทีม backend (เฟส Supabase):
 *   seam นี้ตั้งใจทำเป็น "sync" เพราะเฟสนี้เน้น UX/UI + feature + เทส local
 *   Supabase เป็น network = async → ตอนต่อจริงให้ทำเพิ่ม:
 *     1) เขียน supabaseAdapter ที่ interface เป็น async (get/set/remove คืน Promise)
 *        โดยแปลง key → table ข้างในตัว adapter เอง (เช่น 'cart__u1' → rows ใน cart_items ของ user u1)
 *     2) ปรับ createState เป็นโมเดล "hydrate-then-sync": ready() โหลด snapshot ครั้งเดียว
 *        ตอนเปิดหน้า → reads คง sync จาก snapshot / writes อัปเดต snapshot + persist async
 *        (write คืน Promise ที่ await ได้ เพื่อ path วิกฤตอย่าง checkout→receipt)
 *     3) gate การ render ของทุกหน้าไว้หลัง Paopee.ready(fn)
 *   ดีไซน์นี้ grill ไว้แล้ว — ทำตอนมี Supabase จริงจะได้ churn คุ้มค่า
 * ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof window !== 'undefined') { window.Paopee = window.Paopee || {}; window.Paopee.storage = api; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
}(this, function () {
  'use strict';

  /* ---------------- adapters ---------------- */

  // localStorage: prefix กัน key ชนกับแอปอื่นบน origin เดียวกัน
  function localStorageAdapter(prefix) {
    var LS = window.localStorage;
    var p = prefix || '';
    return {
      get: function (key) {
        try { var v = LS.getItem(p + key); return v == null ? null : JSON.parse(v); }
        catch (e) { return null; }
      },
      set: function (key, value) { LS.setItem(p + key, JSON.stringify(value)); },
      remove: function (key) { LS.removeItem(p + key); },
      clear: function () {
        // ลบเฉพาะ key ของ prefix นี้ (ไม่แตะของแอปอื่น)
        Object.keys(LS).forEach(function (k) { if (k.indexOf(p) === 0) LS.removeItem(k); });
      }
    };
  }

  // in-memory: สำหรับเทส (ไม่เลอะ localStorage) — JSON round-trip ให้พฤติกรรมตรงกับ localStorage
  function memoryAdapter() {
    var store = {};
    return {
      get: function (key) {
        var v = store[key];
        return v == null ? null : JSON.parse(v);
      },
      set: function (key, value) { store[key] = JSON.stringify(value); },
      remove: function (key) { delete store[key]; },
      clear: function () { Object.keys(store).forEach(function (k) { delete store[k]; }); }
    };
  }

  /* ---------------- state (domain logic เหนือ adapter) ---------------- */

  function createState(adapter, opts) {
    opts = opts || {};
    var data = opts.data || {};
    var doSeed = opts.seed !== false;

    // fallback อยู่ที่ชั้น state (adapter คืน null เมื่อไม่มี)
    function read(k, fb) { var v = adapter.get(k); return v == null ? fb : v; }
    function write(k, v) { adapter.set(k, v); }

    // ---- per-user scope ----
    // ข้อมูลช้อปปิ้ง (cart, vouchers, follows, orders, addresses) ผูกกับ user ที่ล็อกอิน
    // ไม่งั้นสมัคร/สลับบัญชีแล้วจะเห็นตะกร้า/โค้ดของคนก่อนค้างอยู่
    function uid() { var u = read('user', null); return (u && u.id) || 'guest'; }
    function readU(k, fb) { return read(k + '__' + uid(), fb); }
    function writeU(k, v) { write(k + '__' + uid(), v); }

    // seed ครั้งแรกจาก mock data (prototype — เพื่อให้มีของให้ดูเลย)
    // 'seeded4' = flag กัน re-seed; bump เมื่อ mock/โครง storage เปลี่ยน
    // mock ทั้งหมดเป็นของ u1 (demo) → เขียนเข้า scope ของ u1 เท่านั้น
    // user ที่สมัครใหม่จะอ่าน scope ตัวเอง (ว่าง) ไม่เห็นของ demo ค้าง
    function seed() {
      if (adapter.get('seeded4')) return;
      var cart = (data.cart_items || []).map(function (c) {
        return { productId: c.productId, variantId: c.variantId, qty: c.qty, selected: c.isSelected !== false };
      });
      write('cart__u1', cart);
      write('collectedVouchers__u1', (data.user_vouchers || []).map(function (u) { return u.voucherId; }));
      write('follows__u1', (data.follows || []).map(function (f) { return f.sellerId; }));
      write('orders__u1', data.orders || []);
      write('reviews', data.reviews || []);       // reviews = แคตตาล็อกรีวิวสาธารณะ (global)
      write('addresses__u1', data.addresses || []); // ที่อยู่จัดส่ง = per-user (mock เป็นของ u1)
      adapter.set('seeded4', 1);
    }
    if (doSeed) seed();

    var state = {
      getUser: function () { return read('user', null); },
      setUser: function (u) { write('user', u); },
      logout: function () { adapter.remove('user'); },
      isLoggedIn: function () { return !!read('user', null); },

      getCart: function () { return readU('cart', []); },
      setCart: function (c) { writeU('cart', c); },
      cartCount: function () { return state.getCart().reduce(function (n, i) { return n + i.qty; }, 0); },
      addToCart: function (productId, variantId, qty) {
        var cart = state.getCart();
        var hit = cart.find(function (i) { return i.productId === productId && i.variantId === variantId; });
        if (hit) hit.qty += (qty || 1);
        else cart.push({ productId: productId, variantId: variantId, qty: qty || 1, selected: true });
        state.setCart(cart);
        return state.cartCount();
      },

      getCollectedVouchers: function () { return readU('collectedVouchers', []); },
      collectVoucher: function (vid) { var v = state.getCollectedVouchers(); if (v.indexOf(vid) < 0) { v.push(vid); writeU('collectedVouchers', v); } },

      getFollows: function () { return readU('follows', []); },
      isFollowing: function (sid) { return state.getFollows().indexOf(sid) >= 0; },
      toggleFollow: function (sid) {
        var f = state.getFollows(); var i = f.indexOf(sid);
        if (i >= 0) f.splice(i, 1); else f.push(sid);
        writeU('follows', f); return i < 0;
      },

      getOrders: function () { return readU('orders', []); },
      setOrders: function (o) { writeU('orders', o); },
      getReviews: function () { return read('reviews', []); },
      getAddresses: function () { return readU('addresses', []); },
      setAddresses: function (a) { writeU('addresses', a); }
    };

    return state;
  }

  return {
    localStorageAdapter: localStorageAdapter,
    memoryAdapter: memoryAdapter,
    createState: createState
  };
}));
