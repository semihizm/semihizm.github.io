/* Tekirzade — Statik E-Ticaret Demo Scripti */

const TZ_UNIT_PRICE = 1499.25;
const TZ_COMPARE_PRICE = 1999.00;
const TZ_FAST_SHIPPING = 99.00;
const TZ_PROTECTED_SHIPPING = 89.00;

const TZ_MODELS = {
  sarman: {
    id: 'sarman',
    name: 'Sarman',
    title: 'Tekirzade Kupa Seti — Sarman',
    images: ['tekirzade-images/sarman-1.jpg', 'tekirzade-images/sarman-2.jpg']
  },
  calico: {
    id: 'calico',
    name: 'Calico',
    title: 'Tekirzade Kupa Seti — Calico',
    images: ['tekirzade-images/calico-1.jpg', 'tekirzade-images/calico-2.jpg']
  },
  siyam: {
    id: 'siyam',
    name: 'Siyam',
    title: 'Tekirzade Kupa Seti — Siyam',
    images: ['tekirzade-images/siyam-1.jpg', 'tekirzade-images/siyam-2.jpg']
  },
  smokin: {
    id: 'smokin',
    name: 'Smokin',
    title: 'Tekirzade Kupa Seti — Smokin',
    images: ['tekirzade-images/smokin-1.jpg', 'tekirzade-images/smokin-2.jpg']
  }
};

const ALL_GALLERY_IMAGES = [
  'tekirzade-images/sarman-1.jpg',
  'tekirzade-images/sarman-2.jpg',
  'tekirzade-images/calico-1.jpg',
  'tekirzade-images/calico-2.jpg',
  'tekirzade-images/siyam-1.jpg',
  'tekirzade-images/siyam-2.jpg',
  'tekirzade-images/smokin-1.jpg',
  'tekirzade-images/smokin-2.jpg'
];

// Matches live Tekirzade bundle tiers: 1 Set = 1.499,25 | 2 Set = 2.548,73 (-15% extra) | 3 Set = 3.373,31 (-25% extra)
const TZ_BUNDLES = [
  { qty: 1, label: '1 Set', extraPct: 0, badge: '' },
  { qty: 2, label: '2 Set', extraPct: 15, badge: 'EN POPÜLER • EKSTRA %15' },
  { qty: 3, label: '3 Set', extraPct: 25, badge: 'EN AVANTAJLI • EKSTRA %25' }
];

// State
let homeQuickModel = 'sarman';
let homeQuickQty = 1;
let currentPdpModel = 'sarman';
let selectedBundleQty = 1;
let bundleModels = {
  1: ['sarman'],
  2: ['sarman', 'calico'],
  3: ['sarman', 'calico', 'smokin']
};
let tzCart = []; // { modelId: string, qty: number }
let tzFastShipping = false;
let tzProtectedShipping = false;

function tzFormatTL(val) {
  return val.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
}

