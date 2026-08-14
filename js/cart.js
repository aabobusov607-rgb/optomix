/**
 * OPTOMIX.KG × MOND — B2B Wholesale Cart & Wishlist System
 */

class WholesaleCart {
  constructor() {
    this.items = this.loadCart();
    this.wishlist = this.loadWishlist();
  }

  loadCart() {
    try {
      const saved = localStorage.getItem('optomix_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  saveCart() {
    try {
      localStorage.setItem('optomix_cart', JSON.stringify(this.items));
    } catch (e) {}
    this.updateUI();
  }

  loadWishlist() {
    try {
      const saved = localStorage.getItem('optomix_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  saveWishlist() {
    try {
      localStorage.setItem('optomix_wishlist', JSON.stringify(this.wishlist));
    } catch (e) {}
    this.updateWishlistUI();
  }

  addToCart(productId, colorName, boxCount = 1) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    const existingIndex = this.items.findIndex(
      item => item.productId === productId && item.colorName === colorName
    );

    if (existingIndex > -1) {
      this.items[existingIndex].boxCount += Number(boxCount);
    } else {
      this.items.push({
        productId,
        productName: product.name,
        article: product.article,
        brand: product.brand,
        colorName: colorName || product.colors[0].name,
        pricePairKGS: product.pricePairKGS,
        pairsPerBox: product.pairsPerBox,
        image: product.image,
        boxCount: Number(boxCount)
      });
    }

    this.saveCart();
    this.showToast(`Добавлено: ${product.name} (${boxCount} лин.)`);
    this.openCartDrawer();
  }

  removeFromCart(index) {
    if (this.items[index]) {
      const removed = this.items.splice(index, 1)[0];
      this.saveCart();
      this.showToast(`Удалено: ${removed.productName}`);
    }
  }

  updateBoxCount(index, count) {
    if (this.items[index]) {
      const newCount = Math.max(1, parseInt(count, 10) || 1);
      this.items[index].boxCount = newCount;
      this.saveCart();
    }
  }

  clearCart() {
    this.items = [];
    this.saveCart();
  }

  getSummary() {
    let totalBoxes = 0;
    let totalPairs = 0;
    let subtotalKGS = 0;

    this.items.forEach(item => {
      totalBoxes += item.boxCount;
      const pairs = item.boxCount * item.pairsPerBox;
      totalPairs += pairs;
      subtotalKGS += pairs * item.pricePairKGS;
    });

    let discountPercent = 0;
    if (totalBoxes >= 10) {
      discountPercent = 7;
    } else if (totalBoxes >= 5) {
      discountPercent = 3;
    }

    const discountAmountKGS = Math.round(subtotalKGS * (discountPercent / 100));
    const finalTotalKGS = subtotalKGS - discountAmountKGS;

    return {
      totalBoxes,
      totalPairs,
      subtotalKGS,
      discountPercent,
      discountAmountKGS,
      finalTotalKGS
    };
  }

  formatCurrency(amountKGS) {
    const config = CURRENCY_RATES[currentCurrency] || CURRENCY_RATES.KGS;
    const converted = Math.round(amountKGS * config.rate);
    return `${converted.toLocaleString('ru-RU')} ${config.symbol}`;
  }

  toggleWishlist(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    const index = this.wishlist.indexOf(productId);
    if (index > -1) {
      this.wishlist.splice(index, 1);
      this.showToast(`Удалено из избранного: ${product.name}`);
    } else {
      this.wishlist.push(productId);
      this.showToast(`Добавлено в избранное: ${product.name}`);
    }
    this.saveWishlist();
  }

  isInWishlist(productId) {
    return this.wishlist.includes(productId);
  }

  generateWhatsAppOrderUrl(customerData = {}) {
    const summary = this.getSummary();
    if (this.items.length === 0) return null;

    let text = `⚡ *ОПТОВЫЙ ЗАКАЗ — OPTOMIX.KG × MOND*\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    this.items.forEach((item, i) => {
      const pairs = item.boxCount * item.pairsPerBox;
      const cost = pairs * item.pricePairKGS;
      text += `${i + 1}. *${item.productName}* [${item.article}]\n`;
      text += `   • Бренд: ${item.brand}\n`;
      text += `   • Цвет: ${item.colorName}\n`;
      text += `   • Объем: *${item.boxCount} лин.* (${pairs} пар)\n`;
      text += `   • Сумма: ${this.formatCurrency(cost)}\n\n`;
    });

    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `📦 *Всего линеек:* ${summary.totalBoxes} кор.\n`;
    text += `👟 *Всего обуви:* ${summary.totalPairs} пар\n`;
    if (summary.discountPercent > 0) {
      text += `🎁 *Оптовая скидка:* ${summary.discountPercent}% (-${this.formatCurrency(summary.discountAmountKGS)})\n`;
    }
    text += `💰 *ИТОГО:* *${this.formatCurrency(summary.finalTotalKGS)}*\n\n`;

    if (customerData.name || customerData.city) {
      text += `👤 *Покупатель:* ${customerData.name || 'Оптовый клиент'}\n`;
      text += `📍 *Город/Регион:* ${customerData.city || 'Уточняется'}\n`;
    }
    text += `\nПрошу подтвердить наличие и выставить счет для отправки.`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encoded}`;
  }

  generateWishlistWhatsAppUrl() {
    if (this.wishlist.length === 0) return null;
    const list = this.wishlist.map(id => PRODUCTS_DATA.find(p => p.id === id)).filter(Boolean);

    let text = `Здравствуйте! Интересует наличие и оптовые условия по моделям OPTOMIX / MOND:\n\n`;
    list.forEach((p, i) => {
      text += `${i + 1}. ${p.name} [${p.article}] — от ${p.pricePairKGS} сом/пара\n`;
    });
    text += `\nОтправьте, пожалуйста, актуальный оптовый прайс и информацию по доставке.`;
    return `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encodeURIComponent(text)}`;
  }

  openCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('modalBackdrop');
    if (drawer && backdrop) {
      drawer.classList.add('active');
      backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
      this.updateUI();
    }
  }

  closeCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('modalBackdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('active');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  openWishlistDrawer() {
    const drawer = document.getElementById('wishlistDrawer');
    const backdrop = document.getElementById('modalBackdrop');
    if (drawer && backdrop) {
      drawer.classList.add('active');
      backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
      this.updateWishlistUI();
    }
  }

  closeWishlistDrawer() {
    const drawer = document.getElementById('wishlistDrawer');
    const backdrop = document.getElementById('modalBackdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('active');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  showToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `
      <span class="toast-dot"></span>
      <span class="toast-msg">${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  updateUI() {
    const cartCountBadges = document.querySelectorAll('.cart-count-badge');
    const summary = this.getSummary();

    cartCountBadges.forEach(badge => {
      badge.textContent = summary.totalBoxes;
      badge.style.display = summary.totalBoxes > 0 ? 'inline-flex' : 'none';
    });

    const cartContainer = document.getElementById('cartItemsContainer');
    const cartEmpty = document.getElementById('cartEmptyState');
    const cartFooter = document.getElementById('cartFooter');

    if (!cartContainer) return;

    if (this.items.length === 0) {
      if (cartContainer) cartContainer.innerHTML = '';
      if (cartEmpty) cartEmpty.style.display = 'flex';
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    if (cartEmpty) cartEmpty.style.display = 'none';
    if (cartFooter) cartFooter.style.display = 'block';

    cartContainer.innerHTML = this.items.map((item, idx) => {
      const pairs = item.boxCount * item.pairsPerBox;
      const lineCost = pairs * item.pricePairKGS;
      return `
        <div class="cart-card" data-index="${idx}">
          <div class="cart-card-thumb">
            <img src="${item.image}" alt="${item.productName}">
            <span class="cart-brand-tag">${item.brand}</span>
          </div>
          <div class="cart-card-info">
            <div class="cart-card-title">${item.productName}</div>
            <div class="cart-card-meta">
              <span class="cart-art">Арт: ${item.article}</span> • 
              <span class="cart-col">${item.colorName}</span>
            </div>
            <div class="cart-card-pack">Линейка: ${item.pairsPerBox} пар в коробке</div>
            <div class="cart-card-pricing">
              <span class="cart-price-pair">${this.formatCurrency(item.pricePairKGS)} / пара</span>
              <span class="cart-price-line">Итого: <strong>${this.formatCurrency(lineCost)}</strong></span>
            </div>
            <div class="cart-card-actions">
              <div class="box-stepper">
                <button type="button" class="btn-step" onclick="cart.updateBoxCount(${idx}, ${item.boxCount - 1})">-</button>
                <span class="step-value">${item.boxCount} лин. (${pairs} пар)</span>
                <button type="button" class="btn-step" onclick="cart.updateBoxCount(${idx}, ${item.boxCount + 1})">+</button>
              </div>
              <button type="button" class="btn-cart-remove" onclick="cart.removeFromCart(${idx})" title="Удалить">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Summary block update
    const totalBoxesEl = document.getElementById('cartTotalBoxes');
    const totalPairsEl = document.getElementById('cartTotalPairs');
    const subtotalEl = document.getElementById('cartSubtotal');
    const discountRow = document.getElementById('cartDiscountRow');
    const discountEl = document.getElementById('cartDiscountAmount');
    const finalTotalEl = document.getElementById('cartFinalTotal');
    const orderBtn = document.getElementById('btnCartCheckout');

    if (totalBoxesEl) totalBoxesEl.textContent = `${summary.totalBoxes} коробок`;
    if (totalPairsEl) totalPairsEl.textContent = `${summary.totalPairs} пар`;
    if (subtotalEl) subtotalEl.textContent = this.formatCurrency(summary.subtotalKGS);

    if (discountRow) {
      if (summary.discountPercent > 0) {
        discountRow.style.display = 'flex';
        if (discountEl) discountEl.textContent = `-${summary.discountPercent}% (${this.formatCurrency(summary.discountAmountKGS)})`;
      } else {
        discountRow.style.display = 'none';
      }
    }

    if (finalTotalEl) finalTotalEl.textContent = this.formatCurrency(summary.finalTotalKGS);

    if (orderBtn) {
      orderBtn.onclick = () => {
        const nameInput = document.getElementById('cartCustomerName');
        const cityInput = document.getElementById('cartCustomerCity');
        const name = nameInput ? nameInput.value.trim() : '';
        const city = cityInput ? cityInput.value.trim() : '';
        const url = this.generateWhatsAppOrderUrl({ name, city });
        if (url) {
          window.open(url, '_blank');
        }
      };
    }
  }

  updateWishlistUI() {
    const wishlistBadges = document.querySelectorAll('.wishlist-count-badge');
    wishlistBadges.forEach(badge => {
      badge.textContent = this.wishlist.length;
      badge.style.display = this.wishlist.length > 0 ? 'inline-flex' : 'none';
    });

    const container = document.getElementById('wishlistItemsContainer');
    const emptyState = document.getElementById('wishlistEmptyState');
    const footer = document.getElementById('wishlistFooter');

    if (!container) return;

    if (this.wishlist.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'flex';
      if (footer) footer.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (footer) footer.style.display = 'block';

    const items = this.wishlist.map(id => PRODUCTS_DATA.find(p => p.id === id)).filter(Boolean);

    container.innerHTML = items.map(product => `
      <div class="wishlist-card">
        <div class="wishlist-thumb">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="wishlist-info">
          <div class="wishlist-title">${product.name}</div>
          <div class="wishlist-brand">${product.brand} • ${product.categoryName}</div>
          <div class="wishlist-price">${this.formatCurrency(product.pricePairKGS)} / пара (линейка ${product.pairsPerBox} пар)</div>
          <div class="wishlist-actions">
            <button type="button" class="btn-mini-primary" onclick="cart.addToCart('${product.id}', '${product.colors[0].name}', 1)">В заказ (1 лин.)</button>
            <button type="button" class="btn-mini-remove" onclick="cart.toggleWishlist('${product.id}')">✕</button>
          </div>
        </div>
      </div>
    `).join('');

    const sendBtn = document.getElementById('btnWishlistWhatsApp');
    if (sendBtn) {
      sendBtn.onclick = () => {
        const url = this.generateWishlistWhatsAppUrl();
        if (url) window.open(url, '_blank');
      };
    }
  }
}

const cart = new WholesaleCart();
