/* Kokodak Koko Chicken — storefront logic.
   Menu items & prices: the restaurant's own public Uber Eats listing (Nov 2026).
   Orders are shared between the customer view and the owner dashboard,
   and the basket, orders and owner code persist in localStorage so they
   survive a page reload. */
(function () {
  "use strict";

  /* ================= data ================= */
  var FLAVORS = ["Original", "Yangnyeom", "Soy Garlic", "Hot Soy", "Snowing Cheese"];
  var MENU = [
    /* Chicken */
    { id: "whole", cat: "chicken", name: "Old-Fashioned Fried Whole Chicken (UNCUT)", price: 37.50, img: "assets/whole.jpg", desc: "Golden-crisp whole chicken, uncut for sharing.", pop: "Signature" },
    { id: "whole-combo", cat: "chicken", name: "Old-Fashioned Fried Whole Chicken Combo (UNCUT)", price: 43.75, img: "assets/menu-whole-combo.jpg", desc: "Golden-crisp whole chicken combo, uncut." },
    { id: "fried", cat: "chicken", name: "Fried Chicken", price: 36.25, img: "assets/hero.jpg" },
    { id: "halfnhalf", cat: "chicken", name: "Half n Half Fried Chicken", price: 37.50, img: "assets/menu-halfnhalf.jpg", desc: "Crispy fried chicken, split between two flavors." },
    { id: "wing6", cat: "chicken", name: "Wings 6pc", price: 16.25, img: "assets/menu-wing6.jpg", flavors: true },
    { id: "wing12", cat: "chicken", name: "Wing 12pc", price: 26.25, img: "assets/yangnyeom.jpg", desc: "Chicken wings coated in a red glaze. 12 pieces.", pop: "#1 most liked", flavors: true },
    { id: "wing18", cat: "chicken", name: "Wing 18pc", price: 32.50, img: "assets/menu-wing18.jpg", desc: "Crispy wings with a golden crunch. 18 pieces.", pop: "#3 most liked", flavors: true },
    { id: "boneless-s", cat: "chicken", name: "Boneless (Small)", price: 24.99, img: "assets/menu-boneless-s.jpg", flavors: true },
    { id: "boneless-l", cat: "chicken", name: "Boneless (Large)", price: 31.25, img: "assets/boneless.jpg", flavors: true },
    { id: "halfnhalf-b", cat: "chicken", name: "Half N Half Boneless", price: 26.25, img: "assets/menu-halfnhalf-b.jpg", flavors: true },
    /* Specialty */
    { id: "tteok", cat: "specialty", name: "Tteokbokki (Spicy Rice Cakes)", price: 24.99, img: "assets/tteok.jpg", desc: "Chewy rice cakes in a glossy, fiery red sauce." },
    { id: "fishcake-soup", cat: "specialty", name: "Fishcake Soup", price: 24.99, img: "assets/menu-fishcake-soup.jpg" },
    { id: "sundae-stir", cat: "specialty", name: "Sautéed Spicy Sundae", price: 32.50, img: "assets/menu-sundae-stir.jpg" },
    { id: "sundae", cat: "specialty", name: "Sundae (Korean Steamed Blood Sausage)", price: 19.99, img: "assets/menu-sundae.jpg" },
    { id: "kimchi-rice", cat: "specialty", name: "Kimchi Spam Fried Rice", price: 24.99, img: "assets/menu-kimchi-rice.jpg" },
    { id: "donkatsu", cat: "specialty", name: "Pork Cutlet (Donkatsu)", price: 24.99, img: "assets/donkatsu.jpg" },
    { id: "fish-cutlet", cat: "specialty", name: "Fish Cutlet", price: 24.99, img: "assets/menu-fish-cutlet.jpg" },
    /* Sides */
    { id: "fries", cat: "sides", name: "French Fries", price: 6.25, img: "assets/fries.jpg", pop: "#2 most liked" },
    { id: "pepper", cat: "sides", name: "Fried Korean Pepper (10 pcs)", price: 12.50, img: "assets/menu-pepper.jpg" },
    { id: "cheese-stick", cat: "sides", name: "Cheese Stick (10 pcs)", price: 14.99, img: "assets/menu-cheese-stick.jpg" },
    { id: "seaweed-roll", cat: "sides", name: "Fried Seaweed Roll (10 pcs)", price: 12.50, img: "assets/menu-seaweed-roll.jpg", desc: "Crispy battered seaweed rolls with a glass-noodle filling. 10 pieces." },
    { id: "dumplings", cat: "sides", name: "Fried Dumplings (8 pcs)", price: 12.50, img: "assets/menu-dumplings.jpg", desc: "Golden fried dumplings with a crisp, lacy edge. 8 pieces." },
    { id: "fried-garlic", cat: "sides", name: "Fried Garlic", price: 12.50, img: "assets/menu-fried-garlic.jpg", desc: "Whole garlic cloves fried until golden and mellow." },
    { id: "cheese-ball5", cat: "sides", name: "Cheese Ball (5 pcs)", price: 8.75, img: "assets/menu-cheese-ball5.jpg", desc: "Crisp golden balls with a molten cheese center. 5 pieces." },
    { id: "cheese-ball10", cat: "sides", name: "Cheese Ball (10 pcs)", price: 16.25, img: "assets/menu-cheese-ball10.jpg", desc: "Crisp golden balls with a molten cheese center. 10 pieces." },
    /* Extras */
    { id: "radish", cat: "extras", name: "Pickled Radish", price: 2.00, img: "assets/menu-radish.jpg" },
    { id: "cucumber", cat: "extras", name: "Pickled Cucumber", price: 2.00, img: "assets/menu-cucumber.jpg" },
    { id: "cabbage", cat: "extras", name: "Cabbage Salad", price: 3.75, img: "assets/menu-cabbage.jpg" },
    { id: "honey-mustard", cat: "extras", name: "Honey Mustard", price: 1.25, img: "assets/menu-honey-mustard.jpg" },
    { id: "yang-sauce", cat: "extras", name: "Yangnyum Sauce", price: 1.25, img: "assets/menu-yang-sauce.jpg" },
    { id: "rice-bowl", cat: "extras", name: "Bowl of Rice", price: 2.50, img: "assets/menu-rice-bowl.jpg", desc: "A simple bowl of steamed white rice." },
    /* Drinks */
    { id: "coke", cat: "drinks", name: "Coke", price: 3.00, img: "assets/drink-coke.jpg", desc: "Chilled can of the classic." },
    { id: "coke-zero", cat: "drinks", name: "Coke Zero", price: 3.00, img: "assets/drink-coke-zero.jpg", desc: "Chilled can, zero sugar." },
    { id: "diet-coke", cat: "drinks", name: "Diet-Coke", price: 3.00, img: "assets/drink-diet-coke.jpg", desc: "Chilled can, crisp and light." },
    { id: "sprite", cat: "drinks", name: "Sprite", price: 3.00, img: "assets/drink-sprite.jpg", desc: "Chilled lemon-lime, ice-cold and fizzy." },
    { id: "fanta", cat: "drinks", name: "Fanta", price: 3.00, img: "assets/drink-fanta.jpg", desc: "Chilled orange soda, sweet and bright." }
  ];
  var STATUSES = ["Received", "Preparing", "Ready for pickup", "Picked up"];
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function byId(id) { return MENU.filter(function (m) { return m.id === id; })[0]; }
  function money(n) { return "$" + n.toFixed(2); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ================= state (persisted in localStorage) ================= */
  var LS_CART = "kokodak_cart";
  var LS_ORDERS = "kokodak_orders";
  var LS_OWNER = "kokodak_owner_fp";
  var DEFAULT_OWNER_FP = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4"; /* preset owner code, stored only as SHA-256 */

  function lsGet(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable — keep working in memory */ }
  }
  function loadCart() {
    var saved = lsGet(LS_CART);
    if (!Array.isArray(saved)) return [];
    return saved.filter(function (l) {
      return l && byId(l.id) && typeof l.qty === "number" && l.qty > 0;
    }).map(function (l) {
      return { id: l.id, flavor: l.flavor || null, qty: Math.min(99, Math.floor(l.qty)) };
    });
  }
  function loadOrders() {
    var saved = lsGet(LS_ORDERS);
    if (!Array.isArray(saved)) return [];
    return saved.filter(function (o) {
      return o && o.ref && Array.isArray(o.items) && typeof o.total === "number"
        && typeof o.status === "number" && o.status >= 0 && o.status < STATUSES.length;
    }).map(function (o) {
      var placed = new Date(o.placedAt);
      if (isNaN(placed.getTime())) placed = new Date();
      return {
        ref: String(o.ref), name: String(o.name || ""), phone: String(o.phone || ""),
        pickup: String(o.pickup || "ASAP"), note: String(o.note || ""),
        items: o.items, total: o.total, status: o.status, placedAt: placed
      };
    });
  }
  function loadOwnerFingerprint() {
    var saved = lsGet(LS_OWNER);
    if (typeof saved === "string" && /^[0-9a-f]{64}$/.test(saved)) return saved;
    return DEFAULT_OWNER_FP;
  }
  function saveCart() { lsSet(LS_CART, cart); }
  function saveOrders() { lsSet(LS_ORDERS, orders); }
  function saveOwner() { lsSet(LS_OWNER, ownerFingerprint); }

  var cart = loadCart();           /* {id, flavor, qty} */
  var orders = loadOrders();       /* placed orders, shared with dashboard */
  var ownerFingerprint = loadOwnerFingerprint();

  /* ================= sha-256 (subtle, with JS fallback) ================= */
  function sha256Sync(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = "";
    var words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256Sync.h = sha256Sync.h || [], k = sha256Sync.k = sha256Sync.k || [];
    var primeCounter = k.length, isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while (ascii.length % 64 - 56) ascii += "\x00";
    for (var j = 0; j < ascii.length; j++) {
      var code = ascii.charCodeAt(j);
      if (code >> 8) return sha256Sync(unescape(encodeURIComponent(ascii)));
      words[j >> 2] |= code << ((3 - j) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = asciiBitLength;
    for (var block = 0; block < words.length; block += 16) {
      var w = words.slice(block, block + 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (var t = 0; t < 64; t++) {
        var w15 = w[t - 15], w2 = w[t - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7]
          + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[t]
          + (w[t] = t < 16 ? w[t] : (
              w[t - 16]
              + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3))
              + w[t - 7]
              + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))
            ) | 0);
        var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (var h = 0; h < 8; h++) hash[h] = (hash[h] + oldHash[h]) | 0;
    }
    for (var x = 0; x < 8; x++) {
      for (var y = 3; y + 1; y--) {
        var b = (hash[x] >> (y * 8)) & 255;
        result += ((b < 16 ? "0" : "") + b.toString(16));
      }
    }
    return result;
  }
  function sha256(str) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ("0" + b.toString(16)).slice(-2);
        }).join("");
      }).catch(function () { return sha256Sync(str); });
    }
    return Promise.resolve(sha256Sync(str));
  }

  /* ================= toast ================= */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2400);
  }

  /* ================= best sellers + menu at a glance ================= */
  function dishCardHTML(m) {
    var desc = m.desc || (m.flavors ? "Your pick of five flavors: Original, Yangnyeom, Soy Garlic, Hot Soy or Snowing Cheese." : "");
    return '<article class="dish-card">'
      + '<div class="dish-photo"><img src="' + m.img + '" alt="' + esc(m.name) + '" loading="lazy" />'
      + (m.pop ? '<span class="dish-badge">' + esc(m.pop) + "</span>" : "")
      + '</div><div class="dish-body"><div class="dish-top"><h3>' + esc(m.name) + "</h3>"
      + '<span class="dish-price">' + money(m.price) + "</span></div>"
      + (desc ? '<p class="dish-desc">' + esc(desc) + "</p>" : "")
      + '<button type="button" class="dish-add" data-add="' + m.id + '">Add to order</button>'
      + "</div></article>";
  }
  document.getElementById("bestGrid").innerHTML = MENU.filter(function (m) { return m.pop; })
    .map(dishCardHTML).join("");

  /* ---- menu at a glance: horizontal dish slider ----
     The filtered dishes render as slides in a scroll-snap track: a finger
     swipe moves through them on touch screens, and on desktop the track
     can be dragged with the mouse (plus prev/next buttons). On its own it
     also drifts slowly (auto-slide below); any manual interaction pauses
     that drift so it never fights the visitor. */
  var menuGridEl = document.getElementById("menuGrid");
  var sliderPrev = document.getElementById("sliderPrev");
  var sliderNext = document.getElementById("sliderNext");
  var sliderCount = document.getElementById("sliderCount");
  function slideStep() {
    var card = menuGridEl.querySelector(".dish-card");
    if (!card) return 320;
    var gap = parseFloat(window.getComputedStyle(menuGridEl).columnGap) || 20;
    return card.getBoundingClientRect().width + gap;
  }
  function sliderIndex() {
    var step = slideStep();
    return step ? Math.round(menuGridEl.scrollLeft / step) : 0;
  }
  function updateSliderUI() {
    var total = menuGridEl.children.length;
    var idx = Math.min(sliderIndex(), Math.max(0, total - 1));
    sliderCount.textContent = total ? (idx + 1) + " / " + total : "0 / 0";
    var maxScroll = menuGridEl.scrollWidth - menuGridEl.clientWidth;
    sliderPrev.disabled = menuGridEl.scrollLeft <= 4;
    sliderNext.disabled = menuGridEl.scrollLeft >= maxScroll - 4;
  }
  function renderMenuGrid(cat) {
    var items = cat === "all" ? MENU : MENU.filter(function (m) { return m.cat === cat; });
    menuGridEl.innerHTML = items.map(dishCardHTML).join("");
    menuGridEl.scrollLeft = 0;
    updateSliderUI();
  }
  renderMenuGrid("all");
  document.getElementById("menuFilters").addEventListener("click", function (e) {
    var chip = e.target.closest("[data-filter]");
    if (!chip) return;
    document.querySelectorAll("#menuFilters .filter-chip").forEach(function (c) {
      c.classList.toggle("is-on", c === chip);
    });
    renderMenuGrid(chip.getAttribute("data-filter"));
    restartAutoSlide();
  });
  menuGridEl.addEventListener("scroll", updateSliderUI, { passive: true });
  window.addEventListener("resize", updateSliderUI);
  function slideBy(dir) {
    menuGridEl.scrollBy({ left: dir * slideStep(), behavior: reducedMotion ? "auto" : "smooth" });
  }
  sliderPrev.addEventListener("click", function () { pauseAutoSlide(); slideBy(-1); });
  sliderNext.addEventListener("click", function () { pauseAutoSlide(); slideBy(1); });

  /* ---- gentle auto-slide (showroom drift) ----
     The track drifts slowly by itself — about one slide width every
     ~5 seconds (55px/s continuous drift, looping back to the start at
     the end). Scroll-snap is suspended while drifting so the motion
     stays smooth; the moment the visitor touches, drags, wheels over
     or clicks the track (or uses the arrows), the drift stops and
     only resumes after 7 seconds without interaction. */
  var autoRaf = null;
  var autoLastTs = null;
  var autoPaused = false;
  var autoResumeTimer = null;
  var autoInView = true;
  function autoLoop(ts) {
    autoRaf = null;
    if (autoPaused || reducedMotion) return;
    if (autoLastTs != null && !document.hidden && autoInView) {
      var dt = Math.min(50, ts - autoLastTs);
      var maxScroll = menuGridEl.scrollWidth - menuGridEl.clientWidth;
      if (maxScroll > 4 && menuGridEl.children.length) {
        if (menuGridEl.scrollLeft >= maxScroll - 2) {
          menuGridEl.scrollLeft = 0;
        } else {
          menuGridEl.scrollLeft += dt * 0.055;
        }
      }
    }
    autoLastTs = ts;
    autoRaf = window.requestAnimationFrame(autoLoop);
  }
  function startAutoSlide() {
    if (reducedMotion || autoPaused || autoRaf != null) return;
    autoLastTs = null;
    menuGridEl.style.scrollSnapType = "none";
    autoRaf = window.requestAnimationFrame(autoLoop);
  }
  function pauseAutoSlide() {
    autoPaused = true;
    if (autoRaf != null) { window.cancelAnimationFrame(autoRaf); autoRaf = null; }
    menuGridEl.style.scrollSnapType = "";
    if (autoResumeTimer) clearTimeout(autoResumeTimer);
    autoResumeTimer = setTimeout(function () {
      autoResumeTimer = null;
      autoPaused = false;
      startAutoSlide();
    }, 7000);
  }
  function restartAutoSlide() {
    if (autoResumeTimer) { clearTimeout(autoResumeTimer); autoResumeTimer = null; }
    autoPaused = false;
    startAutoSlide();
  }
  menuGridEl.addEventListener("pointerdown", pauseAutoSlide);
  menuGridEl.addEventListener("touchstart", pauseAutoSlide, { passive: true });
  menuGridEl.addEventListener("wheel", pauseAutoSlide, { passive: true });
  menuGridEl.addEventListener("click", pauseAutoSlide);
  if ("IntersectionObserver" in window) {
    var autoObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { autoInView = en.isIntersecting; });
    }, { threshold: 0.15 });
    autoObs.observe(menuGridEl);
  }
  document.addEventListener("visibilitychange", function () {
    autoLastTs = null;
  });
  startAutoSlide();
  /* mouse drag-to-slide (touch swipe is native scroll) */
  var dragState = null;
  var suppressSlideClick = false;
  menuGridEl.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    dragState = { x: e.clientX, scroll: menuGridEl.scrollLeft, moved: false };
  });
  menuGridEl.addEventListener("pointermove", function (e) {
    if (!dragState) return;
    var dx = e.clientX - dragState.x;
    if (!dragState.moved && Math.abs(dx) > 6) {
      dragState.moved = true;
      menuGridEl.classList.add("dragging");
    }
    if (dragState.moved) {
      e.preventDefault();
      menuGridEl.scrollLeft = dragState.scroll - dx;
    }
  });
  function endDrag() {
    if (!dragState) return;
    if (dragState.moved) {
      suppressSlideClick = true;
      setTimeout(function () { suppressSlideClick = false; }, 80);
    }
    dragState = null;
    menuGridEl.classList.remove("dragging");
  }
  menuGridEl.addEventListener("pointerup", endDrag);
  menuGridEl.addEventListener("pointercancel", endDrag);
  menuGridEl.addEventListener("pointerleave", endDrag);
  /* a drag that ends on an Add button must not add the dish */
  menuGridEl.addEventListener("click", function (e) {
    if (suppressSlideClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ================= crispy process (scroll-driven) ================= */
  var stepEls = Array.prototype.slice.call(document.querySelectorAll(".cstep"));
  var stepImgs = Array.prototype.slice.call(document.querySelectorAll(".crispy-img"));
  function setStep(n) {
    stepEls.forEach(function (el, i) { el.classList.toggle("is-on", i === n); });
    stepImgs.forEach(function (img, i) { img.classList.toggle("is-on", i === n); });
  }
  if ("IntersectionObserver" in window) {
    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setStep(+en.target.getAttribute("data-step"));
      });
    }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });
    stepEls.forEach(function (el) { stepObs.observe(el); });
  }

  /* ================= item sheet (flavor picker) ================= */
  var sheet = document.getElementById("itemSheet");
  var sheetScrim = document.getElementById("sheetScrim");
  var sheetItem = null, sheetFlavor = FLAVORS[0], sheetQty = 1;

  function openSheet(item) {
    sheetItem = item; sheetFlavor = FLAVORS[0]; sheetQty = 1;
    document.getElementById("sheetName").textContent = item.name;
    document.getElementById("flavorList").innerHTML = FLAVORS.map(function (f, i) {
      return '<button type="button" class="flavor-chip' + (i === 0 ? " is-on" : "") + '" data-flavor="' + f + '">' + f + "</button>";
    }).join("");
    updateSheet();
    sheetScrim.hidden = false;
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
  }
  function closeSheet() {
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    sheetScrim.hidden = true;
  }
  function updateSheet() {
    document.getElementById("sheetQty").textContent = sheetQty;
    document.getElementById("sheetPrice").textContent = money(sheetItem.price * sheetQty);
  }
  document.getElementById("flavorList").addEventListener("click", function (e) {
    var chip = e.target.closest("[data-flavor]");
    if (!chip) return;
    sheetFlavor = chip.getAttribute("data-flavor");
    document.querySelectorAll(".flavor-chip").forEach(function (c) {
      c.classList.toggle("is-on", c === chip);
    });
  });
  document.getElementById("sheetMinus").addEventListener("click", function () {
    sheetQty = Math.max(1, sheetQty - 1); updateSheet();
  });
  document.getElementById("sheetPlus").addEventListener("click", function () {
    sheetQty = Math.min(20, sheetQty + 1); updateSheet();
  });
  document.getElementById("sheetAdd").addEventListener("click", function () {
    addToCart(sheetItem, sheetFlavor, sheetQty);
    closeSheet();
  });
  document.getElementById("sheetClose").addEventListener("click", closeSheet);
  sheetScrim.addEventListener("click", closeSheet);

  /* ================= cart ================= */
  var drawer = document.getElementById("cartDrawer");
  var scrim = document.getElementById("scrim");

  function addToCart(item, flavor, qty) {
    var line = cart.filter(function (l) { return l.id === item.id && l.flavor === flavor; })[0];
    if (line) line.qty += qty;
    else cart.push({ id: item.id, flavor: flavor || null, qty: qty });
    renderCart();
    toast("Added " + item.name + (flavor ? " · " + flavor : ""));
  }
  function cartCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function cartTotal() {
    return cart.reduce(function (s, l) { return s + byId(l.id).price * l.qty; }, 0);
  }
  function renderCart() {
    saveCart();
    var count = cartCount();
    var badge = document.getElementById("cartCount");
    badge.hidden = count === 0;
    badge.textContent = count;
    var wrap = document.getElementById("cartItems");
    document.getElementById("cartEmpty").style.display = cart.length ? "none" : "";
    document.getElementById("cartSummary").hidden = cart.length === 0;
    wrap.innerHTML = cart.map(function (l, idx) {
      var m = byId(l.id);
      return '<div class="cart-line"><div class="cart-line-main"><h4>' + esc(m.name) + "</h4>"
        + (l.flavor ? '<p class="flavor-note">' + esc(l.flavor) + "</p>" : "")
        + '<div class="cart-line-foot"><span class="qty-ctrl">'
        + '<button type="button" data-dec="' + idx + '" aria-label="One less">−</button><span>' + l.qty + "</span>"
        + '<button type="button" data-inc="' + idx + '" aria-label="One more">+</button></span>'
        + '<span class="line-price">' + money(m.price * l.qty) + "</span></div></div>"
        + '<button type="button" class="cart-remove" data-remove="' + idx + '" aria-label="Remove ' + esc(m.name) + ' from order">'
        + '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"/></svg>'
        + "Remove</button></div>";
    }).join("");
    document.getElementById("sumSubtotal").textContent = money(cartTotal());
    document.getElementById("coTotal").textContent = money(cartTotal());
    /* sticky mobile order bar follows the basket */
    var bar = document.getElementById("stickyBar");
    bar.classList.toggle("show", count > 0);
    document.body.classList.toggle("has-cart", count > 0);
    if (count > 0) {
      document.getElementById("stickyText").textContent =
        count + (count === 1 ? " item" : " items") + " · " + money(cartTotal());
    }
  }
  document.getElementById("cartItems").addEventListener("click", function (e) {
    var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rem = e.target.closest("[data-remove]");
    if (rem) {
      var removed = byId(cart[+rem.getAttribute("data-remove")].id);
      cart.splice(+rem.getAttribute("data-remove"), 1);
      renderCart();
      toast("Removed " + removed.name);
      return;
    }
    if (inc) cart[+inc.getAttribute("data-inc")].qty++;
    else if (dec) {
      var i = +dec.getAttribute("data-dec");
      cart[i].qty--;
      if (cart[i].qty <= 0) cart.splice(i, 1);
    } else return;
    renderCart();
  });

  function showView(name) {
    ["viewCart", "viewCheckout", "viewConfirm"].forEach(function (v) {
      document.getElementById(v).hidden = v !== name;
    });
    document.getElementById("drawerTitle").textContent =
      name === "viewCart" ? "Your order" : name === "viewCheckout" ? "Pickup details" : "Confirmed";
  }
  function openDrawer() {
    showView("viewCart");
    scrim.hidden = false;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }
  function closeDrawer() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    scrim.hidden = true;
  }
  document.getElementById("cartBtn").addEventListener("click", openDrawer);
  document.getElementById("stickyViewBtn").addEventListener("click", openDrawer);
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.getElementById("toCheckoutBtn").addEventListener("click", function () { showView("viewCheckout"); });
  document.getElementById("backToCartBtn").addEventListener("click", function () { showView("viewCart"); });

  /* add buttons (anything with data-add) */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add]");
    if (!btn) return;
    var item = byId(btn.getAttribute("data-add"));
    if (!item) return;
    if (item.flavors) openSheet(item);
    else addToCart(item, null, 1);
  });

  /* pickup time segment */
  var pickupMode = "ASAP";
  document.getElementById("pickupSeg").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pickup]");
    if (!b) return;
    pickupMode = b.getAttribute("data-pickup");
    document.querySelectorAll("#pickupSeg .seg-btn").forEach(function (x) {
      x.classList.toggle("is-on", x === b);
    });
    document.getElementById("coTime").hidden = pickupMode !== "later";
  });

  /* ================= checkout ================= */
  document.getElementById("checkoutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("coName").value.trim();
    var phone = document.getElementById("coPhone").value.trim();
    var timeVal = document.getElementById("coTime").value;
    var err = document.getElementById("checkoutError");
    if (!name || phone.replace(/\D/g, "").length < 7 || (pickupMode === "later" && !timeVal)) {
      err.hidden = false;
      err.textContent = (pickupMode === "later" && !timeVal)
        ? "Pick a pickup time, and add your name and phone."
        : "Please add your name and a phone number so we can call you when it’s ready.";
      return;
    }
    err.hidden = true;
    var ref = "KK-" + Math.floor(1000 + Math.random() * 9000);
    var order = {
      ref: ref, name: name, phone: phone,
      pickup: pickupMode === "ASAP" ? "ASAP" : "At " + timeVal,
      note: document.getElementById("coNote").value.trim(),
      items: cart.map(function (l) {
        var m = byId(l.id);
        return { name: m.name, flavor: l.flavor, qty: l.qty, price: m.price };
      }),
      total: cartTotal(), status: 0,
      placedAt: new Date()
    };
    orders.unshift(order);
    cart = [];
    renderCart();
    document.getElementById("confirmRef").textContent = ref;
    document.getElementById("confirmTrack").innerHTML = statusTrackHTML(order.status);
    showView("viewConfirm");
    renderOrders();
    renderDashboard();
  });
  document.getElementById("confirmDoneBtn").addEventListener("click", closeDrawer);
  document.getElementById("confirmOrdersBtn").addEventListener("click", function () {
    closeDrawer(); openOrders();
  });

  /* ================= status rendering ================= */
  function statusTrackHTML(status) {
    return '<div class="status-steps">' + STATUSES.map(function (s, i) {
      var cls = i < status ? "done" : i === status ? "now" : "";
      if (status === 3) cls = "done";
      return '<div class="status-step ' + cls + '">' + s.replace(" for pickup", "") + "</div>";
    }).join("") + "</div>";
  }
  function statusPill(status) {
    var cls = status === 2 ? "ready" : status === 3 ? "picked" : "";
    return '<span class="status-pill ' + cls + '">' + STATUSES[status].toUpperCase() + "</span>";
  }
  function timeStr(d) {
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  function orderItemsText(o) {
    return o.items.map(function (i) {
      return i.qty + " × " + i.name + (i.flavor ? " (" + i.flavor + ")" : "");
    }).join("<br />");
  }

  /* ================= my orders ================= */
  var ordersModal = document.getElementById("ordersModal");
  var ordersScrim = document.getElementById("ordersScrim");
  function renderOrders() {
    saveOrders();
    document.getElementById("ordersEmpty").style.display = orders.length ? "none" : "";
    document.getElementById("ordersList").innerHTML = orders.map(function (o) {
      return '<article class="order-card"><div class="order-card-top"><h3>' + o.ref + "</h3>" + statusPill(o.status) + "</div>"
        + '<p class="order-meta">Placed ' + timeStr(o.placedAt) + " · Pickup: " + esc(o.pickup) + ' · <span class="order-total">' + money(o.total) + "</span></p>"
        + '<p class="order-items">' + orderItemsText(o) + "</p>"
        + '<div class="status-track">' + statusTrackHTML(o.status) + "</div></article>";
    }).join("");
  }
  function openOrders() {
    /* never stack overlays: the cart/confirmation drawer and the flavor
       sheet close before My Orders opens */
    closeDrawer();
    closeSheet();
    renderOrders();
    ordersScrim.hidden = false;
    ordersModal.classList.add("open");
    ordersModal.setAttribute("aria-hidden", "false");
  }
  function closeOrders() {
    ordersModal.classList.remove("open");
    ordersModal.setAttribute("aria-hidden", "true");
    ordersScrim.hidden = true;
  }
  document.getElementById("navOrdersBtn").addEventListener("click", openOrders);
  document.getElementById("mobileOrdersBtn").addEventListener("click", openOrders);
  ordersScrim.addEventListener("click", closeOrders);
  ordersModal.querySelector("[data-close-orders]").addEventListener("click", closeOrders);

  /* live status: the kitchen moves orders along */
  setInterval(function () {
    var changed = false;
    orders.forEach(function (o) {
      if (o.status < 2) { o.status++; changed = true; }
    });
    if (changed) {
      renderOrders(); renderDashboard();
      if (!document.getElementById("viewConfirm").hidden && orders.length) {
        document.getElementById("confirmTrack").innerHTML = statusTrackHTML(orders[0].status);
      }
    }
  }, 30000);

  /* ================= owner sign-in & dashboard ================= */
  var ownerModal = document.getElementById("ownerModal");
  var ownerScrim = document.getElementById("ownerScrim");
  var dashboard = document.getElementById("dashboard");

  function openOwner() {
    document.getElementById("ownerError").hidden = true;
    document.getElementById("ownerCode").value = "";
    ownerScrim.hidden = false;
    ownerModal.classList.add("open");
    ownerModal.setAttribute("aria-hidden", "false");
    setTimeout(function () { document.getElementById("ownerCode").focus(); }, 60);
  }
  function closeOwner() {
    ownerModal.classList.remove("open");
    ownerModal.setAttribute("aria-hidden", "true");
    ownerScrim.hidden = true;
  }
  document.getElementById("ownerSignInBtn").addEventListener("click", openOwner);
  ownerScrim.addEventListener("click", closeOwner);
  ownerModal.querySelector("[data-close-owner]").addEventListener("click", closeOwner);

  document.getElementById("ownerForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var code = document.getElementById("ownerCode").value.trim();
    sha256(code).then(function (fp) {
      if (fp === ownerFingerprint) {
        closeOwner();
        renderDashboard();
        dashboard.classList.add("open");
        dashboard.setAttribute("aria-hidden", "false");
      } else {
        document.getElementById("ownerError").hidden = false;
      }
    });
  });
  function closeDashboard() {
    dashboard.classList.remove("open");
    dashboard.setAttribute("aria-hidden", "true");
  }
  document.getElementById("dashClose").addEventListener("click", closeDashboard);
  document.getElementById("dashSignOut").addEventListener("click", closeDashboard);

  function renderDashboard() {
    document.getElementById("statOrders").textContent = orders.length;
    document.getElementById("statRevenue").textContent = money(orders.reduce(function (s, o) { return s + o.total; }, 0));
    document.getElementById("statWaiting").textContent = orders.filter(function (o) { return o.status < 2; }).length;
    document.getElementById("dashEmpty").style.display = orders.length ? "none" : "";
    document.getElementById("dashOrders").innerHTML = orders.map(function (o) {
      var next = o.status < 3
        ? '<button type="button" class="primary" data-advance="' + o.ref + '">Mark: ' + STATUSES[o.status + 1] + "</button>"
        : "";
      return '<article class="order-card"><div class="order-card-top"><h3>' + o.ref + " · " + esc(o.name) + "</h3>" + statusPill(o.status) + "</div>"
        + '<p class="order-meta">' + esc(o.phone) + " · Placed " + timeStr(o.placedAt) + " · Pickup: " + esc(o.pickup) + ' · <span class="order-total">' + money(o.total) + "</span></p>"
        + '<p class="order-items">' + orderItemsText(o) + "</p>"
        + (o.note ? '<p class="order-items">Note: ' + esc(o.note) + "</p>" : "")
        + '<div class="dash-order-actions">' + next + "</div></article>";
    }).join("");
  }
  document.getElementById("dashOrders").addEventListener("click", function (e) {
    var b = e.target.closest("[data-advance]");
    if (!b) return;
    var o = orders.filter(function (x) { return x.ref === b.getAttribute("data-advance"); })[0];
    if (o && o.status < 3) { o.status++; renderDashboard(); renderOrders(); }
  });

  document.getElementById("changeCodeForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var cur = document.getElementById("ccCurrent").value.trim();
    var nw = document.getElementById("ccNew").value.trim();
    var err = document.getElementById("ccError");
    var ok = document.getElementById("ccOk");
    err.hidden = true; ok.hidden = true;
    sha256(cur).then(function (fp) {
      if (fp !== ownerFingerprint) {
        err.textContent = "The current code doesn’t match.";
        err.hidden = false;
        return;
      }
      if (nw.length < 4) {
        err.textContent = "The new code needs at least 4 characters.";
        err.hidden = false;
        return;
      }
      sha256(nw).then(function (nfp) {
        ownerFingerprint = nfp;
        saveOwner();
        ok.hidden = false;
        document.getElementById("ccCurrent").value = "";
        document.getElementById("ccNew").value = "";
        toast("Owner access code updated");
      });
    });
  });

  /* escape closes overlays */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeSheet(); closeDrawer(); closeOrders(); closeOwner(); closeDashboard();
  });

  renderCart();
})();
