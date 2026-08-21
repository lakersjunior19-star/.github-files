/* ── ROYX DRIVE DUTY CALCULATOR ── */
document.addEventListener('click', function (e) {
  var btn = e.target.closest('[data-duty-make]');
  if (!btn) return;
  e.preventDefault();
  window.RoyxDuty.openForCar(
    btn.getAttribute('data-duty-make'),
    btn.getAttribute('data-duty-model'),
    btn.getAttribute('data-duty-year')
  );
});

window.RoyxDuty = (function () {
  var API = 'https://zsixwqrvdupgkiqazdkc.supabase.co/functions/v1/duty-calc';

  function inject() {
    if (document.getElementById('_dutyModal')) return;
    var el = document.createElement('div');
    el.id = '_dutyModal';
    el.innerHTML =
      '<div class="duty-bg" id="_dutyBg"></div>' +
      '<div class="duty-panel">' +
        '<div class="duty-panel-head">' +
          '<div class="duty-panel-info">' +
            '<span class="duty-panel-eyebrow">📋 Import Duty Estimate</span>' +
            '<span class="duty-panel-car" id="_dutyCarName"></span>' +
          '</div>' +
          '<button class="duty-panel-close" id="_dutyClose">✕</button>' +
        '</div>' +
        '<div id="_dutyBody" class="duty-body"></div>' +
        '<div class="duty-panel-foot">' +
          '<span>💡 Estimates only — actual duty may vary based on vehicle condition and assessment.</span>' +
          '<a href="contact.html" class="duty-foot-cta">Get Exact Quote →</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    document.getElementById('_dutyClose').onclick = close;
    document.getElementById('_dutyBg').onclick = close;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  function open(make, model, year) {
    inject();
    var carEl  = document.getElementById('_dutyCarName');
    var bodyEl = document.getElementById('_dutyBody');
    var modal  = document.getElementById('_dutyModal');

    if (carEl) carEl.textContent = (year ? year + ' ' : '') + (make || '') + (model ? ' ' + model : '');
    if (bodyEl) bodyEl.innerHTML = loadingHTML();
    if (modal)  modal.classList.add('duty-open');
    document.body.style.overflow = 'hidden';

    if (!make || !model || !year) {
      if (bodyEl) bodyEl.innerHTML = errHTML('Vehicle details are missing.');
      return;
    }

    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 20000);

    fetch(API + '?make=' + encodeURIComponent(make) + '&model=' + encodeURIComponent(model) + '&year=' + encodeURIComponent(year), {
      signal: ctrl.signal
    })
      .then(function (r) { clearTimeout(timer); return r.json(); })
      .then(function (data) {
        if (!bodyEl) return;
        if (data.error) { bodyEl.innerHTML = errHTML(data.error); return; }
        if (!data.results || !data.results.length) {
          bodyEl.innerHTML = errHTML('No duty data found for this vehicle and year. Try contacting us for a manual estimate.');
          return;
        }
        bodyEl.innerHTML = resultsHTML(data);
      })
      .catch(function (err) {
        clearTimeout(timer);
        var msg = err && err.name === 'AbortError'
          ? 'Request timed out. Please check your connection and try again.'
          : 'Could not reach the duty lookup service. Please try again.';
        if (bodyEl) bodyEl.innerHTML = errHTML(msg);
      });
  }

  function loadingHTML() {
    return '<div class="duty-loading"><div class="duty-spinner"></div><p>Looking up duty data…</p></div>';
  }

  function errHTML(msg) {
    return '<div class="duty-error"><span>⚠️</span><p>' + msg + '</p></div>';
  }

  function fmtGHS(v) {
    var n = parseFloat(v);
    return isNaN(n) ? v : 'GH₵ ' + n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtUSD(v) {
    var n = parseFloat(v);
    return isNaN(n) ? v : '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  var _pages = { rows: [], page: 0, per: 5, label: '' };

  function resultsHTML(data, startPage) {
    _pages.rows  = data.results;
    _pages.page  = startPage || 0;
    _pages.per   = 10;
    _pages.label = data.year + ' ' + data.make + ' ' + data.model;
    return buildResultsHTML(_pages.label);
  }

  function buildResultsHTML(label) {
    var rows   = _pages.rows;
    var page   = _pages.page;
    var per    = _pages.per;
    var total  = rows.length;
    var start  = page * per;
    var end    = Math.min(start + per, total);
    var pages  = Math.ceil(total / per);

    var html = '<div class="duty-results">';
    html += '<p class="duty-results-note">Showing ' + (start + 1) + '–' + end + ' of <strong>' + total + '</strong> results for <strong>' + label + '</strong></p>';

    html += '<div class="duty-table-wrap"><table class="duty-table">';
    html += '<thead><tr><th>#</th><th>Trim</th><th>CIF (USD)</th><th>CIF (GHS)</th><th>Total Duty</th><th>Date</th></tr></thead>';
    html += '<tbody>';
    rows.slice(start, end).forEach(function (r, i) {
      html += '<tr>';
      html += '<td>' + (start + i + 1) + '</td>';
      html += '<td><strong>' + (r.trim || '—') + '</strong></td>';
      html += '<td>' + fmtUSD(r.hdvUsd) + '</td>';
      html += '<td>' + fmtGHS(r.cifGhs) + '</td>';
      html += '<td class="duty-td-total">' + fmtGHS(r.totalTaxGhs) + '</td>';
      html += '<td>' + (r.assessmentDate || '—') + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';

    if (pages > 1) {
      html += '<div class="duty-pagination">';
      html += '<button class="duty-pg-btn" ' + (page === 0 ? 'disabled' : '') + ' onclick="window._dutyPage(-1)">← Prev</button>';
      html += '<span>' + (page + 1) + ' / ' + pages + '</span>';
      html += '<button class="duty-pg-btn" ' + (end >= total ? 'disabled' : '') + ' onclick="window._dutyPage(1)">Next →</button>';
      html += '</div>';
    }

    html += '<p class="duty-results-disclaimer">Estimates based on official customs benchmarks. Actual duty depends on vehicle condition and final assessment.</p>';
    html += '</div>';
    return html;
  }

  window._dutyPage = function (dir) {
    _pages.page += dir;
    var bodyEl = document.getElementById('_dutyBody') || document.getElementById('dcResult');
    if (bodyEl) bodyEl.innerHTML = buildResultsHTML(_pages.label);
  };

  function close() {
    var m = document.getElementById('_dutyModal');
    if (m) m.classList.remove('duty-open');
    document.body.style.overflow = '';
  }

  return {
    open:       function () { open(null, null, null); },
    openForCar: function (make, model, year) { open(make, model, year); },
    close:      close
  };
})();
