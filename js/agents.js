/* ==========================================================================
   ESTATEVISTA — Agents Directory & Agent Details Page Renderer
   ========================================================================== */

(function (window) {
  'use strict';

  function renderAgentCard(a) {
    const listingCount = window.EVData
      ? window.EVData.getAllProperties().filter(p => p.agentId === a.id).length
      : a.listingsCount;

    return `
      <div class="ev-agent-card">
        <div class="ev-agent-photo">
          <img src="${a.image}" alt="${a.name} — ${a.role}" loading="lazy">
          <span class="ev-agent-exp">${a.experience} Experience</span>
        </div>
        <div class="ev-agent-body">
          <div class="ev-agent-role">${a.role}</div>
          <h5><a href="agent-details.html?id=${a.id}">${a.name}</a></h5>
          <p class="small text-muted mb-2"><i class="fa-solid fa-star text-gold me-1"></i>${a.specialisation}</p>
          <div class="small text-muted mb-3">
            <div class="mb-1"><i class="fa-solid fa-language text-gold me-2"></i>${a.languages.join(', ')}</div>
            <div class="mb-1"><i class="fa-solid fa-building text-gold me-2"></i>${listingCount} Sample Listings</div>
            <div><i class="fa-solid fa-phone text-gold me-2"></i>${a.phone} <span class="opacity-75">(Sample)</span></div>
          </div>
          <div class="mt-auto d-flex gap-2">
            <a href="agent-details.html?id=${a.id}" class="btn-ev-primary btn-ev-sm flex-grow-1">View Profile</a>
            <a href="agent-details.html?id=${a.id}#contact-agent" class="btn-ev-outline btn-ev-sm">Contact</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderAgentsDirectory() {
    const grid = document.getElementById('ev-agents-grid');
    if (!grid || !window.EVData) return;

    grid.innerHTML = window.EVData.AGENTS.map(a => `
      <div class="col-sm-6 col-lg-4">
        ${renderAgentCard(a)}
      </div>
    `).join('');
  }

  function renderAgentDetails() {
    const root = document.getElementById('ev-agent-detail-root');
    if (!root || !window.EVData) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const a = window.EVData.AGENTS.find(item => item.id === id) || window.EVData.AGENTS[0];
    const listings = window.EVData.getAllProperties().filter(p => p.agentId === a.id);

    document.title = `${a.name} — Property Advisor | ESTATEVISTA`;

    root.innerHTML = `
      <div class="row g-4 align-items-start mb-5">
        <div class="col-lg-4">
          <div class="ev-panel p-3 text-center">
            <img src="${a.image}" alt="${a.name}" class="w-100 rounded mb-3" style="aspect-ratio:4/4.3;object-fit:cover;object-position:top;">
            <span class="ev-badge ev-badge-featured mb-2">Sample Advisor Profile</span>
            <h3 class="mb-1">${a.name}</h3>
            <p class="text-gold small fw-semibold text-uppercase mb-3">${a.role}</p>
            <div class="text-start small border-top pt-3 mb-3">
              <div class="mb-2"><i class="fa-solid fa-phone text-gold me-2"></i>${a.phone} (Sample)</div>
              <div class="mb-2"><i class="fa-solid fa-envelope text-gold me-2"></i>${a.email}</div>
              <div class="mb-2"><i class="fa-solid fa-briefcase text-gold me-2"></i>${a.experience} Experience</div>
              <div><i class="fa-solid fa-language text-gold me-2"></i>${a.languages.join(', ')}</div>
            </div>
            <a href="#contact-agent" class="btn-ev-gold w-100"><i class="fa-regular fa-envelope"></i> Send Demo Enquiry</a>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="ev-panel">
            <h4 class="mb-3">About ${a.name}</h4>
            <p class="mb-3">${a.bio}</p>
            <div class="row g-3 mt-2">
              <div class="col-md-6">
                <div class="ev-spec-tile">
                  <span>Areas Served</span>
                  <strong>${a.areas.join(', ')}</strong>
                </div>
              </div>
              <div class="col-md-6">
                <div class="ev-spec-tile">
                  <span>Primary Specialisation</span>
                  <strong>${a.specialisation}</strong>
                </div>
              </div>
            </div>
            <div class="ev-demo-banner mt-4">
              <i class="fa-solid fa-circle-info"></i>
              <span>This advisor biography, licensing status, and contact information are fictional sample demonstration content.</span>
            </div>
          </div>

          <div class="ev-panel" id="contact-agent">
            <h4 class="mb-3">Contact ${a.name} (Demo Form)</h4>
            <form id="ev-agent-contact-form" novalidate>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="ev-form-label" for="ag-name">Full Name *</label>
                  <input type="text" class="form-control ev-control" id="ag-name" required placeholder="Your name">
                </div>
                <div class="col-md-6">
                  <label class="ev-form-label" for="ag-phone">Mobile Number *</label>
                  <input type="tel" class="form-control ev-control" id="ag-phone" required placeholder="+91 98400 00000">
                </div>
                <div class="col-12">
                  <label class="ev-form-label" for="ag-email">Email Address *</label>
                  <input type="email" class="form-control ev-control" id="ag-email" required placeholder="you@example.com">
                </div>
                <div class="col-12">
                  <label class="ev-form-label" for="ag-msg">Message *</label>
                  <textarea class="form-control ev-control" id="ag-msg" rows="4" required placeholder="Tell ${a.name} what kind of property you are looking for..."></textarea>
                </div>
                <div class="col-12">
                  <button type="submit" class="btn-ev-primary">Submit Demo Message</button>
                </div>
              </div>
            </form>
            <div id="ev-agent-confirm" class="alert alert-success mt-3 d-none"></div>
          </div>
        </div>
      </div>

      <section class="pt-3">
        <div class="mb-4">
          <span class="ev-eyebrow">Assigned Portfolio</span>
          <h3>Featured Listings by ${a.name} (${listings.length})</h3>
        </div>
        <div class="row g-4">
          ${listings.length > 0
            ? listings.map(p => `<div class="col-md-6 col-xl-4">${window.EVMain.renderPropertyCard(p)}</div>`).join('')
            : `<div class="col-12"><p class="text-muted">No sample listings currently assigned.</p></div>`
          }
        </div>
      </section>
    `;

    const form = document.getElementById('ev-agent-contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('ag-name').value.trim();
        const phone = document.getElementById('ag-phone').value.trim();
        const email = document.getElementById('ag-email').value.trim();
        const msg = document.getElementById('ag-msg').value.trim();

        if (name.length < 2 || phone.length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || msg.length < 5) {
          if (window.EVToast) window.EVToast.show('Please fill in all fields accurately.', 'error');
          return;
        }
        const entry = {
          id: 'AGT-' + Date.now().toString().slice(-6),
          type: 'Agent Enquiry',
          propertyTitle: `Message to ${a.name}`,
          name, phone, email, message: msg,
          createdAt: new Date().toLocaleString('en-IN')
        };
        if (window.EVEnquiries) window.EVEnquiries.saveEnquiry(entry);
        const box = document.getElementById('ev-agent-confirm');
        if (box) {
          box.classList.remove('d-none');
          box.textContent = `Demo enquiry (${entry.id}) saved locally in your browser. No message was transmitted to a real agent.`;
        }
        form.reset();
        if (window.EVToast) window.EVToast.show('Agent enquiry saved locally (Demo).', 'success');
      });
    }

    if (window.EVFavourites) window.EVFavourites.syncHeartButtons();
    if (window.EVCompare) window.EVCompare.syncButtons();
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderAgentsDirectory();
    renderAgentDetails();
  });

  window.EVAgents = { renderAgentCard };
})(window);
