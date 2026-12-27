/* Nefes Alan Stitch — Statik E-Ticaret Demo Scripti */

const UNIT_PRICE = 1835.9;
const COMPARE_PRICE = 2700.0;
const FAST_SHIPPING_PRICE = 100.0;

const PRODUCTS = {
  mavi: {
    id: 'mavi',
    title: 'Nefes Alan Stitch (Mavi)',
    defaultColor: 'Mavi',
    images: ['stitch-images/mavi-1.jpg', 'stitch-images/pembe-1.jpg', 'stitch-images/pembe-2.jpg', 'stitch-images/pembe-3.jpg'],
    review: {
      name: 'Elif K.',
      text: 'Mavi Stitch beklentilerimi fazlasıyla aştı. Çok yumuşak, nefes alma hissi gerçekten huzur veriyor. Herkese tavsiye ederim!'
    }
  },
  pembe: {
    id: 'pembe',
    title: 'Nefes Alan Stitch (Pembe)',
    defaultColor: 'Pembe',
    images: ['stitch-images/pembe-1.jpg', 'stitch-images/pembe-2.jpg', 'stitch-images/pembe-3.jpg', 'stitch-images/mavi-1.jpg'],
    review: {
      name: 'Zeynep A.',
      text: 'Pembe rengi fotoğraflardakinden bile daha tatlı! Dokusu pamuk gibi, nefes ritmi ve sıcak ışığı gece çok rahatlatıyor.'
    }
  }
};

const COLOR_IMG = {
  Mavi: 'stitch-images/mavi-1.jpg',
  Pembe: 'stitch-images/pembe-1.jpg'
};

const BUNDLES = [
  { qty: 1, title: '1 Adet', extraDiscount: 0, cornerBadge: '' },
  { qty: 2, title: '2 Adet', extraDiscount: 10, cornerBadge: 'EKSTRA %10 İNDİRİM' },
  { qty: 3, title: '3 Adet', extraDiscount: 20, cornerBadge: 'EN AVANTAJLI • %20' }
];

// State
let currentProductKey = 'mavi';
let selectedBundleQty = 1;
let bundleColors = {
  1: ['Mavi'],
  2: ['Mavi', 'Pembe'],
  3: ['Mavi', 'Pembe', 'Mavi']
};
let cart = []; // { color: 'Mavi'|'Pembe', qty: number }
let fastShippingEnabled = false;

