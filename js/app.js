/**
 * OPTOMIX.KG × MOND — Main Application Logic
 */

let activeCategory = 'all';
let currentSort = 'popular';
let currentLayout = 'grid-4';
let activeQuickViewProduct = null;
let activeQuickViewColor = null;
let quickViewBoxCount = 1;

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCurrencySelector();
  renderCategories();
  renderCatalog();
  initSearch();
  initModals();
  initWholesaleCalculator();
  initScrollAnimations();
  initHeaderParallax();
  cart.updateUI();
  cart.updateWishlistUI();
});

// Navigation & Smooth Scroll
function initNavigation() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('modalBackdrop');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('active');
      backdrop.classList.toggle('active');
      mobileToggle.classList.toggle('open');
    });
  }

  // Links click
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId.startsWith('#')) return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (mobileNav && mobileNav.classList.contains('active')) {
          mobileNav.classList.remove('active');
          backdrop.classList.remove('active');
          if (mobileToggle) mobileToggle.classList.remove('open');
        }
        const offset = 80;
        const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Currency Selector
function initCurrencySelector() {
  const selector = document.getElementById('currencySelector');
  if (!selector) return;

  selector.value = currentCurrency;
  selector.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    renderCatalog();
    cart.updateUI();
    cart.updateWishlistUI();
    if (typeof initWholesaleCalculator === 'function') {
      initWholesaleCalculator();
    }
    if (activeQuickViewProduct) {
      openQuickView(activeQuickViewProduct.id);
    }
    cart.showToast(`Валюта изменена на ${CURRENCY_RATES[currentCurrency].label}`);
  });
}

// Categories horizontal strip
function renderCategories() {
  const container = document.getElementById('categoriesStrip');
  if (!container) return;

  const displayCats = [
    { id: 'sneakers', name: 'КРОССОВКИ', image: 'assets/images/cat_sneakers.jpg', count: '3 модели' },
    { id: 'keds', name: 'КЕДЫ', image: 'assets/images/cat_keds.jpg', count: '1 модель' },
    { id: 'derby', name: 'ТУФЛИ', image: 'assets/images/cat_derby.jpg', count: '2 модели' },
    { id: 'boots', name: 'БОТИНКИ', image: 'assets/images/cat_boots.jpg', count: '1 модель' },
    { id: 'new', name: 'НОВИНКИ', image: 'assets/images/cat_new.jpg', count: '3 модели' }
  ];

  container.innerHTML = displayCats.map(cat => `
    <div class="category-card" onclick="filterByCategory('${cat.id}')">
      <div class="category-bg-image">
        <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      </div>
      <div class="category-content">
        <div class="category-tag">${cat.count}</div>
        <h3 class="category-title">${cat.name}</h3>
        <div class="category-arrow">
          <span>Смотреть</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </div>
    </div>
  `).join('');
}

// Catalog Filter & Sort
function filterByCategory(catId) {
  activeCategory = catId;
  const filterBtns = document.querySelectorAll('.filter-tab-btn');
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === catId);
  });
  renderCatalog();

  const catalogSection = document.getElementById('catalogSection');
  if (catalogSection) {
    const offset = 80;
    const targetPos = catalogSection.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: targetPos, behavior: 'smooth' });
  }
}

function setCatalogSort(sortValue) {
  currentSort = sortValue;
  renderCatalog();
}

function setCatalogLayout(layout) {
  currentLayout = layout;
  const gridBtn = document.getElementById('btnLayoutGrid');
  const listBtn = document.getElementById('btnLayoutEditorial');
  if (gridBtn && listBtn) {
    gridBtn.classList.toggle('active', layout === 'grid-4');
    listBtn.classList.toggle('active', layout === 'editorial-2');
  }
  const gridContainer = document.getElementById('catalogGrid');
  if (gridContainer) {
    gridContainer.className = `catalog-grid ${layout}`;
  }
}

