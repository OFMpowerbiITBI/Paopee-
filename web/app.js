/* =====================================================================
 * Paopee — app.js  (helper ร่วมทุกหน้า)
 * ลำดับโหลด:  data.js → storage.js → app.js  (storage.js ต้องมาก่อน app.js)
 * ให้ทุกหน้า:
 *   - Paopee.fmtBaht(n)        format ราคา "฿18,900"
 *   - Paopee.data.*            ตัวช่วยดึงข้อมูลจาก window.PaopeeData
 *   - Paopee.state.*           อ่าน/เขียน state ใน localStorage (user, cart, ...)
 *   - Paopee.productCard(p)    HTML การ์ดสินค้า reuse ได้ทุกหน้า
 *   - แทรก header/footer อัตโนมัติจาก <div id="app-header"> / <div id="app-footer">
 *   - ปุ่มแชทลอย (chatbot) โผล่ทุกหน้า
 * ===================================================================== */
(function () {
  'use strict';
  var D = window.PaopeeData || {};
  var KEY = 'paopee_v1_';

  /* ---------------- utils ---------------- */
  function fmtBaht(n) { return '฿' + Number(n || 0).toLocaleString('th-TH'); }
  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function stars(avg) {
    var full = Math.round(avg || 0);
    return '★★★★★☆☆☆☆☆'.slice(5 - full, 10 - full);
  }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ---------------- real product photos (Unsplash, License ฟรี/hotlink ได้) ----------------
   * เก็บเฉพาะ token ของรูป → ประกอบเป็น URL ตอนใช้ (ขนาด 600x450 crop)
   * ถ้ารูปโหลดไม่ได้ (เช่น CSP บล็อกใน Artifacts / ออฟไลน์) img จะ fallback กลับ SVG อัตโนมัติ */
  var UNS = 'https://images.unsplash.com/photo-';
  var UNS_Q = '?w=600&h=450&fit=crop&q=80';
  var productPhotos = {
    p01: '1555041469-a586c61ea9bc', // โซฟา 3 ที่นั่ง
    p02: '1542372147193-a7aca54189cd', // โต๊ะกาแฟ
    p03: '1521587760476-6c12a4b040da', // ชั้นวางหนังสือ
    p04: '1487015307662-6ce6210680f1', // โต๊ะทานข้าวไม้
    p05: '1598300042247-d088f8ab3a91', // เก้าอี้ทานข้าว
    p06: '1698953704644-6fb636c6389d', // ตู้ลิ้นชัก
    p07: '1635594202056-9ea3b497e5c0', // เตียง 6 ฟุต
    p08: '1580480055273-228ff5388ef8', // อาร์มแชร์
    p09: '1600623050499-84929aad17c9', // โต๊ะข้างเตียง
    p10: '1507473885765-e6ed057f782c', // โคมไฟตั้งพื้น
    p11: '1517991104123-1d56a6e81ed9', // โคมไฟตั้งโต๊ะ
    p12: '1565814329452-e1efa11c5b89', // โคมไฟเพดาน
    p13: '1615800002234-05c4d488696c', // โซฟาเบด
    p14: '1631510083755-11ecb5172d81', // โซฟา 2 ที่นั่ง
    p15: '1629949009765-40fc74c9ec21', // หมอนอิง
    p16: '1652634213812-f0deeb1de78e', // พรม
    p17: '1672137233327-37b0c1049e77', // ตู้เสื้อผ้า
    p18: '1499750310107-5fef28a66643', // โต๊ะทำงาน
    p19: '1579487785973-74d2ca7abdd5', // เก้าอี้ทำงาน
    p20: '1719310469053-8c5c0c6803d3', // ชั้นวางของ
    p21: '1583227061267-8428fb76fbfd', // สตูลบาร์
    p22: '1612392549386-b6969764af6f', // กระจก
    p23: '1560184897-502a475f7a0d', // เตียงเดี่ยว
    p24: '1506720186575-11354d325017', // ที่นอน
    // ---- s7 Atelier Noir ----
    p25: '1573866926487-a1865558a9cf', // โซฟาหนัง Chesterfield
    p26: '1575806980151-1078f5578718', // อาร์มแชร์หนัง
    p27: '1759647020559-2f91a4290ae4', // โคมไฟตั้งพื้น
    p28: '1643558544531-bff73bbffc28', // โต๊ะกลางหินอ่อน
    // ---- s8 Baan Rattan ----
    p29: '1603376728541-6e1906a300e6', // เก้าอี้ไม้โค้ง
    p30: '1588111948296-83a8e036e004', // ชั้นวางหนังสือไม้
    p31: '1578678809569-1a8ead9cb802', // โคมไฟเพดานหวาย
    p32: '1619378396304-7ef156537d7e'  // กระจกกลมขอบไม้
  };

  /* ---------------- data accessors ---------------- */
  var data = {
    products: D.products || [],
    sellers: D.sellers || [],
    productById: function (id) { return (D.products || []).find(function (p) { return p.id === id; }); },
    sellerById: function (id) { return (D.sellers || []).find(function (s) { return s.id === id; }); },
    categoryById: function (id) { return (D.categories || []).find(function (c) { return c.id === id; }); },
    variantById: function (p, vid) { return (p.variants || []).find(function (v) { return v.id === vid; }); },
    primaryImage: function (p) {
      if (!p || !p.images || !p.images.length) return '';
      var pri = p.images.find(function (i) { return i.isPrimary; });
      return (pri || p.images[0]).svgData;
    },
    // opts เอาไว้ขอรูปความละเอียดสูงกว่าค่าเริ่มต้น (เช่นหน้า AR ที่ขยายรูปนี้เป็นป้ายภาพขนาดจริง
    // 600x450 เดิมพอสำหรับ thumbnail แต่ขยายใหญ่แล้วเบลอทันที) ไม่ใส่ opts ก็ได้พฤติกรรมเดิมทุกที่ที่เรียกอยู่แล้ว
    photoUrl: function (p, opts) {
      var t = p && productPhotos[p.id];
      if (!t) return '';
      if (!opts) return UNS + t + UNS_Q;
      var w = opts.w || 600, h = opts.h || 450, q = opts.q || 80;
      return UNS + t + '?w=' + w + '&h=' + h + '&fit=crop&q=' + q;
    },
    /**
     * ภาพสำรองที่วาดจากขนาดจริงของสินค้า (tools/make-product-thumbs.py)
     *
     * เดิมรูปจาก Unsplash พังแล้วตกไป SVG สี่เหลี่ยมสีกรมท่าใส่ชื่อสินค้า
     * ซึ่งดูเหมือนเว็บเสีย ภาพเรนเดอร์อย่างน้อยเป็นรูปทรงของสินค้าตัวนั้นจริง
     * และไม่ต้องพึ่งอินเทอร์เน็ตภายนอก
     */
    renderUrl: function (p) { return p ? 'images/' + p.id + '.jpg' : ''; },
    reviewsOf: function (pid) { return (D.reviews || []).filter(function (r) { return r.productId === pid; }); },
    productsOfSeller: function (sid) { return (D.products || []).filter(function (p) { return p.sellerId === sid; }); },
    productsOfCategory: function (cid) { return (D.products || []).filter(function (p) { return p.categoryId === cid; }); }
  };

  /* ---------------- state (storage seam — ดู storage.js) ----------------
   * ตรรกะ state (per-user scope + seed + accessors) ย้ายไป createState ใน storage.js
   * app.js แค่ wire adapter (localStorage) เข้ากับ state — สลับ backend ได้โดยไม่แตะหน้าไหน
   * storage.js ต้องโหลดก่อน app.js:  data.js → storage.js → app.js */
  var adapter = window.Paopee.storage.localStorageAdapter(KEY);
  // seed รันตอนสร้าง (sync) — พร้อมก่อน inline script ของแต่ละหน้า render
  var state = window.Paopee.storage.createState(adapter, { data: D });

  /* ---------------- product card (reuse) ---------------- */
  function productCard(p) {
    if (!p) return '';
    var seller = data.sellerById(p.sellerId);
    var out = p.stockStatus === 'out_of_stock';
    var svg = data.primaryImage(p);
    var real = data.photoUrl(p);
    // ลำดับสำรอง: รูปถ่าย Unsplash -> ภาพเรนเดอร์จากขนาดจริง -> SVG placeholder
    // ต่อสองชั้นเพราะรูปจาก Unsplash หายได้ตลอด เจ้าของลบเมื่อไหร่ก็ได้
    var rend = data.renderUrl(p);
    var onerr = real
      ? ' onerror="this.onerror=null;this.src=\'' + rend + '\';' +
        'this.onerror=function(){this.onerror=null;this.src=\'' + svg + '\';}"'
      : ' onerror="this.onerror=null;this.src=\'' + svg + '\'"';
    return '' +
      '<a class="pcard" href="product.html?id=' + p.id + '">' +
      '  <div class="thumb"><img loading="lazy" src="' + (real || svg) + '" alt="' + escapeHtml(p.name) + '"' + onerr + '></div>' +
      '  <div class="body">' +
      '    <div class="shop">' + escapeHtml(seller ? seller.name : '') + '</div>' +
      '    <div class="pname">' + escapeHtml(p.name) + '</div>' +
      '    <div class="stars">' + stars(p.ratingAvg) + ' <span class="cnt">(' + (p.reviewCount || 0) + ')</span></div>' +
      '    <div class="foot">' +
      '      <span class="price">' + fmtBaht(p.basePrice) + '</span>' +
      (out ? '<span class="stock out"><span class="dot"></span>ของหมด</span>' : '<span class="stock"><span class="dot"></span>มีของ</span>') +
      '    </div>' +
      '  </div>' +
      '</a>';
  }

  function productGrid(list) {
    return '<div class="pgrid">' + list.map(productCard).join('') + '</div>';
  }

  /* ---------------- inline SVG icons (self-contained, premium) ---------------- */
  var ICO = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.3L22 7H6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/></svg>'
  };

  /* ---------------- header / footer ---------------- */
  function headerHtml() {
    var user = state.getUser();
    var cats = (D.categories || []).slice(0, 7);
    var acct = user
      ? '<a href="profile.html">' + ICO.user + '<span>' + escapeHtml((user.name || 'บัญชี').split(' ')[0]) + '</span></a>'
      : '<a href="login.html">' + ICO.user + '<span>เข้าสู่ระบบ</span></a>';
    return '' +
      '<header class="site-header">' +
      '  <div class="container bar">' +
      '    <a class="brand" href="index.html">Pao<b>pee</b></a>' +
      '    <form class="search" action="search.html" method="get" role="search">' +
      '      <input name="q" type="search" placeholder="ค้นหาเฟอร์นิเจอร์ ร้านค้า..." aria-label="ค้นหา">' +
      '      <button type="submit" aria-label="ค้นหา">' + ICO.search + '</button>' +
      '    </form>' +
      '    <nav class="h-actions">' +
      '      <a href="voucher.html">' + ICO.tag + '<span>โค้ดส่วนลด</span></a>' +
      '      <a class="cart-link" href="cart.html">' + ICO.cart + '<span>ตะกร้า</span><span class="cart-badge" data-cart-badge>' + state.cartCount() + '</span></a>' +
      '      ' + acct +
      '    </nav>' +
      '  </div>' +
      '  <div class="nav-cats"><div class="container"><ul>' +
      '    <li class="feat"><a href="room.html">🏠 ช้อปตามห้อง</a></li>' +
      '    <li class="feat sim"><a href="roomsim.html">✨ จำลองจัดห้อง</a></li>' +
      '    <li class="feat plan"><a href="roomsim3d.html">📐 จัดห้อง 3 มิติ</a></li>' +
      '    <li class="sep" aria-hidden="true"></li>' +
      cats.map(function (c) { return '<li><a href="category.html?cat=' + c.id + '">' + c.icon + ' ' + escapeHtml(c.name) + '</a></li>'; }).join('') +
      '  </ul></div></div>' +
      '</header>';
  }

  function footerHtml() {
    return '' +
      '<footer class="site-footer">' +
      '  <div class="container cols">' +
      '    <div>' +
      '      <div class="brand" style="font-size:24px">Pao<b>pee</b></div>' +
      '      <p style="color:#C7CEDC;font-size:14px;max-width:280px">ตลาดเฟอร์นิเจอร์หลายร้าน คัดสรรงานดีไซน์เพื่อบ้านของคุณ</p>' +
      '    </div>' +
      '    <div><h4>ช้อป</h4><a href="index.html">หน้าแรก</a><a href="room.html">ช้อปตามห้อง</a><a href="roomsim3d.html">จัดห้อง 3 มิติ</a><a href="voucher.html">โค้ดส่วนลด</a></div>' +
      '    <div><h4>บัญชี</h4><a href="login.html">เข้าสู่ระบบ</a><a href="profile.html">โปรไฟล์</a><a href="orders.html">คำสั่งซื้อ</a></div>' +
      '    <div><h4>ช่วยเหลือ</h4><a href="#">การจัดส่ง</a><a href="#">คืน/เปลี่ยนสินค้า</a><a href="#">ติดต่อเรา</a></div>' +
      '  </div>' +
      '  <div class="bottom">© 2026 Paopee — prototype (mock data) · เพื่อการออกแบบเท่านั้น</div>' +
      '</footer>';
  }

  /* ---------------- chatbot (mock) ---------------- */
  function botReply(text) {
    var scripts = D.chatbot_scripts || [];
    var t = (text || '').toLowerCase();
    for (var i = 0; i < scripts.length; i++) {
      var s = scripts[i];
      if (s.keywords && s.keywords.some(function (k) { return t.indexOf(String(k).toLowerCase()) >= 0; })) return s.reply;
    }
    var def = scripts.find(function (s) { return s.id === 'bot_default'; });
    return def ? def.reply : 'ขอโทษค่ะ ยังตอบไม่ได้ (เดโม)';
  }

  function mountChatbot() {
    var fab = el('<button class="chat-fab" aria-label="แชทกับ Paopee">💬</button>');
    var panel = el('' +
      '<section class="chat-panel" aria-label="แชท">' +
      '  <div class="chat-head"><span>💬 ผู้ช่วย Paopee</span><button aria-label="ปิด" data-close>×</button></div>' +
      '  <div class="chat-body" data-body></div>' +
      '  <form class="chat-input"><input placeholder="พิมพ์ข้อความ..." aria-label="ข้อความ"><button type="submit">ส่ง</button></form>' +
      '</section>');
    document.body.appendChild(fab);
    document.body.appendChild(panel);
    var body = panel.querySelector('[data-body]');
    function push(text, who) {
      var m = el('<div class="msg ' + who + '"></div>'); m.textContent = text; body.appendChild(m); body.scrollTop = body.scrollHeight;
    }
    push(botReply('สวัสดี'), 'bot');
    fab.addEventListener('click', function () { panel.classList.toggle('open'); });
    panel.querySelector('[data-close]').addEventListener('click', function () { panel.classList.remove('open'); });
    panel.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = panel.querySelector('input'); var v = input.value.trim(); if (!v) return;
      push(v, 'user'); input.value = '';
      setTimeout(function () { push(botReply(v), 'bot'); }, 250);
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    var h = document.getElementById('app-header'); if (h) h.innerHTML = headerHtml();
    var f = document.getElementById('app-footer'); if (f) f.innerHTML = footerHtml();
    mountChatbot();
    stickyHeaderShadow();
  }

  /* เพิ่มเงาให้ header ตอนเลื่อนลง (sticky) */
  function stickyHeaderShadow() {
    var hd = document.querySelector('.site-header');
    if (!hd) return;
    function onScroll() { hd.classList.toggle('scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- expose ---------------- */
  // merge (ไม่ทับ) เพื่อคง window.Paopee.storage (โหลดก่อน) และ .pricing (โหลดหลัง)
  var P = window.Paopee = window.Paopee || {};
  P.fmtBaht = fmtBaht; P.qs = qs; P.el = el; P.stars = stars; P.escapeHtml = escapeHtml;
  P.data = data; P.state = state;
  P.productCard = productCard; P.productGrid = productGrid;
  P.botReply = botReply;
  // เผื่ออยากล้าง state ตอนเดโม: Paopee.reset()
  P.reset = function () { adapter.clear(); location.reload(); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
