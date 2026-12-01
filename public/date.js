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
  st.textContent = '.dt-card{gap:16px}' +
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
  function ics(d, r) {
    var s = r.date.replace(/-/g, '') + 'T' + r.time.replace(':', '') + '00';
    var end = new Date(r.date + 'T' + r.time + ':00'); end.setHours(end.getHours() + 2);
    var e = end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + 'T' + pad(end.getHours()) + pad(end.getMinutes()) + '00';
    var esc = function (t) { return String(t).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Setgeliin shuudan//MN', 'BEGIN:VEVENT', 'UID:' + id + '@setgeliin-shuudan',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''), 'DTSTART:' + s, 'DTEND:' + e,
      'SUMMARY:' + esc('Болзоо: ' + d.from + ' ♥ ' + d.to), 'DESCRIPTION:' + esc(r.items.join(' • ')), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function summaryText(d, r) {
    return 'Болзоо товлогдлоо ❤\n' + niceDate(r.date) + ' · ' + r.time + (r.items.length ? '\n' + r.items.join(' • ') : '') + '\n' + d.from + ' ♥ ' + d.to;
  }

  function result(d, r) {
    clear();
    app.appendChild(el('h2', '', isOwner ? d.to + ' хариу өглөө ❤' : 'Болзоо товлогдлоо ❤'));
    var sum = el('div', 'dt-sum');
    sum.appendChild(el('b', '', niceDate(r.date) + ' · ' + r.time));
    if (r.items.length) sum.appendChild(el('span', '', r.items.join(' • ')));
    sum.appendChild(el('span', 'note', d.from + ' ♥ ' + d.to));
    app.appendChild(sum);
    var note = el('div', 'status', isOwner ? '' : 'Хариу илгээгчид очлоо.');
    note.setAttribute('role', 'status');
    var row = el('div', 'dt-row');
    row.appendChild(button('Календарьт нэмэх', '', function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics(d, r)], { type: 'text/calendar' }));
      a.download = 'bolzoo.ics'; document.body.appendChild(a); a.click(); a.remove();
    }));
    row.appendChild(button('Хуулах', 'ghost', function () { copy(summaryText(d, r), note); }));
    if (navigator.share) row.appendChild(button('Хуваалцах', 'ghost', function () { navigator.share({ text: summaryText(d, r) }).catch(function () {}); }));
    app.appendChild(row); app.appendChild(note);
    if (!isOwner) app.appendChild(el('p', 'note', 'Хэрэв өөрчлөх бол илгээгчтэйгээ ярилцана уу.'));
    confetti();
  }

  /* ---- guest steps ---- */
  function guest(d) {
    var pick = { date: '', time: '', items: [] };
    function head(title) { clear(); app.appendChild(el('p', 'dt-pair', d.from + ' ♥ ' + d.to)); app.appendChild(el('h2', '', title)); }
    function nav(back, nextText, next, status) {
      var row = el('div', 'dt-row');
      if (back) row.appendChild(button('← Буцах', 'ghost', back));
      row.appendChild(button(nextText, '', next));
      app.appendChild(status); app.appendChild(row);
    }
    function statusEl() { var s = el('div', 'status'); s.setAttribute('role', 'status'); return s; }

    function intro() {
      head('Болзооны санал');
      app.appendChild(el('p', '', d.note));
      var s = statusEl();
      nav(null, 'Үргэлжлүүлэх', stepDate, s);
    }
    function stepDate() {
      head('Хэзээ завтай вэ?');
      var inp = el('input'); inp.type = 'date'; inp.min = today(); inp.value = pick.date; inp.setAttribute('aria-label', 'Болзох өдөр');
      var w = el('div', 'dt-row'); w.appendChild(inp); app.appendChild(w);
      var s = statusEl();
      nav(intro, 'Үргэлжлүүлэх', function () {
        if (!inp.value) { s.textContent = 'Өдрөө сонгоно уу.'; s.className = 'status bad'; return; }
        pick.date = inp.value; stepTime();
      }, s);
    }
    function stepTime() {
      head('Хэдэн цагт уулзах вэ?');
      var chips = el('div', 'dt-chips'), other = el('input'), btns = [];
      other.type = 'time'; other.setAttribute('aria-label', 'Өөр цаг'); other.value = TIMES.indexOf(pick.time) < 0 ? pick.time : '';
      TIMES.forEach(function (t) {
        var b = el('button', 'dt-chip', t); b.type = 'button'; b.setAttribute('aria-pressed', pick.time === t ? 'true' : 'false');
        b.addEventListener('click', function () { pick.time = t; other.value = ''; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
        btns.push(b); chips.appendChild(b);
      });
      other.addEventListener('input', function () { pick.time = other.value; btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); });
      app.appendChild(chips);
      app.appendChild(el('span', 'note', 'Эсвэл өөр цаг (цаг, минутаар)'));
      var w = el('div', 'dt-row'); w.appendChild(other); app.appendChild(w);
      var s = statusEl();
      nav(stepDate, 'Үргэлжлүүлэх', function () {
        if (!pick.time) { s.textContent = 'Цагаа сонгоно уу.'; s.className = 'status bad'; return; }
        stepItems();
      }, s);
    }
    function stepItems() {
      head('Юу идэж, уух вэ?');
      var chips = el('div', 'dt-chips');
      ITEMS.forEach(function (it) {
        var b = el('button', 'dt-chip', it); b.type = 'button'; b.setAttribute('aria-pressed', pick.items.indexOf(it) >= 0 ? 'true' : 'false');
        b.addEventListener('click', function () {
          var i = pick.items.indexOf(it);
          if (i >= 0) pick.items.splice(i, 1); else if (pick.items.length < 8) pick.items.push(it);
          b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
        });
        chips.appendChild(b);
      });
      app.appendChild(chips);
      var s = statusEl(), busy = false;
      nav(stepTime, 'Болзьё ✨', function () {
        if (busy) return; busy = true; s.textContent = 'Илгээж байна…'; s.className = 'status';
        api('POST', '/api/dates/' + id + '/reply', { date: pick.date, time: pick.time, items: pick.items }).then(function (r) {
          busy = false;
          if (r.ok) return result(d, r.body.reply);
          if (r.status === 409 && r.body.reply) return result(d, r.body.reply);
          s.textContent = r.body.error || 'Илгээж чадсангүй.'; s.className = 'status bad';
        }).catch(function () { busy = false; s.textContent = 'Сервертэй холбогдож чадсангүй.'; s.className = 'status bad'; });
      }, s);
    }
    intro();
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
4. Бүтнээр солих: public/index.html
html
<!doctype html>
<html lang="mn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Сэтгэлийн шуудан — онлайн мэндчилгээний карт</title>
<meta name="description" content="Сэтгэлийн шуудан: төрсөн өдөр, хайрын үг, Цагаан сар, Шинэ жил, хуримын мэндчилгээг зураг, видеотой нь гоё картаар бичээд холбоосоор илгээгээрэй. Бүртгэлгүй, үнэгүй.">
<meta name="keywords" content="Сэтгэлийн шуудан, мэндчилгээ, мэндчилгээний карт, төрсөн өдрийн мэнд, Цагаан сарын мэнд, Шинэ жилийн мэнд, хайрын үг, онлайн карт">
<link rel="canonical" href="__ORIGIN__/">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Сэтгэлийн шуудан","alternateName":["Setgeliin shuudan","Setgeliin Shuudan"],"url":"__ORIGIN__/","inLanguage":"mn"}</script>
<meta property="og:title" content="Сэтгэлийн шуудан">
<meta property="og:description" content="Хайртай хүндээ хайрын үг, төрсөн өдрийн мэнд, баяр хүргэлийн захидал бичээд илгээ.">
<meta property="og:type" content="website">
<meta property="og:url" content="__ORIGIN__/">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#b8325f">
<meta property="og:site_name" content="Сэтгэлийн шуудан">
<meta property="og:locale" content="mn_MN">
<meta property="og:image" content="__ORIGIN__/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Сэтгэлийн шуудан">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="__ORIGIN__/og.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Comfortaa:wght@500;700&family=Lora:ital,wght@0,500;0,600;1,500;1,600&family=Nunito:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/box.css">
<style>
.tabs{display:flex;gap:6px;padding:5px;background:var(--soft);border:1px solid var(--line);border-radius:14px;position:sticky;top:8px;z-index:20}
.tabs button{flex:1;min-width:0;font:inherit;font-weight:700;font-size:.92rem;color:var(--muted);background:transparent;border:0;border-radius:10px;padding:11px 6px;cursor:pointer;line-height:1.2}
.tabs button[aria-selected="true"]{background:var(--accent);color:var(--accent-fg);box-shadow:0 4px 12px rgba(0,0,0,.15)}
.date-form{display:flex;flex-direction:column;gap:14px}
.date-out{border:1px solid var(--line);background:var(--soft);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px}
.date-mine{display:flex;flex-direction:column;gap:8px;align-items:flex-start}
</style>
</head>
<body>
<main class="wrap">
  <header class="hero">
    <span class="hero-orb o1" aria-hidden="true"></span>
    <span class="hero-orb o2" aria-hidden="true"></span>
    <span class="hero-orb o3" aria-hidden="true"></span>
    <span class="hero-float f1" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="currentColor"><path d="M24 41S6 30 6 17.5C6 11 11 7 16 7c3.5 0 6.5 2 8 5 1.5-3 4.5-5 8-5 5 0 10 4 10 10.5C42 30 24 41 24 41z"/></svg></span>
    <span class="hero-float f2" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="currentColor"><path d="M24 5l5.5 12 13 1.5-9.7 8.8 2.7 12.9L24 33.4 12.5 40.2l2.7-12.9L5.5 18.5l13-1.5z"/></svg></span>
    <span class="hero-float f3" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="currentColor"><path d="M24 41S6 30 6 17.5C6 11 11 7 16 7c3.5 0 6.5 2 8 5 1.5-3 4.5-5 8-5 5 0 10 4 10 10.5C42 30 24 41 24 41z"/></svg></span>
    <span class="eyebrow">Мэндчилгээ, захидал</span>
    <h1>Сэтгэлийн шуудан</h1>
    <p class="lede">Хайртай хүндээ хайрын үг, төрсөн өдрийн мэнд, баяр хүргэх болон баярын мессеж бичээд илгээ. Өнгө, загвар, үсгийн хэв маягаа өөрөө сонго.</p>
    <ul class="hero-tags" aria-label="Боломжууд">
      <li>Хайрын үг</li><li>Төрсөн өдөр</li><li>Баяр хүргэх</li><li>Захидал</li>
    </ul>
    <a class="btn hero-cta" href="#compose-title">Карт бичиж эхлэх</a>
  </header>

  <nav class="tabs" role="tablist" aria-label="Сонгох">
    <button type="button" role="tab" data-tab="card" aria-selected="true">Карт бичих</button>
    <button type="button" role="tab" data-tab="box" aria-selected="false">Надад бичүүлэх</button>
    <button type="button" role="tab" data-tab="date" aria-selected="false">Болзооны санал</button>
  </nav>

  <section class="panel box-promo" id="box-promo" hidden aria-labelledby="box-title">
    <h2 id="box-title">Өөрийн шуудангийн хайрцаг үүсгэх</h2>
    <p class="note">Бүртгэл шаардахгүй. Нэрээ бичээд холбоос аваарай. Түүнийг стори, чат дээрээ тавихад хэн ч танд мэндчилгээ бичиж илгээнэ. Та дараа нь нууц холбоосоороо орж уншина.</p>
    <form class="box-form" id="box-form" novalidate>
      <input type="text" id="box-name" maxlength="40" placeholder="Таны нэр" autocomplete="nickname" aria-label="Таны нэр">
      <button type="submit" class="btn" id="box-btn">Хайрцаг үүсгэх</button>
    </form>
    <div class="status" id="box-status" role="status"></div>
    <div><a class="btn ghost" id="box-mine" href="#" hidden>Миний хайрцаг руу орох</a></div>
  </section>

  <section id="view-compose" class="compose" aria-labelledby="compose-title">
    <form class="panel" id="form" novalidate>
      <h2 id="compose-title">Мэндчилгээ бичих</h2>
      <p class="note">Эхлээд загвараа сонгоод, дараа нь бичнэ.</p>
      <div class="sub"><span class="legend step" id="type-legend">1. Загвараа сонго</span><div class="tiles" id="types" role="group" aria-labelledby="type-legend"></div></div>
      <span class="legend step">2. Мэндчилгээгээ бич</span>
      <div class="row2">
        <div class="field"><label for="to">Хэнд</label><input type="text" id="to" maxlength="60" placeholder="Хайртай найздаа" autocomplete="off"></div>
        <div class="field"><label for="from">Хэнээс</label><input type="text" id="from" maxlength="60" placeholder="Таны нэр" autocomplete="nickname"></div>
      </div>
      <div class="field">
        <label for="message">Зурвас</label>
        <textarea id="message" maxlength="600" placeholder="Сэтгэлийнхээ үгийг энд бичээрэй…"></textarea>
        <span class="count" id="count">0/600</span>
      </div>
      <div class="sub">
        <span class="legend step" id="pic-legend">3. Зураг, видео нэмэх (заавал биш)</span>
        <div><button type="button" class="btn ghost" id="add-img">Зураг нэмэх</button></div>
        <input type="file" id="img-input" accept="image/*" multiple hidden>
        <div class="picked" id="picked"></div>
        <div class="note" id="media-note" role="status">Зургийг автоматаар жижигрүүлнэ.</div>
        <span class="legend" id="vid-legend">Видео (1, 25MB хүртэл)</span>
        <div><button type="button" class="btn ghost" id="add-vid">Видео нэмэх</button></div>
        <input type="file" id="vid-input" accept="video/mp4,video/quicktime,video/webm,video/*" hidden>
        <div class="picked" id="vid-picked"></div>
      </div>
      <span class="legend step">4. Илгээх төрлөө сонго</span>
      <div class="plans" role="radiogroup" aria-label="Илгээх төрөл">
        <button type="button" class="plan" id="plan-free" role="radio" aria-checked="true">
          <span class="plan-name">Үнэгүй</span>
          <span class="plan-price">0₮</span>
          <span class="plan-desc">16 бэлэн загвар, 1 зураг, 1 видео, 300 тэмдэгт хүртэл. Төлбөргүй, шууд илгээнэ.</span>
        </button>
        <button type="button" class="plan" id="plan-premium" role="radio" aria-checked="false">
          <span class="plan-name">Premium</span>
          <span class="plan-price" id="plan-premium-price">…</span>
          <span class="plan-desc">Өөрийн өнгө, хээ, үсгийн хэв, 3 зураг. Хүлээн авагчид дугтуйгаар нээгдэнэ.</span>
        </button>
      </div>
      <div class="advanced" id="advanced" hidden>
      <div class="sub">
        <span class="legend" id="pal-legend">Өнгө</span>
        <div class="swatches" id="palettes" role="group" aria-labelledby="pal-legend"></div>
        <div class="custom-row" id="custom" hidden>
          <label for="c1">Дээд <input type="color" id="c1" value="#8e1b4a"></label>
          <label for="c2">Доод <input type="color" id="c2" value="#d6456f"></label>
          <label for="ink">Үсэг <input type="color" id="ink" value="#fff3f7"></label>
        </div>
      </div>
      <div class="sub"><span class="legend" id="pat-legend">Хээ</span><div class="opts" id="patterns" role="group" aria-labelledby="pat-legend"></div></div>
      <div class="sub"><span class="legend" id="font-legend">Үсгийн хэв</span><div class="opts" id="fonts" role="group" aria-labelledby="font-legend"></div></div>
      <div class="sub"><span class="legend" id="motif-legend">Зураг</span><div class="opts" id="motifs" role="group" aria-labelledby="motif-legend"></div></div>
      <div class="sub"><span class="legend" id="align-legend">Байрлал</span><div class="opts" id="aligns" role="group" aria-labelledby="align-legend"></div></div>
      </div>
      <div class="status" id="status" role="status"></div>
      <div class="actionbar">
        <div class="price-line">
          <span class="note">Картын үнэ</span>
          <span class="price" id="price">…</span>
        </div>
        <button type="submit" class="btn" id="pay-btn">Төлбөр төлөх</button>
      </div>
    </form>
    <div class="preview-wrap">
      <span class="preview-label">Урьдчилан харах</span>
      <div id="preview"></div>
    </div>
  </section>

  <section class="panel" id="view-date" hidden aria-labelledby="date-title">
    <h2 id="date-title">Болзооны санал тавих</h2>
    <p class="note">Хайртай хүндээ санал илгээ. Тэр өдөр, цаг, юу идэж уухаа сонгоод хариулна. Хариуг та шууд харна.</p>
    <form class="date-form" id="date-form" novalidate>
      <div class="row2">
        <div class="field"><label for="dt-to">Хэнд</label><input type="text" id="dt-to" maxlength="60" placeholder="Хайртай хүн" autocomplete="off"></div>
        <div class="field"><label for="dt-from">Хэнээс</label><input type="text" id="dt-from" maxlength="60" placeholder="Таны нэр" autocomplete="nickname"></div>
      </div>
      <div class="field">
        <label for="dt-note">Зурвас (заавал биш)</label>
        <textarea id="dt-note" maxlength="200" placeholder="Чамтай болзохыг хүсэж байна. Хэзээ завтай вэ?"></textarea>
      </div>
      <div class="status" id="date-status" role="status"></div>
      <div><button type="submit" class="btn" id="date-btn">Санал үүсгэх</button></div>
    </form>
    <div class="date-out" id="date-result" hidden></div>
    <div class="date-mine" id="date-mine"></div>
  </section>

  <section id="view-pay" class="pay-grid" hidden aria-labelledby="pay-title">
    <div class="panel qrbox">
      <h2 id="pay-title">Төлбөр төлөх</h2>
      <p class="price" id="pay-amount"></p>
      <img id="qr" alt="QPay QR код" width="260" height="260">
      <p class="note" id="qr-note">QR кодыг банкны аппаараа уншуулна уу.</p>
      <div class="banks" id="banks"></div>
      <div class="waiting"><span class="pulse"></span><span id="wait-text">Төлбөр хүлээж байна…</span></div>
      <button type="button" class="btn ghost" id="mock-pay" hidden>Туршилтын төлбөр хийх</button>
      <button type="button" class="btn ghost" id="back">← Картаа засах</button>
    </div>
    <div class="preview-wrap">
      <span class="preview-label">Таны карт</span>
      <div id="pay-preview"></div>
      <p class="note">Төлбөр баталгаажсаны дараа энэ карт хүлээн авагчид илгээх холбоостой болно.</p>
    </div>
  </section>

  <section id="view-done" hidden aria-labelledby="done-title">
    <div class="center-card">
      <h2 id="done-title">Төлбөр баталгаажлаа</h2>
      <div id="done-card"></div>
      <div class="field">
        <label for="share-link">Хүлээн авагчид илгээх холбоос</label>
        <div class="linkrow">
          <input type="text" id="share-link" readonly>
          <button type="button" class="btn" id="copy">Хуулах</button>
        </div>
      </div>
      <div class="share" id="share"></div>
      <div class="status" id="done-status" role="status"></div>
      <div><button type="button" class="btn ghost" id="again">Шинэ карт бичих</button></div>
    </div>
  </section>
</main>
<script src="/card.js"></script>
<script src="/app.js"></script>
<script src="/start.js"></script>
<script src="/tabs.js"></script>
</body>
</html>
