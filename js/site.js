/* Header menu and booking popup. Prices and pictures come from js/data.js */
(function () {
  var H = window.HOLDEN;
  var $ = function (id) { return document.getElementById(id) };
  var cart = [], lastFocus, startX = null, step = 1;

  document.querySelectorAll('img.brand').forEach(function (i) {
    function f() { var w = document.createElement('span'); w.className = 'wordmark ' + i.className; w.innerHTML = '<b>H</b><span>HOLDEN<small>HEATING &amp; COOLING</small></span>'; i.replaceWith(w) }
    i.onerror = f; if (i.complete && !i.naturalWidth) f();
  });

  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls || ''; if (text) e.textContent = text; return e }
  function img(src, alt) { var i = el('img'); i.src = src; i.alt = alt; i.width = 240; i.height = 150; return i }
  function priceTag(s) {
    var p = el('span', 'price');
    if (s.was) p.appendChild(el('s', '', '$' + s.was));
    p.appendChild(el('b', '', H.priceText(s)));
    return p;
  }
  function go(n) {
    step = n; var cf = document.querySelector('.confirm'); if (cf) cf.hidden = true;
    document.querySelectorAll('.step').forEach(function (s) { s.classList.toggle('active', +s.dataset.step === n) });
    $('progress').style.width = n * 25 + '%'; $('modal').scrollTop = 0;
  }

  var grid = $('categories'); grid.className = 'cat-grid';
  H.categories.forEach(function (c) {
    var b = el('button', 'cat'); b.type = 'button';
    b.appendChild(img(c.image, '')); b.appendChild(el('span', '', c.name));
    var prices = c.services.map(function (s) { return s.price }).filter(function (p) { return p });
    b.appendChild(el('small', '', prices.length ? 'From $' + Math.min.apply(null, prices) : 'Call for quote'));
    b.onclick = function () { showCategory(c) };
    grid.appendChild(b);
  });

  function showCategory(c) {
    var list = $('serviceList'); list.textContent = '';
    var banner = el('div', 'banner'); banner.appendChild(img(c.image, c.name + ' illustration')); banner.appendChild(el('strong', '', c.name));
    list.appendChild(banner);
    c.services.forEach(function (s) {
      var b = el('button', 'svc'); b.type = 'button';
      var t = el('span', 'info'); t.appendChild(el('strong', '', s.name)); t.appendChild(el('small', '', s.desc));
      b.appendChild(t); b.appendChild(priceTag(s));
      b.onclick = function () {
        if (!cart.some(function (x) { return x.s === s })) cart.push({ c: c, s: s });
        drawCart(); go(3);
      };
      list.appendChild(b);
    });
    go(2);
  }

  function total() { return cart.reduce(function (n, x) { return n + (x.s.price || 0) }, 0) }
  function quoted() { return cart.some(function (x) { return x.s.price === null }) }
  function drawCart() {
    var box = $('cart'); box.textContent = '';
    cart.forEach(function (x, i) {
      var row = el('div', 'chip'), b = el('button', '', '×');
      row.appendChild(img(x.c.image, ''));
      row.appendChild(el('span', 'info', x.s.name));
      row.appendChild(priceTag(x.s));
      b.type = 'button'; b.setAttribute('aria-label', 'Remove ' + x.s.name);
      b.onclick = function () { cart.splice(i, 1); drawCart(); if (!cart.length) go(1) };
      row.appendChild(b); box.appendChild(row);
    });
    if (cart.length) {
      var sum = el('div', 'total');
      sum.appendChild(el('span', '', 'Listed price total'));
      sum.appendChild(el('b', '', '$' + total() + (quoted() ? ' + quote' : '')));
      box.appendChild(sum);
      box.appendChild(el('p', 'note', 'Repairs, parts and new equipment are priced separately. We confirm your price before work begins.'));
    }
  }

  function open(key) {
    if (!$('overlay').classList.contains('open')) lastFocus = document.activeElement;
    $('overlay').classList.add('open'); document.body.classList.add('booking-open'); document.body.style.overflow = 'hidden';
    if (step === 4) reset();
    var c = H.categories.filter(function (x) { return x.key === key })[0];
    if (c) showCategory(c); else go(cart.length ? 3 : 1);
    $('close').focus();
  }
  function reset() { cart = []; $('form').reset(); $('thumbs').textContent = ''; drawCart(); go(1) }
  function close() {
    $('overlay').classList.remove('open'); document.body.classList.remove('booking-open'); document.body.style.overflow = '';
    reset();
    if (lastFocus) lastFocus.focus();
  }
  window.HoldenBooking = { open: open };

  /* repair pages and offer cards open straight on the matching list */
  var pageKey = { 'ac-repair': 'ac', 'furnace-repair': 'furnace', 'heat-pump-repair': 'heatpump', 'mini-splits': 'minisplit', 'commercial-hvac': 'commercial', 'tune-up-maintenance': 'plan' }[location.pathname.split('/').pop().replace('.html', '')];
  document.querySelectorAll('[data-book]').forEach(function (b) {
    b.addEventListener('click', function () {
      open(b.classList.contains('deal') ? 'plan' : cart.length ? null : (b.dataset.book || pageKey));
    });
  });
  document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go) }) });
  /* closing: X goes back to the main list; clicking outside (or Esc) closes, asking first if the customer has started */
  var ask = el('div', 'confirm'); ask.hidden = true;
  ask.innerHTML = '<div role="alertdialog" aria-labelledby="askT"><strong id="askT">Are you sure?</strong><p>Your booking has not been sent yet.</p><div><button type="button" class="btn btn-blue" id="askNo">No, continue</button><button type="button" class="btn btn-line" id="askYes">Yes, close</button></div></div>';
  $('overlay').appendChild(ask);
  function askOff() { ask.hidden = true }
  function started() {
    var f = $('form'), typed = Array.from(f.elements).some(function (i) { return i.name && !/^(state|)$/.test(i.name) && i.type !== 'file' && i.type !== 'submit' && i.type !== 'button' && String(i.value).trim() });
    return step === 2 || step === 3 || cart.length > 0 || typed;
  }
  function tryClose() {
    if (step === 4 || !ask.hidden || !started()) { askOff(); close(); return }
    ask.hidden = false; $('askNo').focus();
  }
  $('close').onclick = function () { askOff(); if (step === 2 || step === 3) go(1); else tryClose() };
  $('done').onclick = function () { askOff(); close() };
  $('askNo').onclick = function () { askOff(); $('close').focus() };
  $('askYes').onclick = function () { askOff(); close() };
  $('overlay').addEventListener('click', function (e) { if (e.target === this) tryClose() });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('overlay').classList.contains('open')) tryClose() });
  $('modal').addEventListener('touchstart', function (e) { startX = e.touches[0].clientX }, { passive: true });
  $('modal').addEventListener('touchend', function (e) { if (step === 4 && startX !== null && e.changedTouches[0].clientX - startX > 80) close() });

  $('photos').addEventListener('change', function () {
    $('thumbs').textContent = '';
    Array.from(this.files).forEach(function (f) { var i = new Image(); i.alt = f.name; i.onload = function () { URL.revokeObjectURL(i.src) }; i.src = URL.createObjectURL(f); $('thumbs').appendChild(i) });
  });

  function finish(title, text) { $('doneTitle').textContent = title; $('doneText').textContent = text; go(4) }

  /* Hidden field: people never see or fill it, spam bots do (the CRM quietly ignores those). */
  var trap = el('input'); trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true'); trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  $('form').appendChild(trap);

  /* Remember ?offer=CODE and Google Ads ?utm_ tags from the link the customer arrived on. */
  var KEEP = ['offer', 'utm_source', 'utm_campaign'];
  function remembered(k) { try { return sessionStorage.getItem('holden_' + k) || '' } catch (e) { return '' } }
  try { var qs = new URLSearchParams(location.search); KEEP.forEach(function (k) { if (qs.get(k)) sessionStorage.setItem('holden_' + k, qs.get(k)) }) } catch (e) {}

  /* 1) Send to the Holden CRM: the office's phones get a notification right away. */
  function sendToCrm(data, photoCount) {
    if (!H.crm || !H.crm.url || !window.fetch) return Promise.reject(new Error('CRM off'));
    var slugs = [], offer = '';
    cart.forEach(function (x) { if (x.s.crm && slugs.indexOf(x.s.crm) < 0) slugs.push(x.s.crm); if (!offer && x.s.offer) offer = x.s.offer });
    var body = {
      first_name: data.first_name, last_name: data.last_name, phone: data.phone, email: data.email,
      street: data.address, city: data.city, state: data.state, zip: data.zip, additional_info: data.notes,
      services: slugs,
      items: cart.map(function (x) { return { category: x.c.name, name: x.s.name, price: x.s.price } }),
      listed_total: total(), photo_count: photoCount,
      offer_code: offer || remembered('offer') || undefined,
      utm_source: remembered('utm_source') || undefined, utm_campaign: remembered('utm_campaign') || undefined,
      website: trap.value
    };
    var ctrl = window.AbortController ? new AbortController() : null, timer = ctrl && setTimeout(function () { ctrl.abort() }, 12000);
    return fetch(H.crm.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer);
        return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) { j.status = r.status; throw j } return j });
      }, function (err) { clearTimeout(timer); throw err });
  }

  /* 2) Email: copy to the owner when the CRM worked, or the backup when it didn't. */
  function emailReady() { var k = H.emailjs; return !!(window.emailjs && k.publicKey && k.serviceId && k.templateId) }
  function sendEmail(data) { var k = H.emailjs; return emailjs.send(k.serviceId, k.templateId, data, { publicKey: k.publicKey }) }
  function emailFallback(data, photoNote) {
    if (emailReady()) {
      return sendEmail(data)
        .then(function () { finish('Request sent!', "We'll contact you to confirm your appointment." + photoNote) })
        .catch(function () { $('error').textContent = 'Your request did not send. Please try again or call ' + H.phone + '.' });
    }
    var body = Object.keys(data).map(function (n) { return n.replace('_', ' ') + ': ' + data[n] }).join('\n');
    location.href = 'mailto:' + H.email + '?subject=' + encodeURIComponent('Service request') + '&body=' + encodeURIComponent(body);
    finish('One more step', 'Press send in your email app to submit the request. If no email opened, call ' + H.phone + '.' + photoNote);
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); $('error').textContent = '';
    if (!cart.length) { go(1); return }
    var data = {}; new FormData(this).forEach(function (v, k) { if (k !== 'website') data[k] = v });
    data.services = cart.map(function (x) { return x.c.name + ': ' + x.s.name + ' (' + H.priceText(x.s) + ')' }).join(', ');
    data.total = '$' + total() + (quoted() ? ' plus items to be quoted' : '');
    var photoCount = $('photos').files.length;
    var photoNote = photoCount ? ' Please text your photos to ' + H.phone + '.' : '';
    $('submit').disabled = true;
    sendToCrm(data, photoCount)
      .then(function () {
        finish('Request sent!', "We'll contact you to confirm your appointment." + photoNote);
        if (emailReady()) sendEmail(data).catch(function () {});   // optional email copy; the booking is already saved
      })
      .catch(function (err) {
        if (err && err.missing) {   // the CRM says a field is empty: let the customer fix it
          $('error').textContent = 'Please fill in: ' + err.missing.map(function (f) { return f === 'street' ? 'street address' : f.replace('_', ' ') }).join(', ') + '.';
          return;
        }
        return emailFallback(data, photoNote);   // CRM unreachable: never lose the booking
      })
      .then(function () { $('submit').disabled = false });
  });

  var nav = $('siteNav'), toggle = $('navToggle');
  function menu(show) { nav.classList.toggle('open', show); toggle.setAttribute('aria-expanded', show); toggle.innerHTML = show ? '&times;' : '&#9776;' }
  toggle.onclick = function () { menu(!nav.classList.contains('open')) };
  nav.addEventListener('click', function (e) { if (e.target.closest('a,button')) menu(false) });

  function hideBadge() { document.querySelectorAll('[data-netlify-badge],.netlify-badge').forEach(function (x) { x.style.display = 'none' }) }
  hideBadge(); setTimeout(hideBadge, 1500);
})();
