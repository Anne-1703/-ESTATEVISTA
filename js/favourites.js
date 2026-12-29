/* ==========================================================================
   ESTATEVISTA — Saved Properties (Favourites) via localStorage
   ========================================================================== */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'estatevista_favourites';

  function getIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveIds(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
    } catch (e) {
      // Storage full or unavailable
    }
    updateCountBadges();
    syncHeartButtons();
  }

  function isSaved(id) {
    return getIds().includes(id);
  }

  function toggle(id, triggerEl) {
    const ids = getIds();
    const index = ids.indexOf(id);
    let added = false;

    if (index >= 0) {
      ids.splice(index, 1);
      if (window.EVToast) window.EVToast.show('Property removed from Saved Properties.', 'info');
    } else {
      ids.push(id);
      added = true;
      if (window.EVToast) window.EVToast.show('Property saved to your Favourites.', 'success');
    }

    saveIds(ids);

    if (triggerEl) {
      triggerEl.classList.remove('ev-heart-pop');
      void triggerEl.offsetWidth;
      triggerEl.classList.add('ev-heart-pop');
    }

    document.dispatchEvent(new CustomEvent('ev:favouritesChanged', { detail: { ids, id, added } }));
    return added;
  }

  function remove(id) {
    const ids = getIds().filter(item => item !== id);
    saveIds(ids);
    if (window.EVToast) window.EVToast.show('Property removed from Saved Properties.', 'info');
    document.dispatchEvent(new CustomEvent('ev:favouritesChanged', { detail: { ids, id, added: false } }));
  }

  function clearAll() {
    saveIds([]);
    if (window.EVToast) window.EVToast.show('All saved properties cleared.', 'info');
    document.dispatchEvent(new CustomEvent('ev:favouritesChanged', { detail: { ids: [] } }));
  }

  function updateCountBadges() {
    const count = getIds().length;
    document.querySelectorAll('[data-ev-fav-count]').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'inline-flex' : 'none';
    });
    document.querySelectorAll('[data-ev-fav-text-count]').forEach(el => {
      el.textContent = count;
    });
  }

  function syncHeartButtons() {
    const ids = getIds();
    document.querySelectorAll('[data-fav-btn]').forEach(btn => {
      const pid = btn.getAttribute('data-fav-btn');
      const active = ids.includes(pid);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('title', active ? 'Remove from Saved' : 'Save Property');
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      }
      const label = btn.querySelector('.fav-label');
      if (label) {
        label.textContent = active ? 'Saved' : 'Save Property';
      }
    });
  }

  function renderFavouritesPage() {
    const container = document.getElementById('ev-favourites-grid');
    if (!container || !window.EVData) return;

    const ids = getIds();
    const allProps = window.EVData.getAllProperties();
    const saved = allProps.filter(p => ids.includes(p.id));
    const countEl = document.getElementById('ev-fav-summary-count');
    const clearBtn = document.getElementById('ev-fav-clear-btn');

    if (countEl) countEl.textContent = `${saved.length} Saved ${saved.length === 1 ? 'Property' : 'Properties'}`;
    if (clearBtn) clearBtn.style.display = saved.length ? 'inline-flex' : 'none';

    if (saved.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="ev-empty-state">
            <i class="fa-regular fa-heart"></i>
            <h3>No Saved Properties Yet</h3>
            <p class="text-muted mx-auto mb-4" style="max-width:460px;">
              Tap the heart icon on any listing to curate your personal shortlist. Saved properties stay available right here in your browser.
            </p>
            <a href="properties.html" class="btn-ev-gold"><i class="fa-solid fa-building"></i> Explore Properties</a>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = saved.map(p => `
      <div class="col-md-6 col-xl-4">
        ${window.EVMain.renderPropertyCard(p, { showRemoveFav: true })}
      </div>
    `).join('');
    syncHeartButtons();
    if (window.EVCompare) window.EVCompare.syncButtons();
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateCountBadges();
    syncHeartButtons();
    renderFavouritesPage();

    const clearBtn = document.getElementById('ev-fav-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('Clear all saved properties from this browser?')) {
          clearAll();
        }
      });
    }
  });

  document.addEventListener('ev:favouritesChanged', renderFavouritesPage);

  window.EVFavourites = {
    getIds,
    isSaved,
    toggle,
    remove,
    clearAll,
    updateCountBadges,
    syncHeartButtons,
    renderFavouritesPage
  };
})(window);
