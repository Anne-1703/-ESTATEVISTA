/* ==========================================================================
   ESTATEVISTA — Smart Search Suggestions & Hero Search Panel
   ========================================================================== */

(function (window) {
  'use strict';

  function attachSuggestions(inputEl, listEl, onSelect) {
    if (!inputEl || !listEl || !window.EVData) return;

    function buildItems(query) {
      const q = (query || '').trim().toLowerCase();
      const props = window.EVData.getAllProperties();
      const cities = window.EVData.LOCATIONS.map(l => l.name);
      const matches = [];

      cities.forEach(city => {
        if (!q || city.toLowerCase().includes(q)) {
          matches.push({ label: city, value: city, tag: 'City', icon: 'fa-location-dot' });
        }
      });

      if (q.length >= 1) {
        props.forEach(p => {
          if (
            p.title.toLowerCase().includes(q) ||
            p.locality.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.type.toLowerCase().includes(q)
          ) {
            matches.push({ label: `${p.title} (${p.city})`, value: p.title, id: p.id, tag: p.id, icon: 'fa-building' });
          }
        });
      }

      const limited = matches.slice(0, 8);
      if (limited.length === 0) {
        listEl.innerHTML = `<div class="ev-suggest-item text-muted"><span>No matching locations or properties</span></div>`;
      } else {
        listEl.innerHTML = limited.map(m => `
          <div class="ev-suggest-item" data-val="${m.value}" data-id="${m.id || ''}">
            <span><i class="fa-solid ${m.icon} text-gold me-2"></i>${m.label}</span>
            <span class="tag">${m.tag}</span>
          </div>
        `).join('');
      }

      listEl.querySelectorAll('.ev-suggest-item[data-val]').forEach(item => {
        item.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const val = item.getAttribute('data-val');
          const id = item.getAttribute('data-id');
          inputEl.value = val;
          listEl.classList.remove('show');
          if (typeof onSelect === 'function') onSelect(val, id);
        });
      });

      listEl.classList.add('show');
    }

    inputEl.addEventListener('focus', () => buildItems(inputEl.value));
    inputEl.addEventListener('input', () => buildItems(inputEl.value));
    inputEl.addEventListener('blur', () => {
      setTimeout(() => listEl.classList.remove('show'), 180);
    });
  }

  function initHeroSearch() {
    const form = document.getElementById('ev-hero-search-form');
    if (!form) return;

    const statusInput = document.getElementById('hs-status');
    const tabs = document.querySelectorAll('.ev-search-tab[data-search-status]');
    const minSelect = document.getElementById('hs-min-price');
    const maxSelect = document.getElementById('hs-max-price');

    const salePrices = [
      { v: '', l: 'Any' },
      { v: '2500000', l: '₹25 Lakh' },
      { v: '5000000', l: '₹50 Lakh' },
      { v: '7500000', l: '₹75 Lakh' },
      { v: '10000000', l: '₹1 Cr' },
      { v: '15000000', l: '₹1.5 Cr' },
      { v: '25000000', l: '₹2.5 Cr' },
      { v: '50000000', l: '₹5 Cr' }
    ];
    const rentPrices = [
      { v: '', l: 'Any' },
      { v: '15000', l: '₹15,000/mo' },
      { v: '25000', l: '₹25,000/mo' },
      { v: '40000', l: '₹40,000/mo' },
      { v: '60000', l: '₹60,000/mo' },
      { v: '100000', l: '₹1 Lakh/mo' }
    ];

    function populatePriceOptions(status) {
      const opts = status === 'rent' ? rentPrices : salePrices;
      const html = opts.map(o => `<option value="${o.v}">${o.l}</option>`).join('');
      if (minSelect) minSelect.innerHTML = html;
      if (maxSelect) maxSelect.innerHTML = html;
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const status = tab.getAttribute('data-search-status');
        if (statusInput) statusInput.value = status;
        populatePriceOptions(status);
      });
    });

    populatePriceOptions(statusInput ? statusInput.value : 'sale');

    attachSuggestions(
      document.getElementById('hs-location'),
      document.getElementById('hs-suggest-list')
    );

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      const status = statusInput ? statusInput.value : 'all';
      const q = (document.getElementById('hs-location') || {}).value?.trim();
      const type = (document.getElementById('hs-type') || {}).value;
      const min = minSelect ? minSelect.value : '';
      const max = maxSelect ? maxSelect.value : '';
      const beds = (document.getElementById('hs-bedrooms') || {}).value;

      if (status && status !== 'all') params.set('status', status);
      if (q) params.set('q', q);
      if (type) params.set('type', type);
      if (min) params.set('minPrice', min);
      if (max) params.set('maxPrice', max);
      if (beds) params.set('beds', beds);

      window.location.href = `properties.html?${params.toString()}`;
    });
  }

  function initGlobalOverlaySearch() {
    const input = document.getElementById('ev-overlay-search-input');
    const suggest = document.getElementById('ev-overlay-suggest-list');
    const form = document.getElementById('ev-overlay-search-form');
    if (input && suggest) {
      attachSuggestions(input, suggest, (val, id) => {
        if (id) window.location.href = `property-details.html?id=${id}`;
        else window.location.href = `properties.html?q=${encodeURIComponent(val)}`;
      });
    }
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        window.location.href = q ? `properties.html?q=${encodeURIComponent(q)}` : 'properties.html';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroSearch();
    initGlobalOverlaySearch();
  });

  window.EVSearch = { attachSuggestions };
})(window);
