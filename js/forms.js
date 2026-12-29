/* ==========================================================================
   ESTATEVISTA — Contact, Newsletter, Demo Auth & Alert Forms
   All persistence is frontend-only via localStorage
   ========================================================================== */

(function (window) {
  'use strict';

  const AUTH_KEY = 'estatevista_demo_user';
  const USERS_KEY = 'estatevista_demo_users';
  const NEWSLETTER_KEY = 'estatevista_newsletter';

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function initNewsletterForms() {
    document.querySelectorAll('[data-ev-newsletter]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const msg = form.parentElement.querySelector('.ev-newsletter-msg') || form.querySelector('.ev-newsletter-msg');
        const email = input ? input.value.trim() : '';

        if (!validateEmail(email)) {
          if (input) input.classList.add('is-invalid');
          if (msg) {
            msg.className = 'ev-newsletter-msg small mt-2 text-warning';
            msg.textContent = 'Please enter a valid email address.';
          }
          return;
        }

        if (input) input.classList.remove('is-invalid');
        try {
          const list = JSON.parse(localStorage.getItem(NEWSLETTER_KEY) || '[]');
          if (!list.includes(email)) list.push(email);
          localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list));
        } catch (err) {}

        if (msg) {
          msg.className = 'ev-newsletter-msg small mt-2 text-success fw-medium';
          msg.textContent = 'Thank you! Your demo subscription has been saved in this browser.';
        }
        if (window.EVToast) window.EVToast.show('Subscribed to EstateVista insights (Demo).', 'success');
        form.reset();
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById('ev-contact-form');
    if (!form) return;
    const confirmBox = document.getElementById('ev-contact-confirmation');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name');
      const email = document.getElementById('contact-email');
      const phone = document.getElementById('contact-phone');
      const subject = document.getElementById('contact-subject');
      const message = document.getElementById('contact-message');

      let valid = true;
      [
        [name, name.value.trim().length >= 2],
        [email, validateEmail(email.value.trim())],
        [phone, /^[0-9+\-\s]{10,15}$/.test(phone.value.trim())],
        [subject, subject.value.trim().length >= 3],
        [message, message.value.trim().length >= 10]
      ].forEach(([el, ok]) => {
        el.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (window.EVToast) window.EVToast.show('Please complete all required fields properly.', 'error');
        return;
      }

      const entry = {
        id: 'MSG-' + Date.now().toString().slice(-6),
        type: 'General Enquiry',
        propertyTitle: subject.value.trim(),
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        message: message.value.trim(),
        createdAt: new Date().toLocaleString('en-IN')
      };

      if (window.EVEnquiries) window.EVEnquiries.saveEnquiry(entry);

      if (confirmBox) {
        confirmBox.classList.remove('d-none');
        confirmBox.innerHTML = `
          <i class="fa-solid fa-circle-check text-success me-2"></i>
          <strong>Demo Message Saved (${entry.id}):</strong> Thank you, ${entry.name}. This frontend demonstration stores your enquiry locally in your browser; no email has been transmitted to a real agency.
        `;
      }
      if (window.EVToast) window.EVToast.show('Contact enquiry saved locally (Demo).', 'success');
      form.reset();
    });
  }

  function initLoginForm() {
    const form = document.getElementById('ev-login-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email');
      const pass = document.getElementById('login-password');
      let valid = true;

      if (!validateEmail(email.value.trim())) { email.classList.add('is-invalid'); valid = false; }
      else email.classList.remove('is-invalid');

      if (pass.value.trim().length < 6) { pass.classList.add('is-invalid'); valid = false; }
      else pass.classList.remove('is-invalid');

      if (!valid) return;

      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const found = users.find(u => u.email.toLowerCase() === email.value.trim().toLowerCase());
      const profile = found || {
        name: email.value.trim().split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        email: email.value.trim(),
        phone: '+91 98400 00000',
        city: 'Chennai'
      };

      localStorage.setItem(AUTH_KEY, JSON.stringify({ ...profile, loggedInAt: new Date().toISOString() }));
      if (window.EVToast) window.EVToast.show('Signed into your local demo account.', 'success');
      setTimeout(() => { window.location.href = 'account.html'; }, 700);
    });
  }

  function initRegisterForm() {
    const form = document.getElementById('ev-register-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name');
      const email = document.getElementById('reg-email');
      const phone = document.getElementById('reg-phone');
      const pass = document.getElementById('reg-password');
      const confirmPass = document.getElementById('reg-confirm');
      const terms = document.getElementById('reg-terms');

      let valid = true;
      [
        [name, name.value.trim().length >= 2],
        [email, validateEmail(email.value.trim())],
        [phone, /^[0-9+\-\s]{10,15}$/.test(phone.value.trim())],
        [pass, pass.value.length >= 6],
        [confirmPass, confirmPass.value === pass.value && pass.value.length >= 6],
        [terms, terms.checked]
      ].forEach(([el, ok]) => {
        el.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (window.EVToast) window.EVToast.show('Please check the registration fields.', 'error');
        return;
      }

      const profile = {
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        city: (document.getElementById('reg-city') || {}).value || 'Chennai'
      };
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      users.push(profile);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.setItem(AUTH_KEY, JSON.stringify({ ...profile, loggedInAt: new Date().toISOString() }));

      if (window.EVToast) window.EVToast.show('Demo account created in this browser!', 'success');
      setTimeout(() => { window.location.href = 'account.html'; }, 700);
    });
  }

  function initAccountPage() {
    const profileForm = document.getElementById('ev-account-form');
    if (!profileForm) return;

    const user = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null') || {
      name: 'Guest Demo User',
      email: 'guest@estatevista-demo.example',
      phone: '+91 98400 00000',
      city: 'Chennai'
    };

    const greet = document.getElementById('account-greeting-name');
    if (greet) greet.textContent = user.name;
    const accName = document.getElementById('acc-name');
    const accEmail = document.getElementById('acc-email');
    const accPhone = document.getElementById('acc-phone');
    const accCity = document.getElementById('acc-city');
    if (accName) accName.value = user.name || '';
    if (accEmail) accEmail.value = user.email || '';
    if (accPhone) accPhone.value = user.phone || '';
    if (accCity) accCity.value = user.city || 'Chennai';

    // Update dashboard counts
    const favCount = JSON.parse(localStorage.getItem('estatevista_favourites') || '[]').length;
    const cmpCount = JSON.parse(localStorage.getItem('estatevista_compare') || '[]').length;
    const enqCount = JSON.parse(localStorage.getItem('estatevista_enquiries') || '[]').length;
    const rvCount = JSON.parse(localStorage.getItem('estatevista_recent') || '[]').length;
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('stat-fav', favCount);
    setText('stat-cmp', cmpCount);
    setText('stat-enq', enqCount);
    setText('stat-rv', rvCount);

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        name: accName.value.trim(),
        email: accEmail.value.trim(),
        phone: accPhone.value.trim(),
        city: accCity.value,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
      if (greet) greet.textContent = updated.name;
      if (window.EVToast) window.EVToast.show('Demo account preferences saved.', 'success');
    });

    const logoutBtn = document.getElementById('ev-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(AUTH_KEY);
        if (window.EVToast) window.EVToast.show('Signed out from demo session.', 'info');
        setTimeout(() => { window.location.href = 'login.html'; }, 500);
      });
    }
  }

  function initEnquiriesPage() {
    const list = document.getElementById('ev-enquiries-list');
    if (!list) return;
    const items = JSON.parse(localStorage.getItem('estatevista_enquiries') || '[]');
    const clearBtn = document.getElementById('ev-enq-clear-btn');
    if (clearBtn) {
      clearBtn.style.display = items.length ? 'inline-flex' : 'none';
      clearBtn.onclick = () => {
        if (confirm('Clear all demonstration enquiries stored in this browser?')) {
          localStorage.removeItem('estatevista_enquiries');
          initEnquiriesPage();
          if (window.EVToast) window.EVToast.show('Demo enquiries cleared.', 'info');
        }
      };
    }

    if (items.length === 0) {
      list.innerHTML = `
        <div class="ev-empty-state">
          <i class="fa-regular fa-envelope-open"></i>
          <h3>No Demo Enquiries Yet</h3>
          <p class="text-muted mx-auto mb-4" style="max-width:460px;">
            Submit a visit request, agent message, or contact form to see your demonstration enquiries recorded locally here.
          </p>
          <a href="schedule-visit.html" class="btn-ev-gold">Schedule a Demo Visit</a>
        </div>
      `;
      return;
    }

    list.innerHTML = items.map(e => `
      <div class="ev-panel mb-3">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
          <div>
            <span class="ev-badge ev-badge-featured me-2">${e.type || 'Enquiry'}</span>
            <span class="small text-muted">${e.id} &bull; ${e.createdAt}</span>
          </div>
          ${e.propertyId ? `<a href="property-details.html?id=${e.propertyId}" class="small fw-semibold text-gold">View Property <i class="fa-solid fa-arrow-right ms-1"></i></a>` : ''}
        </div>
        <h5 class="mb-1">${e.propertyTitle || 'General Enquiry'}</h5>
        <div class="small text-muted mb-2">
          <strong class="text-navy">${e.name}</strong> &bull; ${e.email} &bull; ${e.phone}
          ${e.date ? ` &bull; Preferred: ${e.date} (${e.time || ''})` : ''}
        </div>
        ${e.message ? `<p class="mb-0 small">${e.message}</p>` : ''}
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNewsletterForms();
    initContactForm();
    initLoginForm();
    initRegisterForm();
    initAccountPage();
    initEnquiriesPage();
  });

  window.EVForms = { validateEmail };
})(window);
