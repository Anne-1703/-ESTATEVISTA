/* ==========================================================================
   ESTATEVISTA — Property Filters, Sorting, View Toggle, Pagination & Alerts
   Powers properties.html, buy.html, and rent.html
   ========================================================================== */

(function (window) {
  'use strict';

  const ALERTS_KEY = 'estatevista_saved_alerts';

  function initListingsPage() {
    const grid = document.getElementById('ev-listings-grid');
    if (!grid || !window.EVData) return;

    const fixedStatus = grid.getAttribute('data-fixed-status') || ''; // 'sale', 'rent', or ''
    const params = new URLSearchParams(window.location.search);

    const els = {
      q: document.getElementById('flt-search'),
      status: document.getElementById('flt-status'),
      city: document.getElementById('flt-city'),
      type: document.getElementById('flt-type'),
      minPrice: document.getElementById('flt-min-price'),
      maxPrice: document.getElementById('flt-max-price'),
      maxPriceRange: document.getElementById('flt-max-price-range'),
      maxPriceLabel: document.getElementById('flt-max-price-label'),
      beds: document.getElementById('flt-beds'),
      baths: document.getElementById('flt-baths'),
      furnishing: document.getElementById('flt-furnishing'),
      minArea: document.getElementById('flt-min-area'),
      amenitiesWrap: document.getElementById('flt-amenities'),
      sort: document.getElementById('flt-sort'),
      clearBtn: document.getElementById('flt-clear-btn'),
      saveAlertBtn: document.getElementById('flt-save-alert-btn'),
      tagsWrap: document.getElementById('ev-active-tags'),
      countEl: document.getElementById('ev-results-count'),
      pagination: document.getElementById('ev-pagination'),
      loadMoreBtn: document.getElementById('ev-load-more-btn'),
      gridBtn: document.getElementById('btn-view-grid'),
      listBtn: document.getElementById('btn-view-list')
    };

    let viewMode = 'grid';
    let currentPage = 1;
    let itemsPerPage = 9;
    let loadedCount = 9;

    // Smart suggestions on filter search input
    const suggestEl = document.getElementById('flt-suggest-list');
    if (els.q && suggestEl && window.EVSearch) {
      window.EVSearch.attachSuggestions(els.q, suggestEl, () => {
        currentPage = 1;
        loadedCount = itemsPerPage;
        applyFilters(false);
      });
    }

    // Apply URL query parameters on initial load
    if (els.q && params.get('q')) els.q.value = params.get('q');
    if (els.status && !fixedStatus && params.get('status')) els.status.value = params.get('status');
    if (els.city && params.get('city')) els.city.value = params.get('city');
    if (els.type && params.get('type')) els.type.value = params.get('type');
    if (els.minPrice && params.get('minPrice')) els.minPrice.value = params.get('minPrice');
    if (els.maxPrice && params.get('maxPrice')) els.maxPrice.value = params.get('maxPrice');
    if (els.beds && params.get('beds')) els.beds.value = params.get('beds');
    if (els.baths && params.get('baths')) els.baths.value = params.get('baths');
    if (els.furnishing && params.get('furnishing')) els.furnishing.value = params.get('furnishing');

    function updateRangeLabel() {
      if (!els.maxPriceRange || !els.maxPriceLabel) return;
      const val = parseFloat(els.maxPriceRange.value);
      if (fixedStatus === 'rent' || (els.status && els.status.value === 'rent')) {
        els.maxPriceLabel.textContent = `Up to ₹${Math.round(val).toLocaleString('en-IN')}/mo`;
      } else {
        if (val >= 10000000) els.maxPriceLabel.textContent = `Up to ₹${(val / 10000000).toFixed(1).replace(/\.0$/, '')} Cr`;
        else els.maxPriceLabel.textContent = `Up to ₹${(val / 100000).toFixed(0)} Lakh`;
      }
    }

    function getSelectedAmenities() {
      if (!els.amenitiesWrap) return [];
      return Array.from(els.amenitiesWrap.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
    }

    function getFilteredProperties() {
      const all = window.EVData.getAllProperties();
      const q = (els.q ? els.q.value : '').trim().toLowerCase();
      const status = fixedStatus || (els.status ? els.status.value : '');
      const city = els.city ? els.city.value : '';
      const type = els.type ? els.type.value : '';
      const minP = parseFloat(els.minPrice ? els.minPrice.value : '') || 0;
      const maxP = parseFloat(els.maxPrice ? els.maxPrice.value : '') || 0;
      const beds = parseInt(els.beds ? els.beds.value : '', 10) || 0;
      const baths = parseInt(els.baths ? els.baths.value : '', 10) || 0;
      const furnishing = els.furnishing ? els.furnishing.value : '';
      const minArea = parseFloat(els.minArea ? els.minArea.value : '') || 0;
      const amenities = getSelectedAmenities();

      let list = all.filter(p => {
        if (status && status !== 'all' && p.status !== status) return false;
        if (city && p.city.toLowerCase() !== city.toLowerCase()) return false;
        if (type && !p.type.toLowerCase().includes(type.toLowerCase())) return false;
        if (minP && p.price < minP) return false;
        if (maxP && p.price > maxP) return false;
        if (beds && p.bedrooms < beds) return false;
        if (baths && p.bathrooms < baths) return false;
        if (furnishing && p.furnishing.toLowerCase() !== furnishing.toLowerCase()) return false;
        if (minArea && p.area < minArea) return false;
        if (amenities.length > 0 && !amenities.every(a => p.amenities.includes(a))) return false;
        if (q) {
          const hay = `${p.title} ${p.city} ${p.locality} ${p.type} ${p.id} ${p.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const sortVal = els.sort ? els.sort.value : 'featured';
      if (sortVal === 'price-asc') list.sort((a, b) => a.price - b.price);
      else if (sortVal === 'price-desc') list.sort((a, b) => b.price - a.price);
      else if (sortVal === 'newest') list.sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''));
      else if (sortVal === 'area-desc') list.sort((a, b) => b.area - a.area);
      else if (sortVal === 'beds-desc') list.sort((a, b) => b.bedrooms - a.bedrooms);
      else list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

      return list;
    }

    function renderActiveTags() {
      if (!els.tagsWrap) return;
      const tags = [];
      const addTag = (label, clearFn) => tags.push({ label, clearFn });

      if (els.q && els.q.value.trim()) addTag(`Search: "${els.q.value.trim()}"`, () => { els.q.value = ''; });
      if (!fixedStatus && els.status && els.status.value && els.status.value !== 'all') {
        addTag(els.status.value === 'sale' ? 'For Sale' : 'For Rent', () => { els.status.value = 'all'; });
      }
      if (els.city && els.city.value) addTag(els.city.value, () => { els.city.value = ''; });
      if (els.type && els.type.value) addTag(els.type.value, () => { els.type.value = ''; });
      if (els.minPrice && els.minPrice.value) addTag(`Min ₹${Number(els.minPrice.value).toLocaleString('en-IN')}`, () => { els.minPrice.value = ''; });
      if (els.maxPrice && els.maxPrice.value) addTag(`Max ₹${Number(els.maxPrice.value).toLocaleString('en-IN')}`, () => { els.maxPrice.value = ''; });
      if (els.beds && els.beds.value) addTag(`${els.beds.value}+ BHK`, () => { els.beds.value = ''; });
      if (els.baths && els.baths.value) addTag(`${els.baths.value}+ Bath`, () => { els.baths.value = ''; });
      if (els.furnishing && els.furnishing.value) addTag(els.furnishing.value, () => { els.furnishing.value = ''; });
      if (els.minArea && els.minArea.value) addTag(`${els.minArea.value}+ sq.ft.`, () => { els.minArea.value = ''; });
      getSelectedAmenities().forEach(a => {
        addTag(a, () => {
          const cb = els.amenitiesWrap.querySelector(`input[value="${a}"]`);
          if (cb) cb.checked = false;
        });
      });

      if (tags.length === 0) {
        els.tagsWrap.innerHTML = '';
        return;
      }

      els.tagsWrap.innerHTML = tags.map((t, i) => `
        <span class="ev-filter-tag">${t.label} <button type="button" data-clear-tag="${i}" aria-label="Remove filter">&times;</button></span>
      `).join('');

      els.tagsWrap.querySelectorAll('[data-clear-tag]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-clear-tag'), 10);
          tags[idx].clearFn();
          currentPage = 1;
          loadedCount = itemsPerPage;
          applyFilters(true);
        });
      });
    }

    function applyFilters(showNotify = false) {
      const filtered = getFilteredProperties();
      const total = filtered.length;
      if (els.countEl) {
        els.countEl.innerHTML = `Showing <strong>${total}</strong> ${total === 1 ? 'property' : 'properties'}`;
      }

      renderActiveTags();
      updateRangeLabel();

      if (total === 0) {
        grid.innerHTML = `
          <div class="col-12">
            <div class="ev-empty-state">
              <i class="fa-solid fa-house-circle-xmark"></i>
              <h3>No Properties Match Your Filters</h3>
              <p class="text-muted mx-auto mb-4" style="max-width:460px;">
                Try broadening your price range, clearing selected amenities, or exploring another city.
              </p>
              <button type="button" class="btn-ev-gold" id="ev-empty-reset-btn">Clear All Filters</button>
            </div>
          </div>
        `;
        const resetBtn = document.getElementById('ev-empty-reset-btn');
        if (resetBtn) resetBtn.addEventListener('click', clearAll);
        if (els.pagination) els.pagination.innerHTML = '';
        if (els.loadMoreBtn) els.loadMoreBtn.style.display = 'none';
        return;
      }

      // Slice for pagination / load more
      const end = Math.max(currentPage * itemsPerPage, loadedCount);
      const start = (currentPage - 1) * itemsPerPage;
      const pageItems = loadedCount > itemsPerPage ? filtered.slice(0, loadedCount) : filtered.slice(start, end);

      const colClass = viewMode === 'list' ? 'col-12' : 'col-md-6 col-xl-4';
      grid.innerHTML = pageItems.map(p => `
        <div class="${colClass}">
          ${window.EVMain.renderPropertyCard(p, { listView: viewMode === 'list' })}
        </div>
      `).join('');

      if (window.EVFavourites) window.EVFavourites.syncHeartButtons();
      if (window.EVCompare) window.EVCompare.syncButtons();

      // Pagination
      if (els.pagination) {
        const totalPages = Math.ceil(total / itemsPerPage);
        if (totalPages <= 1) {
          els.pagination.innerHTML = '';
        } else {
          let html = '';
          for (let i = 1; i <= totalPages; i++) {
            const active = i === currentPage && loadedCount <= itemsPerPage;
            html += `<li class="page-item ${active ? 'active' : ''}">
              <button type="button" class="page-link" style="${active ? 'background:var(--ev-navy);border-color:var(--ev-navy);color:#fff;' : 'color:var(--ev-text-heading);'}" data-page="${i}">${i}</button>
            </li>`;
          }
          els.pagination.innerHTML = html;
          els.pagination.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
              currentPage = parseInt(btn.getAttribute('data-page'), 10);
              loadedCount = itemsPerPage;
              applyFilters(false);
              grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          });
        }
      }

      if (els.loadMoreBtn) {
        const shownCount = pageItems.length;
        els.loadMoreBtn.style.display = (loadedCount < total && shownCount < total) ? 'inline-flex' : 'none';
      }

      if (showNotify && window.EVToast) {
        window.EVToast.show(`Filters applied — ${total} matching ${total === 1 ? 'property' : 'properties'}.`, 'info', 2200);
      }
    }

    function clearAll() {
      if (els.q) els.q.value = '';
      if (els.status && !fixedStatus) els.status.value = 'all';
      if (els.city) els.city.value = '';
      if (els.type) els.type.value = '';
      if (els.minPrice) els.minPrice.value = '';
      if (els.maxPrice) els.maxPrice.value = '';
      if (els.maxPriceRange) els.maxPriceRange.value = els.maxPriceRange.max;
      if (els.beds) els.beds.value = '';
      if (els.baths) els.baths.value = '';
      if (els.furnishing) els.furnishing.value = '';
      if (els.minArea) els.minArea.value = '';
      if (els.amenitiesWrap) els.amenitiesWrap.querySelectorAll('input[type="checkbox"]').forEach(cb => { cb.checked = false; });
      if (els.sort) els.sort.value = 'featured';
      currentPage = 1;
      loadedCount = itemsPerPage;
      applyFilters(true);
    }

    // Bind controls
    const bindChange = (el) => {
      if (!el) return;
      el.addEventListener('change', () => {
        currentPage = 1;
        loadedCount = itemsPerPage;
        applyFilters(true);
      });
    };

    [els.status, els.city, els.type, els.minPrice, els.maxPrice, els.beds, els.baths, els.furnishing, els.minArea, els.sort].forEach(bindChange);

    if (els.q) {
      let timer;
      els.q.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          currentPage = 1;
          loadedCount = itemsPerPage;
          applyFilters(false);
        }, 250);
      });
    }

    if (els.maxPriceRange && els.maxPrice) {
      els.maxPriceRange.addEventListener('input', () => {
        els.maxPrice.value = els.maxPriceRange.value;
        updateRangeLabel();
        currentPage = 1;
        loadedCount = itemsPerPage;
        applyFilters(false);
      });
    }

    if (els.amenitiesWrap) {
      els.amenitiesWrap.addEventListener('change', () => {
        currentPage = 1;
        loadedCount = itemsPerPage;
        applyFilters(true);
      });
    }

    if (els.clearBtn) els.clearBtn.addEventListener('click', clearAll);

    if (els.loadMoreBtn) {
      els.loadMoreBtn.addEventListener('click', () => {
        loadedCount += itemsPerPage;
        applyFilters(false);
      });
    }

    if (els.gridBtn && els.listBtn) {
      els.gridBtn.addEventListener('click', () => {
        viewMode = 'grid';
        els.gridBtn.classList.add('active');
        els.listBtn.classList.remove('active');
        applyFilters(false);
      });
      els.listBtn.addEventListener('click', () => {
        viewMode = 'list';
        els.listBtn.classList.add('active');
        els.gridBtn.classList.remove('active');
        applyFilters(false);
      });
    }

    // Property Alerts Demo
    if (els.saveAlertBtn) {
      els.saveAlertBtn.addEventListener('click', () => {
        const pref = {
          id: 'ALRT-' + Date.now().toString().slice(-5),
          city: els.city ? els.city.value || 'Any City' : 'Any City',
          type: els.type ? els.type.value || 'Any Type' : 'Any Type',
          status: fixedStatus || (els.status ? els.status.value || 'all' : 'all'),
          maxPrice: els.maxPrice ? els.maxPrice.value : '',
          matches: getFilteredProperties().length,
          savedAt: new Date().toLocaleString('en-IN')
        };
        const alerts = JSON.parse(localStorage.getItem(ALERTS_KEY) || '[]');
        alerts.unshift(pref);
        localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts.slice(0, 10)));
        if (window.EVToast) {
          window.EVToast.show(`Demo Alert saved! ${pref.matches} sample properties currently match your criteria.`, 'success', 4200);
        }
      });
    }

    applyFilters(false);
  }

  document.addEventListener('DOMContentLoaded', initListingsPage);
})(window);