function tzShowToast(msg) {
  const el = document.getElementById('tzToast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._tzToastTimer);
  window._tzToastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// Announcement Bar
const tzAnnouncements = [
  'Yılbaşına Özel %25 İndirim!',
  '14 Gün İade Garantisi'
];
let tzAnnIdx = 0;
function updateTzAnn() {
  document.getElementById('tzAnnText').textContent = tzAnnouncements[tzAnnIdx];
}
document.getElementById('tzAnnPrev').addEventListener('click', () => {
  tzAnnIdx = (tzAnnIdx - 1 + tzAnnouncements.length) % tzAnnouncements.length;
  updateTzAnn();
});
document.getElementById('tzAnnNext').addEventListener('click', () => {
  tzAnnIdx = (tzAnnIdx + 1) % tzAnnouncements.length;
  updateTzAnn();
});
setInterval(() => {
  tzAnnIdx = (tzAnnIdx + 1) % tzAnnouncements.length;
  updateTzAnn();
}, 4500);

// Mobile Menu
const tzMainNav = document.getElementById('tzMainNav');
document.getElementById('tzMobileMenuBtn').addEventListener('click', () => {
  tzMainNav.classList.toggle('open');
});

// Cart Countdown Timer (14:58)
let tzCountdownSec = 14 * 60 + 58;
setInterval(() => {
  if (tzCountdownSec > 0) tzCountdownSec -= 1;
  const m = String(Math.floor(tzCountdownSec / 60)).padStart(2, '0');
  const s = String(tzCountdownSec % 60).padStart(2, '0');
  const el = document.getElementById('tzCountdown');
  if (el) el.textContent = `${m}:${s}`;
}, 1000);

// Homepage Quick-Buy Interactions
document.querySelectorAll('[data-home-model]').forEach(btn => {
  btn.addEventListener('click', () => {
    homeQuickModel = btn.dataset.homeModel;
    const m = TZ_MODELS[homeQuickModel];
    document.querySelectorAll('[data-home-model]').forEach(b => b.classList.toggle('active', b === btn));
    document.getElementById('homeQuickImg').src = m.images[0];
    document.getElementById('homeQuickModelName').textContent = m.name;
    const link = document.getElementById('homeViewDetailsLink');
    link.href = '#urun/' + m.id;
    link.dataset.route = 'urun/' + m.id;
  });
});

document.getElementById('homeQtyDec').addEventListener('click', () => {
  if (homeQuickQty > 1) {
    homeQuickQty -= 1;
    document.getElementById('homeQtyVal').textContent = homeQuickQty;
  }
});
document.getElementById('homeQtyInc').addEventListener('click', () => {
  homeQuickQty += 1;
  document.getElementById('homeQtyVal').textContent = homeQuickQty;
});
document.getElementById('homeQuickAddBtn').addEventListener('click', () => {
  addModelToCart(homeQuickModel, homeQuickQty);
  tzOpenCart();
  tzShowToast(`${homeQuickQty} set ${TZ_MODELS[homeQuickModel].name} sepete eklendi!`);
});

// Render 4 Model Cards (Homepage + Products Page)
function renderModelCards() {
  const html = Object.values(TZ_MODELS).map(m => `
    <article class="tz-model-card" data-open-model="${m.id}">
      <div class="tz-model-card-img">
        <span class="tz-discount-tag">-25%</span>
        <img src="${m.images[0]}" alt="${m.title}">
      </div>
      <div class="tz-model-card-body">
        <div class="tz-stars" style="font-size:13px;">★★★★★ <span style="color:#7C6B5C;">(4.8)</span></div>
        <h3>${m.title}</h3>
        <div class="tz-model-card-prices">
          <strong>${tzFormatTL(TZ_UNIT_PRICE)}</strong>
          <s>${tzFormatTL(TZ_COMPARE_PRICE)}</s>
        </div>
        <button type="button" class="tz-btn-primary" style="width:100%; margin-top:auto; padding:10px 14px; font-size:14px;">Modeli İncele</button>
      </div>
    </article>
  `).join('');

  document.getElementById('homeModelsGrid').innerHTML = html;
  document.getElementById('collectionModelsGrid').innerHTML = html;

  document.querySelectorAll('[data-open-model]').forEach(card => {
    card.addEventListener('click', () => tzNavigate('urun/' + card.dataset.openModel));
  });
}

// ==================== PDP ====================
function renderPdp(modelId) {
  currentPdpModel = TZ_MODELS[modelId] ? modelId : 'sarman';
  const m = TZ_MODELS[currentPdpModel];

  const others = Object.keys(TZ_MODELS).filter(k => k !== currentPdpModel);
  bundleModels = {
    1: [currentPdpModel],
    2: [currentPdpModel, others[0]],
    3: [currentPdpModel, others[0], others[1]]
  };
  selectedBundleQty = 1;

  document.getElementById('pdpTitle').textContent = `Tekirzade Kupa Seti (${m.name})`;
  document.getElementById('pdpActiveModelLabel').textContent = m.name;
  document.getElementById('pdpMainImg').src = m.images[0];

  document.querySelectorAll('[data-pdp-model]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.pdpModel === currentPdpModel);
  });

  // Put selected model's 2 images first, then remaining
  const orderedImgs = [
    ...m.images,
    ...ALL_GALLERY_IMAGES.filter(img => !m.images.includes(img))
  ];
  const thumbsEl = document.getElementById('pdpThumbs');
  thumbsEl.innerHTML = orderedImgs.map((src, i) => `
    <button type="button" class="tz-thumb ${i === 0 ? 'active' : ''}" data-src="${src}">
      <img src="${src}" alt="Tekirzade Kupa Seti ${i + 1}">
    </button>
  `).join('');
  thumbsEl.querySelectorAll('.tz-thumb').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('pdpMainImg').src = btn.dataset.src;
      thumbsEl.querySelectorAll('.tz-thumb').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  renderBundles();
}

document.querySelectorAll('[data-pdp-model]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.pdpModel;
    currentPdpModel = id;
    const m = TZ_MODELS[id];
    document.getElementById('pdpTitle').textContent = `Tekirzade Kupa Seti (${m.name})`;
    document.getElementById('pdpActiveModelLabel').textContent = m.name;
    document.getElementById('pdpMainImg').src = m.images[0];
    document.querySelectorAll('[data-pdp-model]').forEach(b => b.classList.toggle('active', b === btn));
    bundleModels[1][0] = id;
    bundleModels[selectedBundleQty][0] = id;
    renderBundles();
  });
});

