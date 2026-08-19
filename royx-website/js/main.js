/* ============================================================
   ROYX LOGISTICS — Main JavaScript
   Navbar, animations, scroll, utilities
   ============================================================ */

(function () {
  'use strict';

  /* --- NAVBAR SCROLL BEHAVIOUR + LOGO SWAP --- */
  const navbar = document.getElementById('navbar');
  const navLogoImg = document.querySelector('.nav-logo-icon');
  const logoWhiteSrc = navLogoImg ? navLogoImg.src : '';
  const logoDarkSrc  = logoWhiteSrc.replace('royx-drive-logo-white.svg', 'royx-drive-logo.svg');

  function updateNavState() {
    const scrolled = window.scrollY > 60;
    navbar.classList.toggle('scrolled', scrolled);
    if (navLogoImg && logoDarkSrc !== logoWhiteSrc) {
      navLogoImg.src = (scrolled || navbar.classList.contains('solid')) ? logoDarkSrc : logoWhiteSrc;
    }
  }

  if (navbar) {
    // Solid pages (non-hero) — switch logo immediately
    if (navbar.classList.contains('solid') && navLogoImg && logoDarkSrc !== logoWhiteSrc) {
      navLogoImg.src = logoDarkSrc;
    }
    window.addEventListener('scroll', updateNavState, { passive: true });

    /* Mark active link */
    const links = navbar.querySelectorAll('.nav-link');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href && (href === currentPage || href.startsWith(currentPage))) {
        link.classList.add('active');
      }
    });
  }

  /* --- MOBILE MENU --- */
  const toggle = document.getElementById('navToggle');
  const menu   = document.getElementById('navMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    menu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    window.addEventListener('pageshow', function(e) {
      if (e.persisted) {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* --- SCROLL ANIMATIONS (Intersection Observer) --- */
  const fadeEls = document.querySelectorAll('.fade-up');
  if (fadeEls.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    fadeEls.forEach(el => obs.observe(el));
  }

  /* --- ENHANCED SCROLL REVEAL (Tesla-style) --- */
  const revealSelectors = [
    '.service-card', '.car-card', '.why-card', '.testimonial-card',
    '.section-header', '.gallery-item', '.step-item',
    '.about-content > *', '.strip-item', '.spec-card',
    '.filter-section', '.cars-grid', '.inventory-header'
  ];
  const revealEls = document.querySelectorAll(revealSelectors.join(','));
  if (revealEls.length) {
    revealEls.forEach((el, i) => {
      el.classList.add('rxy-reveal');
      const delay = i % 4;
      if (delay > 0) el.classList.add('rxy-delay-' + delay);
    });
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('rxy-visible');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revObs.observe(el));
  }

  /* --- CUSTOM CURSOR (desktop only) --- */
  if (!('ontouchstart' in window) && window.innerWidth > 768) {
    document.body.classList.add('has-custom-cursor');

    const dot  = document.createElement('div'); dot.className  = 'cursor-dot';
    const ring = document.createElement('div'); ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });

    document.addEventListener('mousedown', () => { dot.classList.add('clicking'); ring.classList.add('clicking'); });
    document.addEventListener('mouseup',   () => { dot.classList.remove('clicking'); ring.classList.remove('clicking'); });

    (function animRing() {
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(animRing);
    })();

    const hoverTargets = 'a, button, .car-card, .service-card, .why-card, .btn, .nav-link, .gallery-item, [onclick], label, .float-wa, .back-to-top';
    document.querySelectorAll(hoverTargets).forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
    });

    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
  }

  /* --- BACK TO TOP --- */
  const btt = document.getElementById('bttBtn');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* --- COUNTER ANIMATION --- */
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const step = target / (duration / 16);
      let current = 0;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + (el.dataset.suffix || '');
        if (current >= target) clearInterval(timer);
      }, 16);
    });
  }
  const statsSection = document.querySelector('.hero-stats, .strip');
  if (statsSection) {
    const obs2 = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { animateCounters(); obs2.disconnect(); } });
    }, { threshold: 0.3 });
    obs2.observe(statsSection);
  }

  /* --- SMOOTH ANCHOR SCROLL --- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* --- CONTACT FORM (EmailJS) --- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      const data = {
        from_name:  this.querySelector('[name=name]')?.value,
        from_email: this.querySelector('[name=email]')?.value,
        phone:      this.querySelector('[name=phone]')?.value || '',
        message:    this.querySelector('[name=message]')?.value,
      };

      /* EmailJS — replace YOUR_SERVICE_ID, YOUR_TEMPLATE_ID, YOUR_PUBLIC_KEY */
      if (typeof emailjs !== 'undefined') {
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_CONTACT_TEMPLATE_ID', data)
          .then(() => showSuccess(this, btn))
          .catch(() => { btn.disabled = false; btn.textContent = 'Send Message'; alert('Failed to send. Please try calling us directly.'); });
      } else {
        /* Fallback: mailto */
        window.location.href = `mailto:royxlogistics@gmail.com?subject=Contact from ${data.from_name}&body=${encodeURIComponent(data.message)}`;
        showSuccess(this, btn);
      }
    });
  }

  function showSuccess(form, btn) {
    const msg = form.querySelector('.form-success');
    if (msg) { msg.classList.add('show'); }
    btn.textContent = 'Sent ✓';
    setTimeout(() => { btn.disabled = false; btn.textContent = 'Send Message'; if (msg) msg.classList.remove('show'); form.reset(); }, 5000);
  }

  /* --- SPECIAL ORDER FORM --- */
  const orderForm = document.getElementById('specialOrderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Submitting...';

      const data = {
        from_name:   this.querySelector('[name=name]')?.value,
        from_email:  this.querySelector('[name=email]')?.value,
        phone:       this.querySelector('[name=phone]')?.value,
        car_brand:   this.querySelector('[name=brand]')?.value,
        car_model:   this.querySelector('[name=model]')?.value,
        car_year:    this.querySelector('[name=year]')?.value,
        mileage_min: this.querySelector('[name=mileage_min]')?.value,
        mileage_max: this.querySelector('[name=mileage_max]')?.value,
        price_min:   this.querySelector('[name=price_min]')?.value,
        price_max:   this.querySelector('[name=price_max]')?.value,
        notes:       this.querySelector('[name=notes]')?.value || '',
      };

      if (typeof emailjs !== 'undefined') {
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_ORDER_TEMPLATE_ID', data)
          .then(() => { showOrderSuccess(btn); this.reset(); })
          .catch(() => { btn.disabled = false; btn.textContent = 'Submit Request'; alert('Submission failed. Please WhatsApp us directly.'); });
      } else {
        const body = `Special Car Order Request\n\nName: ${data.from_name}\nEmail: ${data.from_email}\nPhone: ${data.phone}\nBrand: ${data.car_brand}\nModel: ${data.car_model}\nYear: ${data.car_year}\nMileage Range: ${data.mileage_min} - ${data.mileage_max} mi\nPrice Range: GHS ${data.price_min} - ${data.price_max}\nNotes: ${data.notes}`;
        window.location.href = `mailto:royxlogistics@gmail.com?subject=Special Car Order from ${data.from_name}&body=${encodeURIComponent(body)}`;
        showOrderSuccess(btn);
        this.reset();
      }
    });
  }

  function showOrderSuccess(btn) {
    btn.textContent = 'Request Submitted ✓';
    const box = document.getElementById('orderSuccess');
    if (box) { box.style.display = 'block'; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    setTimeout(() => { btn.disabled = false; btn.textContent = 'Submit Request'; }, 5000);
  }

  /* --- GALLERY LIGHTBOX --- */
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (galleryItems.length) {
    const overlay = document.createElement('div');
    overlay.id = 'lightbox';
    overlay.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;">
        <button id="lbClose" style="position:absolute;top:20px;right:24px;background:none;border:none;color:#fff;font-size:2.2rem;cursor:pointer;line-height:1;">&times;</button>
        <img id="lbImg" src="" alt="" style="max-width:90vw;max-height:88vh;border-radius:12px;object-fit:contain;" />
        <button id="lbPrev" style="position:absolute;left:20px;background:rgba(255,255,255,.15);border:none;color:#fff;font-size:1.8rem;width:48px;height:48px;border-radius:50%;cursor:pointer;">&#8249;</button>
        <button id="lbNext" style="position:absolute;right:20px;background:rgba(255,255,255,.15);border:none;color:#fff;font-size:1.8rem;width:48px;height:48px;border-radius:50%;cursor:pointer;">&#8250;</button>
      </div>`;
    overlay.style.display = 'none';
    document.body.appendChild(overlay);

    let currentIdx = 0;
    const imgs = Array.from(galleryItems).map(el => el.querySelector('img'));

    function openLb(idx) {
      currentIdx = idx;
      document.getElementById('lbImg').src = imgs[idx].src;
      overlay.style.display = 'block';
      document.body.style.overflow = 'hidden';
    }

    galleryItems.forEach((item, i) => item.addEventListener('click', () => openLb(i)));
    overlay.querySelector('#lbClose').addEventListener('click', () => { overlay.style.display = 'none'; document.body.style.overflow = ''; });
    overlay.querySelector('#lbPrev').addEventListener('click', () => openLb((currentIdx - 1 + imgs.length) % imgs.length));
    overlay.querySelector('#lbNext').addEventListener('click', () => openLb((currentIdx + 1) % imgs.length));
    overlay.addEventListener('click', e => { if (e.target === overlay || e.target === overlay.firstElementChild) { overlay.style.display = 'none'; document.body.style.overflow = ''; } });
  }

})();

/* ── PAGE HERO IMAGE LOADER (loads from Supabase page_heroes table) ── */
(function () {
  var header = document.querySelector('.page-header[data-page-key]');
  if (!header) return;
  var key = header.getAttribute('data-page-key');
  var bg  = header.querySelector('.page-header-bg');
  if (!bg) return;

  /* Default fallback images per page (shown instantly if Supabase is slow) */
  var defaults = {
    'inventory':     'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&h=700&fit=crop&q=75',
    'new-cars':      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1920&h=700&fit=crop&q=75',
    'gallery':       'https://images.unsplash.com/photo-1562141961-b9fa93d12f6a?w=1920&h=700&fit=crop&q=75',
    'special-order': 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1920&h=700&fit=crop&q=75',
    'contact':       'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1920&h=700&fit=crop&q=75'
  };

  function applyImg(url) {
    if (!url) return;
    var img = new Image();
    img.onload = function () {
      bg.style.backgroundImage = "url('" + url + "')";
      bg.classList.add('ph-loaded');
    };
    img.src = url;
  }

  /* Apply default immediately so there's no blank wait */
  if (defaults[key]) applyImg(defaults[key]);

  /* Then try Supabase for any admin override */
  if (window.RoyxSB) {
    window.RoyxSB.from('page_heroes')
      .select('image_url')
      .eq('page_key', key)
      .maybeSingle()
      .then(function (res) {
        if (res.data && res.data.image_url) applyImg(res.data.image_url);
      });
  }
})();

/* ── HERO VIDEO — reads URL from localStorage ── */
(function () {
  function applyHeroVideo(url) {
    const video = document.querySelector('.hero-video');
    if (!video || !url) return;
    const src = video.querySelector('source');
    if (src) src.src = url; else video.src = url;
    video.load();
    video.play().catch(function () {});
  }

  function tryLoadVideo() {
    const url = localStorage.getItem('royx_hero_video');
    if (url) applyHeroVideo(url);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryLoadVideo);
  } else {
    tryLoadVideo();
  }
})();
