/* ============================================================
   ROYX LOGISTICS — Admin Panel JavaScript (Firebase Edition)
   ============================================================ */

(function () {
  'use strict';

  const ADMIN_EMAIL = 'royxlogistics@gmail.com';

  /* ==========================================
     UTILITIES
     ========================================== */
  function genId(prefix) { return prefix + '_' + Date.now(); }
  function today()  { return new Date().toISOString().split('T')[0]; }
  function fmtPrice(p) { return 'GHS ' + Number(p).toLocaleString(); }
  function val(id)  { return document.getElementById(id)?.value?.trim() || ''; }
  function set(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

  /* ==========================================
     TOAST
     ========================================== */
  function toast(msg, isError) {
    let t = document.getElementById('adminToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'adminToast';
      t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(10px);background:#1f2937;color:#fff;padding:12px 24px;border-radius:8px;font-size:.88rem;font-weight:600;z-index:9999;opacity:0;transition:all .3s ease;white-space:nowrap;max-width:90vw;text-align:center;';
      document.body.appendChild(t);
    }
    t.style.background = isError ? '#dc2626' : '#1f2937';
    t.textContent = msg;
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(10px)'; }, 3500);
  }

  /* ==========================================
     DATA LAYER (Firebase primary, localStorage fallback)
     ========================================== */
  function lsGet(key, def) { try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : def; } catch { return def; } }
  function lsSet(key, v)   { localStorage.setItem(key, JSON.stringify(v)); }

  // Admin's own local cache — populated by Supabase queries
  let _adminInventory = [];
  let _adminNewCars   = [];
  let _firebaseLoaded = false;

  const SLIM_SELECT = 'id,brand,model,year,price,mileage,source,transmission,fuel,color,type,available,featured,hot,date_added,features,images->0';

  /* images->0 returns a string; full select returns array — normalise both */
  function fromRow(row) {
    const img = row.images;
    const images = Array.isArray(img) ? img : (img ? [img] : []);
    return Object.assign({}, row, { dateAdded: row.date_added, images: images });
  }
  /* Normalise Supabase row → testimonial object */
  function fromTestRow(row) {
    return Object.assign({}, row, {
      mediaType: row.media_type,
      mediaUrl:  row.media_url,
      dateAdded: row.date_added,
    });
  }
  /* Convert testimonial object → Supabase row */
  function toTestRow(t) {
    return {
      id:         t.id,
      name:       t.name,
      location:   t.location,
      message:    t.message,
      media_type: t.mediaType,
      media_url:  t.mediaUrl,
      date_added: t.dateAdded,
    };
  }
  /* Convert app car object → Supabase row */
  function toRow(car) {
    const r = Object.assign({}, car);
    r.date_added = r.dateAdded || r.date_added || today();
    delete r.dateAdded;
    delete r.created_at;
    delete r.date_sold;
    return r;
  }

  /* Re-fetch both tables (slim — thumbnails only) and re-render */
  function loadAdminData() {
    if (!window.SUPABASE_READY) return;
    window.RoyxSB.from('inventory').select(SLIM_SELECT).order('id', { ascending: false })
      .then(function(res) {
        _adminInventory = (res.data || []).map(fromRow);
        _firebaseLoaded = true;
        renderDashboard();
        renderUsedTable();
      });
    window.RoyxSB.from('new_cars').select(SLIM_SELECT).order('id', { ascending: false })
      .then(function(res) {
        _adminNewCars = (res.data || []).map(fromRow);
        _firebaseLoaded = true;
        renderDashboard();
        renderNewTable();
      });
  }

  function snapToArray(snap) {
    const v = snap.val();
    return v ? Object.values(v) : [];
  }

  function getCachedInventory() { return _adminInventory; }
  function getCachedNewCars()   { return _adminNewCars; }

  function saveCarToDb(car, isNew) {
    const table = isNew ? 'new_cars' : 'inventory';
    if (window.SUPABASE_READY) {
      return window.RoyxSB.from(table).upsert(toRow(car))
        .then(function(res) {
          if (res.error) { toast('Error: ' + res.error.message, true); throw res.error; }
          toast('Car saved ✓');
          loadAdminData();
        });
    } else {
      const key = isNew ? 'royx_new_cars' : 'royx_inventory';
      const arr = lsGet(key, []);
      const idx = arr.findIndex(c => c.id === car.id);
      if (idx >= 0) arr[idx] = car; else arr.unshift(car);
      lsSet(key, arr);
      if (isNew) _adminNewCars = arr; else _adminInventory = arr;
      toast('Car saved locally ✓');
      return Promise.resolve();
    }
  }

  function deleteCarFromDb(id, isNew) {
    const table = isNew ? 'new_cars' : 'inventory';
    if (window.SUPABASE_READY) {
      return window.RoyxSB.from(table).delete().eq('id', id)
        .then(function(res) {
          if (res.error) { toast('Error: ' + res.error.message, true); throw res.error; }
          toast('Car deleted ✓');
          loadAdminData();
        });
    } else {
      const key = isNew ? 'royx_new_cars' : 'royx_inventory';
      const arr = lsGet(key, []).filter(c => c.id !== id);
      lsSet(key, arr);
      if (isNew) _adminNewCars = arr; else _adminInventory = arr;
      toast('Car deleted ✓');
      return Promise.resolve();
    }
  }

  function toggleAvailInDb(id, isNew) {
    const table = isNew ? 'new_cars' : 'inventory';
    if (window.SUPABASE_READY) {
      const cache = isNew ? _adminNewCars : _adminInventory;
      const car   = cache.find(c => c.id === id);
      const next  = car ? !car.available : true;
      return window.RoyxSB.from(table).update({ available: next }).eq('id', id)
        .then(function(res) {
          if (res.error) { toast('Error: ' + res.error.message, true); throw res.error; }
          toast('Availability updated ✓');
          loadAdminData();
        });
    } else {
      const key = isNew ? 'royx_new_cars' : 'royx_inventory';
      lsSet(key, lsGet(key, []).map(c => c.id === id ? { ...c, available: !c.available } : c));
      toast('Availability updated ✓');
      return Promise.resolve();
    }
  }

  /* ==========================================
     IMAGE UPLOAD (Firebase Storage or base64)
     ========================================== */
  function dataURLtoBlob(dataURL) {
    const parts = dataURL.split(',');
    const mime  = parts[0].match(/:(.*?);/)[1];
    const bin   = atob(parts[1]);
    const arr   = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  async function uploadImages(imageArr, carId) {
    const results = [];
    for (const src of imageArr) {
      if (src.startsWith('http://') || src.startsWith('https://')) {
        results.push(src);
      } else {
        results.push(src); // keep base64 as-is
      }
    }
    return results;
  }

  /* ==========================================
     LOGIN PAGE
     ========================================== */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    // Already signed in? Go straight to dashboard
    if (window.SUPABASE_READY) {
      window.RoyxSB.auth.getSession().then(function(res) {
        if (res.data.session) window.location.href = 'index.html';
      });
    }

    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('loginError');
      const btn   = this.querySelector('button[type=submit]');
      const pass  = document.getElementById('adminPass')?.value;

      if (window.SUPABASE_READY) {
        btn.textContent = 'Signing in…';
        btn.disabled = true;
        window.RoyxSB.auth.signInWithPassword({ email: ADMIN_EMAIL, password: pass })
          .then(function(res) {
            if (res.error) {
              btn.textContent = 'Sign In →';
              btn.disabled = false;
              if (errEl) { errEl.textContent = 'Incorrect password. Please try again.'; errEl.classList.add('show'); }
            } else {
              window.location.href = 'index.html';
            }
          });
      } else {
        const stored = localStorage.getItem('royx_admin_pass') || 'RoyxAdmin2024';
        if (pass === stored) {
          sessionStorage.setItem('royx_admin_auth', 'true');
          window.location.href = 'index.html';
        } else {
          if (errEl) { errEl.textContent = 'Incorrect password. Please try again.'; errEl.classList.add('show'); }
        }
      }
    });
    return; // stop here — login page only
  }

  /* ==========================================
     MAIN ADMIN PANEL — Auth Guard
     ========================================== */
  if (window.SUPABASE_READY) {
    window.RoyxSB.auth.getSession().then(function(res) {
      if (!res.data.session) { window.location.href = 'login.html'; }
      else                   { initPanel(); }
    });
  } else {
    if (sessionStorage.getItem('royx_admin_auth') !== 'true') {
      window.location.href = 'login.html';
    } else {
      initPanel();
    }
  }

  function doLogout() {
    if (window.SUPABASE_READY) {
      window.RoyxSB.auth.signOut().then(function() { window.location.href = 'login.html'; });
    } else {
      sessionStorage.removeItem('royx_admin_auth');
      window.location.href = 'login.html';
    }
  }

  /* ==========================================
     PANEL INIT — runs after auth confirmed
     ========================================== */
  function initPanel() {
    setupNavTabs();
    setupCarForm();
    setupImageUpload();
    setupFeatureChips();
    setupExportImport();
    setupPasswordChange();
    setupTestimonials();
    document.getElementById('logoutBtn')?.addEventListener('click', doLogout);

    const sidebar  = document.getElementById('adminSidebar');
    const sidebarToggle  = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    function openSidebar()  { sidebar?.classList.add('open');    sidebarOverlay?.classList.add('show');    document.body.style.overflow = 'hidden'; }
    function closeSidebar() { sidebar?.classList.remove('open'); sidebarOverlay?.classList.remove('show'); document.body.style.overflow = ''; }
    sidebarToggle?.addEventListener('click', openSidebar);
    sidebarOverlay?.addEventListener('click', closeSidebar);
    sidebar?.querySelectorAll('.nav-item').forEach(el => el.addEventListener('click', closeSidebar));

    // Show loading state, then fetch from Supabase
    renderDashboard();
    showTab('dashboard');

    if (window.SUPABASE_READY) {
      loadAdminData();
    } else {
      _adminInventory = lsGet('royx_inventory', []);
      _adminNewCars   = lsGet('royx_new_cars',  []);
      _firebaseLoaded = true;
      renderDashboard();
    }
  }

  /* ==========================================
     NAV TABS
     ========================================== */
  let _navItems, _tabPanels;

  function setupNavTabs() {
    _navItems  = document.querySelectorAll('.nav-item[data-tab]');
    _tabPanels = document.querySelectorAll('.tab-panel');
    _navItems.forEach(n => n.addEventListener('click', () => showTab(n.dataset.tab)));
  }

  function showTab(tabId) {
    if (_navItems)  _navItems.forEach(n => n.classList.toggle('active', n.dataset.tab === tabId));
    if (_tabPanels) _tabPanels.forEach(p => { p.style.display = p.id === tabId ? 'block' : 'none'; });
    renderCurrentTab(tabId);
  }

  function renderCurrentTab(tabId) {
    if (tabId === 'dashboard')      renderDashboard();
    if (tabId === 'usedCarsTab')    renderUsedTable();
    if (tabId === 'newCarsTab')     renderNewTable();
    if (tabId === 'testimonialsTab') renderTestimonialsList();
  }

  /* ==========================================
     DASHBOARD
     ========================================== */
  function renderDashboard() {
    if (!_firebaseLoaded && window.SUPABASE_READY) {
      ['statTotal','statAvail','statUsed','statNew','statClean','statSalvage'].forEach(id => set(id, '…'));
      return;
    }
    const inv  = getCachedInventory();
    const newC = getCachedNewCars();
    const all  = [...inv, ...newC];

    set('statTotal',   all.length);
    set('statAvail',   all.filter(c => c.available !== false).length);
    set('statUsed',    inv.length);
    set('statNew',     newC.length);
    set('statClean',   inv.filter(c => c.type === 'used_clean').length);
    set('statSalvage', inv.filter(c => c.type === 'used_salvage').length);

    const recentBody = document.getElementById('recentBody');
    if (recentBody) {
      const recent = all.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)).slice(0, 6);
      recentBody.innerHTML = recent.map(car => buildRow(car, car.type === 'new' ? 'new' : 'used')).join('');
    }
  }

  function buildRow(car, type) {
    return `<tr>
      <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'"></td>
      <td><strong>${car.year} ${car.brand} ${car.model}</strong></td>
      <td>${car.source || ''}</td>
      <td>${fmtPrice(car.price)}</td>
      <td><span class="avail-badge ${car.available ? 'avail-yes' : 'avail-no'}">${car.available ? 'Available' : 'Sold'}</span></td>
      <td>${car.dateAdded || ''}</td>
      <td><div class="tbl-actions">
        <button class="icon-btn icon-btn-edit"   onclick="AdminPanel.editCar('${car.id}','${type}')">✏️</button>
        <button class="icon-btn icon-btn-toggle" onclick="AdminPanel.toggleAvail('${car.id}','${type}')">🔄</button>
        <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteCar('${car.id}','${type}')">🗑️</button>
      </div></td>
    </tr>`;
  }

  /* ==========================================
     USED CARS TABLE
     ========================================== */
  function renderUsedTable() {
    const tbody = document.getElementById('usedCarsBody');
    if (!tbody) return;
    const cars = getCachedInventory();
    if (!cars.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#9ca3af;">No used cars yet. Click "Add Used Car" to get started.</td></tr>';
      return;
    }
    tbody.innerHTML = cars.map(car => `
      <tr>
        <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'"></td>
        <td><strong>${car.year} ${car.brand} ${car.model}</strong><br><small style="color:#9ca3af">${car.color || ''}</small></td>
        <td><span style="background:${car.type==='used_clean'?'#dcfce7':car.type==='used_salvage'?'#fef3c7':'#dbeafe'};color:${car.type==='used_clean'?'#16a34a':car.type==='used_salvage'?'#d97706':'#1d4ed8'};padding:3px 9px;border-radius:999px;font-size:.7rem;font-weight:700;">${car.type==='used_clean'?'Clean Title':car.type==='used_salvage'?'Salvage':'New'}</span></td>
        <td>${car.source || ''}</td>
        <td>${(car.mileage || 0).toLocaleString()} mi</td>
        <td>${fmtPrice(car.price)}</td>
        <td><span class="avail-badge ${car.available?'avail-yes':'avail-no'}">${car.available?'Available':'Sold'}</span></td>
        <td><div class="tbl-actions">
          <button class="icon-btn icon-btn-edit"   onclick="AdminPanel.editCar('${car.id}','used')">✏️</button>
          <button class="icon-btn icon-btn-toggle" title="${car.available === false ? 'Mark as Available' : 'Mark as Sold'}" onclick="AdminPanel.toggleAvail('${car.id}','used')">${car.available === false ? '✅' : '🔴'}</button>
          <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteCar('${car.id}','used')">🗑️</button>
        </div></td>
      </tr>`).join('');
  }

  /* ==========================================
     NEW CARS TABLE
     ========================================== */
  function renderNewTable() {
    const tbody = document.getElementById('newCarsBody');
    if (!tbody) return;
    const cars = getCachedNewCars();
    if (!cars.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#9ca3af;">No new cars yet. Click "Add New Car" to get started.</td></tr>';
      return;
    }
    tbody.innerHTML = cars.map(car => `
      <tr>
        <td><img class="car-thumb" src="${car.images?.[0] || 'https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'}" alt="" onerror="this.src='https://placehold.co/80x50/e5e7eb/6b7280?text=No+Image'"></td>
        <td><strong>${car.year} ${car.brand} ${car.model}</strong><br><small style="color:#9ca3af">${car.source || ''}</small></td>
        <td>${fmtPrice(car.price)}</td>
        <td>${car.fuel || ''}</td>
        <td><span class="avail-badge ${car.available?'avail-yes':'avail-no'}">${car.available?'In Stock':'Unavailable'}</span></td>
        <td>${car.dateAdded || ''}</td>
        <td><div class="tbl-actions">
          <button class="icon-btn icon-btn-edit"   onclick="AdminPanel.editCar('${car.id}','new')">✏️</button>
          <button class="icon-btn icon-btn-toggle" onclick="AdminPanel.toggleAvail('${car.id}','new')">🔄</button>
          <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteCar('${car.id}','new')">🗑️</button>
        </div></td>
      </tr>`).join('');
  }

  /* ==========================================
     ADD / EDIT CAR FORM
     ========================================== */
  let editingId   = null;
  let editingType = null;
  let pendingImages   = [];
  let pendingFeatures = [];

  function setupCarForm() {
    const carForm = document.getElementById('carForm');
    if (!carForm) return;
    carForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const isNew    = editingType === 'new';
      const submitBtn = this.querySelector('button[type=submit]');

      const carData = {
        id:           editingId || genId(isNew ? 'new' : 'car'),
        type:         isNew ? 'new' : (val('f_type') || 'used_clean'),
        brand:        val('f_brand'),
        model:        val('f_model'),
        year:         parseInt(val('f_year'))    || new Date().getFullYear(),
        price:        parseInt(val('f_price'))   || 0,
        mileage:      isNew ? 0 : (parseInt(val('f_mileage')) || 0),
        source:       val('f_source'),
        transmission: val('f_transmission'),
        fuel:         val('f_fuel'),
        color:        val('f_color'),
        description:  val('f_description'),
        features:     [...pendingFeatures],
        images:       [],
        available:    true,
        featured:     document.getElementById('f_featured')?.checked ?? false,
        hot:          document.getElementById('f_hot')?.checked ?? false,
        dateAdded:    today(),
      };

      if (submitBtn) { submitBtn.textContent = 'Saving…'; submitBtn.disabled = true; }

      carData.images = await uploadImages(pendingImages, carData.id);
      await saveCarToDb(carData, isNew);

      editingId = null;
      if (submitBtn) { submitBtn.textContent = 'Save Listing'; submitBtn.disabled = false; }
      showTab(isNew ? 'newCarsTab' : 'usedCarsTab');
    });
  }

  function openCarForm(type, carId) {
    editingId   = carId || null;
    editingType = type;
    pendingImages   = [];
    pendingFeatures = [];

    const panel = document.getElementById('carFormPanel');
    const title = document.getElementById('formTitle');
    if (!panel) return;

    // If editing, fetch the full car record (with all images) then open form
    if (carId && window.SUPABASE_READY) {
      const table = type === 'new' ? 'new_cars' : 'inventory';
      window.RoyxSB.from(table).select('*').eq('id', carId).single()
        .then(function(res) { _openCarFormWithData(type, carId, res.data ? fromRow(res.data) : null); });
      return;
    }

    _openCarFormWithData(type, carId, null);
  }

  function _openCarFormWithData(type, carId, fullCar) {
    const panel = document.getElementById('carFormPanel');
    const title = document.getElementById('formTitle');
    if (!panel) return;

    const list = type === 'new' ? getCachedNewCars() : getCachedInventory();
    const car  = fullCar || (carId ? list.find(c => c.id === carId) : null);

    if (title) title.textContent = car ? `Edit ${car.year} ${car.brand} ${car.model}` : `Add ${type === 'new' ? 'New' : 'Used'} Car`;

    const typeGroup = document.getElementById('typeGroup');
    if (typeGroup) typeGroup.style.display = type === 'new' ? 'none' : 'block';

    if (car) {
      pendingImages   = [...(car.images   || [])];
      pendingFeatures = [...(car.features || [])];
      ['brand','model','year','price','mileage','source','transmission','fuel','color','description'].forEach(f => {
        const el = document.getElementById('f_' + f);
        if (el) el.value = car[f] ?? '';
      });
      const typeEl = document.getElementById('f_type');    if (typeEl) typeEl.value = car.type;
      const featEl = document.getElementById('f_featured'); if (featEl) featEl.checked = !!car.featured;
      const hotEl  = document.getElementById('f_hot');      if (hotEl)  hotEl.checked  = !!car.hot;
    } else {
      document.getElementById('carForm')?.reset();
      if (type === 'new') { const typeEl = document.getElementById('f_type'); if (typeEl) typeEl.value = 'new'; }
    }

    renderImagePreviews();
    renderFeatureChips();
    showTab('carFormPanel');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ==========================================
     IMAGE UPLOAD UI
     ========================================== */
  function setupImageUpload() {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput  = document.getElementById('imgFileInput');
    if (uploadZone && fileInput) {
      uploadZone.addEventListener('click', () => fileInput.click());
      uploadZone.addEventListener('dragover',  e => { e.preventDefault(); uploadZone.style.borderColor = '#1a4d9e'; });
      uploadZone.addEventListener('dragleave', () => { uploadZone.style.borderColor = ''; });
      uploadZone.addEventListener('drop', e => { e.preventDefault(); uploadZone.style.borderColor = ''; handleFiles(e.dataTransfer.files); });
      fileInput.addEventListener('change', () => handleFiles(fileInput.files));
    }
    const imgUrlBtn   = document.getElementById('imgUrlBtn');
    const imgUrlInput = document.getElementById('imgUrlInput');
    if (imgUrlBtn && imgUrlInput) {
      imgUrlBtn.addEventListener('click', () => {
        const u = imgUrlInput.value.trim();
        if (u) { pendingImages.push(u); renderImagePreviews(); imgUrlInput.value = ''; }
      });
      imgUrlInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); imgUrlBtn.click(); } });
    }
  }

  function handleFiles(files) {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = e => { pendingImages.push(e.target.result); renderImagePreviews(); };
      reader.readAsDataURL(file);
    });
  }

  function renderImagePreviews() {
    const container = document.getElementById('imgPreviews');
    if (!container) return;
    if (!pendingImages.length) {
      container.innerHTML = '<p style="color:#9ca3af;font-size:.85rem;padding:8px 0;">No images added yet.</p>';
      return;
    }
    container.innerHTML = pendingImages.map((src, i) => `
      <div class="img-prev">
        <img src="${src}" alt="Preview ${i+1}" onerror="this.src='https://placehold.co/200x150/e5e7eb/6b7280?text=Invalid+URL'">
        <button class="img-prev-rm" onclick="AdminPanel.removeImage(${i})">×</button>
        ${i === 0 ? '<span style="position:absolute;bottom:4px;left:4px;background:rgba(26,77,158,.85);color:#fff;font-size:.65rem;padding:2px 6px;border-radius:4px;">Main</span>' : ''}
      </div>`).join('');
  }

  /* ==========================================
     FEATURE CHIPS
     ========================================== */
  function setupFeatureChips() {
    const featInput = document.getElementById('featInput');
    const featBtn   = document.getElementById('featBtn');
    if (featBtn && featInput) {
      featBtn.addEventListener('click', addFeature);
      featInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } });
    }
  }

  function addFeature() {
    const v = document.getElementById('featInput')?.value?.trim();
    if (v && !pendingFeatures.includes(v)) {
      pendingFeatures.push(v);
      renderFeatureChips();
      document.getElementById('featInput').value = '';
    }
  }

  function renderFeatureChips() {
    const c = document.getElementById('featureChips');
    if (!c) return;
    c.innerHTML = pendingFeatures.map((f, i) =>
      `<span class="chip">${f}<button class="chip-rm" onclick="AdminPanel.removeFeature(${i})">×</button></span>`
    ).join('');
  }

  /* ==========================================
     TOGGLE AVAILABILITY
     ========================================== */
  function toggleAvail(id, type) {
    toggleAvailInDb(id, type === 'new'); // loadAdminData() inside re-renders
  }

  /* ==========================================
     DELETE CAR
     ========================================== */
  function deleteCar(id, type) {
    if (!confirm('Delete this car? This cannot be undone.')) return;
    deleteCarFromDb(id, type === 'new'); // loadAdminData() inside re-renders
  }

  /* ==========================================
     EXPORT / IMPORT
     ========================================== */
  function setupExportImport() {
    const importInput = document.getElementById('importInput');
    if (importInput) {
      importInput.addEventListener('change', () => {
        if (importInput.files[0]) importData(importInput.files[0]);
      });
    }
  }

  function exportData() {
    const data = {
      inventory:  getCachedInventory(),
      newCars:    getCachedNewCars(),
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'royx-inventory-backup-' + today() + '.json';
    a.click();
    toast('Data exported ✓');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = async e => {
      try {
        const data = JSON.parse(e.target.result);
        if (window.SUPABASE_READY) {
          const promises = [];
          if (data.inventory) promises.push(window.RoyxSB.from('inventory').upsert(data.inventory.map(toRow)));
          if (data.newCars)   promises.push(window.RoyxSB.from('new_cars').upsert(data.newCars.map(toRow)));
          await Promise.all(promises);
          loadAdminData();
        } else {
          if (data.inventory) lsSet('royx_inventory', data.inventory);
          if (data.newCars)   lsSet('royx_new_cars',  data.newCars);
          renderDashboard();
        }
        toast('Data imported successfully ✓');
      } catch { alert('Invalid backup file. Please use an exported ROYX backup.'); }
    };
    reader.readAsText(file);
  }

  function resetToDefault() {
    if (!confirm('This will DELETE ALL inventory from Supabase. Are you sure?')) return;
    if (window.SUPABASE_READY) {
      Promise.all([
        window.RoyxSB.from('inventory').delete().not('id', 'is', null),
        window.RoyxSB.from('new_cars').delete().not('id', 'is', null),
      ]).then(function() { loadAdminData(); toast('All inventory cleared ✓'); });
    } else {
      localStorage.removeItem('royx_inventory');
      localStorage.removeItem('royx_new_cars');
      renderDashboard(); renderUsedTable(); renderNewTable();
      toast('Inventory cleared ✓');
    }
  }

  /* ==========================================
     CHANGE PASSWORD
     ========================================== */
  function setupPasswordChange() {
    const passForm = document.getElementById('passForm');
    if (!passForm) return;
    passForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const nw   = this.querySelector('#newPass')?.value;
      const conf = this.querySelector('#confirmPass')?.value;
      if (nw !== conf)   { alert('New passwords do not match.'); return; }
      if (nw.length < 6) { alert('Password must be at least 6 characters.'); return; }

      if (window.SUPABASE_READY) {
        const self = this;
        window.RoyxSB.auth.updateUser({ password: nw })
          .then(function(res) {
            if (res.error) { alert('Error: ' + res.error.message); return; }
            toast('Password updated ✓');
            self.reset();
          });
      } else {
        const cur    = this.querySelector('#currentPass')?.value;
        const stored = localStorage.getItem('royx_admin_pass') || 'RoyxAdmin2024';
        if (cur !== stored) { alert('Current password is incorrect.'); return; }
        localStorage.setItem('royx_admin_pass', nw);
        toast('Password changed ✓');
        this.reset();
      }
    });
  }

  /* ==========================================
     TESTIMONIALS
     ========================================== */
  let _testimonials = [];

  function setupTestimonials() {
    const form = document.getElementById('testimonialForm');
    if (!form) return;

    // Photo upload zone
    const tZone  = document.getElementById('tUploadZone');
    const tFile  = document.getElementById('tFileInput');
    if (tZone && tFile) {
      tZone.addEventListener('click', () => tFile.click());
      tFile.addEventListener('change', () => {
        const file = tFile.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
          document.getElementById('t_mediaUrl').value = '';
          document.getElementById('tPreview').innerHTML =
            `<img src="${e.target.result}" style="width:120px;height:90px;object-fit:cover;border-radius:8px;" />`;
          tFile._dataUrl = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    // Video upload zone
    const tVZone = document.getElementById('tVideoZone');
    const tVFile = document.getElementById('tVideoInput');
    if (tVZone && tVFile) {
      tVZone.addEventListener('click', () => tVFile.click());
      tVFile.addEventListener('change', () => {
        const file = tVFile.files[0];
        if (!file) return;
        document.getElementById('tVideoPreview').textContent = '✓ Video selected: ' + file.name;
        tVFile._file = file;
      });
    }

    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      const btn = document.getElementById('tSubmitBtn');
      btn.textContent = 'Saving…'; btn.disabled = true;

      const mediaType = document.getElementById('t_mediaType').value;
      let mediaUrl    = '';

      if (mediaType === 'photo') {
        const urlInput = document.getElementById('t_mediaUrl').value.trim();
        mediaUrl = urlInput || (tFile && tFile._dataUrl) || '';
      } else {
        mediaUrl = document.getElementById('t_videoUrl').value.trim();
      }

      const t = {
        id:        't_' + Date.now(),
        name:      document.getElementById('t_name').value.trim(),
        location:  document.getElementById('t_location').value.trim(),
        message:   document.getElementById('t_message').value.trim(),
        mediaType,
        mediaUrl,
        dateAdded: today(),
      };

      if (window.SUPABASE_READY) {
        const res = await window.RoyxSB.from('testimonials').upsert(toTestRow(t));
        if (res.error) { toast('Error: ' + res.error.message, true); }
        else { _testimonials.unshift(t); renderTestimonialsList(); toast('Review saved ✓'); }
      } else {
        const arr = lsGet('royx_testimonials', []);
        arr.unshift(t);
        lsSet('royx_testimonials', arr);
        _testimonials = arr;
        renderTestimonialsList();
        toast('Review saved locally ✓');
      }

      form.reset();
      document.getElementById('tPreview').innerHTML = '';
      document.getElementById('tVideoPreview').textContent = '';
      if (tFile) tFile._dataUrl = null;
      if (tVFile) tVFile._file = null;
      btn.textContent = '⭐ Save Testimonial'; btn.disabled = false;
    });

    // Load testimonials from Supabase
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('testimonials').select('*').order('id', { ascending: false })
        .then(function(res) {
          _testimonials = (res.data || []).map(fromTestRow);
          renderTestimonialsList();
        });
    } else {
      _testimonials = lsGet('royx_testimonials', []);
      renderTestimonialsList();
    }
  }

  function toggleMediaInput() {
    const type = document.getElementById('t_mediaType')?.value;
    const photoSection = document.getElementById('photoUploadSection');
    const videoSection = document.getElementById('videoUploadSection');
    if (photoSection) photoSection.style.display = type === 'photo' ? 'block' : 'none';
    if (videoSection) videoSection.style.display = type === 'video' ? 'block' : 'none';
  }
  window.toggleMediaInput = toggleMediaInput;

  function renderTestimonialsList() {
    const container = document.getElementById('testimonialsList');
    if (!container) return;
    if (!_testimonials.length) {
      container.innerHTML = '<p style="color:#9ca3af;text-align:center;padding:30px;">No reviews yet. Add your first customer review above!</p>';
      return;
    }
    container.innerHTML = _testimonials.map(t => `
      <div class="testimonial-admin-card">
        ${t.mediaUrl ? (t.mediaType === 'video'
          ? `<video class="testimonial-admin-thumb" src="${t.mediaUrl}" muted></video>`
          : `<img class="testimonial-admin-thumb" src="${t.mediaUrl}" onerror="this.src='https://placehold.co/90x68/e5e7eb/9ca3af?text=Photo'" />`)
          : `<div class="testimonial-admin-thumb" style="display:flex;align-items:center;justify-content:center;background:#f3f4f6;font-size:1.5rem;">👤</div>`}
        <div class="testimonial-admin-info">
          <div class="testimonial-admin-name">${t.name} ${t.location ? '· ' + t.location : ''}</div>
          <div class="testimonial-admin-msg">"${t.message}"</div>
          <div class="testimonial-admin-actions">
            <button class="icon-btn icon-btn-delete" onclick="AdminPanel.deleteTestimonial('${t.id}')" title="Delete">🗑️ Delete</button>
          </div>
        </div>
        <div style="font-size:.75rem;color:#9ca3af;white-space:nowrap;">${t.dateAdded || ''}</div>
      </div>`).join('');
  }

  function deleteTestimonial(id) {
    if (!confirm('Delete this review? This cannot be undone.')) return;
    if (window.SUPABASE_READY) {
      window.RoyxSB.from('testimonials').delete().eq('id', id)
        .then(function(res) {
          if (res.error) { toast('Error: ' + res.error.message, true); return; }
          _testimonials = _testimonials.filter(t => t.id !== id);
          renderTestimonialsList();
          toast('Review deleted ✓');
        });
    } else {
      _testimonials = _testimonials.filter(t => t.id !== id);
      lsSet('royx_testimonials', _testimonials);
      renderTestimonialsList();
      toast('Review deleted ✓');
    }
  }

  /* ==========================================
     PUBLIC API
     ========================================== */
  window.AdminPanel = {
    editCar:       openCarForm,
    deleteCar,
    toggleAvail,
    removeImage:   (i) => { pendingImages.splice(i, 1);   renderImagePreviews(); },
    removeFeature: (i) => { pendingFeatures.splice(i, 1); renderFeatureChips(); },
    openCarForm,
    exportData,
    resetToDefault,
    showTab,
    toast,
    deleteTestimonial,
  };

})();
