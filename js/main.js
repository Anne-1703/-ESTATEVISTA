/* ==========================================================================
   ESTATEVISTA — Core Shared Layout, Card Renderers, Theme & Homepage Hydration
   ========================================================================== */

(function (window) {
  'use strict';

  const THEME_KEY = 'estatevista_theme';
  const RECENT_KEY = 'estatevista_recent';
  const ANN_KEY = 'estatevista_announcement_closed';

  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path.toLowerCase();
  }

  // Apply persisted theme immediately to avoid flash
  function applySavedTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  }
  applySavedTheme();

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    updateThemeIcons();
    if (window.EVToast) {
      window.EVToast.show(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode.`, 'info', 2000);
    }
  }

  function updateThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle] i').forEach(icon => {
      icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });
  }

  function renderHeader() {
    const mount = document.getElementById('ev-header');
    if (!mount) return;
    const page = getCurrentPage();
    const isActive = (files) => files.includes(page) ? 'active' : '';
    const annClosed = sessionStorage.getItem(ANN_KEY) === '1';

    mount.innerHTML = `
      ${annClosed ? '' : `
        <div class="ev-announcement text-center" id="ev-announcement-bar">
          <div class="container">
            <i class="fa-solid fa-sparkles text-gold me-2"></i>
            Your Next Address Is Waiting. Explore Exclusive Sample Properties Across India.
            <a href="properties.html" class="ms-2">Explore Listings</a>
          </div>
          <button type="button" class="ev-announcement-close" id="ev-announcement-close" aria-label="Close announcement">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      `}
      <header class="ev-navbar-wrap" id="ev-navbar-wrap">
        <div class="container">
          <nav class="navbar navbar-expand-lg ev-navbar">
            <a class="ev-brand" href="index.html" aria-label="ESTATEVISTA Home">
              <span class="ev-brand-mark">EV</span>
              <span class="ev-brand-text">
                <span class="ev-brand-name">ESTATEVISTA</span>
                <span class="ev-brand-tagline">Find a Place to Call Your Own</span>
              </span>
            </a>

            <button class="ev-navbar-toggler d-lg-none" type="button" data-bs-toggle="collapse" data-bs-target="#evMainNav" aria-controls="evMainNav" aria-expanded="false" aria-label="Toggle navigation">
              <i class="fa-solid fa-bars fs-5"></i>
            </button>

            <div class="collapse navbar-collapse ev-navbar-collapse" id="evMainNav">
              <ul class="navbar-nav mx-auto mb-2 mb-lg-0">
                <li class="nav-item"><a class="nav-link ${isActive(['index.html', ''])}" href="index.html">Home</a></li>
                <li class="nav-item"><a class="nav-link ${isActive(['buy.html'])}" href="buy.html">Buy</a></li>
                <li class="nav-item"><a class="nav-link ${isActive(['rent.html'])}" href="rent.html">Rent</a></li>
                <li class="nav-item dropdown">
                  <a class="nav-link dropdown-toggle ${isActive(['properties.html', 'property-details.html', 'compare.html', 'recently-viewed.html', 'mortgage-calculator.html'])}" href="properties.html" role="button" data-bs-toggle="dropdown" aria-expanded="false">Properties</a>
                  <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="properties.html"><i class="fa-solid fa-building"></i>All Listings</a></li>
                    <li><a class="dropdown-item" href="buy.html"><i class="fa-solid fa-key"></i>Buy Properties</a></li>
                    <li><a class="dropdown-item" href="rent.html"><i class="fa-solid fa-house-user"></i>Rent Properties</a></li>
                    <li><a class="dropdown-item" href="compare.html"><i class="fa-solid fa-code-compare"></i>Compare Properties</a></li>
                    <li><a class="dropdown-item" href="recently-viewed.html"><i class="fa-regular fa-clock"></i>Recently Viewed</a></li>
                    <li><a class="dropdown-item" href="mortgage-calculator.html"><i class="fa-solid fa-calculator"></i>EMI Calculator</a></li>
                  </ul>
                </li>
                <li class="nav-item"><a class="nav-link ${isActive(['property-types.html'])}" href="property-types.html">Types</a></li>
                <li class="nav-item"><a class="nav-link ${isActive(['agents.html', 'agent-details.html'])}" href="agents.html">Agents</a></li>
                <li class="nav-item"><a class="nav-link ${isActive(['about.html'])}" href="about.html">About</a></li>
                <li class="nav-item"><a class="nav-link ${isActive(['contact.html'])}" href="contact.html">Contact</a></li>
              </ul>

              <div class="ev-nav-actions">
                <button type="button" class="ev-icon-btn" id="ev-open-search" title="Search Properties" aria-label="Search Properties">
                  <i class="fa-solid fa-magnifying-glass"></i>
                </button>
                <a href="favourites.html" class="ev-icon-btn" title="Saved Properties" aria-label="Saved Properties">
                  <i class="fa-regular fa-heart"></i>
                  <span class="ev-badge-count" data-ev-fav-count style="display:none;">0</span>
                </a>
                <a href="account.html" class="ev-icon-btn" title="My Demo Account" aria-label="My Account">
                  <i class="fa-regular fa-user"></i>
                </a>
                <button type="button" class="ev-icon-btn" data-theme-toggle title="Toggle Dark/Light Theme" aria-label="Toggle Theme">
                  <i class="fa-solid fa-moon"></i>
                </button>
                <a href="list-property.html" class="btn-ev-gold btn-ev-sm ev-gold-shimmer ms-1">
                  <i class="fa-solid fa-plus"></i> List Your Property
                </a>
              </div>
            </div>
          </nav>
        </div>
      </header>

      <!-- Global Search Overlay -->
      <div class="ev-search-overlay" id="ev-search-overlay" role="dialog" aria-modal="true" aria-label="Search properties">
        <div class="ev-search-overlay-box">
          <button type="button" class="btn-close position-absolute top-0 end-0 m-3" id="ev-close-search" aria-label="Close search"></button>
          <span class="ev-eyebrow">Quick Property Finder</span>
          <h3 class="mb-3">Search by City, Property Name or ID</h3>
          <form id="ev-overlay-search-form">
            <div class="ev-suggest-wrap input-group input-group-lg">
              <input type="text" id="ev-overlay-search-input" class="form-control ev-control" placeholder="e.g. Chennai, Skyline Luxury Villa, EV-101..." autocomplete="off">
              <button type="submit" class="btn-ev-gold">Search</button>
              <div class="ev-suggest-list" id="ev-overlay-suggest-list"></div>
            </div>
          </form>
          <div class="mt-3 d-flex flex-wrap gap-2 align-items-center small">
            <span class="text-muted">Popular:</span>
            ${['Chennai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Coimbatore', 'Pune', 'Kochi'].map(c => `<a href="properties.html?city=${encodeURIComponent(c)}" class="badge bg-light text-dark border text-decoration-none">${c}</a>`).join('')}
          </div>
        </div>
      </div>
    `;

    // Announcement close
    const closeAnn = document.getElementById('ev-announcement-close');
    if (closeAnn) {
      closeAnn.addEventListener('click', () => {
        const bar = document.getElementById('ev-announcement-bar');
        if (bar) bar.remove();
        sessionStorage.setItem(ANN_KEY, '1');
      });
    }

    // Search overlay toggles
    const openSearch = document.getElementById('ev-open-search');
    const closeSearch = document.getElementById('ev-close-search');
    const overlay = document.getElementById('ev-search-overlay');
    if (openSearch && overlay) {
      openSearch.addEventListener('click', () => {
        overlay.classList.add('open');
        setTimeout(() => document.getElementById('ev-overlay-search-input')?.focus(), 100);
      });
    }
    if (closeSearch && overlay) {
      closeSearch.addEventListener('click', () => overlay.classList.remove('open'));
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });
    }

    // Theme toggle binding
    mount.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', toggleTheme);
    });
    updateThemeIcons();

    // Sticky scroll shadow
    window.addEventListener('scroll', () => {
      const wrap = document.getElementById('ev-navbar-wrap');
      if (wrap) wrap.classList.toggle('scrolled', window.scrollY > 24);
    });
  }

  function renderFooter() {
    const mount = document.getElementById('ev-footer');
    if (!mount) return;

    mount.innerHTML = `
      <footer class="ev-footer">
        <div class="container">
          <div class="row g-4 g-lg-5">
            <div class="col-lg-4">
              <a class="ev-brand mb-3" href="index.html">
                <span class="ev-brand-mark">EV</span>
                <span class="ev-brand-text">
                  <span class="ev-brand-name text-white">ESTATEVISTA</span>
                  <span class="ev-brand-tagline">Find a Place to Call Your Own</span>
                </span>
              </a>
              <p class="small mb-3" style="max-width:340px;line-height:1.7;">
                A luxury real estate showcase concept designed to help homebuyers, tenants, and investors explore residential and commercial properties across India's premier cities.
              </p>
              <div class="ev-social-links">
                <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
                <a href="#" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
                <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
              </div>
            </div>

            <div class="col-6 col-md-4 col-lg-2">
              <h6>Quick Links</h6>
              <ul class="ev-footer-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="buy.html">Buy Properties</a></li>
                <li><a href="rent.html">Rent Properties</a></li>
                <li><a href="properties.html">All Listings</a></li>
                <li><a href="agents.html">Our Advisors</a></li>
                <li><a href="blog.html">Insights Blog</a></li>
                <li><a href="about.html">About Us</a></li>
              </ul>
            </div>

            <div class="col-6 col-md-4 col-lg-2">
              <h6>Property Types</h6>
              <ul class="ev-footer-links">
                <li><a href="properties.html?type=Villa">Luxury Villas</a></li>
                <li><a href="properties.html?type=Apartment">Apartments</a></li>
                <li><a href="properties.html?type=Independent">Independent Houses</a></li>
                <li><a href="properties.html?type=Penthouse">Penthouses</a></li>
                <li><a href="properties.html?type=Plot">Residential Plots</a></li>
                <li><a href="properties.html?type=Commercial">Commercial Spaces</a></li>
                <li><a href="properties.html?type=Studio">Studio Apartments</a></li>
              </ul>
            </div>

            <div class="col-6 col-md-4 col-lg-2">
              <h6>Popular Cities</h6>
              <ul class="ev-footer-links">
                <li><a href="properties.html?city=Chennai">Chennai</a></li>
                <li><a href="properties.html?city=Bengaluru">Bengaluru</a></li>
                <li><a href="properties.html?city=Coimbatore">Coimbatore</a></li>
                <li><a href="properties.html?city=Hyderabad">Hyderabad</a></li>
                <li><a href="properties.html?city=Mumbai">Mumbai</a></li>
                <li><a href="properties.html?city=Pune">Pune</a></li>
                <li><a href="properties.html?city=Kochi">Kochi</a></li>
              </ul>
            </div>

            <div class="col-6 col-md-12 col-lg-2">
              <h6>Customer Support</h6>
              <ul class="ev-footer-links">
                <li><a href="schedule-visit.html">Schedule a Visit</a></li>
                <li><a href="mortgage-calculator.html">EMI Calculator</a></li>
                <li><a href="compare.html">Compare Properties</a></li>
                <li><a href="favourites.html">Saved Properties</a></li>
                <li><a href="faq.html">FAQ &amp; Help</a></li>
                <li><a href="contact.html">Contact Us</a></li>
                <li><a href="list-property.html">List Your Property</a></li>
              </ul>
            </div>
          </div>

          <div class="row g-3 mt-4 pt-3 border-top border-secondary border-opacity-25 small">
            <div class="col-md-4"><i class="fa-solid fa-location-dot text-gold me-2"></i>42 Cathedral Road, Chennai 600086 (Sample Address)</div>
            <div class="col-md-4"><i class="fa-solid fa-phone text-gold me-2"></i>+91 44 4000 0190 (Sample Number)</div>
            <div class="col-md-4"><i class="fa-solid fa-envelope text-gold me-2"></i>concierge@estatevista-demo.example</div>
          </div>

          <div class="ev-footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <div>&copy; ${new Date().getFullYear()} ESTATEVISTA. Frontend Demonstration Website — All listings, pricing, agents, and enquiries are illustrative sample content.</div>
            <div class="d-flex gap-3">
              <a href="privacy-policy.html" class="text-white-50">Privacy Policy</a>
              <a href="terms.html" class="text-white-50">Terms &amp; Conditions</a>
            </div>
          </div>
        </div>
      </footer>

      <!-- Floating Compare Bar -->
      <div class="ev-compare-bar" id="ev-compare-bar"></div>

      <!-- Back To Top Button -->
      <button type="button" class="ev-back-to-top" id="ev-back-to-top" aria-label="Back to top">
        <i class="fa-solid fa-arrow-up"></i>
      </button>

      <!-- Quick View Modal -->
      <div class="modal fade" id="evQuickViewModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title font-serif" id="qv-title">Property Quick View</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="qv-body"></div>
          </div>
        </div>
      </div>
    `;

    const btt = document.getElementById('ev-back-to-top');
    if (btt) {
      window.addEventListener('scroll', () => {
        btt.classList.toggle('show', window.scrollY > 420);
      });
      btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  }

  function renderPropertyCard(p, options = {}) {
    const badges = [
      p.status === 'sale'
        ? `<span class="ev-badge ev-badge-sale">For Sale</span>`
        : `<span class="ev-badge ev-badge-rent">For Rent</span>`
    ];
    (p.badges || []).slice(0, 1).forEach(b => {
      const cls = b === 'Featured' ? 'ev-badge-featured'
        : b === 'New Listing' ? 'ev-badge-new'
        : b === 'Price Reduced' ? 'ev-badge-reduced'
        : 'ev-badge-premium';
      badges.push(`<span class="ev-badge ${cls}">${b}</span>`);
    });

    const priceStr = window.EVData ? window.EVData.formatPrice(p) : `₹${p.price.toLocaleString('en-IN')}`;
    const [mainPrice, unit] = priceStr.includes('/month') ? [priceStr.replace('/month', ''), '/mo'] : [priceStr, ''];

    return `
      <article class="ev-property-card ${options.listView ? 'list-view' : ''}">
        <div class="ev-card-media">
          <a href="property-details.html?id=${p.id}" class="d-block w-100 h-100">
            <img src="${p.image}" alt="${p.title} in ${p.city}" loading="lazy">
          </a>
          <div class="ev-card-overlay-top">
            <div class="ev-badge-group">${badges.join('')}</div>
            <div class="ev-card-actions-float">
              <button type="button" class="ev-card-icon-action" data-fav-btn="${p.id}" onclick="EVFavourites.toggle('${p.id}', this)" title="Save Property" aria-label="Save Property">
                <i class="fa-regular fa-heart"></i>
              </button>
              <button type="button" class="ev-card-icon-action" data-compare-btn="${p.id}" onclick="EVCompare.toggle('${p.id}')" title="Compare Property" aria-label="Compare Property">
                <i class="fa-solid fa-code-compare"></i>
              </button>
              <button type="button" class="ev-card-icon-action" onclick="EVMain.openQuickView('${p.id}')" title="Quick View" aria-label="Quick View">
                <i class="fa-regular fa-eye"></i>
              </button>
            </div>
          </div>
          <div class="ev-card-overlay-bottom">
            <div class="ev-card-price">${mainPrice}${unit ? `<small>${unit}</small>` : ''}</div>
            <span class="ev-card-id">${p.id}</span>
          </div>
        </div>

        <div class="ev-card-body">
          <div class="ev-card-type">${p.type}</div>
          <h3 class="ev-card-title"><a href="property-details.html?id=${p.id}">${p.title}</a></h3>
          <div class="ev-card-location"><i class="fa-solid fa-location-dot"></i> ${p.locality}, ${p.city}</div>
          ${options.listView ? `<p class="small text-muted mb-3">${p.description.slice(0, 140)}...</p>` : ''}
          <div class="ev-card-specs">
            ${p.bedrooms ? `<span><i class="fa-solid fa-bed"></i> ${p.bedrooms} BHK</span>` : ''}
            ${p.bathrooms ? `<span><i class="fa-solid fa-bath"></i> ${p.bathrooms} Bath</span>` : ''}
            <span><i class="fa-solid fa-ruler-combined"></i> ${p.area.toLocaleString('en-IN')} sq.ft.</span>
          </div>
          <div class="ev-card-footer">
            <a href="property-details.html?id=${p.id}" class="btn-ev-primary btn-ev-sm">View Details</a>
            <a href="schedule-visit.html?id=${p.id}" class="btn-ev-outline btn-ev-sm">Enquire</a>
          </div>
        </div>
      </article>
    `;
  }

  function renderBlogCard(b) {
    return `
      <article class="ev-blog-card">
        <div class="ev-blog-img">
          <a href="blog-details.html?id=${b.id}"><img src="${b.image}" alt="${b.title}" loading="lazy"></a>
          <span class="ev-blog-cat">${b.category}</span>
        </div>
        <div class="ev-blog-body">
          <div class="ev-blog-meta">
            <span><i class="fa-regular fa-calendar text-gold me-1"></i>${b.date}</span>
            <span><i class="fa-regular fa-clock text-gold me-1"></i>${b.readTime}</span>
          </div>
          <h5><a href="blog-details.html?id=${b.id}">${b.title}</a></h5>
          <p class="small text-muted mb-3">${b.excerpt}</p>
          <a href="blog-details.html?id=${b.id}" class="mt-auto small fw-semibold text-gold">Read Article <i class="fa-solid fa-arrow-right ms-1"></i></a>
        </div>
      </article>
    `;
  }

  function openQuickView(id) {
    if (!window.EVData) return;
    const p = window.EVData.getAllProperties().find(x => x.id === id);
    if (!p) return;

    const modalEl = document.getElementById('evQuickViewModal');
    if (!modalEl || !window.bootstrap) return;

    document.getElementById('qv-title').textContent = p.title;
    document.getElementById('qv-body').innerHTML = `
      <div class="row g-4 align-items-center">
        <div class="col-md-6">
          <img src="${p.image}" alt="${p.title}" class="w-100 rounded" style="aspect-ratio:4/3;object-fit:cover;">
        </div>
        <div class="col-md-6">
          <div class="d-flex gap-2 mb-2">
            <span class="ev-badge ${p.status === 'sale' ? 'ev-badge-sale' : 'ev-badge-rent'}">${p.status === 'sale' ? 'For Sale' : 'For Rent'}</span>
            <span class="ev-badge ev-badge-featured">${p.type}</span>
          </div>
          <div class="font-serif fw-bold fs-3 text-gold mb-1">${window.EVData.formatPrice(p)}</div>
          <p class="small text-muted mb-3"><i class="fa-solid fa-location-dot text-gold me-1"></i>${p.locality}, ${p.city} &bull; ID: ${p.id}</p>
          <p class="small mb-3">${p.description.slice(0, 175)}...</p>
          <div class="d-flex flex-wrap gap-3 small mb-3 pb-3 border-bottom">
            ${p.bedrooms ? `<span><i class="fa-solid fa-bed text-gold me-1"></i>${p.bedrooms} BHK</span>` : ''}
            ${p.bathrooms ? `<span><i class="fa-solid fa-bath text-gold me-1"></i>${p.bathrooms} Bath</span>` : ''}
            <span><i class="fa-solid fa-ruler-combined text-gold me-1"></i>${p.area.toLocaleString('en-IN')} sq.ft.</span>
            <span><i class="fa-solid fa-couch text-gold me-1"></i>${p.furnishing}</span>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <a href="property-details.html?id=${p.id}" class="btn-ev-primary btn-ev-sm">Full Details</a>
            <a href="schedule-visit.html?id=${p.id}" class="btn-ev-gold btn-ev-sm">Schedule Visit</a>
            <button type="button" class="btn-ev-outline btn-ev-sm" onclick="EVCompare.toggle('${p.id}')">Compare</button>
          </div>
        </div>
      </div>
    `;

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function copyShareLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        if (window.EVToast) window.EVToast.show('Property link copied to clipboard!', 'success');
      }).catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      if (window.EVToast) window.EVToast.show('Property link copied to clipboard!', 'success');
    } catch (e) {
      if (window.EVToast) window.EVToast.show('Copy link manually: ' + text, 'info');
    }
    ta.remove();
  }

  // Hydrate Homepage Sections
  function hydrateHomePage() {
    if (!window.EVData) return;

    const allProps = window.EVData.getAllProperties();

    // Featured Swiper
    const featWrap = document.getElementById('home-featured-wrapper');
    if (featWrap) {
      const featured = allProps.filter(p => p.featured).slice(0, 9);
      featWrap.innerHTML = featured.map(p => `<div class="swiper-slide h-auto">${renderPropertyCard(p)}</div>`).join('');
    }

    // Sale Grid
    const saleGrid = document.getElementById('home-sale-grid');
    if (saleGrid) {
      const sales = allProps.filter(p => p.status === 'sale').slice(0, 6);
      saleGrid.innerHTML = sales.map(p => `<div class="col-md-6 col-xl-4">${renderPropertyCard(p)}</div>`).join('');
    }

    // Rent Grid
    const rentGrid = document.getElementById('home-rent-grid');
    if (rentGrid) {
      const rents = allProps.filter(p => p.status === 'rent').slice(0, 6);
      rentGrid.innerHTML = rents.map(p => `<div class="col-md-6 col-xl-4">${renderPropertyCard(p)}</div>`).join('');
    }

    // Categories Grid
    const catGrid = document.getElementById('home-categories-grid');
    if (catGrid) {
      catGrid.innerHTML = window.EVData.PROPERTY_TYPES.slice(0, 8).map(t => {
        const count = allProps.filter(p => p.type.toLowerCase().includes(t.match.toLowerCase())).length;
        return `
          <div class="col-sm-6 col-lg-3" data-aos="fade-up">
            <a href="properties.html?type=${encodeURIComponent(t.match)}" class="ev-category-card">
              <img src="${t.image}" alt="${t.name}" loading="lazy">
              <div class="ev-category-info">
                <h4>${t.name}</h4>
                <div class="ev-category-meta">
                  <span>${count} Sample ${count === 1 ? 'Listing' : 'Listings'}</span>
                  <span class="ev-category-link">Explore <i class="fa-solid fa-arrow-right"></i></span>
                </div>
              </div>
            </a>
          </div>
        `;
      }).join('');
    }

    // Agents Swiper
    const agentsWrap = document.getElementById('home-agents-wrapper');
    if (agentsWrap && window.EVAgents) {
      agentsWrap.innerHTML = window.EVData.AGENTS.slice(0, 6).map(a => `<div class="swiper-slide h-auto">${window.EVAgents.renderAgentCard(a)}</div>`).join('');
    }

    // Locations Grid
    const locGrid = document.getElementById('home-locations-grid');
    if (locGrid) {
      locGrid.innerHTML = window.EVData.LOCATIONS.slice(0, 8).map(loc => {
        const count = allProps.filter(p => p.city.toLowerCase() === loc.name.toLowerCase()).length;
        return `
          <div class="col-sm-6 col-lg-3" data-aos="fade-up">
            <a href="properties.html?city=${encodeURIComponent(loc.name)}" class="ev-category-card">
              <img src="${loc.image}" alt="${loc.name} real estate" loading="lazy">
              <div class="ev-category-info">
                <h4>${loc.name}</h4>
                <div class="ev-category-meta">
                  <span>${count} Properties</span>
                  <span class="ev-category-link">Browse <i class="fa-solid fa-arrow-right"></i></span>
                </div>
              </div>
            </a>
          </div>
        `;
      }).join('');
    }

    // Testimonials Swiper
    const testWrap = document.getElementById('home-testimonials-wrapper');
    if (testWrap) {
      testWrap.innerHTML = window.EVData.TESTIMONIALS.map(t => `
        <div class="swiper-slide h-auto">
          <div class="ev-testimonial-card">
            <i class="fa-solid fa-quote-right ev-testimonial-quote"></i>
            <div class="ev-stars">${'<i class="fa-solid fa-star"></i>'.repeat(t.rating)}</div>
            <p class="ev-testimonial-text">"${t.review}"</p>
            <div class="ev-testimonial-author">
              ${t.image
                ? `<img src="${t.image}" alt="${t.name}" class="ev-avatar" loading="lazy">`
                : `<div class="ev-avatar">${t.initials}</div>`}
              <div>
                <div class="fw-semibold" style="color:var(--ev-text-heading);">${t.name}</div>
                <div class="small text-muted">${t.propertyType} &bull; Sample Review</div>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }

    // Blog Grid
    const blogGrid = document.getElementById('home-blog-grid');
    if (blogGrid) {
      blogGrid.innerHTML = window.EVData.BLOGS.slice(0, 4).map(b => `<div class="col-sm-6 col-lg-3">${renderBlogCard(b)}</div>`).join('');
    }

    // Initialize Homepage Swipers
    if (window.Swiper) {
      if (featWrap) {
        new Swiper('.ev-featured-swiper', {
          slidesPerView: 1,
          spaceBetween: 24,
          loop: false,
          navigation: { nextEl: '.feat-next', prevEl: '.feat-prev' },
          pagination: { el: '.ev-featured-swiper .swiper-pagination', clickable: true },
          breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }
        });
      }
      if (agentsWrap) {
        new Swiper('.ev-agents-swiper', {
          slidesPerView: 1,
          spaceBetween: 24,
          pagination: { el: '.ev-agents-swiper .swiper-pagination', clickable: true },
          breakpoints: { 576: { slidesPerView: 2 }, 992: { slidesPerView: 3 }, 1200: { slidesPerView: 4 } }
        });
      }
      if (testWrap) {
        new Swiper('.ev-testimonials-swiper', {
          slidesPerView: 1,
          spaceBetween: 24,
          autoplay: { delay: 5500, disableOnInteraction: false },
          pagination: { el: '.ev-testimonials-swiper .swiper-pagination', clickable: true },
          breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }
        });
      }
    }
  }

  // Hydrate Recently Viewed Page
  function hydrateRecentlyViewed() {
    const grid = document.getElementById('ev-recent-grid');
    if (!grid || !window.EVData) return;

    const clearBtn = document.getElementById('ev-recent-clear-btn');
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    const allProps = window.EVData.getAllProperties();
    const list = ids.map(id => allProps.find(p => p.id === id)).filter(Boolean);

    if (clearBtn) {
      clearBtn.style.display = list.length ? 'inline-flex' : 'none';
      clearBtn.onclick = () => {
        localStorage.removeItem(RECENT_KEY);
        hydrateRecentlyViewed();
        if (window.EVToast) window.EVToast.show('Recently viewed history cleared.', 'info');
      };
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="ev-empty-state">
            <i class="fa-regular fa-clock"></i>
            <h3>No Recently Viewed Properties</h3>
            <p class="text-muted mx-auto mb-4" style="max-width:460px;">Open any property details page and it will automatically appear here for quick reference.</p>
            <a href="properties.html" class="btn-ev-gold">Browse All Listings</a>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = list.map(p => `<div class="col-md-6 col-xl-4">${renderPropertyCard(p)}</div>`).join('');
  }

  // Hydrate Property Types Page
  function hydratePropertyTypesPage() {
    const grid = document.getElementById('ev-types-page-grid');
    if (!grid || !window.EVData) return;
    const allProps = window.EVData.getAllProperties();

    grid.innerHTML = window.EVData.PROPERTY_TYPES.map(t => {
      const count = allProps.filter(p => p.type.toLowerCase().includes(t.match.toLowerCase())).length;
      return `
        <div class="col-md-6 col-lg-4">
          <div class="ev-property-card">
            <div class="ev-card-media">
              <a href="properties.html?type=${encodeURIComponent(t.match)}">
                <img src="${t.image}" alt="${t.name}" loading="lazy">
              </a>
              <div class="ev-card-overlay-top">
                <span class="ev-badge ev-badge-featured">${count} Sample ${count === 1 ? 'Listing' : 'Listings'}</span>
              </div>
            </div>
            <div class="ev-card-body">
              <h4 class="mb-2">${t.name}</h4>
              <p class="small text-muted mb-3">${t.description}</p>
              <a href="properties.html?type=${encodeURIComponent(t.match)}" class="btn-ev-primary btn-ev-sm mt-auto align-self-start">
                Explore Properties <i class="fa-solid fa-arrow-right ms-1"></i>
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Hydrate Blog & Blog Details
  function hydrateBlogPages() {
    const blogGrid = document.getElementById('ev-blog-grid');
    if (blogGrid && window.EVData) {
      blogGrid.innerHTML = window.EVData.BLOGS.map(b => `<div class="col-md-6 col-lg-4">${renderBlogCard(b)}</div>`).join('');
    }

    const detailRoot = document.getElementById('ev-blog-detail-root');
    if (detailRoot && window.EVData) {
      const id = new URLSearchParams(window.location.search).get('id');
      const b = window.EVData.BLOGS.find(x => x.id === id) || window.EVData.BLOGS[0];
      document.title = `${b.title} — ESTATEVISTA Insights`;
      const bc = document.getElementById('blog-breadcrumb-title');
      if (bc) bc.textContent = b.title;

      detailRoot.innerHTML = `
        <span class="ev-badge ev-badge-featured mb-3">${b.category}</span>
        <h1 class="mb-3">${b.title}</h1>
        <div class="d-flex flex-wrap gap-3 text-muted small mb-4 pb-3 border-bottom">
          <span><i class="fa-regular fa-user text-gold me-1"></i>${b.author}</span>
          <span><i class="fa-regular fa-calendar text-gold me-1"></i>${b.date}</span>
          <span><i class="fa-regular fa-clock text-gold me-1"></i>${b.readTime}</span>
        </div>
        <img src="${b.image}" alt="${b.title}" class="w-100 rounded-3 mb-4" style="max-height:460px;object-fit:cover;">
        <div class="ev-article-content" style="font-size:1.03rem;line-height:1.85;">
          ${b.content}
        </div>
        <div class="ev-demo-banner mt-4">
          <i class="fa-solid fa-circle-info"></i>
          <span>This article is illustrative editorial content created for demonstration purposes and does not constitute legal, financial, or real estate advice.</span>
        </div>
      `;

      const related = document.getElementById('ev-blog-related');
      if (related) {
        related.innerHTML = window.EVData.BLOGS.filter(x => x.id !== b.id).slice(0, 3).map(x => `
          <div class="col-md-4">${renderBlogCard(x)}</div>
        `).join('');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    hydrateHomePage();
    hydrateRecentlyViewed();
    hydratePropertyTypesPage();
    hydrateBlogPages();

    if (window.EVFavourites) {
      window.EVFavourites.updateCountBadges();
      window.EVFavourites.syncHeartButtons();
    }
    if (window.EVCompare) {
      window.EVCompare.syncButtons();
      window.EVCompare.updateCompareBar();
    }

    if (window.AOS) {
      AOS.init({ duration: 700, once: true, offset: 60, easing: 'ease-out-cubic' });
    }
  });

  window.EVMain = {
    renderPropertyCard,
    renderBlogCard,
    openQuickView,
    copyShareLink,
    toggleTheme
  };
})(window);
