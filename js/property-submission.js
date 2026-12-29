/* ==========================================================================
   ESTATEVISTA — List Your Property Submission Demo
   Includes frontend image previews & localStorage persistence
   ========================================================================== */

(function (window) {
  'use strict';

  const CUSTOM_PROPS_KEY = 'estatevista_custom_properties';

  function initSubmissionPage() {
    const form = document.getElementById('ev-list-property-form');
    if (!form) return;

    const fileInput = document.getElementById('lp-images');
    const dropZone = document.getElementById('lp-upload-zone');
    const previewGrid = document.getElementById('lp-preview-grid');
    const confirmation = document.getElementById('lp-confirmation');
    let uploadedImages = [];

    function renderPreviews() {
      if (!previewGrid) return;
      if (uploadedImages.length === 0) {
        previewGrid.innerHTML = '';
        return;
      }
      previewGrid.innerHTML = uploadedImages.map((src, idx) => `
        <div class="col-6 col-sm-4 col-md-3">
          <div class="ev-preview-thumb">
            <img src="${src}" alt="Uploaded preview ${idx + 1}">
            <button type="button" class="ev-preview-remove" data-remove-img="${idx}" aria-label="Remove image">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      `).join('');

      previewGrid.querySelectorAll('[data-remove-img]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-remove-img'), 10);
          uploadedImages.splice(idx, 1);
          renderPreviews();
        });
      });
    }

    function handleFiles(files) {
      Array.from(files).slice(0, 6 - uploadedImages.length).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          uploadedImages.push(ev.target.result);
          renderPreviews();
        };
        reader.readAsDataURL(file);
      });
    }

    if (dropZone && fileInput) {
      dropZone.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => handleFiles(fileInput.files));
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--ev-gold)';
      });
      dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = '';
      });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '';
        handleFiles(e.dataTransfer.files);
      });
    }

    function renderSubmittedList() {
      const container = document.getElementById('ev-submitted-list');
      if (!container) return;
      const items = JSON.parse(localStorage.getItem(CUSTOM_PROPS_KEY) || '[]');
      if (items.length === 0) {
        container.innerHTML = `<p class="text-muted small mb-0">No local demo submissions yet.</p>`;
        return;
      }
      container.innerHTML = items.map(p => `
        <div class="d-flex align-items-center justify-content-between gap-3 p-3 border rounded mb-2">
          <div class="d-flex align-items-center gap-3">
            <img src="${p.image}" alt="${p.title}" style="width:72px;height:52px;object-fit:cover;border-radius:6px;">
            <div>
              <div class="fw-semibold">${p.title} <span class="badge bg-warning text-dark ms-1">Demo Local</span></div>
              <div class="small text-muted">${p.city} &bull; ${p.type} &bull; ${window.EVData ? window.EVData.formatPrice(p) : '₹' + p.price.toLocaleString('en-IN')}</div>
            </div>
          </div>
          <div class="d-flex gap-2">
            <a href="property-details.html?id=${p.id}" class="btn-ev-outline btn-ev-sm">Preview</a>
            <button type="button" class="btn btn-sm btn-outline-danger" data-del-custom="${p.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
      `).join('');

      container.querySelectorAll('[data-del-custom]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-del-custom');
          const remaining = items.filter(x => x.id !== id);
          localStorage.setItem(CUSTOM_PROPS_KEY, JSON.stringify(remaining));
          renderSubmittedList();
          if (window.EVToast) window.EVToast.show('Removed local demo listing.', 'info');
        });
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const getVal = id => (document.getElementById(id) || {}).value?.trim() || '';
      const reqIds = ['lp-owner', 'lp-phone', 'lp-email', 'lp-title', 'lp-type', 'lp-status', 'lp-city', 'lp-price', 'lp-area', 'lp-description'];

      let valid = true;
      reqIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        let ok = el.value.trim().length > 0;
        if (id === 'lp-email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        if (id === 'lp-phone') ok = /^[0-9+\-\s]{10,15}$/.test(el.value.trim());
        if (id === 'lp-price' || id === 'lp-area') ok = parseFloat(el.value) > 0;
        el.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (window.EVToast) window.EVToast.show('Please fill in all required listing details.', 'error');
        return;
      }

      const fallbackImg = window.EVData && window.EVData.PROPERTIES[0] ? window.EVData.PROPERTIES[0].image : 'images/hero/hero-villa.jpg';
      const chosenImg = uploadedImages[0] || fallbackImg;
      const galleryImgs = uploadedImages.length > 0 ? uploadedImages.slice(0, 6) : [fallbackImg];

      const newProp = {
        id: 'EV-U' + Date.now().toString().slice(-4),
        title: getVal('lp-title'),
        status: getVal('lp-status'),
        type: getVal('lp-type'),
        city: getVal('lp-city'),
        locality: getVal('lp-locality') || 'Prime Residential Zone',
        price: parseFloat(getVal('lp-price')),
        bedrooms: parseInt(getVal('lp-bedrooms') || '0', 10),
        bathrooms: parseInt(getVal('lp-bathrooms') || '0', 10),
        balconies: 2,
        area: parseInt(getVal('lp-area'), 10),
        furnishing: getVal('lp-furnishing') || 'Semi-Furnished',
        age: 'New Listing (Demo)',
        floor: 'Standard Floor',
        parking: 'Covered Parking',
        featured: false,
        badges: ['New Listing'],
        image: chosenImg,
        gallery: galleryImgs,
        description: getVal('lp-description'),
        amenities: ['Parking', 'Security', '24/7 Water Supply', 'Power Backup', 'Balcony'],
        nearby: {
          schools: 'Sample International School (1.8 km)',
          hospitals: 'Sample Multispeciality Hospital (2.5 km)',
          shopping: 'Sample City Mall (3.0 km)',
          transport: 'Main Transit Corridor (1.2 km)'
        },
        agentId: 'ag-1',
        ownerDemo: { name: getVal('lp-owner'), phone: getVal('lp-phone'), email: getVal('lp-email') },
        isDemoSubmission: true,
        addedAt: new Date().toISOString().slice(0, 10)
      };

      const existing = JSON.parse(localStorage.getItem(CUSTOM_PROPS_KEY) || '[]');
      existing.unshift(newProp);
      try {
        localStorage.setItem(CUSTOM_PROPS_KEY, JSON.stringify(existing));
      } catch (err) {
        // Fallback if base64 image exceeds localStorage quota
        newProp.image = fallbackImg;
        newProp.gallery = [fallbackImg];
        existing[0] = newProp;
        localStorage.setItem(CUSTOM_PROPS_KEY, JSON.stringify(existing));
      }

      if (confirmation) {
        confirmation.classList.remove('d-none');
        confirmation.innerHTML = `
          <div class="d-flex align-items-start gap-3">
            <i class="fa-solid fa-circle-check text-success fs-3 mt-1"></i>
            <div>
              <h5 class="mb-1">Demo Listing Saved Locally (${newProp.id})</h5>
              <p class="small mb-2"><strong>${newProp.title}</strong> is now saved in your browser's localStorage and appears in your listings preview.</p>
              <p class="small text-muted mb-2"><em>Because this is a frontend-only demo with no backend, submitted listings are NOT publicly published or legally verified.</em></p>
              <a href="property-details.html?id=${newProp.id}" class="btn-ev-primary btn-ev-sm">Preview Listing Page</a>
            </div>
          </div>
        `;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      form.reset();
      uploadedImages = [];
      renderPreviews();
      renderSubmittedList();
      if (window.EVToast) window.EVToast.show('Demo property saved locally!', 'success');
    });

    renderSubmittedList();
  }

  document.addEventListener('DOMContentLoaded', initSubmissionPage);
})(window);
