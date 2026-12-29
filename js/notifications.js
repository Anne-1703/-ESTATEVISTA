/* ==========================================================================
   ESTATEVISTA — Toast Notification System
   ========================================================================== */

(function (window) {
  'use strict';

  function ensureContainer() {
    let container = document.getElementById('ev-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'ev-toast-container';
      container.className = 'ev-toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  /**
   * Show a floating toast notification
   * @param {string} message - Message text to display
   * @param {'info'|'success'|'error'|'warning'} type - Visual style
   * @param {number} duration - Auto dismiss ms
   */
  function showToast(message, type = 'info', duration = 3400) {
    const container = ensureContainer();
    const icons = {
      success: 'fa-solid fa-circle-check',
      error: 'fa-solid fa-circle-exclamation',
      warning: 'fa-solid fa-triangle-exclamation',
      info: 'fa-solid fa-circle-info'
    };

    const toast = document.createElement('div');
    toast.className = `ev-toast ${type}`;
    toast.innerHTML = `
      <i class="${icons[type] || icons.info}"></i>
      <div class="flex-grow-1">${message}</div>
      <button type="button" class="btn-close btn-close-white ms-2" style="font-size:0.65rem;" aria-label="Close"></button>
    `;

    const closeBtn = toast.querySelector('button');
    closeBtn.addEventListener('click', () => removeToast(toast));

    container.appendChild(toast);

    setTimeout(() => removeToast(toast), duration);
  }

  function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(24px)';
    setTimeout(() => toast.remove(), 260);
  }

  window.EVToast = { show: showToast };
})(window);
