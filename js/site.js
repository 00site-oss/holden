/* Header menu + online booking pop-up (step-by-step, like a field-service booking page).
   Services and prices come from js/data.js. Open arrival windows come live from the Holden CRM. */
(function () {
  var H = window.HOLDEN;
  var $ = function (id) { return document.getElementById(id) };

  /* logo fallback */
  document.querySelectorAll('img.brand').forEach(function (i) {
    function f() { var w = document.createElement('span'); w.className = 'wordmark ' + i.className; w.innerHTML = '<b>H</b><span>HOLDEN<small>HEATING &amp; COOLING</small></span>'; i.replaceWith(w) }
    i.onerror = f; if (i.complete && !i.naturalWidth) f();
  });

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function money(n) { return '$' + Number(n).toFixed(2).replace(/\.00$/, '') }
  var ICON = {
    back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="M14.5 6l-6 6 6 6"/>', right: '<path d="M9.5 6l6 6-6 6"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.8-5.6 7.5-5.6s6.7 2 7.5 5.6"/>',
    wrench: '<path d="M14.5 4.2a5 5 0 0 0-5.9 6.5L3.5 15.8a1.8 1.8 0 0 0 2.6 2.6l5.1-5.1a5 5 0 0 0 6.5-5.9l-3 3-2.6-.6-.6-2.6z"/>', up: '<path d="M6 15l6-6 6 6"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>', camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>', edit: '<path d="M4 20h4L19.3 8.7a2.1 2.1 0 0 0-3-3L5 17z"/>'
  };
  function ic(n, s) { return '<svg class="hb-ic" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>' }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dObj(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2], 12)) }
  function longDate(iso) { var d = dObj(iso); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getUTCDay()] + ', ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()] + ' ' + d.getUTCDate() }

  /* ---------------- state ---------------- */
  var STEPS = ['Services', 'Time', 'Your info', 'Review'];
  var st, lastFocus, startX = null, avail = null, availErr = false, dayOffset = 0;
  function fresh() { return { step: 1, cat: 'all', cart: [], date: null, win: null, form: {}, q: '' } }
  st = fresh();
  var allSvcs = [];
  H.categories.forEach(function (c) { c.services.forEach(function (s, i) { allSvcs.push({ id: c.key + '-' + i, c: c, s: s }) }) });
  function inCart(id) { return st.cart.some(function (x) { return x.id === id }) }
  function total() { return st.cart.reduce(function (n, x) { return n + (x.s.price || 0) }, 0) }
  function quoted() { return st.cart.some(function (x) { return x.s.price === null }) }

  /* ---------------- shell (replaces the old pop-up markup on every page) ---------------- */
  var overlay = $('overlay'), modal = $('modal');
  if (!overlay || !modal) return navOnly();
  overlay.classList.add('hb');
  modal.innerHTML =
    '<div class="hb-main">' +
      '<div class="hb-head"><button type="button" class="hb-iconbtn" id="hbBack" aria-label="Back">' + ic('back', 22) + '</button>' +
        '<div class="hb-title"><span id="hbStepNo"></span><h2 id="bookTitle"></h2></div>' +
        '<button type="button" class="hb-iconbtn" id="close" aria-label="Close">' + ic('x', 22) + '</button></div>' +
      '<ol class="hb-steps" id="hbSteps">' + STEPS.map(function (s, i) { return '<li data-i="' + (i + 1) + '"><i></i><span>' + s + '</span></li>' }).join('') + '</ol>' +
      '<div class="hb-body" id="hbBody"></div>' +
      '<div class="hb-foot"><button type="button" class="hb-sumbar" id="hbSumBar" aria-expanded="false"></button><button type="button" class="hb-next" id="hbNext"></button></div>' +
    '</div>' +
    '<aside class="hb-side" id="hbSide"></aside>';
  modal.setAttribute('aria-labelledby', 'bookTitle');

  /* honeypot: people never see it, bots fill it (the CRM ignores those) */
  var trap = document.createElement('input'); trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true'); trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  modal.appendChild(trap);

  /* Roboto for the booking pop-up only */
  function loadFont() {
    if (document.getElementById('hbFont')) return;
    var l = document.createElement('link'); l.id = 'hbFont'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap'; document.head.appendChild(l);
  }

  /* ---------------- availability from the CRM ---------------- */
  function loadAvail() {
    if (avail || !H.crm || !H.crm.url || !window.fetch) { if (!avail) fallbackAvail(); return Promise.resolve() }
    var url = H.crm.url.replace(/\/api\/bookings.*$/, '/api/availability?days=21');
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (d) { avail = d.days; availErr = false })
      .catch(function () { availErr = true; fallbackAvail() });
  }
  function fallbackAvail() {   // CRM unreachable: offer the usual windows and confirm by phone
    var out = [], now = new Date();
    for (var i = 0; i < 21; i++) {
      var d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + i, 12)), wd = d.getUTCDay();
      var w = wd === 0 ? [] : wd === 6 ? ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00'] : ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'];
      out.push({ date: d.toISOString().slice(0, 10), weekday: wd, windows: w.map(function (x) { var p = x.split('-'); return { start: p[0], end: p[1], label: lab(p[0]) + ' - ' + lab(p[1]), available: i > 0 } }) });
    }
    avail = out;
    function lab(t) { var h = +t.split(':')[0]; return ((h + 11) % 12 + 1) + (h >= 12 ? 'pm' : 'am') }
  }

  /* ---------------- rendering ---------------- */
  function render() {
    var n = st.step, body = $('hbBody');
    modal.dataset.step = n;
    $('hbBack').style.visibility = n > 1 && n < 5 ? 'visible' : 'hidden';
    $('hbStepNo').textContent = n < 5 ? 'Step ' + n + ' of 4' : '';
    $('bookTitle').textContent = ['Select services', 'Choose an arrival window', 'Your information', 'Review & book', "You're all set"][n - 1];
    document.querySelectorAll('#hbSteps li').forEach(function (li) { var i = +li.dataset.i; li.className = i < n ? 'done' : i === n ? 'on' : '' });
    $('hbSteps').hidden = n === 5;
    body.innerHTML = [svcStep, timeStep, infoStep, reviewStep, doneStep][n - 1]();
    body.scrollTop = 0;
    wire[n] && wire[n]();
    side(); foot();
  }

  function svcRow(x) {
    var on = inCart(x.id);
    return '<button type="button" class="hb-svc' + (on ? ' on' : '') + '" data-id="' + x.id + '" aria-pressed="' + on + '">' +
      '<img src="' + esc(x.c.image) + '" alt="" width="64" height="64" loading="lazy">' +
      '<span class="hb-svc-b"><b>' + esc(x.s.name) + '</b><small>' + esc(x.s.desc) + '</small>' +
        '<em>' + (x.s.was ? '<s>' + money(x.s.was) + '</s> ' : '') + esc(H.priceText(x.s)) + '</em></span>' +
      '<span class="hb-add">' + ic(on ? 'check' : 'plus', 18) + '</span></button>';
  }
  function svcStep() {
    var list = allSvcs.filter(function (x) {
      if (st.cat !== 'all' && x.c.key !== st.cat) return false;
      if (!st.q) return true; var t = (x.s.name + ' ' + x.s.desc + ' ' + x.c.name).toLowerCase(); return t.indexOf(st.q.toLowerCase()) >= 0;
    });
    var groups = [];
    list.forEach(function (x) { var g = groups.filter(function (y) { return y.c === x.c })[0]; if (!g) groups.push(g = { c: x.c, items: [] }); g.items.push(x) });
    return '<label class="hb-search">' + ic('search', 18) + '<input id="hbQ" type="search" placeholder="Search services" value="' + esc(st.q) + '" aria-label="Search services"></label>' +
      '<div class="hb-tabs" role="tablist"><button type="button" role="tab" data-cat="all" class="' + (st.cat === 'all' ? 'on' : '') + '">All services</button>' +
      H.categories.map(function (c) { return '<button type="button" role="tab" data-cat="' + c.key + '" class="' + (st.cat === c.key ? 'on' : '') + '">' + esc(c.name) + '</button>' }).join('') + '</div>' +
      (groups.length ? groups.map(function (g) { return '<h3 class="hb-group">' + esc(g.c.name) + '</h3>' + g.items.map(svcRow).join('') }).join('') : '<p class="hb-empty">No services match “' + esc(st.q) + '”. Call <a href="' + H.tel + '">' + H.phone + '</a> and we\'ll help.</p>');
  }

  function timeStep() {
    if (!avail) return '<div class="hb-loading"><span></span>Checking our schedule…</div>';
    var days = avail.slice(dayOffset, dayOffset + 7);
    if (!st.date) { var first = avail.filter(function (d) { return d.windows.some(function (w) { return w.available }) })[0]; st.date = first ? first.date : avail[0].date }
    var day = avail.filter(function (d) { return d.date === st.date })[0] || days[0];
    var d0 = dObj(days[0].date);
    return '<div class="hb-month"><b>' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d0.getUTCMonth()] + ' ' + d0.getUTCFullYear() + '</b>' +
        '<span><button type="button" class="hb-iconbtn sm" id="hbPrev" aria-label="Earlier days"' + (dayOffset ? '' : ' disabled') + '>' + ic('left', 20) + '</button>' +
        '<button type="button" class="hb-iconbtn sm" id="hbNextDays" aria-label="Later days"' + (dayOffset + 7 < avail.length ? '' : ' disabled') + '>' + ic('right', 20) + '</button></span></div>' +
      '<div class="hb-days">' + days.map(function (d) {
        var o = dObj(d.date), any = d.windows.some(function (w) { return w.available });
        return '<button type="button" class="hb-day' + (d.date === st.date ? ' on' : '') + (any ? '' : ' off') + '" data-date="' + d.date + '"' + (any ? '' : ' aria-disabled="true"') + '>' +
          '<small>' + DAYS[o.getUTCDay()] + '</small><b>' + o.getUTCDate() + '</b><i></i></button>';
      }).join('') + '</div>' +
      '<h3 class="hb-group">' + esc(longDate(day.date)) + '</h3>' +
      (day.windows.length ? '<div class="hb-wins">' + day.windows.map(function (w) {
        var key = w.start + '-' + w.end, on = st.win && st.win.date === day.date && st.win.key === key;
        return '<button type="button" class="hb-win' + (on ? ' on' : '') + '" data-key="' + key + '" data-label="' + esc(w.label) + '"' + (w.available ? '' : ' disabled') + '>' + esc(w.label) + (w.available ? '' : '<small>Full</small>') + '</button>';
      }).join('') + '</div>' : '<p class="hb-empty">We\'re closed online this day' + (day.weekday === 0 ? ' — Sundays are by appointment. Call <a href="' + H.tel + '">' + H.phone + '</a>.' : '.') + '</p>') +
      '<p class="hb-note">' + ic('shield', 16) + (availErr ? 'We couldn\'t load live availability — pick your preferred window and we\'ll confirm by phone.' : 'Arrival window: your technician arrives during this time. We\'ll text when they\'re on the way.') + '</p>';
  }

  function field(name, label, attrs, val) {
    return '<label class="hb-field"><span>' + label + '</span><input name="' + name + '" ' + (attrs || '') + ' value="' + esc(val != null ? val : (st.form[name] || '')) + '"></label>';
  }
  function infoStep() {
    var f = st.form;
    return '<form id="form" class="hb-form" novalidate>' +
      '<div class="hb-row">' + field('first_name', 'First name', 'required autocomplete="given-name"') + field('last_name', 'Last name', 'required autocomplete="family-name"') + '</div>' +
      '<div class="hb-row">' + field('phone', 'Mobile phone', 'type="tel" required autocomplete="tel" inputmode="tel"') + field('email', 'Email', 'type="email" required autocomplete="email"') + '</div>' +
      field('address', 'Service address', 'required autocomplete="street-address" placeholder="Street address"') +
      '<div class="hb-row three">' + field('city', 'City', 'required autocomplete="address-level2"') + field('state', 'State', 'required autocomplete="address-level1"', f.state || 'OR') + field('zip', 'ZIP', 'required inputmode="numeric" autocomplete="postal-code" pattern="\\d{5}(-\\d{4})?"') + '</div>' +
      '<label class="hb-field"><span>What\'s going on? <i>(optional)</i></span><textarea name="notes" rows="3" placeholder="Any details that help us prepare — noises, error codes, age of the system…">' + esc(f.notes || '') + '</textarea></label>' +
      '<label class="hb-photo">' + ic('camera', 20) + '<span><b>Add photos</b> <i>(optional)</i><small id="hbPhotoN">' + (f.photoCount ? f.photoCount + ' selected' : 'Photos of the unit or label help us bring the right parts') + '</small></span><input type="file" id="photos" accept="image/*" multiple hidden></label>' +
      '<p id="error" class="hb-error" role="alert"></p></form>';
  }

  function sumLines() {
    return st.cart.map(function (x) { return '<li><span>' + esc(x.s.name) + '</span><b>' + esc(H.priceText(x.s)) + '</b></li>' }).join('');
  }
  function reviewStep() {
    var f = st.form;
    return '<div class="hb-card"><div class="hb-card-h">' + ic('wrench', 18) + 'Services<button type="button" data-goto="1">Edit</button></div><ul class="hb-lines">' + sumLines() + '</ul>' +
        '<div class="hb-total"><span>Total</span><b>' + money(total()) + (quoted() ? ' + quote' : '') + '</b></div></div>' +
      '<div class="hb-card"><div class="hb-card-h">' + ic('cal', 18) + 'Arrival window<button type="button" data-goto="2">Edit</button></div><p><b>' + esc(longDate(st.win.date)) + '</b><br>' + esc(st.win.label) + '</p></div>' +
      '<div class="hb-card"><div class="hb-card-h">' + ic('user', 18) + 'Contact &amp; address<button type="button" data-goto="3">Edit</button></div><p><b>' + esc(f.first_name + ' ' + f.last_name) + '</b><br>' + esc(f.phone) + ' · ' + esc(f.email) + '<br>' + esc(f.address) + ', ' + esc(f.city) + ', ' + esc(f.state) + ' ' + esc(f.zip) + '</p>' +
        (f.notes ? '<p class="hb-quote">“' + esc(f.notes) + '”</p>' : '') + '</div>' +
      '<p class="hb-fine">Prices shown are for the listed services. Repairs, parts and new equipment are quoted and approved by you before work begins. By booking you agree that Holden may call or text you about this appointment.</p>' +
      '<p id="error" class="hb-error" role="alert"></p>';
  }

  function doneStep() {
    var d = st.done || {};
    return '<div class="hb-done"><div class="hb-done-ic">' + ic('check', 40) + '</div><h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + '</p>' +
      (st.win ? '<div class="hb-card left"><div class="hb-card-h">' + ic('cal', 18) + 'Requested arrival</div><p><b>' + esc(longDate(st.win.date)) + '</b><br>' + esc(st.win.label) + '</p></div>' : '') +
      (d.ics ? '<a class="hb-ghost" download="holden-appointment.ics" href="' + d.ics + '">' + ic('cal', 18) + 'Add to calendar</a>' : '') +
      '<p class="hb-fine">Questions? Call or text <a href="' + H.tel + '">' + H.phone + '</a>.</p></div>';
  }

  /* summary panel (right side on desktop, pull-up bar on phones) */
  function side() {
    var n = st.step, f = st.form;
    $('hbSide').innerHTML = '<div class="hb-biz"><img src="logo-circle.png" alt="" width="44" height="44" onerror="this.remove()"><div><b>Holden Heating &amp; Cooling</b><small>' + esc(H.license) + '</small></div></div>' +
      '<h3>Your appointment</h3>' +
      (st.cart.length ? '<ul class="hb-lines">' + sumLines() + '</ul><div class="hb-total"><span>Total</span><b>' + money(total()) + (quoted() ? ' + quote' : '') + '</b></div>' : '<p class="hb-muted">No services selected yet.</p>') +
      (st.win ? '<div class="hb-side-row">' + ic('cal', 18) + '<span><b>' + esc(longDate(st.win.date)) + '</b><br>' + esc(st.win.label) + '</span></div>' : '') +
      (n >= 4 && f.address ? '<div class="hb-side-row">' + ic('pin', 18) + '<span>' + esc(f.address) + '<br>' + esc(f.city + ', ' + f.state + ' ' + f.zip) + '</span></div>' : '') +
      '<ul class="hb-trust"><li>' + ic('check', 16) + 'Up-front pricing</li><li>' + ic('check', 16) + 'Licensed, bonded &amp; insured</li><li>' + ic('check', 16) + 'One-year guarantee</li></ul>';
  }
  function foot() {
    var n = st.step, next = $('hbNext'), bar = $('hbSumBar');
    var c = st.cart.length;
    bar.innerHTML = c ? '<span>' + c + ' service' + (c > 1 ? 's' : '') + (st.win ? ' · ' + esc(st.win.label) : '') + '</span><b>' + money(total()) + (quoted() ? '+' : '') + '</b>' + ic('up', 18) : '<span>No services selected</span>';
    bar.hidden = n === 5;
    next.disabled = (n === 1 && !c) || (n === 2 && !st.win);
    next.textContent = n === 1 ? (c ? 'Next' : 'Select a service') : n === 2 ? (st.win ? 'Next' : 'Pick a time') : n === 3 ? 'Next' : n === 4 ? 'Book appointment' : 'Done';
  }

  /* ---------------- step behaviour ---------------- */
  var wire = {
    1: function () {
      var q = $('hbQ');
      q.addEventListener('input', function () { var p = q.selectionStart; st.q = q.value; render(); var nq = $('hbQ'); nq.focus(); try { nq.setSelectionRange(p, p) } catch (e) {} });
      $('hbBody').querySelectorAll('[data-cat]').forEach(function (b) { b.onclick = function () { st.cat = b.dataset.cat; render(); var on = $('hbBody').querySelector('.hb-tabs .on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }) } });
      $('hbBody').querySelectorAll('.hb-svc').forEach(function (b) {
        b.onclick = function () {
          var x = allSvcs.filter(function (y) { return y.id === b.dataset.id })[0];
          if (inCart(x.id)) st.cart = st.cart.filter(function (y) { return y.id !== x.id }); else st.cart.push(x);
          b.outerHTML = svcRow(x); wire[1](); side(); foot();
        };
      });
    },
    2: function () {
      if (!avail) { loadAvail().then(function () { if (st.step === 2) render() }); return }
      var p = $('hbPrev'), nx = $('hbNextDays');
      if (p) p.onclick = function () { dayOffset = Math.max(0, dayOffset - 7); st.date = avail[dayOffset].date; render() };
      if (nx) nx.onclick = function () { dayOffset = Math.min(avail.length - 1, dayOffset + 7); st.date = avail[dayOffset].date; render() };
      $('hbBody').querySelectorAll('.hb-day').forEach(function (b) { b.onclick = function () { st.date = b.dataset.date; render() } });
      $('hbBody').querySelectorAll('.hb-win:not([disabled])').forEach(function (b) {
        b.onclick = function () { st.win = { date: st.date, key: b.dataset.key, label: b.dataset.label }; render() };
      });
    },
    3: function () {
      var f = $('form');
      f.addEventListener('input', function () { save() });
      f.addEventListener('submit', function (e) { e.preventDefault(); nextStep() });
      $('photos').addEventListener('change', function () { st.photos = this.files; st.form.photoCount = this.files.length; $('hbPhotoN').textContent = this.files.length + ' selected' });
      var first = f.querySelector('input:not([value]), input[value=""]'); if (first && window.innerWidth > 700) first.focus();
    },
    4: function () { $('hbBody').querySelectorAll('[data-goto]').forEach(function (b) { b.onclick = function () { st.step = +b.dataset.goto; render() } }) }
  };
  function save() { var f = $('form'); if (!f) return; Array.prototype.forEach.call(f.elements, function (i) { if (i.name) st.form[i.name] = i.value }) }
  function validInfo() {
    save(); var f = $('form'), bad = [];
    Array.prototype.forEach.call(f.elements, function (i) { if (i.name && i.willValidate) { var ok = i.checkValidity() && String(i.value).trim() !== '' || !i.required; i.closest('.hb-field') && i.closest('.hb-field').classList.toggle('bad', !ok); if (!ok) bad.push(i) } });
    if (bad.length) { $('error').textContent = 'Please check the highlighted fields.'; bad[0].focus(); return false }
    return true;
  }

  function nextStep() {
    var n = st.step;
    if (n === 1 && !st.cart.length) return;
    if (n === 2 && !st.win) return;
    if (n === 3 && !validInfo()) return;
    if (n === 4) return book();
    if (n === 5) return close();
    st.step = n + 1;
    if (st.step === 2) loadAvail();
    render();
  }
  function back() { if (st.step === 3) save(); if (st.step > 1 && st.step < 5) { st.step--; render() } }

  /* ---------------- sending ---------------- */
  var KEEP = ['offer', 'utm_source', 'utm_campaign'];
  function remembered(k) { try { return sessionStorage.getItem('holden_' + k) || '' } catch (e) { return '' } }
  try { var qs = new URLSearchParams(location.search); KEEP.forEach(function (k) { if (qs.get(k)) sessionStorage.setItem('holden_' + k, qs.get(k)) }) } catch (e) {}

  function sendToCrm(data) {
    if (!H.crm || !H.crm.url || !window.fetch) return Promise.reject(new Error('CRM off'));
    var slugs = [], offer = '';
    st.cart.forEach(function (x) { if (x.s.crm && slugs.indexOf(x.s.crm) < 0) slugs.push(x.s.crm); if (!offer && x.s.offer) offer = x.s.offer });
    var f = st.form, body = {
      first_name: f.first_name, last_name: f.last_name, phone: f.phone, email: f.email,
      street: f.address, city: f.city, state: f.state, zip: f.zip, additional_info: f.notes,
      services: slugs, items: st.cart.map(function (x) { return { category: x.c.name, name: x.s.name, price: x.s.price } }),
      listed_total: total(), photo_count: f.photoCount || 0,
      preferred_date: st.win.date, preferred_window: st.win.key,
      offer_code: offer || remembered('offer') || undefined, utm_source: remembered('utm_source') || undefined, utm_campaign: remembered('utm_campaign') || undefined,
      website: trap.value
    };
    var ctrl = window.AbortController ? new AbortController() : null, timer = ctrl && setTimeout(function () { ctrl.abort() }, 12000);
    return fetch(H.crm.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(timer); return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) { j.status = r.status; throw j } return j }) },
        function (err) { clearTimeout(timer); throw err });
  }
  function emailReady() { var k = H.emailjs; return !!(window.emailjs && k && k.publicKey && k.serviceId && k.templateId) }
  function emailData() {
    var f = st.form;
    return { first_name: f.first_name, last_name: f.last_name, phone: f.phone, email: f.email, address: f.address, city: f.city, state: f.state, zip: f.zip, notes: f.notes || '',
      services: st.cart.map(function (x) { return x.c.name + ': ' + x.s.name + ' (' + H.priceText(x.s) + ')' }).join(', '),
      total: '$' + total() + (quoted() ? ' plus items to be quoted' : ''), preferred_time: longDate(st.win.date) + ', ' + st.win.label };
  }
  function sendEmail(data) { var k = H.emailjs; return emailjs.send(k.serviceId, k.templateId, data, { publicKey: k.publicKey }) }
  function ics() {
    var p = st.win.key.split('-'), d = st.win.date.replace(/-/g, '');
    var t = function (x) { return d + 'T' + x.replace(':', '') + '00' };
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Holden Heating & Cooling//Booking//EN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@callholden.com',
      'DTSTART;TZID=America/Los_Angeles:' + t(p[0]), 'DTEND;TZID=America/Los_Angeles:' + t(p[1]),
      'SUMMARY:Holden Heating & Cooling appointment', 'DESCRIPTION:' + st.cart.map(function (x) { return x.s.name }).join(', ') + ' — arrival window ' + st.win.label + '. Questions: ' + H.phone,
      'LOCATION:' + [st.form.address, st.form.city, st.form.state + ' ' + st.form.zip].join(', ').replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  }
  function finish(title, text) { st.done = { title: title, text: text, ics: ics() }; st.step = 5; render() }

  function book() {
    var btn = $('hbNext'); btn.disabled = true; btn.classList.add('busy'); btn.textContent = 'Booking…';
    var photoNote = st.form.photoCount ? ' Please text your photos to ' + H.phone + '.' : '';
    sendToCrm()
      .then(function () {
        finish("You're booked!", 'Thanks, ' + st.form.first_name + '. We received your request and will confirm your appointment shortly by phone or text.' + photoNote);
        if (emailReady()) sendEmail(emailData()).catch(function () {});
      })
      .catch(function (err) {
        if (err && err.missing) { st.step = 3; render(); $('error').textContent = 'Please fill in: ' + err.missing.map(function (f) { return f === 'street' ? 'street address' : f.replace('_', ' ') }).join(', ') + '.'; return }
        if (emailReady()) return sendEmail(emailData()).then(function () { finish('Request sent!', "We'll call or text you to confirm your appointment." + photoNote) },
          function () { $('error').textContent = "Your request didn't send. Please try again or call " + H.phone + '.' });
        var d = emailData(), bodyTxt = Object.keys(d).map(function (k) { return k.replace('_', ' ') + ': ' + d[k] }).join('\n');
        location.href = 'mailto:' + H.email + '?subject=' + encodeURIComponent('Service request') + '&body=' + encodeURIComponent(bodyTxt);
        finish('One more step', 'Press send in your email app to submit the request. If no email opened, call ' + H.phone + '.' + photoNote);
      })
      .then(function () { btn.classList.remove('busy'); foot() });
  }

  /* ---------------- open / close ---------------- */
  function open(key) {
    loadFont();
    if (!overlay.classList.contains('open')) lastFocus = document.activeElement;
    overlay.classList.add('open'); document.body.classList.add('booking-open'); document.body.style.overflow = 'hidden';
    if (st.step === 5) st = fresh();
    if (key && H.categories.some(function (c) { return c.key === key })) { st.cat = key; if (st.step > 1 && !st.cart.length) st.step = 1 }
    render(); loadAvail();
    $('close').focus();
  }
  function close() {
    overlay.classList.remove('open', 'sum-open'); document.body.classList.remove('booking-open'); document.body.style.overflow = '';
    st = fresh(); dayOffset = 0;
    if (lastFocus) lastFocus.focus();
  }
  window.HoldenBooking = { open: open };

  var ask = document.createElement('div'); ask.className = 'confirm'; ask.hidden = true;
  ask.innerHTML = '<div role="alertdialog" aria-labelledby="askT"><strong id="askT">Leave booking?</strong><p>Your appointment has not been booked yet.</p><div><button type="button" class="hb-next" id="askNo">Keep booking</button><button type="button" class="hb-ghost" id="askYes">Leave</button></div></div>';
  overlay.appendChild(ask);
  function started() { return st.step > 1 && st.step < 5 || st.cart.length > 0 }
  function tryClose() { if (!ask.hidden || !started()) { ask.hidden = true; close(); return } ask.hidden = false; $('askNo').focus() }
  $('close').onclick = tryClose; $('hbBack').onclick = back; $('hbNext').onclick = nextStep;
  $('hbSumBar').onclick = function () { var o = overlay.classList.toggle('sum-open'); this.setAttribute('aria-expanded', o) };
  $('askNo').onclick = function () { ask.hidden = true; $('hbNext').focus() };
  $('askYes').onclick = function () { ask.hidden = true; close() };
  overlay.addEventListener('click', function (e) { if (e.target === overlay) tryClose(); else if (overlay.classList.contains('sum-open') && !e.target.closest('#hbSide,#hbSumBar')) overlay.classList.remove('sum-open') });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) { if (overlay.classList.contains('sum-open')) overlay.classList.remove('sum-open'); else tryClose() } });
  modal.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX }, { passive: true });
  modal.addEventListener('touchend', function (e) { if (st.step === 5 && startX !== null && e.changedTouches[0].clientX - startX > 80) close() });

  /* repair pages and offer cards open straight on the matching category */
  var pageKey = { 'ac-repair': 'ac', 'furnace-repair': 'furnace', 'heat-pump-repair': 'heatpump', 'mini-splits': 'minisplit', 'commercial-hvac': 'commercial', 'tune-up-maintenance': 'plan' }[location.pathname.split('/').pop().replace('.html', '')];
  document.querySelectorAll('[data-book]').forEach(function (b) {
    b.addEventListener('click', function () { open(b.classList.contains('deal') ? 'plan' : (b.dataset.book || pageKey)) });
  });

  navOnly();
  function navOnly() {
    var nav = $('siteNav'), toggle = $('navToggle');
    if (nav && toggle && !toggle.dataset.wired) {
      toggle.dataset.wired = 1;
      var menu = function (show) { nav.classList.toggle('open', show); toggle.setAttribute('aria-expanded', show); toggle.innerHTML = show ? '&times;' : '&#9776;' };
      toggle.onclick = function () { menu(!nav.classList.contains('open')) };
      nav.addEventListener('click', function (e) { if (e.target.closest('a,button')) menu(false) });
    }
    function hideBadge() { document.querySelectorAll('[data-netlify-badge],.netlify-badge').forEach(function (x) { x.style.display = 'none' }) }
    hideBadge(); setTimeout(hideBadge, 1500);
  }
})();
