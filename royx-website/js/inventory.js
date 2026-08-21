/* ============================================================
   ROYX LOGISTICS — Inventory Management
   Reads from Firebase Realtime Database when configured,
   falls back to localStorage when not yet set up.
   ============================================================ */

(function () {
  'use strict';

  /* ==========================================
     DEFAULT SAMPLE DATA
     (used to seed Firebase on first connection
      and as fallback when Firebase is offline)
     ========================================== */
  const DEFAULT_INVENTORY = [
    {
      id: 'car_001', type: 'used_clean',
      brand: 'Toyota', model: 'Camry LE', year: 2018, price: 95000, mileage: 52000,
      source: 'USA', transmission: 'Automatic', fuel: 'Petrol', color: 'Titanium Silver',
      description: 'Well-maintained Toyota Camry LE imported directly from the USA. Clean title, no accidents, full service history. Features a comfortable interior, responsive engine, and excellent fuel economy. Perfect family saloon.',
      features: ['Backup Camera', 'Bluetooth', 'Cruise Control', 'Lane Departure Warning', 'Apple CarPlay', 'Dual-Zone Climate Control'],
      images: ['https://images.unsplash.com/photo-1623869675781-80aa31012c31?w=800&q=80&auto=format'],
      available: true, featured: true, hot: false, dateAdded: '2026-04-10'
    },
    {
      id: 'car_002', type: 'used_clean',
      brand: 'Honda', model: 'Accord Sport', year: 2019, price: 115000, mileage: 41000,
      source: 'Canada', transmission: 'Automatic', fuel: 'Petrol', color: 'Modern Steel',
      description: 'Sporty Honda Accord imported from Canada with clean title. Low mileage, one previous owner, all maintenance records available. Powerful 1.5L Turbo engine with excellent handling.',
      features: ['Honda Sensing Suite', 'Heated Seats', 'Remote Start', 'LED Headlights', 'Android Auto', 'Wireless Charging'],
      images: ['https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80&auto=format'],
      available: true, featured: true, hot: true, dateAdded: '2026-04-15'
    },
    {
      id: 'car_003', type: 'used_clean',
      brand: 'Toyota', model: 'RAV4 XLE', year: 2019, price: 145000, mileage: 38000,
      source: 'USA', transmission: 'Automatic', fuel: 'Petrol', color: 'Blueprint Blue',
      description: 'Popular Toyota RAV4 XLE SUV from the USA. Clean title, great condition, loaded with features. Ideal for Ghanaian roads — high ground clearance, spacious cabin, and reliable Toyota quality.',
      features: ['All-Wheel Drive', 'Sunroof', 'Power Liftgate', 'Safety Sense 2.0', 'Heated Mirrors', '8-inch Touchscreen'],
      images: ['https://images.unsplash.com/photo-1567808291548-fc3ee04dbcf0?w=800&q=80&auto=format'],
      available: true, featured: true, hot: false, dateAdded: '2026-04-20'
    },
    {
      id: 'car_004', type: 'used_salvage',
      brand: 'Hyundai', model: 'Sonata SE', year: 2017, price: 52000, mileage: 68000,
      source: 'USA', transmission: 'Automatic', fuel: 'Petrol', color: 'White',
      description: 'Budget-friendly Hyundai Sonata with salvage title — fully repaired and mechanically sound. Engine and drivetrain in excellent condition.',
      features: ['Rearview Camera', 'Apple CarPlay', 'Android Auto'],
      images: ['https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?w=800&q=80&auto=format'],
      available: true, featured: false, hot: false, dateAdded: '2026-04-25'
    },
    {
      id: 'car_005', type: 'used_clean',
      brand: 'Toyota', model: 'Corolla LE', year: 2020, price: 110000, mileage: 29000,
      source: 'Canada', transmission: 'Automatic', fuel: 'Petrol', color: 'Midnight Black',
      description: 'Low mileage 2020 Toyota Corolla from Canada — nearly new condition. Clean title, all service records included.',
      features: ['Toyota Safety Sense 2.0', 'Adaptive Cruise Control', 'Pre-Collision System', 'Lane Keep Assist'],
      images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80&auto=format'],
      available: true, featured: false, hot: true, dateAdded: '2026-05-01'
    },
    {
      id: 'car_006', type: 'used_clean',
      brand: 'Ford', model: 'Escape SEL', year: 2018, price: 88000, mileage: 55000,
      source: 'USA', transmission: 'Automatic', fuel: 'Petrol', color: 'Ruby Red',
      description: 'Ford Escape SEL from the USA with clean title. Comfortable SUV with great cargo space and smooth drive.',
      features: ['SYNC 3 Infotainment', 'Navigation', 'Heated Seats', 'Power Moonroof', 'Hands-Free Liftgate'],
      images: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80&auto=format'],
      available: true, featured: false, hot: false, dateAdded: '2026-05-05'
    }
  ];

  const DEFAULT_NEW_CARS = [
    {
      id: 'new_001', type: 'new',
      brand: 'Toyota', model: 'Hilux GR Sport', year: 2025, price: 380000, mileage: 0,
      source: 'China', transmission: 'Automatic', fuel: 'Petrol/Diesel', color: 'Multiple Options',
      description: 'Brand new Toyota Hilux GR Sport — tough, stylish, and built for African roads. Order now and receive within 60–90 days. All import duties and shipping included.',
      features: ['GR Sport Styling', 'Off-Road Package', 'LED Lighting', 'Digital Cluster', '4WD System', '3-Year Warranty'],
      images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80&auto=format'],
      available: true, featured: true, hot: true, dateAdded: '2026-05-01'
    },
    {
      id: 'new_002', type: 'new',
      brand: 'Honda', model: 'CR-V EX-L', year: 2025, price: 295000, mileage: 0,
      source: 'China', transmission: 'Automatic', fuel: 'Petrol', color: 'Multiple Colors',
      description: 'All-new Honda CR-V — spacious, safe, and sophisticated. Brand new with full warranty. Available for order.',
      features: ['Honda Sensing', 'Panoramic Sunroof', 'Heated Leather Seats', 'WiFi Hotspot', '5-Year Warranty'],
      images: ['https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80&auto=format'],
      available: true, featured: true, hot: false, dateAdded: '2026-05-05'
    },
    {
      id: 'new_003', type: 'new',
      brand: 'BYD', model: 'Atto 3 EV', year: 2025, price: 340000, mileage: 0,
      source: 'China', transmission: 'Automatic (Electric)', fuel: 'Electric', color: 'Multiple Colors',
      description: 'BYD Atto 3 — the future of driving in Ghana. Zero fuel costs. Imported brand new from China.',
      features: ['410km Range', 'Fast Charging', 'ADAS Safety Suite', 'OTA Updates', 'Smart Connectivity'],
      images: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&q=80&auto=format'],
      available: true, featured: false, hot: true, dateAdded: '2026-05-08'
    }
  ];

  /* ==========================================
     LOCAL STORAGE FALLBACK HELPERS
     ========================================== */
  function lsGetInventory() {
    try { const d = localStorage.getItem('royx_inventory'); return d ? JSON.parse(d) : []; }
    catch { return []; }
  }
  function lsGetNewCars() {
    try { const d = localStorage.getItem('royx_new_cars'); return d ? JSON.parse(d) : []; }
    catch { return []; }
  }
  function lsSaveInventory(data) { try { localStorage.setItem('royx_inventory', JSON.stringify(data)); } catch(e){} }
  function lsSaveNewCars(data)   { try { localStorage.setItem('royx_new_cars',  JSON.stringify(data)); } catch(e){} }

  /* ==========================================
     SUPABASE HELPERS
     ========================================== */

  /* Normalise Supabase row → app car object (snake_case → camelCase) */
  /* images->0 select returns a string; full select returns array — normalise both */
  function fromRow(row) {
    const img = row.images;
    const images = Array.isArray(img) ? img : (img ? [img] : []);
    return Object.assign({}, row, { dateAdded: row.date_added, images: images });
  }

  const SLIM_SELECT = 'id,brand,model,year,price,mileage,source,transmission,fuel,color,type,available,featured,hot,date_added,features,images->0';

  /* ==========================================
     FORMAT HELPERS
     ========================================== */
  function fmtPrice(p)   { return 'GHS ' + Number(p).toLocaleString('en-GH'); }
  function fmtMileage(m) { return m === 0 ? 'Brand New' : Number(m).toLocaleString() + ' mi'; }
  function typeBadge(t) {
    if (t === 'used_clean')   return '<span class="badge badge-clean">Clean Title</span>';
    if (t === 'used_salvage') return '<span class="badge badge-salvage">Salvage</span>';
    if (t === 'new')          return '<span class="badge badge-new">Brand New</span>';
    return '';
  }

  /* ==========================================
     CAR CARD HTML
     ========================================== */
  function carCardHTML(car) {
    const img = car.images?.[0] || 'https://placehold.co/800x500/1a4d9e/ffffff?text=Vehicle+Image';
    return `
      <div class="car-card fade-up" data-id="${car.id}">
        <div class="car-image">
          <img src="${img}" alt="${car.year} ${car.brand} ${car.model}" loading="lazy"
               onerror="this.src='https://placehold.co/800x500/e5e7eb/6b7280?text=Photo+Coming+Soon'" />
          <div class="car-badge">${typeBadge(car.type)}</div>
          ${car.hot ? '<span class="badge-hot">🔥 Hot Deal</span>' : ''}
          <span class="car-source">From ${car.source}</span>
        </div>
        <div class="car-info">
          <div class="car-meta">
            <span class="car-year">${car.year}</span>
            <span class="car-price">${fmtPrice(car.price)}</span>
          </div>
          <h3 class="car-name">${car.brand} ${car.model}</h3>
          <div class="car-specs">
            <span class="car-spec">⚙️ ${car.transmission}</span>
            <span class="car-spec">⛽ ${car.fuel}</span>
            <span class="car-spec">📏 ${fmtMileage(car.mileage)}</span>
          </div>
          <div class="car-actions">
            <a class="btn btn-blue btn-sm" href="car-detail.html?id=${car.id}">View Details</a>
            <button class="btn btn-outline btn-sm" onclick="RoyxInventory.openInquiry('${car.id}')">Quick Inquire</button>
          </div>
          <button class="btn-duty" type="button" style="width:100%;margin-top:8px;" data-duty-make="${(car.brand||'').replace(/"/g,'&quot;')}" data-duty-model="${(car.model||'').replace(/"/g,'&quot;')}" data-duty-year="${car.year||''}">📋 Check Estimated Duty</button>
        </div>
      </div>`;
  }

  /* ==========================================
     RENDER CARS INTO A GRID
     ========================================== */
  function renderCars(cars, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const available = (cars || []).filter(c => c.available !== false);
    if (!available.length) {
      container.innerHTML = `<div class="no-results"><div class="empty-icon">🚗</div><h3>No vehicles found</h3><p>Try adjusting your filters or <a href="special-order.html" class="text-blue">place a special order</a>.</p></div>`;
      return;
    }
    container.innerHTML = available.map(carCardHTML).join('');
    setTimeout(() => container.querySelectorAll('.fade-up').forEach(el => el.classList.add('in')), 50);
  }

  /* ==========================================
     FILTERS
     ========================================== */
  function applyFilters(allCars, filters) {
    return (allCars || []).filter(car => {
      if (car.available === false) return false;
      if (filters.type   && filters.type   !== 'all' && car.type   !== filters.type)  return false;
      if (filters.brand  && filters.brand  !== 'all' && car.brand.toLowerCase() !== filters.brand.toLowerCase()) return false;
      if (filters.source && filters.source !== 'all' && car.source !== filters.source) return false;
      if (filters.year   && filters.year   !== 'all' && car.year   !== parseInt(filters.year)) return false;
      if (filters.maxPrice && car.price > parseInt(filters.maxPrice)) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!`${car.brand} ${car.model} ${car.year} ${car.color} ${car.description}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  /* ==========================================
     ALL-CARS CACHE (for filtering without re-fetching)
     ========================================== */
  let _cachedInventory = [];
  let _cachedNewCars   = [];

  /* ==========================================
     DATA FETCHERS (Supabase)
     ========================================== */
  function listenInventory(callback) {
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('inventory').select(SLIM_SELECT).order('id', { ascending: false })
        .then(function(res) {
          if (!res.error && res.data && res.data.length) {
            _cachedInventory = res.data.map(fromRow);
            lsSaveInventory(_cachedInventory);
          } else {
            /* Supabase returned error or empty — keep existing cache */
            if (!_cachedInventory.length) _cachedInventory = lsGetInventory();
          }
          callback(_cachedInventory);
        })
        .catch(function() {
          if (!_cachedInventory.length) _cachedInventory = lsGetInventory();
          callback(_cachedInventory);
        });
    } else {
      _cachedInventory = lsGetInventory();
      callback(_cachedInventory);
    }
  }

  function listenNewCars(callback) {
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('new_cars').select(SLIM_SELECT).order('id', { ascending: false })
        .then(function(res) {
          if (!res.error && res.data && res.data.length) {
            _cachedNewCars = res.data.map(fromRow);
            lsSaveNewCars(_cachedNewCars);
          } else {
            if (!_cachedNewCars.length) _cachedNewCars = lsGetNewCars();
          }
          callback(_cachedNewCars);
        })
        .catch(function() {
          if (!_cachedNewCars.length) _cachedNewCars = lsGetNewCars();
          callback(_cachedNewCars);
        });
    } else {
      _cachedNewCars = lsGetNewCars();
      callback(_cachedNewCars);
    }
  }

  /* One-time reads (used by admin and car-detail page) */
  function getInventoryOnce(callback) {
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('inventory').select(SLIM_SELECT).order('id', { ascending: false })
        .then(function(res) { callback((res.data || []).map(fromRow)); });
    } else {
      callback(lsGetInventory());
    }
  }
  function getNewCarsOnce(callback) {
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('new_cars').select(SLIM_SELECT).order('id', { ascending: false })
        .then(function(res) { callback((res.data || []).map(fromRow)); });
    } else {
      callback(lsGetNewCars());
    }
  }

  /* ==========================================
     INQUIRY MODAL
     ========================================== */
  function openInquiry(carId) {
    const allCars = [..._cachedInventory, ..._cachedNewCars];
    let car = allCars.find(c => c.id === carId);

    const overlay = document.getElementById('inquiryModal');
    if (!overlay) return;

    if (car) {
      const img = car.images?.[0] || '';
      overlay.querySelector('.modal-car-summary').innerHTML = `
        ${img ? `<img src="${img}" alt="${car.brand} ${car.model}" onerror="this.style.display='none'" />` : ''}
        <div>
          <h4>${car.year} ${car.brand} ${car.model}</h4>
          <div class="price">${fmtPrice(car.price)}</div>
          <div style="font-size:.8rem;color:#6b7280;margin-top:3px;">From ${car.source}</div>
        </div>`;
      overlay.querySelector('#inquiryCarId').value  = carId;
      overlay.querySelector('#inquiryCarName').value = `${car.year} ${car.brand} ${car.model}`;
    }
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  /* ==========================================
     INQUIRY FORM SUBMIT
     ========================================== */
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Sending…';

      const data = {
        car_id:    this.querySelector('#inquiryCarId')?.value,
        car_name:  this.querySelector('#inquiryCarName')?.value,
        from_name: this.querySelector('[name=inq_name]')?.value,
        email:     this.querySelector('[name=inq_email]')?.value,
        phone:     this.querySelector('[name=inq_phone]')?.value,
        message:   this.querySelector('[name=inq_message]')?.value || '',
      };

      // Always send WhatsApp AND try email simultaneously
      fallbackWhatsApp(data, btn);
      if (typeof emailjs !== 'undefined') {
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_INQUIRY_TEMPLATE_ID', data).catch(() => {});
      }
    });
  }

  function fallbackWhatsApp(data, btn) {
    const body = `Car Inquiry\n\nCar: ${data.car_name}\nName: ${data.from_name}\nPhone: ${data.phone}\nEmail: ${data.email}\nMessage: ${data.message}`;
    window.open(`https://wa.me/233595213138?text=${encodeURIComponent(body)}`, '_blank');
    inquirySuccess(btn);
  }

  function inquirySuccess(btn) {
    btn.textContent = 'Sent ✓';
    const overlay = document.getElementById('inquiryModal');
    if (overlay) {
      setTimeout(() => {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        btn.disabled = false;
        btn.textContent = 'Send Inquiry';
        document.getElementById('inquiryForm')?.reset();
      }, 2000);
    }
  }

  /* Close modal */
  document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
    el.addEventListener('click', function (e) {
      if (e.target === this || this.classList.contains('modal-close')) {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = '';
      }
    });
  });

  /* ==========================================
     PAGE INITIALISERS
     ========================================== */

  /* Inventory page */
  function initInventoryPage() {
    const grid = document.getElementById('inventoryGrid');
    if (!grid) return;

    /* Show cached cars instantly while Supabase fetches */
    var instant = lsGetInventory().filter(function(c){ return c.type !== 'new'; });
    if (instant.length) renderCars(instant, 'inventoryGrid');

    listenInventory(cars => {
      const usedCars = cars.filter(c => c.type !== 'new');
      _cachedInventory = usedCars;

      /* Populate brand filter once */
      const brandSel = document.getElementById('filterBrand');
      if (brandSel && brandSel.options.length <= 1) {
        [...new Set(usedCars.map(c => c.brand))].sort()
          .forEach(b => { const o = document.createElement('option'); o.value = b; o.textContent = b; brandSel.appendChild(o); });
      }

      doFilter(usedCars);
    });

    function doFilter(baseCars) {
      baseCars = baseCars || _cachedInventory;
      const filters = {
        type:     document.getElementById('filterType')?.value   || 'all',
        brand:    document.getElementById('filterBrand')?.value  || 'all',
        source:   document.getElementById('filterSource')?.value || 'all',
        year:     document.getElementById('filterYear')?.value   || 'all',
        maxPrice: document.getElementById('filterPrice')?.value  || '',
        search:   document.getElementById('searchInput')?.value  || '',
      };
      const filtered = applyFilters(baseCars, filters);
      renderCars(filtered, 'inventoryGrid');
      const el = document.getElementById('resultsCount');
      if (el) el.innerHTML = `Showing <strong>${filtered.filter(c=>c.available !== false).length}</strong> vehicle(s)`;
    }

    /* Wire up filter controls */
    ['filterType','filterBrand','filterSource','filterYear','filterPrice'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => doFilter());
    });
    document.getElementById('searchInput')?.addEventListener('input', () => doFilter());

    /* Expose doFilter for the "Clear" button */
    window._doFilter = doFilter;
  }

  /* New cars page */
  function initNewCarsPage() {
    if (!document.getElementById('newCarsGrid')) return;
    var instantNew = lsGetNewCars();
    if (instantNew.length) renderCars(instantNew, 'newCarsGrid');
    listenNewCars(cars => renderCars(cars, 'newCarsGrid'));
  }

  /* Homepage featured section */
  function initHomeFeatured() {
    if (!document.getElementById('featuredGrid')) return;
    var instantFeat = lsGetInventory().filter(function(c){ return c.featured && c.available !== false; }).slice(0, 3);
    if (instantFeat.length) renderCars(instantFeat, 'featuredGrid');
    listenInventory(cars => {
      const featured = cars.filter(c => c.featured && c.available !== false).slice(0, 3);
      renderCars(featured, 'featuredGrid');
    });
  }

  /* ==========================================
     PUBLIC API
     ========================================== */
  window.RoyxInventory = {
    DEFAULT_INVENTORY,
    DEFAULT_NEW_CARS,
    openInquiry,
    carCardHTML,
    fmtPrice,
    fmtMileage,
    getInventoryOnce,
    getNewCarsOnce,
    getCachedInventory: () => _cachedInventory,
    getCachedNewCars:   () => _cachedNewCars,
    /* Sync saves — used by admin when Firebase is not ready */
    saveInventoryLocal: lsSaveInventory,
    saveNewCarsLocal:   lsSaveNewCars,
  };

  /* ==========================================
     INSTANT CACHE RENDER
     Renders from localStorage synchronously — no Supabase wait.
     Called on every page restore so the grid is never empty.
     ========================================== */
  function renderFromCache() {
    var inv = document.getElementById('inventoryGrid');
    if (inv) {
      var cached = lsGetInventory().filter(function(c){ return c.type !== 'new'; });
      if (cached.length) renderCars(cached, 'inventoryGrid');
    }
    var newG = document.getElementById('newCarsGrid');
    if (newG) {
      var cachedNew = lsGetNewCars();
      if (cachedNew.length) renderCars(cachedNew, 'newCarsGrid');
    }
    var feat = document.getElementById('featuredGrid');
    if (feat) {
      var cachedFeat = lsGetInventory().filter(function(c){ return c.featured && c.available !== false; }).slice(0, 3);
      if (cachedFeat.length) renderCars(cachedFeat, 'featuredGrid');
    }
  }

  /* ==========================================
     AUTO-INIT
     ========================================== */
  document.addEventListener('DOMContentLoaded', function() {
    initInventoryPage();
    initNewCarsPage();
    initHomeFeatured();
  });

  window.addEventListener('pageshow', function(e) {
    /* Detect Back navigation two ways:
       1. e.persisted = true  → bfcache restore (common on iOS Safari / mobile)
       2. performance.navigation.type === 2 → back_forward full reload (common on desktop Chrome
          when bfcache is disabled by an open Supabase WebSocket connection)
       Both cases need us to re-render cars. */
    var navType = (typeof performance !== 'undefined' && performance.navigation)
                  ? performance.navigation.type : -1;
    var isBackNav = e.persisted || navType === 2;

    if (!isBackNav) return;

    /* Step 1: show cached cars from localStorage instantly — zero network wait */
    renderFromCache();

    /* Step 2: if bfcache (DOMContentLoaded did NOT re-fire), run full re-init.
       For non-bfcache back_forward, DOMContentLoaded already ran so Supabase
       is already fetching — renderFromCache() above is enough. */
    if (e.persisted) {
      initInventoryPage();
      initNewCarsPage();
      initHomeFeatured();
    }

    /* Step 3: safety net — if grid still empty after 2.5s (Supabase failed,
       timed out, or localStorage was empty), force a full page reload.
       Cap at 2 reloads to prevent an infinite loop on very slow connections. */
    var hasGrid = document.getElementById('inventoryGrid') ||
                  document.getElementById('newCarsGrid');
    if (hasGrid) {
      setTimeout(function() {
        var hasCars = document.querySelector('#inventoryGrid .car-card, #newCarsGrid .car-card');
        if (!hasCars) {
          var attempts = parseInt(sessionStorage.getItem('_rxReload') || '0');
          if (attempts < 2) {
            sessionStorage.setItem('_rxReload', attempts + 1);
            location.reload();
          }
        } else {
          sessionStorage.removeItem('_rxReload');
        }
      }, 2500);
    }
  });

})();
