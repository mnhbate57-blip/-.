/* Date invitation page. /d/<12 hex>: the guest picks day, time and food. /d/<32 hex>: the sender sees the answer. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var id = location.pathname.split('/').pop();
  var isOwner = /^[a-f0-9]{32}$/.test(id);
  var DAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
  var TIMES = ['19:00', '20:30', '22:00'];
  var ITEMS = ['🍣 Суши', '🍝 Паста', '🍕 Пицца', '🥟 Бууз', '🥩 Шарсан мах', '☕ Кофе', '🧋 Бабл ти', '🍰 Амттан', '🍵 Цай', '🎬 Кино', '🚶 Алхах'];

  var st = document.createElement('style');
  st.textContent = '.wrap{position:relative;z-index:1}' +
    '.dt-card{gap:14px;background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:26px 22px;max-width:480px;margin:0 auto;box-shadow:0 18px 50px rgba(60,20,40,.18);position:relative}' +
    '.dt-hero{font-size:3.2rem;line-height:1;animation:dtBob 2.6s ease-in-out infinite}' +
    '@keyframes dtBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(4deg)}}' +
    '@media (prefers-reduced-motion:reduce){.dt-hero{animation:none}}' +
    '.dt-card h2{font-size:1.5rem;margin:0;text-wrap:balance}' +
    '.dt-pair{font-size:.95rem;color:var(--muted);margin:0}' +
    '.dt-card .dt-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
    '.dt-card input[type=date],.dt-card input[type=time]{font:inherit;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--fg);width:100%;max-width:280px;box-sizing:border-box}' +
    '.dt-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}' +
    '.dt-chip{font:inherit;font-size:1rem;color:var(--fg);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:10px 16px;cursor:pointer}' +
    '.dt-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-fg)}' +
    '.dt-sum{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:6px}' +
    '.dt-sum b{font-size:1.2rem}' +
    '.dt-link{display:flex;gap:8px;flex-wrap:wrap}.dt-link input{flex:1;min-width:180px;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--fg)}' +
    '.dt-conf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}' +
    '.dt-conf i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;animation:dtFall linear forwards}' +
    '@keyframes dtFall{to{transform:translateY(105vh) rotate(540deg);opacity:.9}}';
  document.head.appendChild(st);

  var bg = window.FX ? FX.bg() : null;
  if (window.FX) { FX.button(); FX.music(); }
  function snd(n) { if (window.FX) FX.play(n); }
  function note(i) { if (window.FX) FX.note(i); }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear() { app.textContent = ''; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function niceDate(iso) { var d = new Date(iso + 'T00:00:00Z'); return iso + ' (' + DAYS[d.getUTCDay()] + ')'; }
  function api(method, url, body) {
    return fetch(url, { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, body: j }; }); });
  }
  function button(text, cls, fn) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function copy(text, note) {
    function done() { note.textContent = 'Хуулагдлаа.'; }
    function fallback() { note.textContent = 'Хуулж чадсангүй. Гараар сонгож хуулна уу.'; }
    try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  }
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = el('div', 'dt-conf'), cols = ['#f0668f', '#f2b134', '#6ec1e4', '#8f6fc7', '#3aa07d'];
    for (var i = 0; i < 46; i++) {
      var p = el('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDuration = (2.4 + Math.random() * 2.2) + 's'; p.style.animationDelay = (Math.random() * 0.8) + 's';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 6000);
  }
  function extras(r) { return (r.todo || []).concat(r.items || []).join(' • '); }
  function ics(d, r) {
    var s = r.date.replace(/-/g, '') + 'T' + r.time.replace(':', '') + '00';
    var end = new Date(r.date + 'T' + r.time + ':00'); end.setHours(end.getHours() + 2);
    var e = end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + 'T' + pad(end.getHours()) + pad(end.getMinutes()) + '00';
    var esc = function (t) { return String(t).replace(/[\;,]/g, '\\$&').replace(/\n/g, '\\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Setgeliin shuudan//MN', 'BEGIN:VEVENT', 'UID:' + id + '@setgeliin-shuudan',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''), 'DTSTART:' + s, 'DTEND:' + e,
      'SUMMARY:' + esc('Болзоо: ' + d.from + ' ♥ ' + d.to), 'LOCATION:' + esc(r.place || ''), 'DESCRIPTION:' + esc(extras(r)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function gcal(d, r) {
    var start = new Date(r.date + 'T' + r.time + ':00'), end = new Date(start.getTime() + 2 * 3600 * 1000);
    var f = function (x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00'; };
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Болзоо: ' + d.from + ' ♥ ' + d.to) +
      '&dates=' + f(start) + '/' + f(end) + '&location=' + encodeURIComponent(r.place || '') + '&details=' + encodeURIComponent(extras(r));
  }
  function summaryText(d, r) {
    return 'Болзоо товлогдлоо ❤\n' + niceDate(r.date) + ' · ' + r.time + (r.place ? '\n📍 ' + r.place : '') + (extras(r) ? '\n' + extras(r) : '') + '\n' + d.from + ' ♥ ' + d.to;
  }

  function result(d, r) {
    clear();
    if (bg) { bg.setTime(r.time); bg.setItems(r.items); bg.burst(); }
    snd('success');
    app.appendChild(el('div', 'dt-hero', '🥂'));
    app.appendChild(el('h2', '', isOwner ? d.to + ' хариу өглөө ❤' : 'Болзоо товлогдлоо ❤'));
    var sum = el('div', 'dt-sum');
    sum.appendChild(el('b', '', niceDate(r.date) + ' · ' + r.time));
    if (r.place) sum.appendChild(el('span', '', '📍 ' + r.place));
    if (extras(r)) sum.appendChild(el('span', '', extras(r)));
    sum.appendChild(el('span', 'note', d.from + ' ♥ ' + d.to));
    app.appendChild(sum);
    var note = el('div', 'status', isOwner ? '' : 'Хариу илгээгчид очлоо.');
    note.setAttribute('role', 'status');
    var row = el('div', 'dt-row');
    var gl = el('a', 'btn', 'Google календарьт нэмэх');
    gl.href = gcal(d, r); gl.target = '_blank'; gl.rel = 'noopener noreferrer';
    row.appendChild(gl);
    var ic = el('a', 'btn ghost', 'Утасны календарь (.ics)');
    ic.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(d, r)); ic.download = 'bolzoo.ics';
    row.appendChild(ic);
    row.appendChild(button('Хуулах', 'ghost', function () { copy(summaryText(d, r), note); }));
    if (navigator.share) row.appendChild(button('Хуваалцах', 'ghost', function () { navigator.share({ text: summaryText(d, r) }).catch(function () {}); }));
    app.appendChild(row); app.appendChild(note);
    if (!isOwner) app.appendChild(el('p', 'note', 'Хэрэв өөрчлөх бол илгээгчтэйгээ ярилцана уу.'));
    confetti();
  }

  /* ---- guest steps ---- */
  function guest(d) {
    var pick = { date: '', time: '', place: '', todo: [], items: [] };
    var flow = [], at = 0;
    function go(n) { at = n; flow[n](); }
    function head(title, emoji) { clear(); app.appendChild(el('div', 'dt-hero', emoji || '💌')); app.appendChild(el('p', 'dt-pair', d.from + ' ♥ ' + d.to)); app.appendChild(el('h2', '', title)); }
    function nav(nextText, next, status) {
      var row = el('div', 'dt-row');
      if (at > 0) row.appendChild(button('← Буцах', 'ghost', function () { go(at - 1); }));
      row.appendChild(button(nextText, '', function () { snd('next'); next(); }));
      app.appendChild(status); app.appendChild(row);
    }
    function statusEl() { var s = el('div', 'status'); s.setAttribute('role', 'status'); return s; }
    function bad(s, t) { s.textContent = t; s.className = 'status bad'; }
    // A row of chips. single: one choice; otherwise several.
    function chipsFor(list, single, get, set) {
      var box = el('div', 'dt-chips'), btns = [];
      list.forEach(function (it, n) {
        var b = el('button', 'dt-chip', it); b.type = 'button'; b.setAttribute('aria-pressed', get(it) ? 'true' : 'false');
        b.addEventListener('click', function () {
          set(it);
          if (single) btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          else b.setAttribute('aria-pressed', get(it) ? 'true' : 'false');
          note(n);
        });
        btns.push(b); box.appendChild(b);
      });
      return box;
    }

    function intro() {
      head('Болзооны санал');
      app.appendChild(el('p', '', d.note));
      nav('Үргэлжлүүлэх', function () { go(1); }, statusEl());
    }
    function stepDate() {
      head('Хэзээ завтай вэ?', '📅');
      var inp = el('input'); inp.type = 'date'; inp.min = today(); inp.value = pick.date; inp.setAttribute('aria-label', 'Болзох өдөр'); inp.addEventListener('change', function () { snd('pick'); });
      var w = el('div', 'dt-row'); w.appendChild(inp); app.appendChild(w);
      var s = statusEl();
      nav('Үргэлжлүүлэх', function () {
        if (!inp.value) return bad(s, 'Өдрөө сонгоно уу.');
        pick.date = inp.value; go(at + 1);
      }, s);
    }
    function stepTime() {
      head('Хэдэн цагт уулзах вэ?', '🕖');
      if (bg) bg.setTime(pick.time);
      var chips = el('div', 'dt-chips'), other = el('input'), btns = [];
      other.type = 'time'; other.setAttribute('aria-label', 'Өөр цаг'); other.value = TIMES.indexOf(pick.time) < 0 ? pick.time : '';
      TIMES.forEach(function (t) {
        var b = el('button', 'dt-chip', t); b.type = 'button'; b.setAttribute('aria-pressed', pick.time === t ? 'true' : 'false');
        b.addEventListener('click', function () { pick.time = t; other.value = ''; if (bg) bg.setTime(t); note(TIMES.indexOf(t) * 2); btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
        btns.push(b); chips.appendChild(b);
      });
      other.addEventListener('input', function () { pick.time = other.value; if (bg) bg.setTime(other.value); btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); });
      app.appendChild(chips);
      app.appendChild(el('span', 'note', 'Эсвэл өөр цаг (цаг, минутаар)'));
      var w = el('div', 'dt-row'); w.appendChild(other); app.appendChild(w);
      var s = statusEl();
      nav('Үргэлжлүүлэх', function () {
        if (!pick.time) return bad(s, 'Цагаа сонгоно уу.');
        go(at + 1);
      }, s);
    }
    function stepPlace() {
      head('Хаана уулзах вэ?', '📍');
      app.appendChild(chipsFor(d.places, true, function (it) { return pick.place === it; }, function (it) { pick.place = it; }));
      var s = statusEl();
      nav('Үргэлжлүүлэх', function () {
        if (!pick.place) return bad(s, 'Газраа сонгоно уу.');
        go(at + 1);
      }, s);
    }
    function stepTodo() {
      head('Юу хийх вэ?', '🎯');
      app.appendChild(el('span', 'note', 'Хэд ч сонгож болно'));
      app.appendChild(chipsFor(d.activities, false, function (it) { return pick.todo.indexOf(it) >= 0; }, function (it) {
        var i = pick.todo.indexOf(it);
        if (i >= 0) pick.todo.splice(i, 1); else if (pick.todo.length < 8) pick.todo.push(it);
      }));
      nav('Үргэлжлүүлэх', function () { go(at + 1); }, statusEl());
    }
    function stepItems() {
      head('Юу идэж, уух вэ?', '🍽️');
      if (bg) bg.setItems(pick.items);
      var chips = el('div', 'dt-chips');
      ITEMS.forEach(function (it) {
        var b = el('button', 'dt-chip', it); b.type = 'button'; b.setAttribute('aria-pressed', pick.items.indexOf(it) >= 0 ? 'true' : 'false');
        b.addEventListener('click', function () {
          var i = pick.items.indexOf(it);
          if (i >= 0) pick.items.splice(i, 1); else if (pick.items.length < 8) pick.items.push(it);
          b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
          note(ITEMS.indexOf(it)); if (bg) bg.setItems(pick.items);
        });
        chips.appendChild(b);
      });
      app.appendChild(chips);
      var s = statusEl(), busy = false;
      nav('Болзьё ✨', function () {
        if (busy) return; busy = true; s.textContent = 'Илгээж байна…'; s.className = 'status';
        api('POST', '/api/dates/' + id + '/reply', { date: pick.date, time: pick.time, place: pick.place, todo: pick.todo, items: pick.items }).then(function (r) {
          busy = false;
          if (r.ok) return result(d, r.body.reply);
          if (r.status === 409 && r.body.reply) return result(d, r.body.reply);
          bad(s, r.body.error || 'Илгээж чадсангүй.');
        }).catch(function () { busy = false; bad(s, 'Сервертэй холбогдож чадсангүй.'); });
      }, s);
    }
    // The place and activity steps appear only when the sender offered choices.
    flow = [intro, stepDate, stepTime];
    if (d.places && d.places.length) flow.push(stepPlace);
    if (d.activities && d.activities.length) flow.push(stepTodo);
    flow.push(stepItems);
    go(0);
  }

  /* ---- sender view ---- */
  function owner(d) {
    if (d.reply) return result(d, d.reply);
    clear();
    app.appendChild(el('p', 'dt-pair', d.from + ' ♥ ' + d.to));
    app.appendChild(el('h2', '', 'Хариу хүлээж байна'));
    app.appendChild(el('p', '', d.to + ' хараахан хариу өгөөгүй байна. Доорх холбоосыг түүнд илгээнэ үү.'));
    var link = location.origin + '/d/' + d.id;
    var row = el('div', 'dt-link'), inp = el('input'); inp.readOnly = true; inp.value = link; inp.setAttribute('aria-label', 'Илгээх холбоос');
    var note = el('div', 'status'); note.setAttribute('role', 'status');
    row.appendChild(inp); row.appendChild(button('Хуулах', '', function () { copy(link, note); }));
    app.appendChild(row);
    if (navigator.share) app.appendChild(button('Хуваалцах', 'ghost', function () { navigator.share({ title: 'Болзооны санал', url: link }).catch(function () {}); }));
    app.appendChild(note);
    app.appendChild(el('p', 'note', 'Хариу ирмэгц энд автоматаар гарна. Энэ хуудсыг хадгалаарай.'));
    var timer = setInterval(function () {
      api('GET', '/api/dates/owner/' + id).then(function (r) { if (r.ok && r.body.reply) { clearInterval(timer); owner(r.body); } }).catch(function () {});
    }, 15000);
  }

  api('GET', isOwner ? '/api/dates/owner/' + id : '/api/dates/' + id).then(function (r) {
    if (!r.ok) { clear(); app.appendChild(el('h2', '', 'Санал олдсонгүй')); app.appendChild(el('p', 'note', 'Холбоос буруу эсвэл устсан байна.')); return; }
    var d = r.body;
    if (isOwner) return owner(d);
    if (d.reply) return result(d, d.reply);
    guest(d);
  }).catch(function () { clear(); app.appendChild(el('p', 'note', 'Сервертэй холбогдож чадсангүй.')); });
})();
