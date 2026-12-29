/* ==========================================================================
   ESTATEVISTA — Side-by-Side Property Comparison (Max 3 Properties)
   ========================================================================== */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'estatevista_compare';
  const MAX_COMPARE = 3;

  function getIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
    } catch (e) {
      return [];
    }
  }

  function saveIds(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)].slice(0, MAX_COMPARE)));
    } catch (e) {}
    syncButtons();
    updateCompareBar();
    document.dispatchEvent(new CustomEvent('ev:compareChanged', { detail: { ids } }));
  }

  function toggle(id) {
    const ids = getIds();
    const idx = ids.indexOf(id);

    if (idx >= 0) {
      ids.splice(idx, 1);
      saveIds(ids);
      if (window.EVToast) window.EVToast.show('Property removed from comparison.', 'info');
      return false;
    }

    if (ids.length >= MAX_COMPARE) {
      if (window.EVToast) {
        window.EVToast.show(`You can compare up to ${MAX_COMPARE} properties at a time. Remove one first.`, 'warning');
      }
      return false;
    }

    ids.push(id);
    saveIds(ids);
    if (window.EVToast) {
      window.EVToast.show(`Added to comparison (${ids.length}/${MAX_COMPARE}).`, 'success');
    }
    return true;
  }

  function remove(id) {
    saveIds(getIds().filter(i => i !== id));
    if (window.EVToast) window.EVToast.show('Removed from comparison.', 'info');
  }

  function clearAll() {
    saveIds([]);
    if (window.EVToast) window.EVToast.show('Comparison list cleared.', 'info');
  }

  function syncButtons() {
    const ids = getIds();
    document.querySelectorAll('[data-compare-btn]').forEach(btn => {
      const pid = btn.getAttribute('data-compare-btn');
      const active = ids.includes(pid);
      btn.classList.toggle('compare-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('title', active ? 'Remove from Compare' : 'Add to Compare');
      const label = btn.querySelector('.compare-label');
      if (label) label.textContent = active ? 'In Compare' : 'Compare';
    });

    document.querySelectorAll('[data-ev-compare-count]').forEach(el => {
      el.textContent = ids.length;
    });
  }

  function updateCompareBar() {
    const bar = document.getElementById('ev-compare-bar');
    if (!bar || !window.EVData) return;

    const onComparePage = /compare\.html$/i.test(window.location.pathname);
    const ids = getIds();

    if (ids.length === 0 || onComparePage) {
      bar.classList.remove('show');
      return;
    }

    const props = window.EVData.getAllProperties().filter(p => ids.includes(p.id));
    const chips = props.map(p => `
      <div class="d-inline-flex align-items-center gap-2 bg-white bg-opacity-10 rounded px-2 py-1">
        <img src="${p.image}" alt="${p.title}" style="width:32px;height:24px;object-fit:cover;border-radius:3px;">
        <span class="small text-white d-none d-md-inline" style="max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.title}</span>
        <button type="button" class="btn btn-sm p-0 text-warning border-0 bg-transparent" onclick="EVCompare.remove('${p.id}')" aria-label="Remove">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `).join('');

    bar.innerHTML = `
      <div class="container d-flex align-items-center justify-content-between gap-3 flex-wrap">
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <span class="small text-uppercase fw-semibold" style="color:var(--ev-gold-light);letter-spacing:0.08em;">
            Compare (${ids.length}/${MAX_COMPARE})
          </span>
          ${chips}
        </div>
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="btn btn-sm btn-outline-light" onclick="EVCompare.clearAll()">Clear</button>
          <a href="compare.html" class="btn-ev-gold btn-ev-sm"><i class="fa-solid fa-code-compare"></i> Compare Now</a>
        </div>
      </div>
    `;
    bar.classList.add('show');
  }

  function renderComparePage() {
    const container = document.getElementById('ev-compare-container');
    if (!container || !window.EVData) return;

    const allProps = window.EVData.getAllProperties();
    const ids = getIds();
    const selected = ids.map(id => allProps.find(p => p.id === id)).filter(Boolean);

    // Populate quick-add dropdown
    const addSelect = document.getElementById('ev-compare-add-select');
    if (addSelect) {
      const remaining = allProps.filter(p => !ids.includes(p.id));
      addSelect.innerHTML = `<option value="">+ Add a property to compare (${selected.length}/${MAX_COMPARE})</option>` +
        remaining.map(p => `<option value="${p.id}">${p.title} — ${p.city} (${window.EVData.formatPrice(p)})</option>`).join('');
      addSelect.disabled = selected.length >= MAX_COMPARE;
    }

    if (selected.length === 0) {
      container.innerHTML = `
        <div class="ev-empty-state">
          <i class="fa-solid fa-code-compare"></i>
          <h3>Select Properties to Compare</h3>
          <p class="text-muted mx-auto mb-4" style="max-width:480px;">
            Choose up to 3 listings using the dropdown above or click the compare icon on any property card to view specifications side by side.
          </p>
          <a href="properties.html" class="btn-ev-gold"><i class="fa-solid fa-magnifying-glass"></i> Browse Listings</a>
        </div>
      `;
      return;
    }

    const highlight = (values) => new Set(values.map(v => String(v))).size > 1 ? 'ev-compare-diff' : '';

    const rows = [
      { label: 'Property ID', fn: p => p.id },
      { label: 'Location', fn: p => `${p.locality}, ${p.city}` },
      { label: 'Price', fn: p => `<strong>${window.EVData.formatPrice(p)}</strong>` },
      { label: 'Listing Status', fn: p => p.status === 'sale' ? '<span class="ev-badge ev-badge-sale">For Sale</span>' : '<span class="ev-badge ev-badge-rent">For Rent</span>' },
      { label: 'Property Type', fn: p => p.type },
      { label: 'Bedrooms', fn: p => p.bedrooms ? `${p.bedrooms} BHK` : 'N/A' },
      { label: 'Bathrooms', fn: p => p.bathrooms ? p.bathrooms : 'N/A' },
      { label: 'Built-up Area', fn: p => `${p.area.toLocaleString('en-IN')} sq. ft.` },
      { label: 'Furnishing', fn: p => p.furnishing },
      { label: 'Parking', fn: p => p.parking },
      { label: 'Floor / Levels', fn: p => p.floor },
      { label: 'Property Age', fn: p => p.age },
      { label: 'Amenities', fn: p => `<div class="d-flex flex-wrap gap-1">${p.amenities.slice(0, 6).map(a => `<span class="badge bg-light text-dark border fw-normal">${a}</span>`).join('')}</div>` }
    ];

    container.innerHTML = `
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <span class="small text-muted"><i class="fa-solid fa-circle text-warning me-1" style="font-size:0.6rem;"></i> Shaded rows highlight differences between selected listings.</span>
        <button type="button" class="btn-ev-outline btn-ev-sm" onclick="EVCompare.clearAll()"><i class="fa-solid fa-trash-can"></i> Clear All</button>
      </div>
      <div class="table-responsive">
        <table class="ev-compare-table">
          <thead>
            <tr>
              <th class="ev-row-label">Property Overview</th>
              ${selected.map(p => `
                <th style="min-width:240px;">
                  <div class="position-relative mb-2">
                    <img src="${p.image}" alt="${p.title}" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;">
                    <button type="button" class="ev-preview-remove" onclick="EVCompare.remove('${p.id}')" title="Remove"><i class="fa-solid fa-xmark"></i></button>
                  </div>
                  <h5 class="mb-1" style="font-size:1.05rem;"><a href="property-details.html?id=${p.id}">${p.title}</a></h5>
                  <div class="small text-gold fw-semibold">${window.EVData.formatPrice(p)}</div>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => {
              const vals = selected.map(r.fn);
              const diffClass = selected.length > 1 ? highlight(vals) : '';
              return `
                <tr class="${diffClass}">
                  <td class="ev-row-label">${r.label}</td>
                  ${vals.map(v => `<td>${v}</td>`).join('')}
                </tr>
              `;
            }).join('')}
            <tr>
              <td class="ev-row-label">Actions</td>
              ${selected.map(p => `
                <td>
                  <div class="d-grid gap-2">
                    <a href="property-details.html?id=${p.id}" class="btn-ev-primary btn-ev-sm">View Details</a>
                    <a href="schedule-visit.html?id=${p.id}" class="btn-ev-outline btn-ev-sm">Schedule Visit</a>
                  </div>
                </td>
              `).join('')}
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncButtons();
    updateCompareBar();
    renderComparePage();

    const addSelect = document.getElementById('ev-compare-add-select');
    if (addSelect) {
      addSelect.addEventListener('change', () => {
        if (addSelect.value) {
          toggle(addSelect.value);
          addSelect.value = '';
        }
      });
    }
  });

  document.addEventListener('ev:compareChanged', renderComparePage);

  window.EVCompare = {
    getIds,
    toggle,
    remove,
    clearAll,
    syncButtons,
    updateCompareBar,
    renderComparePage
  };
})(window);