function getFilteredProducts() {
  let list = [...PRODUCTS_DATA];

  if (activeCategory === 'mond') {
    list = list.filter(p => p.brand === 'MOND');
  } else if (activeCategory !== 'all') {
    list = list.filter(p => p.category === activeCategory);
  }

  if (currentSort === 'price-asc') {
    list.sort((a, b) => a.pricePairKGS - b.pricePairKGS);
  } else if (currentSort === 'price-desc') {
    list.sort((a, b) => b.pricePairKGS - a.pricePairKGS);
  } else if (currentSort === 'new') {
    list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  } else {
    // Default popular
    list.sort((a, b) => (b.isHit ? 1 : 0) - (a.isHit ? 1 : 0));
  }

  return list;
}

function renderCatalog() {
  const container = document.getElementById('catalogGrid');
  const countEl = document.getElementById('catalogResultsCount');
  if (!container) return;

  const products = getFilteredProducts();
  if (countEl) countEl.textContent = `${products.length} моделей`;

  if (products.length === 0) {
    container.innerHTML = `
      <div class="catalog-empty">
        <p>В выбранной категории пока нет позиций.</p>
        <button class="btn-primary" onclick="filterByCategory('all')">Показать весь каталог</button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map(product => {
    const isWishlisted = cart.isInWishlist(product.id);
    const boxCostKGS = product.pricePairKGS * product.pairsPerBox;

    const sizesStr = product.sizeRun.map(s => `${s.size} (${s.qty}п)`).join(' · ');

    const colorsHtml = product.colors.map(c => `
      <span class="color-dot" style="background-color: ${c.code}; border: 1px solid ${c.secondary};" title="${c.name}"></span>
    `).join('');

    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-media" onclick="openQuickView('${product.id}')">
          <img src="${product.image}" alt="${product.name}" class="img-primary" loading="lazy">
          <img src="${product.imageAlt}" alt="${product.name}" class="img-secondary" loading="lazy">
          
          <div class="product-badges">
            ${product.isBrandFounder ? '<span class="badge-mond">MOND OWN BRAND</span>' : ''}
            ${product.badge ? `<span class="badge-status">${product.badge}</span>` : ''}
          </div>

          <button type="button" class="btn-wishlist ${isWishlisted ? 'active' : ''}" 
                  onclick="event.stopPropagation(); cart.toggleWishlist('${product.id}'); this.classList.toggle('active');" 
                  title="В избранное">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? '#00A85A' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>

        <div class="product-details">
          <div class="product-brand-line">
            <span class="p-brand ${product.brand === 'MOND' ? 'mond-gold' : ''}">${product.brand}</span>
            <span class="p-article">Арт. ${product.article}</span>
          </div>

          <h3 class="product-title" onclick="openQuickView('${product.id}')">${product.name}</h3>

          <div class="product-sizes-run">
            <span class="sizes-label">Линейка (${product.pairsPerBox} пар):</span>
            <span class="sizes-values">${sizesStr}</span>
          </div>

          <div class="product-swatches">
            <span class="swatches-label">Цвета:</span>
            <div class="swatches-list">${colorsHtml}</div>
          </div>

          <div class="product-price-block">
            <div class="price-main">
              <span class="price-num">${cart.formatCurrency(product.pricePairKGS)}</span>
              <span class="price-unit">/ пара</span>
            </div>
            <div class="price-box-total">
              ${cart.formatCurrency(boxCostKGS)} за коробку
            </div>
          </div>

          <div class="product-card-actions">
            <button type="button" class="btn-product-detail" onclick="openQuickView('${product.id}')">
              ПОДРОБНЕЕ
            </button>
            <button type="button" class="btn-product-wa" onclick="directProductWhatsApp('${product.id}')" title="Быстрый заказ в WhatsApp">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Quick View Modal
function openQuickView(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  activeQuickViewProduct = product;
  activeQuickViewColor = product.colors[0].name;
  quickViewBoxCount = 1;

  const modal = document.getElementById('quickViewModal');
  const backdrop = document.getElementById('modalBackdrop');
  if (!modal || !backdrop) return;

  const content = document.getElementById('quickViewModalContent');
  if (!content) return;

  const totalPairsInBox = product.pairsPerBox;
  const boxCostKGS = product.pricePairKGS * totalPairsInBox;

  const sizeTableRows = product.sizeRun.map(s => `
    <div class="size-pill">
      <span class="sz-num">${s.size}</span>
      <span class="sz-qty">${s.qty} пар</span>
    </div>
  `).join('');

  const colorsOptions = product.colors.map(c => `
    <label class="color-select-btn ${c.name === activeQuickViewColor ? 'selected' : ''}" onclick="selectQuickViewColor('${c.name}', this)">
      <span class="c-preview" style="background-color: ${c.code}; border-color: ${c.secondary}"></span>
      <span class="c-name">${c.name}</span>
    </label>
  `).join('');

  content.innerHTML = `
    <div class="qv-grid">
      <div class="qv-media-col">
        <div class="qv-main-image">
          <img id="qvMainImg" src="${product.image}" alt="${product.name}">
        </div>
        <div class="qv-thumbs">
          <img src="${product.image}" class="qv-thumb active" onclick="setQuickViewImage(this.src, this)" alt="Вид 1">
          <img src="${product.imageAlt}" class="qv-thumb" onclick="setQuickViewImage(this.src, this)" alt="Вид 2">
        </div>
        <div class="qv-origin-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/></svg>
          ${product.origin}
        </div>
      </div>

      <div class="qv-info-col">
        <div class="qv-header">
          <div class="qv-brand-tag ${product.brand === 'MOND' ? 'mond-tag' : ''}">
            ${product.brand === 'MOND' ? '★ MOND — СОБСТВЕННЫЙ БРЕНД OPTOMIX' : 'OPTOMIX WHOLESALE'}
          </div>
          <h2 class="qv-title">${product.name}</h2>
          <div class="qv-article">Артикул: <strong>${product.article}</strong> • Сезон: ${product.season}</div>
        </div>

        <div class="qv-pricing-card">
          <div class="qv-price-row">
            <div>
              <div class="qv-label">Оптовая цена за пару:</div>
              <div class="qv-price-main">${cart.formatCurrency(product.pricePairKGS)}</div>
            </div>
            <div class="qv-line-price">
              <div class="qv-label">За коробку (${totalPairsInBox} пар):</div>
              <div class="qv-price-box" id="qvBoxTotalCost">${cart.formatCurrency(boxCostKGS)}</div>
            </div>
          </div>
          <div class="qv-retail-note">
            Рекомендуемая розница: <strong>${cart.formatCurrency(product.suggestedRetailKGS)}</strong> (маржинальность ~125%)
          </div>
        </div>

        <div class="qv-section">
          <div class="qv-sec-title">ЦВЕТОВАЯ ВЕРСИЯ:</div>
          <div class="qv-colors-group">
            ${colorsOptions}
          </div>
        </div>

        <div class="qv-section">
          <div class="qv-sec-title">РАЗМЕРНАЯ СЕТКА В КОРОБКЕ (РОСТОВКА ${totalPairsInBox} ПАР):</div>
          <div class="qv-sizes-row">
            ${sizeTableRows}
          </div>
        </div>

        <div class="qv-section">
          <div class="qv-sec-title">МАТЕРИАЛЫ И ТЕХНОЛОГИИ:</div>
          <p class="qv-materials-desc">${product.materials}</p>
          <p class="qv-text">${product.description}</p>
        </div>

        <div class="qv-order-control">
          <div class="qv-qty-block">
            <span class="qv-qty-label">Количество коробок:</span>
            <div class="box-stepper large">
              <button type="button" class="btn-step" onclick="changeQuickViewQty(-1)">-</button>
              <span class="step-value" id="qvBoxQtyDisplay">1 линейка (8 пар)</span>
              <button type="button" class="btn-step" onclick="changeQuickViewQty(1)">+</button>
            </div>
          </div>

          <div class="qv-buttons-row">
            <button type="button" class="btn-primary qv-btn-cart" onclick="addCurrentQuickViewToCart()">
              ДОБАВИТЬ В ОПТОВЫЙ ЗАКАЗ
            </button>
            <button type="button" class="btn-secondary-emerald qv-btn-wa" onclick="orderCurrentQuickViewWhatsApp()">
              ЗАКАЗАТЬ В WHATSAPP
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');
  backdrop.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeQuickView() {
  const modal = document.getElementById('quickViewModal');
  const backdrop = document.getElementById('modalBackdrop');
  if (modal && backdrop) {
    modal.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function setQuickViewImage(src, thumbEl) {
  const main = document.getElementById('qvMainImg');
  if (main) main.src = src;
  document.querySelectorAll('.qv-thumb').forEach(t => t.classList.remove('active'));
  if (thumbEl) thumbEl.classList.add('active');
}

function selectQuickViewColor(colorName, btnEl) {
  activeQuickViewColor = colorName;
  document.querySelectorAll('.color-select-btn').forEach(b => b.classList.remove('selected'));
  if (btnEl) btnEl.classList.add('selected');
}

function changeQuickViewQty(delta) {
  if (!activeQuickViewProduct) return;
  quickViewBoxCount = Math.max(1, quickViewBoxCount + delta);
  const display = document.getElementById('qvBoxQtyDisplay');
  const costDisplay = document.getElementById('qvBoxTotalCost');
  const totalPairs = quickViewBoxCount * activeQuickViewProduct.pairsPerBox;
  const totalKGS = totalPairs * activeQuickViewProduct.pricePairKGS;

  if (display) {
    display.textContent = `${quickViewBoxCount} лин. (${totalPairs} пар)`;
  }
  if (costDisplay) {
    costDisplay.textContent = cart.formatCurrency(totalKGS);
  }
}

function addCurrentQuickViewToCart() {
  if (!activeQuickViewProduct) return;
  cart.addToCart(activeQuickViewProduct.id, activeQuickViewColor, quickViewBoxCount);
  closeQuickView();
}

function orderCurrentQuickViewWhatsApp() {
  if (!activeQuickViewProduct) return;
  const totalPairs = quickViewBoxCount * activeQuickViewProduct.pairsPerBox;
  const totalKGS = totalPairs * activeQuickViewProduct.pricePairKGS;

  const text = `Здравствуйте! Хочу заказать модель в OPTOMIX.KG:\n` +
    `• Модель: *${activeQuickViewProduct.name}* [${activeQuickViewProduct.article}]\n` +
    `• Бренд: ${activeQuickViewProduct.brand}\n` +
    `• Цвет: ${activeQuickViewColor || activeQuickViewProduct.colors[0].name}\n` +
    `• Объем: *${quickViewBoxCount} линейка* (${totalPairs} пар)\n` +
    `• Сумма: ${cart.formatCurrency(totalKGS)}\n\n` +
    `Подтвердите, пожалуйста, наличие на складе на Дордое и способ отправки.`;

  const url = `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function directProductWhatsApp(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const text = `Здравствуйте! Интересует оптовая поставка модели *${product.name}* (${product.brand}, арт. ${product.article}). ` +
    `Линейка: ${product.pairsPerBox} пар по ${product.pricePairKGS} сом/пара. Отправьте актуальное наличие и условия доставки.`;
  const url = `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

// Search Modal
function initSearch() {
  const searchInput = document.getElementById('searchModalInput');
  const searchResults = document.getElementById('searchResultsContainer');
  if (!searchInput || !searchResults) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    if (query.length < 2) {
      searchResults.innerHTML = `
        <div class="search-hint">Введите название модели, бренд (MOND / OPTOMIX) или категорию (кроссовки, ботинки...)</div>
      `;
      return;
    }

    const matches = PRODUCTS_DATA.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.article.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.categoryName.toLowerCase().includes(query) ||
      p.materials.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      searchResults.innerHTML = `
        <div class="search-empty">По запросу «${query}» ничего не найдено.</div>
      `;
      return;
    }

    searchResults.innerHTML = matches.map(p => `
      <div class="search-item" onclick="closeSearchModal(); openQuickView('${p.id}')">
        <img src="${p.image}" alt="${p.name}" class="search-item-thumb">
        <div class="search-item-info">
          <div class="search-item-title">${p.name}</div>
          <div class="search-item-brand">${p.brand} • ${p.categoryName} • Арт. ${p.article}</div>
          <div class="search-item-price">${cart.formatCurrency(p.pricePairKGS)} / пара (линейка ${p.pairsPerBox} пар)</div>
        </div>
        <div class="search-item-arrow">→</div>
      </div>
    `).join('');
  });
}

function openSearchModal() {
  const modal = document.getElementById('searchModal');
  const backdrop = document.getElementById('modalBackdrop');
  const input = document.getElementById('searchModalInput');
  if (modal && backdrop) {
    modal.classList.add('active');
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 100);
    }
  }
}

