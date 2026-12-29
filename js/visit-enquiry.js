/* ==========================================================================
   ESTATEVISTA — Schedule a Property Visit Enquiry Form
   Demo-only persistence using localStorage
   ========================================================================== */

(function (window) {
  'use strict';

  const ENQUIRIES_KEY = 'estatevista_enquiries';

  function getEnquiries() {
    try {
      const raw = localStorage.getItem(ENQUIRIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveEnquiry(entry) {
    const list = getEnquiries();
    list.unshift(entry);
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function initVisitForm() {
    const form = document.getElementById('ev-visit-form');
    if (!form || !window.EVData) return;

    const select = document.getElementById('visit-property');
    const preview = document.getElementById('visit-selected-preview');
    const dateInput = document.getElementById('visit-date');
    const confirmation = document.getElementById('visit-confirmation');

    // Restrict past dates
    if (dateInput) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      dateInput.min = `${yyyy}-${mm}-${dd}`;
    }

    const props = window.EVData.getAllProperties();
    const params = new URLSearchParams(window.location.search);
    const paramId = params.get('id');

    if (select) {
      select.innerHTML = `<option value="">-- Select a Property --</option>` +
        props.map(p => `<option value="${p.id}" ${p.id === paramId ? 'selected' : ''}>${p.title} — ${p.city} (${window.EVData.formatPrice(p)})</option>`).join('');
    }

    function updatePreview() {
      if (!preview || !select) return;
      const p = props.find(item => item.id === select.value);
      if (!p) {
        preview.innerHTML = `
          <div class="text-center py-4 text-muted">
            <i class="fa-regular fa-building fs-2 mb-2 text-gold"></i>
            <p class="small mb-0">Select a property from the dropdown to see its quick summary here.</p>
          </div>
        `;
        return;
      }
      preview.innerHTML = `
        <img src="${p.image}" alt="${p.title}" class="w-100 rounded mb-3" style="aspect-ratio:16/10;object-fit:cover;">
        <span class="ev-badge ${p.status === 'sale' ? 'ev-badge-sale' : 'ev-badge-rent'} mb-2">${p.status === 'sale' ? 'For Sale' : 'For Rent'}</span>
        <h5 class="mb-1">${p.title}</h5>
        <div class="small text-muted mb-2"><i class="fa-solid fa-location-dot text-gold me-1"></i>${p.locality}, ${p.city}</div>
        <div class="font-serif fw-bold fs-4 text-gold mb-2">${window.EVData.formatPrice(p)}</div>
        <div class="d-flex flex-wrap gap-3 small text-muted border-top pt-2">
          <span><i class="fa-solid fa-bed text-gold me-1"></i>${p.bedrooms || '—'} BHK</span>
          <span><i class="fa-solid fa-bath text-gold me-1"></i>${p.bathrooms || '—'} Bath</span>
          <span><i class="fa-solid fa-ruler-combined text-gold me-1"></i>${p.area.toLocaleString('en-IN')} sq.ft.</span>
        </div>
      `;
    }

    if (select) {
      select.addEventListener('change', updatePreview);
      updatePreview();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const name = document.getElementById('visit-name');
      const email = document.getElementById('visit-email');
      const phone = document.getElementById('visit-phone');
      const time = document.getElementById('visit-time');
      const visitors = document.getElementById('visit-visitors');
      const message = document.getElementById('visit-message');

      const checks = [
        [name, name.value.trim().length >= 2],
        [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())],
        [phone, /^[0-9+\-\s]{10,15}$/.test(phone.value.trim())],
        [select, Boolean(select.value)],
        [dateInput, Boolean(dateInput.value) && dateInput.value >= dateInput.min],
        [time, Boolean(time.value)]
      ];

      checks.forEach(([el, ok]) => {
        el.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (window.EVToast) window.EVToast.show('Please check the highlighted required fields.', 'error');
        return;
      }

      const prop = props.find(item => item.id === select.value);
      const entry = {
        id: 'ENQ-' + Date.now().toString().slice(-6),
        type: 'Visit Enquiry',
        propertyId: prop ? prop.id : '',
        propertyTitle: prop ? prop.title : 'General',
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        date: dateInput.value,
        time: time.value,
        visitors: visitors ? visitors.value : '2',
        message: message ? message.value.trim() : '',
        createdAt: new Date().toLocaleString('en-IN')
      };

      saveEnquiry(entry);

      if (confirmation) {
        confirmation.classList.remove('d-none');
        confirmation.innerHTML = `
          <div class="d-flex align-items-start gap-3">
            <i class="fa-solid fa-circle-check fs-3 text-success mt-1"></i>
            <div>
              <h5 class="mb-1">Demo Visit Enquiry Saved (${entry.id})</h5>
              <p class="mb-2 small">
                Thank you, <strong>${entry.name}</strong>. Your demonstration enquiry for <strong>${entry.propertyTitle}</strong> on <strong>${entry.date}</strong> (${entry.time}) has been saved locally in your browser.
              </p>
              <p class="mb-2 small text-muted"><em>Note: This is a frontend-only demonstration. No real appointment has been booked or transmitted to an agency.</em></p>
              <a href="enquiries.html" class="btn-ev-outline btn-ev-sm">View My Demo Enquiries</a>
            </div>
          </div>
        `;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      form.reset();
      if (paramId && select) select.value = paramId;
      updatePreview();
      if (window.EVToast) window.EVToast.show('Demonstration visit enquiry saved locally!', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', initVisitForm);

  window.EVEnquiries = { getEnquiries, saveEnquiry };
})(window);