function getBundleCalc(bundle) {
  const raw = TZ_UNIT_PRICE * bundle.qty;
  const finalPrice = raw * (1 - bundle.extraPct / 100);
  const compare = TZ_COMPARE_PRICE * bundle.qty;
  const totalSaved = compare - finalPrice;
  return { finalPrice, compare, totalSaved };
}

function renderBundles() {
  const listEl = document.getElementById('tzBundleList');
  const activeImg = TZ_MODELS[currentPdpModel].images[0];

  listEl.innerHTML = TZ_BUNDLES.map(b => {
    const { finalPrice, compare, totalSaved } = getBundleCalc(b);
    const isSel = b.qty === selectedBundleQty;
    const chosen = bundleModels[b.qty];

    const selectorsHtml = chosen.map((mId, idx) => `
      <div class="tz-bm-row">
        <div class="tz-bm-left">
          <img src="${TZ_MODELS[mId].images[0]}" alt="${TZ_MODELS[mId].name}">
          <span>${idx + 1}. Set — Model:</span>
        </div>
        <select class="tz-bm-select" data-bqty="${b.qty}" data-idx="${idx}">
          ${Object.values(TZ_MODELS).map(opt => `<option value="${opt.id}" ${opt.id === mId ? 'selected' : ''}>${opt.name}</option>`).join('')}
        </select>
      </div>
    `).join('');

    return `
      <div class="tz-bundle-card ${isSel ? 'selected' : ''}" data-select-bundle="${b.qty}">
        ${b.badge ? `<div class="tz-bundle-corner">${b.badge}</div>` : ''}
        <div class="tz-bundle-top">
          <div class="tz-radio"></div>
          <img class="tz-bundle-thumb" src="${activeImg}" alt="${b.label}">
          <div class="tz-bundle-meta">
            <span class="tz-bundle-title">${b.label}</span>
            <span class="tz-bundle-save">TASARRUF: ${tzFormatTL(totalSaved)}</span>
          </div>
          <div class="tz-bundle-prices">
            <div class="tz-bundle-final">${tzFormatTL(finalPrice)}</div>
            <div class="tz-bundle-orig">${tzFormatTL(compare)}</div>
          </div>
        </div>
        <div class="tz-bundle-models">${selectorsHtml}</div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('.tz-bundle-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('select')) return;
      selectedBundleQty = parseInt(card.dataset.selectBundle, 10);
      renderBundles();
    });
  });

  listEl.querySelectorAll('.tz-bm-select').forEach(sel => {
    sel.addEventListener('change', e => {
      e.stopPropagation();
      const bq = parseInt(sel.dataset.bqty, 10);
      const idx = parseInt(sel.dataset.idx, 10);
      bundleModels[bq][idx] = sel.value;
      renderBundles();
    });
  });

  const activeB = TZ_BUNDLES.find(b => b.qty === selectedBundleQty) || TZ_BUNDLES[0];
  document.getElementById('pdpAtcPrice').textContent = tzFormatTL(getBundleCalc(activeB).finalPrice);
}

// PDP Accordions
document.querySelectorAll('#tzAccordion .tz-acc-head').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.tz-acc-item');
    const wasOpen = item.classList.contains('active');
    document.querySelectorAll('#tzAccordion .tz-acc-item').forEach(i => i.classList.remove('active'));
    if (!wasOpen) item.classList.add('active');
  });
});

// ==================== CART ====================
const tzCartDrawer = document.getElementById('tzCartDrawer');
const tzCartOverlay = document.getElementById('tzCartOverlay');

function tzOpenCart() {
  tzCartDrawer.classList.add('open');
  tzCartOverlay.classList.add('open');
  renderTzCart();
}
function tzCloseCart() {
  tzCartDrawer.classList.remove('open');
  tzCartOverlay.classList.remove('open');
}

document.getElementById('tzOpenCartBtn').addEventListener('click', tzOpenCart);
document.getElementById('tzCloseCartBtn').addEventListener('click', tzCloseCart);
tzCartOverlay.addEventListener('click', tzCloseCart);

function addModelToCart(modelId, qtyToAdd) {
  const existing = tzCart.find(i => i.modelId === modelId);
  if (existing) existing.qty += qtyToAdd;
  else tzCart.push({ modelId, qty: qtyToAdd });
  saveTzCart();
}

document.getElementById('pdpAddToCartBtn').addEventListener('click', () => {
  bundleModels[selectedBundleQty].forEach(mId => addModelToCart(mId, 1));
  tzOpenCart();
  tzShowToast(`${selectedBundleQty} set Tekirzade Kupa Seti sepete eklendi!`);
});

document.getElementById('tzFastShippingToggle').addEventListener('change', e => {
  tzFastShipping = e.target.checked;
  saveTzCart();
  renderTzCart();
});

document.getElementById('tzProtectedShippingToggle').addEventListener('change', e => {
  tzProtectedShipping = e.target.checked;
  saveTzCart();
  renderTzCart();
});

function saveTzCart() {
  try {
    localStorage.setItem('tekirzade_demo_cart', JSON.stringify({
      tzCart,
      tzFastShipping,
      tzProtectedShipping
    }));
  } catch (e) {}
}

function loadTzCart() {
  try {
    const raw = localStorage.getItem('tekirzade_demo_cart');
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.tzCart)) tzCart = p.tzCart;
      tzFastShipping = Boolean(p.tzFastShipping);
      tzProtectedShipping = Boolean(p.tzProtectedShipping);
      document.getElementById('tzFastShippingToggle').checked = tzFastShipping;
      document.getElementById('tzProtectedShippingToggle').checked = tzProtectedShipping;
    }
  } catch (e) {}
}

function renderTzCart() {
  const totalSets = tzCart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('tzHeaderCartCount').textContent = totalSets;
  document.getElementById('tzDrawerCount').textContent = totalSets;

  const itemsEl = document.getElementById('tzCartItems');
  const footerEl = document.getElementById('tzCartFooter');

  // Progress bar
  const fillEl = document.getElementById('tzProgressFill');
  const textEl = document.getElementById('tzProgressText');
  if (totalSets === 0) {
    fillEl.style.width = '10%';
    textEl.textContent = '🐾 2 sette ekstra %15, 3 sette ekstra %25 indirim!';
  } else if (totalSets === 1) {
    fillEl.style.width = '50%';
    textEl.textContent = '✓ Ücretsiz Kargo açıldı! 1 set daha ekle, ekstra %15 kazan!';
  } else if (totalSets === 2) {
    fillEl.style.width = '80%';
    textEl.textContent = '🎉 Ekstra %15 indirim açıldı! 1 set daha ekle, %25 indirim kazan!';
  } else {
    fillEl.style.width = '100%';
    textEl.textContent = '🏆 Maksimum indirim (%25) + Ücretsiz Kargo aktif!';
  }

  if (totalSets === 0) {
    itemsEl.innerHTML = `
      <div class="tz-cart-empty">
        <p>Sepetiniz şu an boş.</p>
        <button type="button" class="tz-btn-primary" id="tzEmptyShopBtn">Modelleri İncele</button>
      </div>
    `;
    footerEl.style.display = 'none';
    document.getElementById('tzEmptyShopBtn').addEventListener('click', () => {
      tzCloseCart();
      tzNavigate('urunler');
    });
    return;
  }

  footerEl.style.display = 'block';

  const extraPct = totalSets >= 3 ? 25 : totalSets === 2 ? 15 : 0;
  const discEl = document.getElementById('tzAutoDiscountBanner');
  if (extraPct > 0) {
    discEl.style.display = 'block';
    discEl.textContent = `✓ ${totalSets} set için otomatik %${extraPct} ekstra indirim uygulandı!`;
  } else {
    discEl.style.display = 'none';
  }

  itemsEl.innerHTML = tzCart.map(item => {
    const m = TZ_MODELS[item.modelId] || TZ_MODELS.sarman;
    const lineFinal = TZ_UNIT_PRICE * item.qty * (1 - extraPct / 100);
    const lineCompare = TZ_COMPARE_PRICE * item.qty;
    const lineSave = lineCompare - lineFinal;
    return `
      <div class="tz-cart-line">
        <img src="${m.images[0]}" alt="${m.title}">
        <div class="tz-cart-line-info">
          <div class="tz-cart-line-top">
            <span class="tz-cart-line-title">Tekirzade Kupa Seti</span>
            <button type="button" class="tz-cart-remove" data-rm="${m.id}" aria-label="Kaldır">✕</button>
          </div>
          <div class="tz-cart-variant">Model: ${m.name} (4 Kupa + Metal Stant)</div>
          <div class="tz-cart-line-bottom">
            <div class="tz-stepper">
              <button type="button" data-dec="${m.id}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-inc="${m.id}">+</button>
            </div>
            <div class="tz-line-price">
              <div>${tzFormatTL(lineFinal)}</div>
              <div class="tz-line-save">TASARRUF: ${tzFormatTL(lineSave)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  itemsEl.querySelectorAll('[data-inc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const it = tzCart.find(c => c.modelId === btn.dataset.inc);
      if (it) it.qty += 1;
      saveTzCart();
      renderTzCart();
    });
  });
  itemsEl.querySelectorAll('[data-dec]').forEach(btn => {
    btn.addEventListener('click', () => {
      const it = tzCart.find(c => c.modelId === btn.dataset.dec);
      if (it) {
        it.qty -= 1;
        if (it.qty <= 0) tzCart = tzCart.filter(c => c.modelId !== btn.dataset.dec);
      }
      saveTzCart();
      renderTzCart();
    });
  });
  itemsEl.querySelectorAll('[data-rm]').forEach(btn => {
    btn.addEventListener('click', () => {
      tzCart = tzCart.filter(c => c.modelId !== btn.dataset.rm);
      saveTzCart();
      renderTzCart();
    });
  });

  const productsFinal = TZ_UNIT_PRICE * totalSets * (1 - extraPct / 100);
  const productsCompare = TZ_COMPARE_PRICE * totalSets;
  const extras = (tzFastShipping ? TZ_FAST_SHIPPING : 0) + (tzProtectedShipping ? TZ_PROTECTED_SHIPPING : 0);
  const grandTotal = productsFinal + extras;
  const totalSavings = productsCompare - productsFinal;

  document.getElementById('tzCartSavings').textContent = '-' + tzFormatTL(totalSavings);
  document.getElementById('tzCartTotalLabel').textContent = `Toplam: ${totalSets} Set`;
  document.getElementById('tzCartCompareTotal').textContent = tzFormatTL(productsCompare + extras);
  document.getElementById('tzCartFinalTotal').textContent = tzFormatTL(grandTotal);
}