function closeSearchModal() {
  const modal = document.getElementById('searchModal');
  const backdrop = document.getElementById('modalBackdrop');
  if (modal && backdrop) {
    modal.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Price List Modal
function openPriceListModal() {
  const modal = document.getElementById('priceListModal');
  const backdrop = document.getElementById('modalBackdrop');
  if (modal && backdrop) {
    modal.classList.add('active');
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closePriceListModal() {
  const modal = document.getElementById('priceListModal');
  const backdrop = document.getElementById('modalBackdrop');
  if (modal && backdrop) {
    modal.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function handlePriceListRequest(e) {
  e.preventDefault();
  const phone = document.getElementById('priceListPhone')?.value.trim();
  const channel = document.querySelector('input[name="priceChannel"]:checked')?.value || 'WhatsApp';
  const name = document.getElementById('priceListName')?.value.trim() || 'Оптовый клиент';

  const text = `Здравствуйте! Меня зовут ${name}. Запрашиваю полный Оптовый Каталог и Прайс-лист OPTOMIX & MOND 2026 на номер ${phone}.`;
  const url = `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encodeURIComponent(text)}`;
  
  closePriceListModal();
  cart.showToast('Запрос на оптовый прайс сформирован. Перенаправляем в WhatsApp...');
  setTimeout(() => window.open(url, '_blank'), 600);
}

// Modals Common
function initModals() {
  const backdrop = document.getElementById('modalBackdrop');
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      cart.closeCartDrawer();
      cart.closeWishlistDrawer();
      closeQuickView();
      closeSearchModal();
      closePriceListModal();
      const mobileNav = document.getElementById('mobileNavDrawer');
      const mobileToggle = document.getElementById('mobileMenuToggle');
      if (mobileNav) mobileNav.classList.remove('active');
      if (mobileToggle) mobileToggle.classList.remove('open');
    });
  }

  // Escape key close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      cart.closeCartDrawer();
      cart.closeWishlistDrawer();
      closeQuickView();
      closeSearchModal();
      closePriceListModal();
    }
  });
}

// Scroll & Reveal Animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal-on-scroll, .section-header, .editorial-split, .brand-master-block, .about-stats-grid, .advantages-strip').forEach(el => {
    observer.observe(el);
  });
}

// Hero Parallax on mouse/scroll
function initHeaderParallax() {
  const heroBigText = document.querySelector('.hero-giant-watermark');
  const heroShoe = document.querySelector('.hero-shoe-composition');

  if (window.matchMedia('(pointer: fine)').matches && heroBigText && heroShoe) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      heroBigText.style.transform = `translate3d(${-x * 0.8}px, ${-y * 0.8}px, 0)`;
      heroShoe.style.transform = `translate3d(${x * 0.5}px, ${y * 0.5}px, 0)`;
    });
  }
}
