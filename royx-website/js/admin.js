/* ============================================================
   ROYX LOGISTICS — Admin Panel JavaScript
   No-code inventory management system
   ============================================================ */

(function () {
  'use strict';

  /* ==========================================
     AUTHENTICATION
     Default password: RoyxAdmin2024
     Change via admin Settings tab
     ========================================== */
  const PASS_KEY = 'royx_admin_pass';
  const AUTH_KEY = 'royx_admin_auth';
  const DEFAULT_PASS = 'RoyxAdmin2024';

  function getPass()  { return localStorage.getItem(PASS_KEY) || DEFAULT_PASS; }
  function isAuthed() { return sessionStorage.getItem(AUTH_KEY) === 'true'; }
  function login(pass) {
    if (pass === getPass()) { sessionStorage.setItem(AUTH_KEY, 'true'); return true; }
    return false;
  }
  function logout() { sessionStorage.removeItem(AUTH_KEY); window.location.href = 'index.html'; }

  /* ==========================================
     DATA LAYER
     ========================================== */
  function getInventory() {
    try {
      const d = localStorage.getItem('royx_inventory');
      return d ? JSON.parse(d) : (window.RoyxInventory ? RoyxInventory.DEFAULT_INVENTORY : []);
    } catch { return []; }
  }
  function saveInventory(data) {
    localStorage.setItem('royx_inventory', JSON.stringify(data));
  }
  function getNewCars() {
    try {
      const d = localStorage.getItem('royx_new_cars');
      return d ? JSON.parse(d) : (window.RoyxInventory ? RoyxInventory.DEFAULT_NEW_CARS : []);
    } catch { return []; }
  }
  function saveNewCars(data) {
    localStorage.setItem('royx_new_cars', JSON.stringify(data));
  }

  function genId(prefix) { return prefix + '_' + Date.now(); }
  function today() { return new Date().toISOString().split('T')[0]; }
  function fmtPrice(p) { return 'GHS ' + Number(p).toLocaleString(); }

  /* ==========================================
     LOGIN PAGE
     ========================================== */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    if (isAuthed()) { window.location.href = 'index.html'; }
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const pass = this.querySelector('#adminPass').value;
      if (login(pass)) {
        window.location.href = 'index.html';
      } else {
        const err = document.getElementById('loginError');
        if (err) { err.textContent = 'Incorrect password. Please try again.'; err.classList.add('show'); }
      }
    });
    return; // Stop here for login page
  }

  /* ==========================================
     MAIN ADMIN PANEL — Auth Guard
     ========================================== */
  if (!isAuthed()) { window.location.href = 'login.html'; return; }

  /* ==========================================
     NAV TABS
     ========================================== */
  const navItems = document.querySelectorAll('.nav-item[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function showTab(tabId) {
    navItems.forEach(n => n.classList.toggle('active', n.dataset.tab === tabId));
    tabPanels.forEach(p => { p.style.display = p.id === tabId ? 'block' : 'none'; });
    renderCurrentTab(tabId);
  }

  navItems.forEach(n => n.addEventListener('click', () => showTab(n.dataset.tab)));

  /* ==========================================
     DASHBOARD STATS
     ========================================== */
  function renderDashboard() {
    const inv  = getInventory();
    const newC = getNewCars();
    const all  = [...inv, ...newC];

    set('statTotal',     all.length);
    set('statAvail',     all.filter(c => c.available).length);
    set('statUsed',      inv.length);
    set('statNew',       newC.length);
    set('statClean',     inv.filter(c => c.type === 'used_clean').length);
    set('statSalvage',   inv.filter(c => c.type === 'used_salvage').length);

    // Recent listings
    const recentBody = document.getElementById('recentBody');
    if (recentBody) {
      const recent = all.sort((a,b) => new Date(b.dateAdded) - new Date(a.dateAdded)).slice(0, 6);
      recentBody.innerHTML = recent.map(car => `
        <tr>
          <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'" /></td>
          <td><strong>${car.year} ${car.brand} ${car.model}</strong></td>
          <td>${car.source}</td>
          <td>${fmtPrice(car.price)}</td>
          <td><span class="avail-badge ${car.available ? 'avail-yes' : 'avail-no'}">${car.available ? 'Available' : 'Sold'}</span></td>
          <td>${car.dateAdded}</td>
          <td>
            <div class="tbl-actions">
              <button class="icon-btn icon-btn-edit"   title="Edit"   onclick="AdminPanel.editCar('${car.id}','${car.type === 'new' ? 'new' : 'used'}')">✏️</button>
              <button class="icon-btn icon-btn-toggle" title="Toggle" onclick="AdminPanel.toggleAvail('${car.id}','${car.type === 'new' ? 'new' : 'used'}')">🔄</button>
              <button class="icon-btn icon-btn-delete" title="Delete" onclick="AdminPanel.deleteCar('${car.id}','${car.type === 'new' ? 'new' : 'used'}')">🗑️</button>
            </div>
          </td>
        </tr>`).join('');
    }
  }

  function set(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  /* ==========================================
     USED CARS TABLE
     ========================================== */
  function renderUsedTable() {
    const tbody = document.getElementById('usedCarsBody');
    if (!tbody) return;
    const cars = getInventory();
    if (!cars.length) { tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#9ca3af;">No used cars yet. Click "Add Used Car" to get started.</td></tr>'; return; }
    tbody.innerHTML = cars.map(car => `
      <tr>
        <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'" /></td>
        <td><strong>${car.year} ${car.brand} ${car.model}</strong><br><small style="color:#9ca3af">${car.color}</small></td>
        <td><span style="background:${car.type==='used_clean'?'#dcfce7':car.type==='used_salvage'?'#fef3c7':'#dbeafe'};color:${car.type==='used_clean'?'#16a34a':car.type==='used_salvage'?'#d97706':'#1d4ed8'};padding:3px 9px;border-radius:999px;font-size:.7rem;font-weight:700;">${car.type === 'used_clean' ? 'Clean Title' : car.type === 'used_salvage' ? 'Salvage' : 'New'}</span></td>
        <td>${car.source}</td>
        <td>${car.mileage.toLocaleString()} mi</td>
        <td>${fmtPrice(car.price)}</td>
        <td><span class="avail-badge ${car.available ? 'avail-yes' : 'avail-no'}">${car.available ? 'Available' : 'Sold'}</span></td>
        <td>
          <div class="tbl-actions">
            <button class="icon-btn icon-btn-edit"   onclick="AdminPanel.editCar('${car.id}','used')">✏️</button>
            <button class="icon-btn icon-btn-toggle" onclick="AdminPanel.toggleAvail('${car.id}','used')" title="${car.available ? 'Mark as Sold' : 'Mark as Available'}">🔄</button>
            <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteCar('${car.id}','used')">🗑️</button>
          </div>
        </td>
      </tr>`).join('');
  }

  /* ==========================================
     NEW CARS TABLE
     ========================================== */
  function renderNewTable() {
    const tbody = document.getElementById('newCarsBody');
    if (!tbody) return;
    const cars = getNewCars();
    if (!cars.length) { tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#9ca3af;">No new cars yet. Click "Add New Car" to get started.</td></tr>'; return; }
    tbody.innerHTML = cars.map(car => `
      <tr>
        <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'" /></td>
        <td><strong>${car.year} ${car.brand} ${car.model}</strong><br><small style="color:#9ca3af">${car.source}</small></td>
        <td>${fmtPrice(car.price)}</td>
        <td>${car.fuel}</td>
        <td><span class="avail-badge ${car.available ? 'avail-yes' : 'avail-no'}">${car.available ? 'In Stock' : 'Unavailable'}</span></td>
        <td>${car.dateAdded}</td>
        <td>
          <div class="tbl-actions">
            <button class="icon-btn icon-btn-edit"   onclick="AdminPanel.editCar('${car.id}','new')">✏️</button>
            <button class="icon-btn icon-btn-toggle" onclick="AdminPanel.toggleAvail('${car.id}','new')">🔄</button>
            <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteCar('${car.id}','new')">🗑️</button>
          </div>
        </td>
      </tr>`).join('');
  }

  /* ==========================================
     ADD / EDIT CAR FORM
     ========================================== */
  let editingId   = null;
  let editingType = null;
  let pendingImages = [];
  let pendingFeatures = [];

  function openCarForm(type, carId) {
    editingId   = carId || null;
    editingType = type;
    pendingImages   = [];
    pendingFeatures = [];

    const panel = document.getElementById('carFormPanel');
    const title = document.getElementById('formTitle');
    if (!panel) return;

    const car = carId ? (type === 'new' ? getNewCars() : getInventory()).find(c => c.id === carId) : null;

    if (title) title.textContent = car ? `Edit ${car.year} ${car.brand} ${car.model}` : `Add ${type === 'new' ? 'New' : 'Used'} Car`;

    // Show/hide type field
    const typeGroup = document.getElementById('typeGroup');
    if (typeGroup) typeGroup.style.display = type === 'new' ? 'none' : 'block';

    if (car) {
      pendingImages   = [...(car.images || [])];
      pendingFeatures = [...(car.features || [])];
      const fields = ['brand','model','year','price','mileage','source','transmission','fuel','color','description'];
      fields.forEach(f => { const el = document.getElementById('f_'+f); if (el) el.value = car[f] ?? ''; });
      const typeEl = document.getElementById('f_type');
      if (typeEl) typeEl.value = car.type;
      const featEl = document.getElementById('f_featured');
      if (featEl) featEl.checked = car.featured;
      const hotEl  = document.getElementById('f_hot');
      if (hotEl)  hotEl.checked = car.hot;
    } else {
      document.getElementById('carForm')?.reset();
      if (type === 'new') {
        const typeEl = document.getElementById('f_type');
        if (typeEl) typeEl.value = 'new';
      }
    }

    renderImagePreviews();
    renderFeatureChips();
    showTab('carFormPanel');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* Form submit */
  const carForm = document.getElementById('carForm');
  if (carForm) {
    carForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const isNew = editingType === 'new';

      const carData = {
        id:           editingId || genId(isNew ? 'new' : 'car'),
        type:         isNew ? 'new' : (document.getElementById('f_type')?.value || 'used_clean'),
        brand:        val('f_brand'),
        model:        val('f_model'),
        year:         parseInt(val('f_year')),
        price:        parseInt(val('f_price')),
        mileage:      isNew ? 0 : parseInt(val('f_mileage') || '0'),
        source:       val('f_source'),
        transmission: val('f_transmission'),
        fuel:         val('f_fuel'),
        color:        val('f_color'),
        description:  val('f_description'),
        features:     [...pendingFeatures],
        images:       [...pendingImages],
        available:    true,
        featured:     document.getElementById('f_featured')?.checked ?? false,
        hot:          document.getElementById('f_hot')?.checked ?? false,
        dateAdded:    today(),
      };

      if (isNew) {
        let newCars = getNewCars();
        if (editingId) newCars = newCars.map(c => c.id === editingId ? carData : c);
        else newCars.unshift(carData);
        saveNewCars(newCars);
      } else {
        let inv = getInventory();
        if (editingId) inv = inv.map(c => c.id === editingId ? carData : c);
        else inv.unshift(carData);
        saveInventory(inv);
      }

      toast(`Car ${editingId ? 'updated' : 'added'} successfully! ✓`);
      editingId = null;
      showTab(isNew ? 'newCarsTab' : 'usedCarsTab');
    });
  }

  function val(id) { return document.getElementById(id)?.value?.trim() || ''; }

  /* --- Image upload --- */
  const uploadZone = document.getElementById('uploadZone');
  const fileInput  = document.getElementById('imgFileInput');
  if (uploadZone && fileInput) {
    uploadZone.addEventListener('click', () => fileInput.click());
    uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.style.borderColor = '#1a4d9e'; });
    uploadZone.addEventListener('dragleave', () => { uploadZone.style.borderColor = ''; });
    uploadZone.addEventListener('drop', e => { e.preventDefault(); uploadZone.style.borderColor = ''; handleFiles(e.dataTransfer.files); });
    fileInput.addEventListener('change', () => handleFiles(fileInput.files));
  }

  function handleFiles(files) {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = e => { pendingImages.push(e.target.result); renderImagePreviews(); };
      reader.readAsDataURL(file);
    });
  }

  const imgUrlInput = document.getElementById('imgUrlInput');
  const imgUrlBtn   = document.getElementById('imgUrlBtn');
  if (imgUrlBtn && imgUrlInput) {
    imgUrlBtn.addEventListener('click', () => {
      const url = imgUrlInput.value.trim();
      if (url) { pendingImages.push(url); renderImagePreviews(); imgUrlInput.value = ''; }
    });
    imgUrlInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); imgUrlBtn.click(); } });
  }

  function renderImagePreviews() {
    const container = document.getElementById('imgPreviews');
    if (!container) return;
    if (!pendingImages.length) { container.innerHTML = '<p style="color:#9ca3af;font-size:.85rem;padding:8px 0;">No images added yet.</p>'; return; }
    container.innerHTML = pendingImages.map((src, i) => `
      <div class="img-prev">
        <img src="${src}" alt="Preview ${i+1}" onerror="this.src='https://placehold.co/200x150/e5e7eb/6b7280?text=Invalid+URL'" />
        <button class="img-prev-rm" onclick="AdminPanel.removeImage(${i})">×</button>
        ${i === 0 ? '<span style="position:absolute;bottom:4px;left:4px;background:rgba(26,77,158,.85);color:#fff;font-size:.65rem;padding:2px 6px;border-radius:4px;">Main</span>' : ''}
      </div>`).join('');
  }

  /* --- Features chips --- */
  const featInput = document.getElementById('featInput');
  const featBtn   = document.getElementById('featBtn');
  if (featBtn && featInput) {
    featBtn.addEventListener('click', addFeature);
    featInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } });
  }

  function addFeature() {
    const v = featInput?.value?.trim();
    if (v && !pendingFeatures.includes(v)) { pendingFeatures.push(v); renderFeatureChips(); featInput.value = ''; }
  }

  function renderFeatureChips() {
    const c = document.getElementById('featureChips');
    if (!c) return;
    c.innerHTML = pendingFeatures.map((f, i) => `<span class="chip">${f}<button class="chip-rm" onclick="AdminPanel.removeFeature(${i})">×</button></span>`).join('');
  }

  /* ==========================================
     TOGGLE AVAILABILITY
     ========================================== */
  function toggleAvail(id, type) {
    if (type === 'new') {
      const cars = getNewCars().map(c => c.id === id ? { ...c, available: !c.available } : c);
      saveNewCars(cars);
    } else {
      const cars = getInventory().map(c => c.id === id ? { ...c, available: !c.available } : c);
      saveInventory(cars);
    }
    toast('Availability updated ✓');
    renderCurrentTab(type === 'new' ? 'newCarsTab' : 'usedCarsTab');
    renderDashboard();
  }

  /* ==========================================
     DELETE CAR
     ========================================== */
  function deleteCar(id, type) {
    if (!confirm('Are you sure you want to delete this car? This cannot be undone.')) return;
    if (type === 'new') {
      saveNewCars(getNewCars().filter(c => c.id !== id));
    } else {
      saveInventory(getInventory().filter(c => c.id !== id));
    }
    toast('Car deleted.');
    renderCurrentTab(type === 'new' ? 'newCarsTab' : 'usedCarsTab');
    renderDashboard();
  }

  /* ==========================================
     EXPORT / IMPORT JSON
     ========================================== */
  function exportData() {
    const data = { inventory: getInventory(), newCars: getNewCars(), exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'royx-inventory-backup-' + today() + '.json';
    a.click();
    toast('Data exported successfully ✓');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.inventory) saveInventory(data.inventory);
        if (data.newCars)   saveNewCars(data.newCars);
        toast('Data imported successfully ✓');
        renderDashboard();
      } catch { alert('Invalid JSON file. Please use an exported backup file.'); }
    };
    reader.readAsText(file);
  }

  const importInput = document.getElementById('importInput');
  if (importInput) importInput.addEventListener('change', () => { if (importInput.files[0]) importData(importInput.files[0]); });

  /* ==========================================
     RESET TO DEFAULT DATA
     ========================================== */
  function resetToDefault() {
    if (!confirm('This will RESET ALL your inventory to the default sample data. Are you sure?')) return;
    localStorage.removeItem('royx_inventory');
    localStorage.removeItem('royx_new_cars');
    toast('Reset to default data ✓');
    renderDashboard();
    renderUsedTable();
    renderNewTable();
  }

  /* ==========================================
     CHANGE PASSWORD
     ========================================== */
  const passForm = document.getElementById('passForm');
  if (passForm) {
    passForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const cur  = this.querySelector('#currentPass')?.value;
      const nw   = this.querySelector('#newPass')?.value;
      const conf = this.querySelector('#confirmPass')?.value;
      if (cur !== getPass())  { alert('Current password is incorrect.'); return; }
      if (nw !== conf)        { alert('New passwords do not match.'); return; }
      if (nw.length < 6)     { alert('Password must be at least 6 characters.'); return; }
      localStorage.setItem(PASS_KEY, nw);
      toast('Password changed successfully ✓');
      this.reset();
    });
  }

  /* ==========================================
     RENDER CURRENT TAB
     ========================================== */
  function renderCurrentTab(tabId) {
    if (tabId === 'dashboard')   renderDashboard();
    if (tabId === 'usedCarsTab') renderUsedTable();
    if (tabId === 'newCarsTab')  renderNewTable();
  }

  /* ==========================================
     TOAST NOTIFICATION
     ========================================== */
  function toast(msg) {
    let t = document.getElementById('adminToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'adminToast';
      t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(10px);background:#1f2937;color:#fff;padding:12px 24px;border-radius:8px;font-size:.88rem;font-weight:600;z-index:9999;opacity:0;transition:all .3s ease;white-space:nowrap;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(10px)'; }, 3000);
  }

  /* ==========================================
     LOGOUT
     ========================================== */
  document.getElementById('logoutBtn')?.addEventListener('click', logout);

  /* ==========================================
     EXPOSE PUBLIC API
     ========================================== */
  window.AdminPanel = {
    editCar:      openCarForm,
    deleteCar,
    toggleAvail,
    removeImage:  (i) => { pendingImages.splice(i, 1); renderImagePreviews(); },
    removeFeature:(i) => { pendingFeatures.splice(i, 1); renderFeatureChips(); },
    openCarForm,
    exportData,
    resetToDefault,
    showTab,
    toast,
  };

  /* ==========================================
     INIT
     ========================================== */
  document.addEventListener('DOMContentLoaded', () => {
    renderDashboard();
    showTab('dashboard');
  });

})();
