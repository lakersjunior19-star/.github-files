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

/* ── PAGE HERO LOADER — image (poster) + optional video from Supabase page_heroes ── */
(function () {
  var header = document.querySelector('.page-header[data-page-key]');
  if (!header) return;
  var key = header.getAttribute('data-page-key');
  var bg  = header.querySelector('.page-header-bg');
  if (!bg) return;

  var defaults = {
    'inventory':     'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&h=700&fit=crop&q=75',
    'new-cars':      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1920&h=700&fit=crop&q=75',
    'gallery':       'https://images.unsplash.com/photo-1562141961-b9fa93d12f6a?w=1920&h=700&fit=crop&q=75',
    'special-order': 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1920&h=700&fit=crop&q=75',
    'contact':       'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1920&h=700&fit=crop&q=75',
    'team':          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&h=700&fit=crop&q=75',
    'testimonials':    'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1920&h=700&fit=crop&q=75',
    'duty-calculator': 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1920&h=700&fit=crop&q=75'
  };

  var lsImgKey = 'royx_hero_' + key;
  var lsVidKey = 'royx_hero_vid_' + key;
  /* true once a video has actually started playing — stops the poster re-appearing */
  var _videoPlaying = false;

  /* Show image as poster; blocked after video starts playing */
  function applyImg(url) {
    if (!url) return;
    var img = new Image();
    img.onload = function () {
      if (_videoPlaying) return;
      bg.style.backgroundImage = "url('" + url + "')";
      bg.style.opacity = '';
      bg.classList.add('ph-loaded');
    };
    img.src = url;
  }

  function getYouTubeId(url) {
    var m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  }

  /* Called the moment a video (iframe or <video>) actually starts playing.
     Fades the video in and the poster image out simultaneously. */
  function showVideoOver(el, isIframe) {
    _videoPlaying = true;
    if (isIframe) el.style.opacity = '0.75';
    else el.classList.add('ph-vid-ready');
    if (window._phPreloadStyle) { window._phPreloadStyle.remove(); window._phPreloadStyle = null; }
    bg.style.transition = 'opacity 0.9s ease';
    bg.style.opacity = '0';
    setTimeout(function () { bg.style.backgroundImage = 'none'; bg.classList.remove('ph-loaded'); }, 900);
  }

  function applyYouTube(videoId) {
    removeVideo();
    var wrap = document.createElement('div');
    wrap.setAttribute('data-ph-vid', '');
    wrap.style.cssText = 'position:absolute;inset:0;overflow:hidden;z-index:2;pointer-events:none;';
    var iframe = document.createElement('iframe');
    /* enablejsapi=1 lets YouTube post onStateChange so we know exactly when playback starts */
    iframe.src = 'https://www.youtube.com/embed/' + videoId +
      '?autoplay=1&mute=1&loop=1&playlist=' + videoId +
      '&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&playsinline=1&enablejsapi=1';
    /* scale(1.28) crops the edges where the YouTube title and logo appear */
    iframe.style.cssText = 'position:absolute;top:50%;left:50%;' +
      'width:100vw;height:56.25vw;min-height:100%;min-width:177.78vh;' +
      'transform:translate(-50%,-50%) scale(1.28);' +
      'border:none;opacity:0;transition:opacity 0.9s ease;';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.setAttribute('allowfullscreen', '');
    wrap.appendChild(iframe);
    header.insertBefore(wrap, header.firstChild);

    function onYTMsg(e) {
      if (e.origin !== 'https://www.youtube.com') return;
      try {
        var d = JSON.parse(e.data);
        if (d.event === 'onStateChange' && d.info === 1) {
          window.removeEventListener('message', onYTMsg);
          clearTimeout(fallback);
          showVideoOver(iframe, true);
        }
      } catch (err) {}
    }
    window.addEventListener('message', onYTMsg);
    var fallback = setTimeout(function () {
      window.removeEventListener('message', onYTMsg);
      showVideoOver(iframe, true);
    }, 3000);
  }

  function applyVideo(url) {
    if (!url) return;
    var ytId = getYouTubeId(url);
    if (ytId) { applyYouTube(ytId); return; }
    removeVideo();
    var vid = document.createElement('video');
    vid.className = 'ph-video';
    vid.setAttribute('autoplay', '');
    vid.setAttribute('muted', '');
    vid.setAttribute('loop', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('data-ph-vid', '');
    vid.muted = true;
    vid.volume = 0;
    var src = document.createElement('source');
    src.src = url; src.type = 'video/mp4';
    vid.appendChild(src);
    vid.addEventListener('canplay', function () {
      clearTimeout(mp4Fallback);
      showVideoOver(vid, false);
    }, { once: true });
    var mp4Fallback = setTimeout(function () { showVideoOver(vid, false); }, 3000);
    header.insertBefore(vid, header.firstChild);
    vid.play().catch(function () {});
  }

  function removeVideo() {
    _videoPlaying = false;
    var v = header.querySelector('[data-ph-vid]');
    if (v) v.remove();
  }

  var cachedImg = null;
  var cachedVid = null;
  try { cachedImg = localStorage.getItem(lsImgKey); cachedVid = localStorage.getItem(lsVidKey); } catch(e) {}

  /* Always show poster image first — instant on repeat visits, default on first */
  if (cachedImg) { applyImg(cachedImg); }
  else { applyImg(defaults[key]); }

  /* Then silently load video on top — crossfades in when it's actually playing */
  if (cachedVid) { applyVideo(cachedVid); }

  if (window.RoyxSB) {
    window.RoyxSB.from('page_heroes')
      .select('image_url, video_url')
      .eq('page_key', key)
      .maybeSingle()
      .then(function (res) {
        /* If there was a DB/network error, preserve cached data rather than wiping it */
        if (res.error) return;
        if (!res.data) {
          try { localStorage.removeItem(lsImgKey); localStorage.removeItem(lsVidKey); } catch(e) {}
          removeVideo();
          return;
        }
        var vidUrl = res.data.video_url || null;
        var imgUrl = res.data.image_url || null;

        /* Update poster image cache independently of video */
        if (imgUrl) {
          try { localStorage.setItem(lsImgKey, imgUrl); } catch(e) {}
          if (imgUrl !== cachedImg) applyImg(imgUrl);
        } else {
          try { localStorage.removeItem(lsImgKey); } catch(e) {}
        }

        /* Update video cache independently of image */
        if (vidUrl) {
          try { localStorage.setItem(lsVidKey, vidUrl); } catch(e) {}
          if (vidUrl !== cachedVid) applyVideo(vidUrl);
        } else {
          try { localStorage.removeItem(lsVidKey); } catch(e) {}
          if (cachedVid) removeVideo();
        }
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
