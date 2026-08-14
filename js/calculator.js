/**
 * OPTOMIX.KG × MOND — B2B Wholesale Profitability Calculator
 */

function initWholesaleCalculator() {
  const modelSelect = document.getElementById('calcModelSelect');
  const boxesSlider = document.getElementById('calcBoxesSlider');
  const boxesValue = document.getElementById('calcBoxesValue');
  const markupSlider = document.getElementById('calcMarkupSlider');
  const markupValue = document.getElementById('calcMarkupValue');

  if (!modelSelect || !boxesSlider || !markupSlider) return;

  // Populate model selector
  modelSelect.innerHTML = PRODUCTS_DATA.map(p => `
    <option value="${p.id}" ${p.id === 'mond-apex-01' ? 'selected' : ''}>
      ${p.brand} ${p.name} (${p.pairsPerBox} пар/кор.) — ${p.pricePairKGS} сом/пара
    </option>
  `).join('');

  function calculate() {
    const selectedProductId = modelSelect.value;
    const product = PRODUCTS_DATA.find(p => p.id === selectedProductId) || PRODUCTS_DATA[0];
    const boxes = parseInt(boxesSlider.value, 10);
    const markupPct = parseInt(markupSlider.value, 10);

    boxesValue.textContent = `${boxes} ${getBoxWord(boxes)}`;
    markupValue.textContent = `+${markupPct}%`;

    const totalPairs = boxes * product.pairsPerBox;
    const wholesaleTotalKGS = totalPairs * product.pricePairKGS;
    
    // Tier discount
    let discount = 0;
    if (boxes >= 10) discount = 0.07;
    else if (boxes >= 5) discount = 0.03;
    
    const finalWholesaleKGS = wholesaleTotalKGS * (1 - discount);
    const retailPricePerPairKGS = Math.round(product.pricePairKGS * (1 + markupPct / 100));
    const retailTotalKGS = totalPairs * retailPricePerPairKGS;
    const netProfitKGS = retailTotalKGS - finalWholesaleKGS;
    const roi = Math.round((netProfitKGS / finalWholesaleKGS) * 100);

    // Update UI elements
    const totalPairsEl = document.getElementById('calcTotalPairs');
    const investEl = document.getElementById('calcWholesaleInvest');
    const retailRevEl = document.getElementById('calcRetailRevenue');
    const netProfitEl = document.getElementById('calcNetProfit');
    const retailPairEl = document.getElementById('calcRetailPairPrice');
    const roiBadgeEl = document.getElementById('calcRoiBadge');

    if (totalPairsEl) totalPairsEl.textContent = `${totalPairs} пар`;
    if (investEl) investEl.textContent = cart.formatCurrency(finalWholesaleKGS);
    if (retailRevEl) retailRevEl.textContent = cart.formatCurrency(retailTotalKGS);
    if (netProfitEl) netProfitEl.textContent = `+${cart.formatCurrency(netProfitKGS)}`;
    if (retailPairEl) retailPairEl.textContent = cart.formatCurrency(retailPricePerPairKGS);
    if (roiBadgeEl) roiBadgeEl.textContent = `ROI ${roi}%`;

    // WhatsApp CTA button for custom calculated batch
    const calcOrderBtn = document.getElementById('btnCalcWhatsApp');
    if (calcOrderBtn) {
      calcOrderBtn.onclick = () => {
        const text = `Здравствуйте! Сделал расчет оптовой партии на сайте OPTOMIX.KG:\n` +
          `• Модель: ${product.name} [${product.article}]\n` +
          `• Количество: ${boxes} линеек (${totalPairs} пар)\n` +
          `• Оптовая стоимость: ${cart.formatCurrency(finalWholesaleKGS)}\n` +
          `• Планируемая наценка: +${markupPct}%\n\n` +
          `Хочу оформить заказ и уточнить детали поставки в мой город.`;
        const url = `https://wa.me/${COMPANY_INFO.whatsappPhone}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
      };
    }
  }

  function getBoxWord(n) {
    if (n === 1) return 'линейка (коробка)';
    if (n >= 2 && n <= 4) return 'линейки (коробки)';
    return 'линеек (коробок)';
  }

  modelSelect.addEventListener('change', calculate);
  boxesSlider.addEventListener('input', calculate);
  markupSlider.addEventListener('input', calculate);

  calculate();
}
