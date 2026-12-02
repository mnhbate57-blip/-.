/* Home page: three tabs (write a card, get letters by link, propose a date) and the date-invitation form. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [data-tab]'));
  if (!tabs.length) return;
  var compose = ['view-compose', 'view-pay', 'view-done'];
  var panels = { card: compose, box: ['box-promo'], date: ['view-date'] };
  var lastCompose = 'view-compose', current = '';

  function visible(id) { var e = $(id); return e && !e.hidden; }
  function show(name, scroll) {
    if (!panels[name]) name = 'card';
    if (current === 'card') { for (var i = 0; i < compose.length; i++) if (visible(compose[i])) { lastCompose = compose[i]; break; } }
    current = name;
    ['view-compose', 'view-pay', 'view-done', 'box-promo', 'view-date'].forEach(function (id) { if ($(id)) $(id).hidden = true; });
    if (name === 'card') $(lastCompose).hidden = false; else $(panels[name][0]).hidden = false;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    if (name === 'date') loadMine();
    if (scroll) { var bar = document.querySelector('.tabs'); if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      var n = t.getAttribute('data-tab');
      try { history.replaceState(null, '', n === 'card' ? location.pathname : '#tab-' + n); } catch (e) {}
      show(n, false);
    });
    t.addEventListener('keydown', function (ev) {
      var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var nt = tabs[(i + d + tabs.length) % tabs.length]; nt.focus(); nt.click(); ev.preventDefault();
    });
  });
  function fromHash(scroll) {
    var h = location.hash;
    show(h === '#tab-box' ? 'box' : h === '#tab-date' ? 'date' : 'card', scroll);
  }
  window.addEventListener('hashchange', function () { fromHash(true); });
  fromHash(false);

  /* ---- date invitation form ---- */
  var KEY = 'ss_dates';
  function readMine() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveMine(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 8))); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function loadMine() {
    var box = $('date-mine'); if (!box) return;
    var mine = readMine().filter(function (m) { return /^[a-f0-9]{32}$/.test(m.k); });
    box.textContent = '';
    if (!mine.length) return;
    box.appendChild(el('span', 'legend', 'Миний илгээсэн саналууд'));
    mine.forEach(function (m) {
      var a = el('a', 'btn ghost', (m.to || 'Санал') + ' — шалгаж байна…');
      a.href = '/d/' + m.k; box.appendChild(a);
      fetch('/api/dates/owner/' + m.k, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d) { a.textContent = (m.to || 'Санал') + ' — олдсонгүй'; return; }
        a.textContent = d.to + (d.reply ? ' — хариу ирсэн ✓' : ' — хариу хүлээж байна');
        if (d.reply) a.className = 'btn';
      }).catch(function () { a.textContent = (m.to || 'Санал') + ' — харах'; });
    });
  }

  var form = $('date-form');
  if (!form) return;
  var busy = false;

  // Two extra fields: where to meet and what to do. The sender types the choices, the guest picks from them.
  var sty = document.createElement('style');
  sty.textContent = '.opt-chips{display:flex;flex-wrap:wrap;gap:6px}.opt-chips button{font:inherit;font-size:.88rem;color:var(--fg);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:6px 12px;cursor:pointer}';
  document.head.appendChild(sty);
  function optField(id, label, hint, holder, chips) {
    var f = el('div', 'field'), l = el('label', '', label); l.setAttribute('for', id);
    var ta = el('textarea'); ta.id = id; ta.rows = 3; ta.maxLength = 300; ta.placeholder = holder;
    f.appendChild(l); f.appendChild(ta); f.appendChild(el('span', 'note', hint));
    var box = el('div', 'opt-chips');
    chips.forEach(function (c) {
      var b = el('button', '', c); b.type = 'button';
      b.addEventListener('click', function () {
        var name = c.replace(/^\S+\s/, ''), lines = ta.value.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
        if (lines.indexOf(name) < 0 && lines.length < 8) lines.push(name);
        ta.value = lines.join('\n');
      });
      box.appendChild(b);
    });
    f.appendChild(box);
    return f;
  }
  var stEl = $('date-status');
  stEl.parentNode.insertBefore(optField('dt-places', 'Хаана болзох вэ? Сонголтоо бич (заавал биш)', 'Мөр бүрд нэг газар. Хүлээн авагч нэгийг нь сонгоно.', 'Кафе\nЦэцэрлэгт хүрээлэн\nКино театр',
    ['☕ Кафе', '🍽️ Ресторан', '🌳 Цэцэрлэгт хүрээлэн', '🎬 Кино театр', '🏞️ Байгаль', '🏠 Гэртээ']), stEl);
  stEl.parentNode.insertBefore(optField('dt-acts', 'Юу хийх вэ? Сонголтоо бич (заавал биш)', 'Мөр бүрд нэг үйл ажиллагаа. Хүлээн авагч хэд ч сонгож болно.', 'Кино үзэх\nАлхах\nТоглоом тоглох',
    ['🎬 Кино үзэх', '🚶 Алхах', '🎮 Тоглоом тоглох', '🎤 Караоке', '📸 Зураг авах', '🛍️ Дэлгүүр хэсэх']), stEl);
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var st = $('date-status');
    var to = $('dt-to').value.trim(), from = $('dt-from').value.trim(), note = $('dt-note').value.trim();
    if (!to) { st.textContent = 'Хэнд илгээхээ бичнэ үү.'; st.className = 'status bad'; return; }
    if (busy) return;
    busy = true; $('date-btn').disabled = true; st.textContent = 'Үүсгэж байна…'; st.className = 'status';
    fetch('/api/dates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: to, from: from, note: note, places: $('dt-places').value, activities: $('dt-acts').value }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (r) {
        if (!r.ok) { st.textContent = (r.body && r.body.error) || 'Алдаа гарлаа.'; st.className = 'status bad'; return; }
        var mine = readMine(); mine.unshift({ k: r.body.ownerKey, id: r.body.id, to: to }); saveMine(mine);
        st.textContent = ''; showResult(r.body, to);
      })
      .catch(function () { st.textContent = 'Сервертэй холбогдож чадсангүй.'; st.className = 'status bad'; })
      .then(function () { busy = false; $('date-btn').disabled = false; });
  });
  function showResult(b, to) {
    var out = $('date-result'), link = location.origin + '/d/' + b.id;
    out.textContent = ''; out.hidden = false;
    out.appendChild(el('b', '', 'Санал бэлэн боллоо ❤'));
    out.appendChild(el('span', 'note', to + '-д доорх холбоосыг илгээнэ үү. Тэр өдөр, цаг, газар, юу хийж идэж уухаа сонгоно.'));
    var row = el('div', 'linkbox'), inp = el('input'); inp.readOnly = true; inp.value = link; inp.setAttribute('aria-label', 'Илгээх холбоос');
    var note = el('div', 'status'); note.setAttribute('role', 'status');
    var cp = el('button', 'btn', 'Хуулах'); cp.type = 'button';
    cp.addEventListener('click', function () {
      try { navigator.clipboard.writeText(link).then(function () { note.textContent = 'Хуулагдлаа.'; }, function () { inp.select(); note.textContent = 'Гараар хуулна уу.'; }); } catch (e) { inp.select(); note.textContent = 'Гараар хуулна уу.'; }
    });
    row.appendChild(inp); row.appendChild(cp); out.appendChild(row);
    var acts = el('div', 'sent-actions');
    var text = 'Танд болзооны санал ирлээ ❤ ' + link;
    function copyLink() { try { navigator.clipboard.writeText(link); } catch (e) { inp.select(); } }
    // Opens an app by its own address; if the phone stays on this page, falls back to the website.
    function openApp(scheme, web, msg) {
      copyLink(); note.textContent = msg; note.className = 'status good';
      var t0 = Date.now();
      window.location.href = scheme;
      setTimeout(function () { if (!document.hidden && Date.now() - t0 < 2500) window.open(web, '_blank', 'noopener'); }, 1300);
    }
    if (navigator.share) {
      var sh = el('button', 'btn', 'Илгээх'); sh.type = 'button';
      sh.addEventListener('click', function () { navigator.share({ title: 'Болзооны санал', text: 'Танд болзооны санал ирлээ ❤', url: link }).catch(function () {}); });
      acts.appendChild(sh);
    }
    [
      ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link), null],
      ['Messenger', 'https://www.messenger.com/', function () { openApp('fb-messenger://share/?link=' + encodeURIComponent(link), 'https://www.messenger.com/', 'Холбоос хуулагдлаа. Messenger дээр чат руу буулгаж илгээнэ үү.'); }],
      ['Instagram', 'https://www.instagram.com/direct/inbox/', function () { openApp('instagram://app', 'https://www.instagram.com/direct/inbox/', 'Холбоос хуулагдлаа. Instagram дээр чат руу буулгаж илгээнэ үү.'); }],
      ['Viber', 'viber://forward?text=' + encodeURIComponent(text), null],
      ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent('Танд болзооны санал ирлээ ❤'), null],
      ['SMS', 'sms:?&body=' + encodeURIComponent(text), null]
    ].forEach(function (x) {
      var a = el('a', 'btn ghost', x[0]);
      a.href = x[1]; a.target = '_blank'; a.rel = 'noopener noreferrer';
      if (x[2]) a.addEventListener('click', function (ev) { ev.preventDefault(); x[2](); });
      acts.appendChild(a);
    });
    var own = el('a', 'btn ghost', 'Хариуг харах'); own.href = '/d/' + b.ownerKey; acts.appendChild(own);
    out.appendChild(acts); out.appendChild(note);
    out.appendChild(el('span', 'note', 'Хариуг харах холбоосыг хадгалсан. Энэ төхөөрөмж дээр «Болзооны санал» таб-аас дахин орж харна.'));
    loadMine();
  }
})();
