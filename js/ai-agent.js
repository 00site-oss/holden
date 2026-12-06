/* Anna – Holden virtual assistant. Guided answers built from the website; prices come from js/data.js */
(function () {
  'use strict';
  var H = window.HOLDEN;
  if (!H) return;
  var panel, log, quick, input;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
  function scrollTo(node) { log.scrollTop = node.offsetTop - log.offsetTop - 8 }
  function say(html) { var d = el('div', 'holden-ai-msg bot'); d.innerHTML = html; log.appendChild(d); return d }
  function link(href, text) { return '<a href="' + href + '">' + text + '</a>' }
  function call() { return link(H.tel, H.phone) }
  function actions(list) {
    var box = el('div', 'holden-ai-actions');
    list.forEach(function (a) {
      var b = el(a.href ? 'a' : 'button', a.main ? 'main' : '', a.label);
      if (a.href) b.href = a.href; else { b.type = 'button'; if (a.bk !== undefined) b.setAttribute('data-bk', a.bk); else b.onclick = a.run }
      box.appendChild(b);
    });
    log.appendChild(box);
  }
  function book(key) {
    if (window.HoldenBooking) window.HoldenBooking.open(key);
    else location.href = 'contact.html';
  }
  function bookBtn(key, label) { return { label: label || 'Schedule Service', main: true, bk: key || '', run: function () { book(key) } } }
  var callBtn = { label: 'Call ' + H.phone, href: H.tel };
  var textBtn = { label: 'Send a Text', href: H.sms };
  function cat(key) { return H.categories.filter(function (c) { return c.key === key })[0] }

  /* the picture menu appears once per chat; later asks get a small pill row (or nothing) */
  function cards(pills) {
    if (log.querySelector('.holden-ai-cards')) {
      if (!pills) return;
      var pr = el('div', 'holden-ai-actions');
      H.categories.forEach(function (c) { var b = el('button', '', c.name); b.type = 'button'; b.setAttribute('data-cat', c.key); pr.appendChild(b); });
      log.appendChild(pr); return;
    }
    var row = el('div', 'holden-ai-cards');
    H.categories.forEach(function (c) {
      var b = el('button'); b.type = 'button'; b.setAttribute('data-cat', c.key);
      var i = el('img'); i.src = c.image.replace('images/', 'images/chat-'); i.alt = ''; b.appendChild(i); b.appendChild(el('span', '', c.name));
      row.appendChild(b);
    });
    log.appendChild(row);
  }
  function showPrices(key) {
    var c = cat(key);
    var html = '<img class="holden-ai-pic" src="' + c.image + '" alt=""><strong>' + c.name + '</strong><ul>';
    c.services.forEach(function (s) {
      html += '<li><span>' + s.name + '</span><b>' + (s.was ? '<s>$' + s.was + '</s> ' : '') + H.priceText(s) + '</b></li>';
    });
    say(html + '</ul>' + link(c.page, 'Read more on this page'));
    actions([bookBtn(key, 'Book ' + (key === 'plan' ? 'an Offer' : c.name)), callBtn]);
  }

  var topics = {
    prices: function () { say('Pick a system to see its prices. Repairs, parts and new equipment are priced separately, and we tell you the price before work starts.'); cards(true) },
    offers: function () {
      say('<strong>Current offers</strong><ul><li><span>On-site estimate (no obligation)</span><b>Free</b></li><li><span>Tune-up &amp; maintenance</span><b>$89</b></li><li><span>Diagnostic</span><b>$89</b></li><li><span>One-year service plan (2 visits)</span><b>$165</b></li><li><span>Repair credit with new system install</span><b>Up to $500</b></li></ul><strong>Limited time:</strong> A/C, furnace &amp; heat pump professional maintenance <b>$89</b> (regularly $179).<br>Mention the offer when you call or book. ' + link('offers.html', 'See offers page'));
      actions([bookBtn('plan', 'Claim an Offer'), callBtn]);
    },
    services: function () {
      say('<strong>What we do</strong><br>• ' + link('furnace-repair.html', 'Furnace repair &amp; service') + '<br>• ' + link('ac-repair.html', 'Air conditioning repair') + '<br>• ' + link('heat-pump-repair.html', 'Heat pump service') + '<br>• ' + link('mini-splits.html', 'Mini splits') + '<br>• New system installation<br>• Seasonal tune-ups<br>• ' + link('heating-cooling.html#air-quality', 'Indoor air quality') + '<br>• ' + link('commercial-hvac.html', 'Commercial HVAC') + '<br>We also provide plumbing and electrical services. ' + link('services.html', 'All services'));
      cards();
    },
    furnace: function () { say('No heat, blower not running, or a burning smell? We find the actual fault (pressure switch, inducer, condensate drain, ignition) and tell you the price before we start. We service all major gas and high-efficiency furnaces. If something smells like it is burning, turn the system off.'); showPrices('furnace') },
    ac: function () { say("Warm air, ice on the coil, or a unit that won't start? We diagnose it on the first visit and give you a fixed price before any work. All major brands."); showPrices('ac') },
    heatpump: function () { say('Inverter heat pumps throw error codes for a reason. We read them, test the system and fix the cause, not just reset the fault. All major brands.'); showPrices('heatpump') },
    minisplit: function () { say('Ductless mini splits heat and cool a room or a whole home without ductwork. We handle diagnostics, tune-ups and new installs, all major brands. ' + link('mini-splits.html', 'Mini splits page')); showPrices('minisplit') },
    commercial: function () { showPrices('commercial') },
    air: function () { say('We offer whole-home air filtration, purification and humidity control for healthier indoor air.'); showPrices('air') },
    tuneup: function () { say('Seasonal tune-ups improve efficiency, extend equipment life and reduce the chance of mid-season breakdowns.'); showPrices('plan') },
    install: function () { say('We handle load calculation, equipment selection and installation of high-efficiency furnaces, air conditioners and heat pumps. The on-site estimate is <b>free</b>, and there is up to a <b>$500 repair credit</b> with a new system install. Which system?'); cards(true) },
    noheat: function () { say('Sorry you are without heat. Do you have a furnace or a heat pump? A diagnostic is <b>$89</b>. For the fastest help, call ' + call() + '.'); actions([bookBtn('furnace', 'Furnace'), bookBtn('heatpump', 'Heat Pump'), callBtn]) },
    gas: function () { say('<strong>Safety first.</strong> If you smell gas or a carbon monoxide alarm is sounding, leave the home now. Do not use switches or flames. From outside, call <a href="tel:911">911</a> or your gas utility. Call us after you are safe.') },
    hours: function () { say('<strong>Hours</strong><br>' + H.hours.join('<br>') + '<br>Same-day appointments are available in most of our service areas.'); actions([bookBtn(), callBtn]) },
    areas: function () {
      var s = '';
      Object.keys(H.areas).forEach(function (k) { s += '<strong>' + k + '</strong><br>' + H.areas[k].join(', ') + '<br><br>' });
      say(s + "Don't see your city? Call " + call() + ' and we may still be able to help. ' + link('service-areas.html', 'Service areas page'));
    },
    financing: function () { say('Flexible financing is available, with options on qualifying installations.'); actions([{ label: 'Ask About Financing', main: true, href: 'contact.html' }, callBtn]) },
    guarantee: function () { say('<strong>The Holden Standard</strong><br>✓ ' + H.guarantees.join('<br>✓ ') + '<br><br>We protect your floors, clean up, and give honest recommendations with no high-pressure sales.') },
    license: function () { say('Holden is licensed, bonded and insured: <b>' + H.license + '</b>.') },
    about: function () { say('Holden Heating and Cooling was built by people who believe skilled trades create better homes and stronger communities. We serve the Portland metro and mid-Willamette Valley with heating, cooling, plumbing and electrical services. ' + link('about.html', 'About our team')) },
    trades: function () { say('Yes, we provide plumbing and electrical services too. Call ' + call() + ' to discuss your job.'); actions([callBtn, textBtn]) },
    contact: function () { say('Call or text ' + call() + '<br>Email ' + link('mailto:' + H.email, H.email) + '<br>' + link('contact.html', 'Contact page')); actions([bookBtn(), callBtn, textBtn]) },
    schedule: function () { say('Happy to help you schedule. Tap the button when you are ready: choose your system, pick a service, then add your details.'); actions([bookBtn(null, 'Schedule Service'), callBtn]) }
  };

  /* first match wins */
  var intents = [
    ['gas', /smell.*gas|gas (smell|leak)|carbon monoxide|\bco (alarm|detector)/],
    ['noheat', /no heat|not heating|cold house|house is cold|won'?t heat/],
    ['minisplit', /mini ?-?split|ductless/],
    ['heatpump', /heat ?pump/],
    ['furnace', /furnace|heater|boiler|burning smell|pilot|ignit/],
    ['commercial', /commercial|business|office/],
    ['ac', /\ba\/?c\b|air ?condition|not cooling|warm air|no cool|frozen|\bice\b/],
    ['air', /air quality|filter|filtration|purif|humid|allerg|dust/],
    ['financing', /financ|payment|monthly|loan|credit card/],
    ['offers', /offer|special|deal|discount|coupon|promo/],
    ['tuneup', /tune|maintenance|service plan|annual/],
    ['install', /install|replace|new (system|unit)|estimate|quote/],
    ['prices', /price|cost|how much|fee|rate|charge|diagnos/],
    ['schedule', /book|schedul|appointment|come out|technician/],
    ['hours', /hour|open|weekend|saturday|sunday|today|same.?day|emergency|when/],
    ['areas', /area|where|location|serve|city|zip|near/],
    ['guarantee', /guarantee|warranty|standard/],
    ['license', /licen[sc]|ccb|insured|bonded/],
    ['trades', /plumb|electric/],
    ['about', /about|who are|company|team|\bbot\b|robot|human/],
    ['contact', /contact|phone|call|email|text|number|speak|talk/],
    ['services', /service|repair|help|broke|duct/]
  ];

  function reply(text) {
    var q = text.toLowerCase().replace(/’/g, "'");
    var hit = intents.filter(function (i) { return i[1].test(q) })[0];
    var city = [].concat.apply([], Object.keys(H.areas).map(function (k) { return H.areas[k] }))
      .filter(function (c) { return q.indexOf(c.toLowerCase().replace('.', '')) > -1 || q.indexOf(c.toLowerCase()) > -1 })[0];
    if (city && (!hit || hit[0] === 'areas' || hit[0] === 'services')) { say('Yes, we serve <b>' + city + '</b>.'); actions([bookBtn(), callBtn]); return }
    /* price questions about one system go straight to its price list */
    if (hit && /price|cost|how much|tune/.test(q) && cat(hit[0])) { showPrices(hit[0]); return }
    if (hit) { topics[hit[0]](); return }
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q)) { say('Hello! What can I help you with?'); cards(); return }
    if (/thank/.test(q)) { say("You're welcome!"); return }
    say("I'm not sure about that one. Please call or text " + call() + ', or pick a topic below.');
    actions([callBtn, textBtn, bookBtn()]);
  }

  /* shows the customer's message, answers, and scrolls to the start of the answer */
  function ask(label, run) {
    var mine = el('div', 'holden-ai-msg user', label);
    log.appendChild(mine); run(); scrollTo(mine);
  }

  var chat = [], busy = false;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function rich(s) {
    return esc(s).replace(/(\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4})/g, function (m) { return '<a href="tel:+1' + m.replace(/\D/g, '') + '">' + m + '</a>'; })
      .replace(/([\w.+-]+@callholden\.com)/g, '<a href="mailto:$1">$1</a>').replace(/\n+/g, '<br>');
  }
  function typing(on) {
    var old = log.querySelector('.holden-ai-typing'); if (old) old.remove();
    if (on) { var d = el('div', 'holden-ai-msg bot holden-ai-typing'); d.innerHTML = '<span></span><span></span><span></span>'; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  }
  var keyOf = { ac: 1, furnace: 1, heatpump: 1, minisplit: 1, commercial: 1, air: 1, plan: 1 };
  function aiAsk(text) {
    chat.push({ role: 'user', content: text }); busy = true; typing(true);
    var t0 = Date.now(), ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 25000);
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: chat.slice(-16) }), signal: ctl.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d.reply) throw new Error('empty');
        var acts = [], txt = d.reply.replace(/\[\[(book|call|text)(?::(\w+))?\]\]/gi, function (_, k, v) { acts.push([k.toLowerCase(), v]); return ''; }).trim();
        setTimeout(function () {
          typing(false); busy = false;
          chat.push({ role: 'assistant', content: txt });
          var m = say(rich(txt));
          var list = [];
          acts.slice(0, 2).forEach(function (a) {
            if (a[0] === 'book') list.push(bookBtn(keyOf[a[1]] ? a[1] : null, a[1] && cat(a[1]) ? 'Book ' + cat(a[1]).name : 'Schedule Service'));
            else if (a[0] === 'call') list.push(callBtn); else list.push(textBtn);
          });
          if (list.length) actions(list);
          scrollTo(m);
        }, Math.max(0, 650 - (Date.now() - t0)));
      })
      .catch(function () { typing(false); busy = false; chat.pop(); reply(text); })
      .then(function () { clearTimeout(to); });
  }

  function createWidget() {
    var toggle = el('button', 'holden-ai-toggle'); toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Open Holden assistant');
    toggle.innerHTML = '<img src="logo-circle.png" alt=""><span class="holden-ai-toggle-text">Lets<br>Chat</span>';
    panel = el('div', 'holden-ai-panel');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Holden assistant');
    panel.innerHTML = '<div class="holden-ai-header"><div class="holden-ai-avatar"><img src="logo-circle.png" alt=""><i></i></div><div class="holden-ai-who"><h4>Anna</h4><p>Holden · Online now</p></div><button type="button" class="holden-ai-leavebtn">Leave chat</button><button type="button" class="holden-ai-close" aria-label="Minimize chat">&times;</button></div><div class="holden-ai-messages" aria-live="polite"></div><div class="holden-ai-quick"></div><div class="holden-ai-input-area"><input type="text" aria-label="Message Anna" placeholder="Text Anna…" autocomplete="off" maxlength="500"><button type="button" class="holden-ai-send" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 20 4l-6.5 16-2.8-6.7z" fill="currentColor"/></svg></button></div><div class="holden-ai-leave" hidden><div><strong>Leave this chat?</strong><p>Your conversation will be cleared.</p><div class="holden-ai-actions"><button type="button" class="main" data-leave>Leave chat</button><button type="button" data-stay>Stay</button></div></div></div>';
    document.body.appendChild(toggle); document.body.appendChild(panel);
    log = panel.querySelector('.holden-ai-messages'); quick = panel.querySelector('.holden-ai-quick'); input = panel.querySelector('input');

    [['Schedule Service', 'schedule'], ['Prices', 'prices'], ['Offers', 'offers'], ['Services', 'services'], ['Hours', 'hours'], ['Service Areas', 'areas'], ['Financing', 'financing'], ['Guarantee', 'guarantee'], ['Contact', 'contact']].forEach(function (x) {
      var b = el('button', '', x[0]); b.type = 'button';
      b.onclick = function () { ask(x[0], topics[x[1]]); if (x[1] === 'schedule') book(); };
      quick.appendChild(b);
    });

    /* the page behind never scrolls while the chat is open */
    var lockY = 0, startY = 0;
    function lock(on) {
      var b = document.body;
      if (on) { lockY = window.scrollY; b.style.position = 'fixed'; b.style.top = -lockY + 'px'; b.style.width = '100%'; }
      else if (b.style.position === 'fixed') { b.style.position = ''; b.style.top = ''; b.style.width = ''; window.scrollTo({ top: lockY, behavior: 'instant' }); }
    }
    function room(target, dy) {
      for (var n = target; n && n !== panel; n = n.parentNode) {
        if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) {
          if (dy < 0 && n.scrollTop > 0) return true;
          if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
        }
      }
      return false;
    }
    panel.addEventListener('wheel', function (e) { if (e.deltaY && !room(e.target, e.deltaY)) e.preventDefault(); }, { passive: false });
    panel.addEventListener('touchstart', function (e) { startY = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchmove', function (e) {
      var dy = startY - e.touches[0].clientY;
      if (Math.abs(dy) > 0 && !room(e.target, dy)) e.preventDefault();
    }, { passive: false });
    new MutationObserver(function () { lock(panel.classList.contains('open')); }).observe(panel, { attributes: true, attributeFilter: ['class'] });

    /* ---- keep the chat when the customer moves to another page ---- */
    var KEY = 'holdenChat', TTL = 6 * 3600 * 1000, saveTimer;
    function save(extra) {
      try {
        if (!log.children.length) { localStorage.removeItem(KEY); return; }
        var c = log.cloneNode(true); var ty = c.querySelector('.holden-ai-typing'); if (ty) ty.remove();
        localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), html: c.innerHTML, chat: chat, open: panel.classList.contains('open'), top: log.scrollTop }));
      } catch (e) {}
    }
    function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 150); }
    new MutationObserver(saveSoon).observe(log, { childList: true, subtree: true });
    new MutationObserver(saveSoon).observe(panel, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pagehide', save);
    log.addEventListener('scroll', saveSoon, { passive: true });
    log.addEventListener('click', function (e) {
      var bk = e.target.closest('[data-bk]'), ct = e.target.closest('[data-cat]');
      if (bk) book(bk.getAttribute('data-bk') || undefined);
      else if (ct) { var k = ct.getAttribute('data-cat'); ask(cat(k).name, function () { showPrices(k); }); }
    });

    var leave = panel.querySelector('.holden-ai-leave');
    function openChat() {
      panel.classList.add('open'); toggle.classList.add('hidden');
      if (!log.children.length) {
        say("Hi, I'm Anna, Holden's assistant. Ask me anything, or pick your system below to see prices and book.");
        cards();
      }
      setTimeout(function () { input.focus({ preventScroll: true }); }, 250);
    }
    function minimize() { leave.hidden = true; panel.classList.remove('open'); toggle.classList.remove('hidden'); toggle.focus({ preventScroll: true }); }
    function reset() { log.textContent = ''; chat = []; busy = false; input.value = ''; leave.hidden = true; try { localStorage.removeItem(KEY); } catch (e) {} }
    toggle.onclick = openChat;
    panel.querySelector('.holden-ai-close').onclick = minimize;
    panel.querySelector('.holden-ai-leavebtn').onclick = function () { leave.hidden = false; };
    leave.querySelector('[data-stay]').onclick = function () { leave.hidden = true; input.focus({ preventScroll: true }); };
    leave.querySelector('[data-leave]').onclick = function () { reset(); minimize(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) minimize(); });
    window.HoldenChat = { open: openChat, close: minimize };
    function send() {
      var txt = input.value.trim(); if (!txt || busy) return; input.value = '';
      ask(txt, function () { aiAsk(txt); });
    }
    panel.querySelector('.holden-ai-send').onclick = send;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });

    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && Date.now() - s.t < TTL && s.html) {
        log.classList.add('restoring'); log.innerHTML = s.html; chat = s.chat || [];
        if (s.open) { panel.classList.add('open'); toggle.classList.add('hidden'); }
        log.scrollTop = s.top || log.scrollHeight;
        setTimeout(function () { log.classList.remove('restoring'); }, 400);
        var last = chat[chat.length - 1];
        if (last && last.role === 'user') { chat.pop(); aiAsk(last.content); }
      } else localStorage.removeItem(KEY);
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createWidget);
  else createWidget();
})();