// Helpers
function formatTL(val) {
  return val.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// Announcement Bar Slider
const announcements = [
  'Yılbaşına Özel İndirim Başladı',
  '14 Gün Koşulsuz İade'
];
let annIndex = 0;

function updateAnnouncement() {
  document.getElementById('annText').textContent = announcements[annIndex];
}

document.getElementById('annPrev').addEventListener('click', () => {
  annIndex = (annIndex - 1 + announcements.length) % announcements.length;
  updateAnnouncement();
});
document.getElementById('annNext').addEventListener('click', () => {
  annIndex = (annIndex + 1) % announcements.length;
  updateAnnouncement();
});
setInterval(() => {
  annIndex = (annIndex + 1) % announcements.length;
  updateAnnouncement();
}, 4500);

// Mobile Menu
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
mobileMenuBtn.addEventListener('click', () => mainNav.classList.toggle('open'));

// Render Product Cards (Homepage & Collection Page)
function renderProductGrids() {
  const html = Object.values(PRODUCTS).map(p => `
    <article class="product-card" data-open-product="${p.id}">
      <div class="product-card-img">
        <span class="product-card-badge">%32 İndirim</span>
        <img src="${p.images[0]}" alt="${p.title}">
      </div>
      <div class="product-card-body">
        <div class="product-card-rating">
          <span class="stars">★★★★★</span>
          <span>(4.8)</span>
        </div>
        <h3 class="product-card-title">${p.title}</h3>
        <div class="product-card-prices">
          <strong>${formatTL(UNIT_PRICE)}</strong>
          <s>${formatTL(COMPARE_PRICE)}</s>
        </div>
        <button type="button" class="btn-primary" style="width:100%; margin-top:auto;">Ürünü İncele</button>
      </div>
    </article>
  `).join('');

  document.getElementById('homeProductsGrid').innerHTML = html;
  document.getElementById('collectionProductsGrid').innerHTML = html;

  document.querySelectorAll('[data-open-product]').forEach(card => {
    card.addEventListener('click', () => {
      navigateTo('urun/' + card.dataset.openProduct);
    });
  });
}

// Render Product Detail Page
function renderPDP(key) {
  currentProductKey = PRODUCTS[key] ? key : 'mavi';
  const prod = PRODUCTS[currentProductKey];

  // Set default colors for bundle selectors based on opened product
  const primary = prod.defaultColor;
  const secondary = primary === 'Mavi' ? 'Pembe' : 'Mavi';
  bundleColors = {
    1: [primary],
    2: [primary, secondary],
    3: [primary, secondary, primary]
  };
  selectedBundleQty = 1;

  document.getElementById('pdpTitle').textContent = prod.title;
  document.getElementById('pdpMainImg').src = prod.images[0];
  document.getElementById('pdpMainImg').alt = prod.title;

  // Thumbnails
  const thumbsEl = document.getElementById('pdpThumbs');
  thumbsEl.innerHTML = prod.images.map((img, i) => `
    <button type="button" class="pdp-thumb ${i === 0 ? 'active' : ''}" data-thumb-src="${img}">
      <img src="${img}" alt="${prod.title} ${i + 1}">
    </button>
  `).join('');
  thumbsEl.querySelectorAll('.pdp-thumb').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('pdpMainImg').src = btn.dataset.thumbSrc;
      thumbsEl.querySelectorAll('.pdp-thumb').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Single Review
  document.getElementById('pdpSingleReview').innerHTML = `
    <div class="sr-avatar">${prod.review.name.charAt(0)}</div>
    <div style="flex:1; min-width:0;">
      <div class="sr-head">
        <span class="sr-name">
          ${prod.review.name}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.37 7.86a.9.9 0 0 0-1.27-1.27l-4.73 4.73-1.6-1.6a.9.9 0 1 0-1.27 1.27l2.24 2.24a.9.9 0 0 0 1.27 0l5.36-5.37Z" fill="#5C7A9E"/></svg>
        </span>
        <span class="stars" style="font-size:13px;">★★★★★</span>
      </div>
      <p class="sr-text">${prod.review.text}</p>
    </div>
  `;

  renderQuantityBreaks();
}

function getBundlePrice(bundle) {
  const base = UNIT_PRICE * bundle.qty;
  const finalPrice = base * (1 - bundle.extraDiscount / 100);
  const compare = COMPARE_PRICE * bundle.qty;
  const savings = compare - finalPrice;
  return { finalPrice, compare, savings };
}

function renderQuantityBreaks() {
  const qbList = document.getElementById('qbList');
  const prod = PRODUCTS[currentProductKey];

  qbList.innerHTML = BUNDLES.map(b => {
    const { finalPrice, compare, savings } = getBundlePrice(b);
    const isSelected = b.qty === selectedBundleQty;
    const colors = bundleColors[b.qty];

    const variantRows = colors.map((col, idx) => `
      <div class="qb-var-row">
        <div class="qb-var-left">
          <img src="${COLOR_IMG[col]}" alt="${col}">
          <span>${idx + 1}. Ürün — Renk:</span>
        </div>
        <select class="qb-var-select" data-bqty="${b.qty}" data-idx="${idx}">
          <option value="Mavi" ${col === 'Mavi' ? 'selected' : ''}>Mavi</option>
          <option value="Pembe" ${col === 'Pembe' ? 'selected' : ''}>Pembe</option>
        </select>
      </div>
    `).join('');

    return `
      <div class="qb-card ${isSelected ? 'selected' : ''}" data-select-qty="${b.qty}">
        ${b.cornerBadge ? `<div class="qb-corner-badge">${b.cornerBadge}</div>` : ''}
        <div class="qb-top">
          <div class="qb-radio"></div>
          <img class="qb-thumb" src="${prod.images[0]}" alt="${b.title}">
          <div class="qb-title-group">
            <span class="qb-title">${b.title}</span>
            <span class="qb-save-badge">TASARRUF: ${formatTL(savings)}</span>
          </div>
          <div class="qb-prices">
            <div class="qb-final-price">${formatTL(finalPrice)}</div>
            <div class="qb-orig-price">${formatTL(compare)}</div>
          </div>
        </div>
        <div class="qb-variants">
          ${variantRows}
        </div>
      </div>
    `;
  }).join('');

  // Click anywhere on card to select bundle (except dropdown)
  qbList.querySelectorAll('.qb-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('select')) return;
      selectedBundleQty = parseInt(card.dataset.selectQty, 10);
      renderQuantityBreaks();
    });
  });

  // Color selector changes
  qbList.querySelectorAll('.qb-var-select').forEach(sel => {
    sel.addEventListener('change', e => {
      e.stopPropagation();
      const bq = parseInt(sel.dataset.bqty, 10);
      const idx = parseInt(sel.dataset.idx, 10);
      bundleColors[bq][idx] = sel.value;
      renderQuantityBreaks();
    });
  });

  // Sync ATC button price
  const activeBundle = BUNDLES.find(b => b.qty === selectedBundleQty) || BUNDLES[0];
  document.getElementById('atcBtnPrice').textContent = formatTL(getBundlePrice(activeBundle).finalPrice);
}

