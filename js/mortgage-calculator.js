/* ==========================================================================
   ESTATEVISTA — Home Loan / Mortgage EMI Calculator
   Formula: EMI = P × R × (1 + R)^N / ((1 + R)^N − 1)
   ========================================================================== */

(function (window) {
  'use strict';

  function formatINR(num) {
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  function formatCompactINR(num) {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lakh`;
    return formatINR(num);
  }

  function initCalculator() {
    const form = document.getElementById('ev-emi-form');
    if (!form) return;

    const priceInput = document.getElementById('emi-price');
    const priceRange = document.getElementById('emi-price-range');
    const downInput = document.getElementById('emi-down');
    const downRange = document.getElementById('emi-down-range');
    const loanInput = document.getElementById('emi-loan');
    const rateInput = document.getElementById('emi-rate');
    const rateRange = document.getElementById('emi-rate-range');
    const tenureInput = document.getElementById('emi-tenure');
    const tenureRange = document.getElementById('emi-tenure-range');

    const outEmi = document.getElementById('emi-output-monthly');
    const outPrincipal = document.getElementById('emi-output-principal');
    const outInterest = document.getElementById('emi-output-interest');
    const outTotal = document.getElementById('emi-output-total');
    const outDownPct = document.getElementById('emi-down-pct');
    const outRatioP = document.getElementById('emi-ratio-principal');
    const outRatioI = document.getElementById('emi-ratio-interest');
    const donut = document.getElementById('emi-donut');
    const donutCenter = document.getElementById('emi-donut-total');
    const scheduleBody = document.getElementById('emi-schedule-body');

    // Pre-fill from URL ?price=
    const params = new URLSearchParams(window.location.search);
    const paramPrice = parseFloat(params.get('price'));
    if (paramPrice && paramPrice >= 500000) {
      priceInput.value = Math.round(paramPrice);
      priceRange.value = Math.min(Math.round(paramPrice), parseFloat(priceRange.max));
      const defaultDown = Math.round(paramPrice * 0.2);
      downInput.value = defaultDown;
      downRange.max = Math.round(paramPrice * 0.8);
      downRange.value = Math.min(defaultDown, parseFloat(downRange.max));
    }

    function calculate() {
      const price = Math.max(0, parseFloat(priceInput.value) || 0);
      let down = Math.max(0, parseFloat(downInput.value) || 0);
      if (down > price) down = price;

      const principal = Math.max(0, price - down);
      loanInput.value = Math.round(principal);

      const annualRate = Math.max(0.1, parseFloat(rateInput.value) || 8.5);
      const years = Math.max(1, Math.min(40, parseInt(tenureInput.value, 10) || 20));
      const R = annualRate / 12 / 100;
      const N = years * 12;

      const factor = Math.pow(1 + R, N);
      const emi = principal > 0 ? (principal * R * factor) / (factor - 1) : 0;
      const totalPayment = emi * N;
      const totalInterest = Math.max(0, totalPayment - principal);

      const principalPct = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
      const interestPct = 100 - principalPct;

      if (outEmi) outEmi.textContent = formatINR(emi);
      if (outPrincipal) outPrincipal.textContent = `${formatINR(principal)} (${formatCompactINR(principal)})`;
      if (outInterest) outInterest.textContent = `${formatINR(totalInterest)} (${formatCompactINR(totalInterest)})`;
      if (outTotal) outTotal.textContent = `${formatINR(totalPayment)} (${formatCompactINR(totalPayment)})`;
      if (outDownPct) outDownPct.textContent = price > 0 ? `${Math.round((down / price) * 100)}% of property price` : '0%';
      if (outRatioP) outRatioP.textContent = `${principalPct.toFixed(1)}%`;
      if (outRatioI) outRatioI.textContent = `${interestPct.toFixed(1)}%`;
      if (donut) {
        donut.style.background = `conic-gradient(var(--ev-navy) 0% ${principalPct.toFixed(1)}%, var(--ev-gold) ${principalPct.toFixed(1)}% 100%)`;
      }
      if (donutCenter) donutCenter.textContent = formatCompactINR(totalPayment);

      // Build first 5 years + final year illustrative schedule
      if (scheduleBody) {
        let balance = principal;
        const rows = [];
        for (let y = 1; y <= years; y++) {
          let yearInterest = 0;
          let yearPrincipal = 0;
          for (let m = 1; m <= 12; m++) {
            const mInterest = balance * R;
            const mPrincipal = Math.min(balance, emi - mInterest);
            yearInterest += mInterest;
            yearPrincipal += mPrincipal;
            balance = Math.max(0, balance - mPrincipal);
          }
          if (y <= 5 || y === years || y % 5 === 0) {
            rows.push(`
              <tr>
                <td>Year ${y}</td>
                <td>${formatINR(yearPrincipal)}</td>
                <td>${formatINR(yearInterest)}</td>
                <td>${formatINR(balance)}</td>
              </tr>
            `);
          }
        }
        scheduleBody.innerHTML = rows.join('');
      }
    }

    function bindPair(numEl, rangeEl, onAfter) {
      numEl.addEventListener('input', () => {
        rangeEl.value = Math.min(Math.max(parseFloat(numEl.value) || 0, parseFloat(rangeEl.min)), parseFloat(rangeEl.max));
        if (onAfter) onAfter();
        calculate();
      });
      rangeEl.addEventListener('input', () => {
        numEl.value = rangeEl.value;
        if (onAfter) onAfter();
        calculate();
      });
    }

    bindPair(priceInput, priceRange, () => {
      const p = parseFloat(priceInput.value) || 0;
      downRange.max = Math.max(500000, Math.round(p * 0.8));
      if (parseFloat(downInput.value) > p) {
        downInput.value = Math.round(p * 0.2);
        downRange.value = downInput.value;
      }
    });
    bindPair(downInput, downRange);
    bindPair(rateInput, rateRange);
    bindPair(tenureInput, tenureRange);

    // Allow editing loan amount directly
    loanInput.addEventListener('input', () => {
      const price = parseFloat(priceInput.value) || 0;
      const loan = Math.max(0, Math.min(price, parseFloat(loanInput.value) || 0));
      downInput.value = Math.round(price - loan);
      downRange.value = Math.min(parseFloat(downInput.value), parseFloat(downRange.max));
      calculate();
    });

    form.addEventListener('reset', () => {
      setTimeout(() => calculate(), 20);
    });

    calculate();
  }

  document.addEventListener('DOMContentLoaded', initCalculator);
})(window);