// Demo Checkout Modal
document.getElementById('tzCheckoutBtn').addEventListener('click', () => {
  const totalSets = tzCart.reduce((s, i) => s + i.qty, 0);
  const totalTxt = document.getElementById('tzCartFinalTotal').textContent;
  const extras = [];
  if (tzFastShipping) extras.push('Hızlı Kargo');
  if (tzProtectedShipping) extras.push('Korumalı Kargo');
  const extraNote = extras.length ? ` (${extras.join(' + ')} dahil)` : ' (Ücretsiz Standart Kargo)';
  document.getElementById('tzDemoModalText').textContent =
    `${totalSets} set Tekirzade Kupa Seti için toplam ${totalTxt}${extraNote} hesaplandı. Bu proje ödev/portföy amaçlı statik demo olduğu için gerçek ödeme alınmaz.`;
  document.getElementById('tzDemoModal').classList.add('open');
});
document.getElementById('tzCloseDemoModal').addEventListener('click', () => {
  document.getElementById('tzDemoModal').classList.remove('open');
});

// Forms
document.getElementById('tzContactForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.reset();
  tzShowToast('Mesajınız alındı! En geç 24 saat içinde dönüş yapılacaktır. (Demo)');
});
document.getElementById('tzNewsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.reset();
  tzShowToast('Tekirzade bültenine abone olduğunuz için teşekkürler!');
});

// ==================== ROUTING ====================
function tzNavigate(route, pushHash = true) {
  tzMainNav.classList.remove('open');
  let viewId = 'view-anasayfa';
  let navKey = 'anasayfa';

  if (route === 'urunler') {
    viewId = 'view-urunler';
    navKey = 'urunler';
  } else if (route === 'urun' || route.startsWith('urun/')) {
    const mId = route.split('/')[1] || 'sarman';
    renderPdp(mId);
    viewId = 'view-urun';
    navKey = 'urunler';
  } else if (route === 'iletisim') {
    viewId = 'view-iletisim';
    navKey = 'iletisim';
  }

  document.querySelectorAll('.tz-view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');
  document.querySelectorAll('.tz-nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === navKey);
  });

  if (pushHash) history.replaceState(null, '', '#' + route);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.querySelectorAll('[data-route]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    tzNavigate(el.dataset.route);
  });
});

window.addEventListener('hashchange', () => {
  const r = (location.hash || '#anasayfa').replace('#', '');
  tzNavigate(r, false);
});

// Init
loadTzCart();
renderModelCards();
renderPdp('sarman');
renderTzCart();
tzNavigate((location.hash || '#anasayfa').replace('#', ''), false);