// FAQ Accordion
document.querySelectorAll('#pdpFaq .faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('active');
    document.querySelectorAll('#pdpFaq .faq-item').forEach(i => i.classList.remove('active'));
    if (!wasOpen) item.classList.add('active');
  });
});

// ==================== CART LOGIC ====================
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  renderCart();
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
}

document.getElementById('openCartBtn').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

document.getElementById('addToCartBtn').addEventListener('click', () => {
  const chosenColors = bundleColors[selectedBundleQty];
  chosenColors.forEach(color => {
    const existing = cart.find(item => item.color === color);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ color, qty: 1 });
    }
  });
  saveCart();
  openCart();
  showToast(`${selectedBundleQty} adet Nefes Alan Stitch sepete eklendi!`);
});

document.getElementById('fastShippingToggle').addEventListener('change', e => {
  fastShippingEnabled = e.target.checked;
  saveCart();
  renderCart();
});

function saveCart() {
  try {
    localStorage.setItem('stitch_demo_cart', JSON.stringify({ cart, fastShippingEnabled }));
  } catch (e) {}
}

function loadCart() {
  try {
    const raw = localStorage.getItem('stitch_demo_cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.cart)) cart = parsed.cart;
      fastShippingEnabled = Boolean(parsed.fastShippingEnabled);
      document.getElementById('fastShippingToggle').checked = fastShippingEnabled;
    }
  } catch (e) {}
}

