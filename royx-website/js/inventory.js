/* ============================================================
   ROYX LOGISTICS — Inventory Management
   Loads cars from localStorage (or default data) and renders them
   ============================================================ */

(function () {
  'use strict';

  /* --- DEFAULT SAMPLE INVENTORY (pre-loaded so the site has content) --- */
  const DEFAULT_INVENTORY = [
    {
      id: 'car_001',
      type: 'used_clean',
      brand: 'Toyota',
      model: 'Camry LE',
      year: 2018,
      price: 95000,
      mileage: 52000,
      source: 'USA',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Titanium Silver',
      description: 'Well-maintained Toyota Camry LE imported directly from the USA. Clean title, no accidents, full service history. Features a comfortable interior, responsive engine, and excellent fuel economy. Perfect family saloon.',
      features: ['Backup Camera', 'Bluetooth', 'Cruise Control', 'Lane Departure Warning', 'Apple CarPlay', 'Dual-Zone Climate Control'],
      images: ['https://images.unsplash.com/photo-1623869675781-80aa31012c31?w=800&q=80&auto=format', 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80&auto=format'],
      available: true,
      featured: true,
      hot: false,
      dateAdded: '2026-04-10'
    },
    {
      id: 'car_002',
      type: 'used_clean',
      brand: 'Honda',
      model: 'Accord Sport',
      year: 2019,
      price: 115000,
      mileage: 41000,
      source: 'Canada',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Modern Steel',
      description: 'Sporty Honda Accord imported from Canada with clean title. Low mileage, one previous owner, all maintenance records available. Powerful 1.5L Turbo engine with excellent handling.',
      features: ['Honda Sensing Suite', 'Heated Seats', 'Remote Start', 'LED Headlights', 'Android Auto', 'Wireless Charging'],
      images: ['https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80&auto=format', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80&auto=format'],
      available: true,
      featured: true,
      hot: true,
      dateAdded: '2026-04-15'
    },
    {
      id: 'car_003',
      type: 'used_clean',
      brand: 'Toyota',
      model: 'RAV4 XLE',
      year: 2019,
      price: 145000,
      mileage: 38000,
      source: 'USA',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Blueprint Blue',
      description: 'Popular Toyota RAV4 XLE SUV from the USA. Clean title, great condition, loaded with features. Ideal for Ghanaian roads — high ground clearance, spacious cabin, and reliable Toyota quality.',
      features: ['All-Wheel Drive', 'Sunroof', 'Power Liftgate', 'Safety Sense 2.0', 'Heated Mirrors', '8-inch Touchscreen'],
      images: ['https://images.unsplash.com/photo-1567808291548-fc3ee04dbcf0?w=800&q=80&auto=format', 'https://images.unsplash.com/photo-1551830820-330a71b99659?w=800&q=80&auto=format'],
      available: true,
      featured: true,
      hot: false,
      dateAdded: '2026-04-20'
    },
    {
      id: 'car_004',
      type: 'used_salvage',
      brand: 'Hyundai',
      model: 'Sonata SE',
      year: 2017,
      price: 52000,
      mileage: 68000,
      source: 'USA',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'White',
      description: 'Budget-friendly Hyundai Sonata with salvage title — fully repaired and mechanically sound. Excellent opportunity for buyers seeking a quality vehicle at a very affordable price. Engine and drivetrain in excellent condition.',
      features: ['Rearview Camera', 'Apple CarPlay', 'Android Auto', 'Blue Link Connected Services'],
      images: ['https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?w=800&q=80&auto=format'],
      available: true,
      featured: false,
      hot: false,
      dateAdded: '2026-04-25'
    },
    {
      id: 'car_005',
      type: 'used_clean',
      brand: 'Toyota',
      model: 'Corolla LE',
      year: 2020,
      price: 110000,
      mileage: 29000,
      source: 'Canada',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Midnight Black',
      description: 'Low mileage 2020 Toyota Corolla from Canada — nearly new condition. Clean title, all service records, comes with all original accessories. One of the most reliable cars you can buy, now at an accessible price.',
      features: ['Toyota Safety Sense 2.0', 'Adaptive Cruise Control', 'Pre-Collision System', 'Lane Keep Assist', 'Automatic High Beams'],
      images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80&auto=format'],
      available: true,
      featured: false,
      hot: true,
      dateAdded: '2026-05-01'
    },
    {
      id: 'car_006',
      type: 'used_clean',
      brand: 'Ford',
      model: 'Escape SEL',
      year: 2018,
      price: 88000,
      mileage: 55000,
      source: 'USA',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Ruby Red',
      description: 'Ford Escape SEL from the USA with clean title. Comfortable SUV with great cargo space and smooth drive. Well-maintained, no issues — a great value-for-money option.',
      features: ['SYNC 3 Infotainment', 'Navigation', 'Heated Seats', 'Power Moonroof', 'Hands-Free Liftgate'],
      images: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80&auto=format'],
      available: true,
      featured: false,
      hot: false,
      dateAdded: '2026-05-05'
    }
  ];

  /* --- NEW CARS DEFAULT DATA --- */
  const DEFAULT_NEW_CARS = [
    {
      id: 'new_001',
      type: 'new',
      brand: 'Toyota',
      model: 'Hilux GR Sport',
      year: 2025,
      price: 380000,
      mileage: 0,
      source: 'China',
      transmission: 'Automatic',
      fuel: 'Petrol/Diesel',
      color: 'Multiple Options',
      description: 'Brand new Toyota Hilux GR Sport — tough, stylish, and built for African roads. Order now and receive within 60–90 days. All import duties and shipping included in price.',
      features: ['GR Sport Styling', 'Off-Road Package', 'LED Lighting', 'Digital Cluster', '4WD System', '3-Year Warranty'],
      images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80&auto=format'],
      available: true,
      featured: true,
      hot: true,
      dateAdded: '2026-05-01'
    },
    {
      id: 'new_002',
      type: 'new',
      brand: 'Honda',
      model: 'CR-V EX-L',
      year: 2025,
      price: 295000,
      mileage: 0,
      source: 'China',
      transmission: 'Automatic',
      fuel: 'Petrol',
      color: 'Multiple Colors',
      description: 'All-new Honda CR-V — spacious, safe, and sophisticated. Brand new with full warranty. Available for order and delivered to your door in Ghana.',
      features: ['Honda Sensing', 'Panoramic Sunroof', 'Heated Leather Seats', 'WiFi Hotspot', 'Remote Engine Start', '5-Year Warranty'],
      images: ['https://images.unsplash.com/photo-1575650772416-6b5b3b3b7b1a?w=800&q=80&auto=format'],
      available: true,
      featured: true,
      hot: false,
      dateAdded: '2026-05-05'
    },
    {
      id: 'new_003',
      type: 'new',
      brand: 'BYD',
      model: 'Atto 3 EV',
      year: 2025,
      price: 340000,
      mileage: 0,
      source: 'China',
      transmission: 'Automatic (Electric)',
      fuel: 'Electric',
      color: 'Multiple Colors',
      description: 'BYD Atto 3 — the future of driving in Ghana. Zero fuel costs, smooth power, and modern features. Charge at home or at charging stations. Imported brand new from China.',
      features: ['410km Range', 'Fast Charging', 'Rotate Control Panel', 'ADAS Safety Suite', 'OTA Updates', 'Smart Connectivity'],
      images: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&q=80&auto=format'],
      available: true,
      featured: false,
      hot: true,
      dateAdded: '2026-05-08'
    }
  ];

  /* --- STORAGE HELPERS --- */
  function getInventory() {
    try {
      const stored = localStorage.getItem('royx_inventory');
      return stored ? JSON.parse(stored) : DEFAULT_INVENTORY;
    } catch { return DEFAULT_INVENTORY; }
  }

  function getNewCars() {
    try {
      const stored = localStorage.getItem('royx_new_cars');
      return stored ? JSON.parse(stored) : DEFAULT_NEW_CARS;
    } catch { return DEFAULT_NEW_CARS; }
  }

  /* --- FORMAT HELPERS --- */
  function fmtPrice(p) { return 'GHS ' + Number(p).toLocaleString('en-GH'); }
  function fmtMileage(m) { return m === 0 ? 'Brand New' : Number(m).toLocaleString() + ' mi'; }
  function typeBadge(t) {
    if (t === 'used_clean')   return '<span class="badge badge-clean">Clean Title</span>';
    if (t === 'used_salvage') return '<span class="badge badge-salvage">Salvage</span>';
    if (t === 'new')          return '<span class="badge badge-new">Brand New</span>';
    return '';
  }

  /* --- CAR CARD HTML --- */
  function carCardHTML(car) {
    const img = car.images?.[0] || 'https://placehold.co/800x500/1a4d9e/ffffff?text=Vehicle+Image';
    return `
      <div class="car-card fade-up" data-id="${car.id}">
        <div class="car-image">
          <img src="${img}" alt="${car.year} ${car.brand} ${car.model}" loading="lazy" onerror="this.src='https://placehold.co/800x500/e5e7eb/6b7280?text=Photo+Coming+Soon'" />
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
            <button class="btn btn-blue btn-sm" onclick="RoyxInventory.openInquiry('${car.id}')">Inquire Now</button>
            <button class="btn btn-outline btn-sm" onclick="RoyxInventory.viewDetails('${car.id}')">View Details</button>
          </div>
        </div>
      </div>`;
  }

  /* --- RENDER CARS --- */
  function renderCars(cars, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const available = cars.filter(c => c.available);
    if (available.length === 0) {
      container.innerHTML = `<div class="no-results"><div class="empty-icon">🚗</div><h3>No vehicles found</h3><p>Try adjusting your filters or <a href="special-order.html" class="text-blue">place a special order</a>.</p></div>`;
      return;
    }
    container.innerHTML = available.map(carCardHTML).join('');
    // Trigger fade-up for new elements
    setTimeout(() => container.querySelectorAll('.fade-up').forEach(el => el.classList.add('in')), 50);
  }

  /* --- FILTERS --- */
  function applyFilters(allCars, filters) {
    return allCars.filter(car => {
      if (!car.available) return false;
      if (filters.type  && filters.type  !== 'all' && car.type  !== filters.type)  return false;
      if (filters.brand && filters.brand !== 'all' && car.brand.toLowerCase() !== filters.brand.toLowerCase()) return false;
      if (filters.source && filters.source !== 'all' && car.source !== filters.source) return false;
      if (filters.year  && filters.year  !== 'all' && car.year  !== parseInt(filters.year)) return false;
      if (filters.maxPrice && car.price > parseInt(filters.maxPrice)) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match = `${car.brand} ${car.model} ${car.year} ${car.color} ${car.description}`.toLowerCase();
        if (!match.includes(q)) return false;
      }
      return true;
    });
  }

  /* --- INQUIRY MODAL --- */
  function openInquiry(carId) {
    const all = [...getInventory(), ...getNewCars()];
    const car = all.find(c => c.id === carId);
    if (!car) return;

    const overlay = document.getElementById('inquiryModal');
    if (!overlay) return;
    const img = car.images?.[0] || '';
    overlay.querySelector('.modal-car-summary').innerHTML = `
      ${img ? `<img src="${img}" alt="${car.brand} ${car.model}" onerror="this.style.display='none'" />` : ''}
      <div>
        <h4>${car.year} ${car.brand} ${car.model}</h4>
        <div class="price">${fmtPrice(car.price)}</div>
        <div style="font-size:.8rem;color:#6b7280;margin-top:3px;">${typeBadge(car.type).replace(/class="badge [^"]+"/g,'style="background:#e5e7eb;color:#374151;padding:2px 8px;border-radius:999px;font-size:.68rem;font-weight:700;text-transform:uppercase;"')} From ${car.source}</div>
      </div>`;
    overlay.querySelector('#inquiryCarId').value = carId;
    overlay.querySelector('#inquiryCarName').value = `${car.year} ${car.brand} ${car.model}`;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function viewDetails(carId) {
    openInquiry(carId); // For now shows the inquiry
  }

  /* --- INQUIRY FORM SUBMIT --- */
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      const data = {
        car_id:    this.querySelector('#inquiryCarId')?.value,
        car_name:  this.querySelector('#inquiryCarName')?.value,
        from_name: this.querySelector('[name=inq_name]')?.value,
        email:     this.querySelector('[name=inq_email]')?.value,
        phone:     this.querySelector('[name=inq_phone]')?.value,
        message:   this.querySelector('[name=inq_message]')?.value || '',
      };

      if (typeof emailjs !== 'undefined') {
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_INQUIRY_TEMPLATE_ID', data)
          .then(() => inquirySuccess(btn))
          .catch(() => { btn.disabled = false; btn.textContent = 'Send Inquiry'; alert('Failed to send. Please WhatsApp us at +233595213138.'); });
      } else {
        const body = `Car Inquiry\n\nCar: ${data.car_name} (ID: ${data.car_id})\nName: ${data.from_name}\nEmail: ${data.email}\nPhone: ${data.phone}\nMessage: ${data.message}`;
        window.open(`https://wa.me/233595213138?text=${encodeURIComponent(body)}`, '_blank');
        inquirySuccess(btn);
      }
    });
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

  /* --- CLOSE MODAL --- */
  document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
    el.addEventListener('click', function (e) {
      if (e.target === this || this.classList.contains('modal-close')) {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = '';
      }
    });
  });

  /* --- INIT INVENTORY PAGE --- */
  function initInventoryPage() {
    const grid = document.getElementById('inventoryGrid');
    if (!grid) return;

    let cars = getInventory().filter(c => c.type !== 'new');
    renderCars(cars, 'inventoryGrid');
    updateCount(cars.filter(c => c.available).length);

    // Populate brand filter
    const brandSel = document.getElementById('filterBrand');
    if (brandSel) {
      const brands = [...new Set(cars.map(c => c.brand))].sort();
      brands.forEach(b => { const o = document.createElement('option'); o.value = b; o.textContent = b; brandSel.appendChild(o); });
    }

    // Filter event listeners
    ['filterType', 'filterBrand', 'filterSource', 'filterYear', 'filterPrice'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', doFilter);
    });
    const searchEl = document.getElementById('searchInput');
    if (searchEl) searchEl.addEventListener('input', doFilter);

    function doFilter() {
      const filters = {
        type:     document.getElementById('filterType')?.value   || 'all',
        brand:    document.getElementById('filterBrand')?.value  || 'all',
        source:   document.getElementById('filterSource')?.value || 'all',
        year:     document.getElementById('filterYear')?.value   || 'all',
        maxPrice: document.getElementById('filterPrice')?.value  || '',
        search:   document.getElementById('searchInput')?.value  || '',
      };
      const filtered = applyFilters(cars, filters);
      renderCars(filtered, 'inventoryGrid');
      updateCount(filtered.filter(c => c.available).length);
    }
  }

  function updateCount(n) {
    const el = document.getElementById('resultsCount');
    if (el) el.innerHTML = `Showing <strong>${n}</strong> vehicle${n !== 1 ? 's' : ''}`;
  }

  /* --- INIT NEW CARS PAGE --- */
  function initNewCarsPage() {
    const grid = document.getElementById('newCarsGrid');
    if (!grid) return;
    renderCars(getNewCars(), 'newCarsGrid');
  }

  /* --- INIT HOME FEATURED SECTION --- */
  function initHomeFeatured() {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;
    const featured = getInventory().filter(c => c.featured && c.available).slice(0, 3);
    renderCars(featured, 'featuredGrid');
  }

  /* --- EXPOSE PUBLIC API --- */
  window.RoyxInventory = {
    getInventory, getNewCars, DEFAULT_INVENTORY, DEFAULT_NEW_CARS,
    openInquiry, viewDetails, carCardHTML, fmtPrice,
    saveInventory: (data) => { try { localStorage.setItem('royx_inventory', JSON.stringify(data)); return true; } catch { return false; } },
    saveNewCars:   (data) => { try { localStorage.setItem('royx_new_cars',  JSON.stringify(data)); return true; } catch { return false; } }
  };

  /* --- AUTO-INIT --- */
  document.addEventListener('DOMContentLoaded', () => {
    initInventoryPage();
    initNewCarsPage();
    initHomeFeatured();
  });

})();