function renderCart() {
  const totalProductQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalCountWithShipping = totalProductQty + (fastShippingEnabled && totalProductQty > 0 ? 1 : 0);

  document.getElementById('headerCartCount').textContent = totalProductQty;
  document.getElementById('drawerCartCount').textContent = totalProductQty;

  const container = document.getElementById('cartItemsContainer');
  const footer = document.getElementById('cartFooter');

  if (totalProductQty === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <p>Sepetiniz şu an boş.</p>
        <button type="button" class="btn-primary" id="emptyShopBtn">Alışverişe Devam Et</button>
      </div>
    `;
    footer.style.display = 'none';
    document.getElementById('emptyShopBtn').addEventListener('click', () => {
      closeCart();
      navigateTo('urunler');
    });
    return;
  }

  footer.style.display = 'block';

  // Automatic tier discount: 3+ -> 20%, 2 -> 10%, 1 -> 0%
  const extraPct = totalProductQty >= 3 ? 20 : totalProductQty === 2 ? 10 : 0;
  const discountInfoEl = document.getElementById('cartAutoDiscountInfo');
  if (extraPct > 0) {
    discountInfoEl.style.display = 'block';
    discountInfoEl.textContent = `✓ ${totalProductQty} adet için otomatik %${extraPct} ekstra indirim uygulandı!`;
  } else {
    discountInfoEl.style.display = 'none';
  }

  container.innerHTML = cart.map(item => {
    const lineRaw = UNIT_PRICE * item.qty;
    const lineFinal = lineRaw * (1 - extraPct / 100);
    const lineCompare = COMPARE_PRICE * item.qty;
    const lineSaved = lineCompare - lineFinal;

    return `
      <div class="cart-line">
        <img src="${COLOR_IMG[item.color]}" alt="Nefes Alan Stitch ${item.color}">
        <div class="cart-line-info">
          <div class="cart-line-top">
            <span class="cart-line-title">Nefes Alan Stitch</span>
            <button type="button" class="cart-remove-btn" data-remove="${item.color}" aria-label="Kaldır">✕</button>
          </div>
          <div class="cart-line-variant">Renk: ${item.color}</div>
          <div class="cart-line-bottom">
            <div class="qty-stepper">
              <button type="button" data-dec="${item.color}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-inc="${item.color}">+</button>
            </div>
            <div class="cart-line-price">
              <div>${formatTL(lineFinal)}</div>
              <div class="cart-line-save">TASARRUF: ${formatTL(lineSaved)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-inc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const it = cart.find(c => c.color === btn.dataset.inc);
      if (it) it.qty += 1;
      saveCart();
      renderCart();
    });
  });

  container.querySelectorAll('[data-dec]').forEach(btn => {
    btn.addEventListener('click', () => {
      const it = cart.find(c => c.color === btn.dataset.dec);
      if (it) {
        it.qty -= 1;
        if (it.qty <= 0) cart = cart.filter(c => c.color !== btn.dataset.dec);
      }
      saveCart();
      renderCart();
    });
  });

  container.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      cart = cart.filter(c => c.color !== btn.dataset.remove);
      saveCart();
      renderCart();
    });
  });

  const subtotalProducts = UNIT_PRICE * totalProductQty * (1 - extraPct / 100);
  const compareProducts = COMPARE_PRICE * totalProductQty;
  const shippingAdd = fastShippingEnabled ? FAST_SHIPPING_PRICE : 0;
  const finalTotal = subtotalProducts + shippingAdd;
  const totalSavings = compareProducts - subtotalProducts;

  document.getElementById('cartSavingsVal').textContent = '-' + formatTL(totalSavings);
  document.getElementById('cartTotalLabel').textContent = `Toplam: ${totalCountWithShipping} Ürün`;
  document.getElementById('cartCompareTotal').textContent = formatTL(compareProducts + shippingAdd);
  document.getElementById('cartFinalTotal').textContent = formatTL(finalTotal);
}

// Demo Checkout Modal
document.getElementById('checkoutBtn').addEventListener('click', () => {
  const qty = cart.reduce((s, i) => s + i.qty, 0);
  const total = document.getElementById('cartFinalTotal').textContent;
  const fsNote = fastShippingEnabled ? ' (Hızlı Kargo dahil)' : ' (Ücretsiz Standart Kargo)';
  document.getElementById('demoModalText').textContent =
    `${qty} adet Nefes Alan Stitch için toplam ${total}${fsNote} hesaplandı. Bu proje portföy/ödev amaçlı çalışan statik demo olduğu için gerçek ödeme alınmaz.`;
  document.getElementById('demoModal').classList.add('open');
});

document.getElementById('closeDemoModal').addEventListener('click', () => {
  document.getElementById('demoModal').classList.remove('open');
});

// Contact & Newsletter Forms
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.reset();
  showToast('Mesajınız alındı! En geç 24 saat içinde dönüş yapılacaktır. (Demo)');
});

document.getElementById('footerNewsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.reset();
  showToast('Bültenimize abone olduğunuz için teşekkürler!');
});

// ==================== ROUTING ====================
function navigateTo(route, pushHash = true) {
  mainNav.classList.remove('open');

  let viewId = 'view-anasayfa';
  let navKey = 'anasayfa';

  if (route === 'urunler') {
    viewId = 'view-urunler';
    navKey = 'urunler';
  } else if (route.startsWith('urun/')) {
    const pKey = route.split('/')[1] || 'mavi';
    renderPDP(pKey);
    viewId = 'view-urun';
    navKey = 'urunler';
  } else if (route === 'iletisim') {
    viewId = 'view-iletisim';
    navKey = 'iletisim';
  }

  document.querySelectorAll('.page-view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.route === navKey);
  });

  if (pushHash) {
    history.replaceState(null, '', '#' + route);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.querySelectorAll('[data-route]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(el.dataset.route);
  });
});

window.addEventListener('hashchange', () => {
  const r = (location.hash || '#anasayfa').replace('#', '');
  navigateTo(r, false);
});

// Init
loadCart();
renderProductGrids();
renderPDP('mavi');
renderCart();
const initRoute = (location.hash || '#anasayfa').replace('#', '');
navigateTo(initRoute, false);
