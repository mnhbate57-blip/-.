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
  st.textContent = [
    '.wrap{position:relative;z-index:1}',
    'body.recipient{padding-top:max(20px,env(safe-area-inset-top,0px));padding-bottom:max(36px,env(safe-area-inset-bottom,0px))}',
    '.dt-card{gap:14px;background:var(--surface);border:1px solid color-mix(in srgb,var(--accent) 16%,var(--line));border-radius:32px;padding:30px 22px 26px;max-width:480px;margin:0 auto;position:relative;overflow:visible;',
    'box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 30px 70px -18px color-mix(in srgb,var(--accent) 38%,transparent),0 12px 28px rgba(60,20,40,.14),0 0 0 6px color-mix(in srgb,var(--surface) 38%,transparent)}',
    '@supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)){.dt-card{background:linear-gradient(160deg,color-mix(in srgb,var(--surface) 84%,transparent),color-mix(in srgb,var(--surface) 62%,transparent));-webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5)}}',
    '.dt-card:before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;padding:1.5px;background:linear-gradient(140deg,rgba(255,255,255,.95),transparent 35%,transparent 65%,color-mix(in srgb,var(--accent) 45%,#fff));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:.75}',
    '.dt-card .eyebrow{align-self:center;padding:5px 14px;border-radius:999px;background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 22%,transparent);letter-spacing:.14em;font-size:.7rem}',
    '#app{display:flex;flex-direction:column;gap:14px;align-items:stretch;min-width:0}',
    '#app>*{animation:dtIn .55s cubic-bezier(.2,.8,.2,1) both}',
    '#app>*:nth-child(2){animation-delay:.04s}#app>*:nth-child(3){animation-delay:.08s}#app>*:nth-child(4){animation-delay:.12s}#app>*:nth-child(n+5){animation-delay:.16s}',
    '@keyframes dtIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
    /* progress */
    '.dt-prog{display:flex;gap:6px;justify-content:center;align-items:center;margin:0 auto;width:min(220px,70%)}',
    '.dt-prog i{flex:1;height:5px;border-radius:99px;background:color-mix(in srgb,var(--accent) 18%,transparent);position:relative;overflow:hidden}',
    '.dt-prog i.done{background:var(--accent);opacity:.55}',
    '.dt-prog i.now{background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 55%,#ffb347));box-shadow:0 0 12px color-mix(in srgb,var(--accent) 70%,transparent);flex:1.8}',
    /* hero */
    '.dt-hero{font-size:3rem;line-height:1;position:relative;align-self:center;width:104px;height:104px;display:grid;place-items:center;margin:2px 0 0;isolation:isolate}',
    '.dt-hero:before{content:"";position:absolute;inset:0;border-radius:50%;z-index:-1;background:radial-gradient(circle at 35% 30%,#fff,color-mix(in srgb,var(--accent) 22%,#fff) 70%);box-shadow:0 0 0 8px color-mix(in srgb,var(--accent) 10%,transparent),0 0 0 17px color-mix(in srgb,var(--accent) 6%,transparent),0 10px 36px color-mix(in srgb,var(--accent) 45%,transparent);animation:dtHalo 3.2s ease-in-out infinite}',
    '.dt-hero:after{content:"";position:absolute;inset:-26px;border-radius:50%;z-index:-2;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 30%,transparent),transparent 68%);animation:dtHalo 3.2s ease-in-out infinite reverse}',
    '@keyframes dtHalo{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}',
    '.dt-hero{animation:dtBob 2.8s ease-in-out infinite;filter:drop-shadow(0 4px 8px rgba(120,30,70,.25))}',
    '@keyframes dtBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-7px) rotate(4deg)}}',
    '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .dt-hero:before{background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--accent) 35%,var(--surface)),var(--surface) 75%)}:root:not([data-theme=light]) .dt-card{box-shadow:0 1px 0 rgba(255,255,255,.08) inset,0 30px 70px -18px color-mix(in srgb,var(--accent) 45%,transparent),0 12px 28px rgba(0,0,0,.4),0 0 0 6px color-mix(in srgb,var(--surface) 30%,transparent)}}',
    '@media (prefers-reduced-motion:reduce){.dt-hero,.dt-hero:before,.dt-hero:after,#app>*{animation:none}}',
    '.dt-card h2{font-family:var(--font-display);font-size:1.65rem;line-height:1.2;margin:0;text-wrap:balance;background:linear-gradient(120deg,var(--fg) 25%,var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:2px}',
    '.dt-pair{font-family:var(--font-display);font-style:italic;font-weight:600;font-size:1rem;color:var(--accent);margin:0;overflow-wrap:anywhere}',
    '.dt-card p{margin:0;overflow-wrap:anywhere}',
    '.dt-card .dt-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}',
    /* inputs */
    '.dt-card input[type=date],.dt-card input[type=time]{font:inherit;font-size:1.2rem;font-weight:700;text-align:center;padding:15px 16px;min-height:58px;border:1.5px solid color-mix(in srgb,var(--accent) 28%,var(--line));border-radius:20px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--soft) 70%,var(--surface)));color:var(--fg);width:100%;max-width:300px;box-sizing:border-box;box-shadow:0 6px 18px -8px color-mix(in srgb,var(--accent) 50%,transparent),inset 0 1px 0 rgba(255,255,255,.6);transition:border-color .2s,box-shadow .2s;accent-color:var(--accent);appearance:none;-webkit-appearance:none;display:block;margin:0 auto}',
    '.dt-card input[type=date]:focus,.dt-card input[type=time]:focus{outline:0;border-color:var(--accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 22%,transparent),0 8px 22px -8px color-mix(in srgb,var(--accent) 60%,transparent)}',
    '.dt-card input::-webkit-calendar-picker-indicator{cursor:pointer;border-radius:8px;padding:4px;opacity:.75}',
    '.dt-card input::-webkit-date-and-time-value{text-align:center;min-height:1.4em}',
    '.dt-card input::-webkit-datetime-edit{padding:0}',
    /* chips */
    '.dt-chips{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}',
    '.dt-chip{font:inherit;font-size:1rem;font-weight:700;color:var(--fg);background:color-mix(in srgb,var(--surface) 85%,transparent);border:1.5px solid color-mix(in srgb,var(--accent) 20%,var(--line));border-radius:999px;padding:10px 17px;min-height:44px;cursor:pointer;transition:transform .18s ease,box-shadow .2s,border-color .2s,background .2s;box-shadow:0 3px 10px -6px color-mix(in srgb,var(--accent) 50%,transparent);max-width:100%;overflow-wrap:anywhere}',
    '.dt-chip:hover{transform:translateY(-2px);border-color:var(--accent)}',
    '.dt-chip:active{transform:scale(.95)}',
    '.dt-chip[aria-pressed="true"]{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 100%,#ffb347 0%),color-mix(in srgb,var(--accent) 70%,#ff9a5c));border-color:transparent;color:var(--accent-fg);box-shadow:0 8px 20px -6px color-mix(in srgb,var(--accent) 75%,transparent),inset 0 1px 0 rgba(255,255,255,.35);animation:dtPop .42s cubic-bezier(.3,1.6,.5,1)}',
    '@keyframes dtPop{0%{transform:scale(.9)}55%{transform:scale(1.1)}100%{transform:scale(1)}}',
    /* buttons */
    '.dt-card .dt-row .btn,.dt-card>#app>.btn{border-radius:999px;padding:14px 26px;font-size:1rem;letter-spacing:.01em;position:relative;overflow:hidden}',
    '.dt-card .btn:not(.ghost){background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 62%,#ff8a4c));box-shadow:0 12px 26px -8px color-mix(in srgb,var(--accent) 75%,transparent),inset 0 1px 0 rgba(255,255,255,.35)}',
    '.dt-card .btn:not(.ghost):after{content:"";position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent);transform:skewX(-20deg);animation:dtShine 4.5s ease-in-out infinite}',
    '@keyframes dtShine{0%,60%{left:-70%}100%{left:130%}}',
    '.dt-card .btn.ghost{border-radius:999px;background:color-mix(in srgb,var(--surface) 70%,transparent);border:1.5px solid color-mix(in srgb,var(--accent) 25%,var(--line));padding:11px 18px;font-size:.92rem}',
    '@media (prefers-reduced-motion:reduce){.dt-card .btn:after{animation:none;display:none}.dt-chip[aria-pressed="true"]{animation:none}}',
    '.dt-card .note{display:block;text-align:center}',
    '.dt-card .status{text-align:center}',
    /* ticket */
    '.dt-sum{display:flex;flex-direction:column;gap:0;background:none;border:0;padding:0;filter:drop-shadow(0 14px 18px color-mix(in srgb,var(--accent) 28%,transparent)) drop-shadow(0 2px 3px rgba(60,20,40,.12));text-align:left;margin:12px 0 4px}',
    '.dt-top,.dt-bot{background:var(--surface);padding:18px 20px;display:flex;flex-direction:column;gap:7px;position:relative}',
    '.dt-top{border-radius:22px 22px 0 0;padding-bottom:20px;background:linear-gradient(160deg,var(--surface),color-mix(in srgb,var(--soft) 80%,var(--surface)));',
    '-webkit-mask:radial-gradient(circle 12px at 0 100%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% 100%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 12px at 0 100%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% 100%,#0000 98%,#000) right/51% 100% no-repeat}',
    '.dt-top:before{content:"";position:absolute;left:0;right:0;top:0;height:6px;border-radius:22px 22px 0 0;background:linear-gradient(90deg,var(--accent),#ffb347,var(--accent))}',
    '.dt-top:after{content:"";position:absolute;left:14px;right:14px;bottom:0;border-top:2px dashed color-mix(in srgb,var(--accent) 38%,var(--line))}',
    '.dt-bot{border-radius:0 0 22px 22px;padding-top:16px;align-items:center;text-align:center;',
    '-webkit-mask:radial-gradient(circle 12px at 0 0,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% 0,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 12px at 0 0,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% 0,#0000 98%,#000) right/51% 100% no-repeat}',
    '.dt-bot:after{content:"";display:block;width:70%;height:22px;margin-top:4px;opacity:.55;background:repeating-linear-gradient(90deg,var(--fg) 0 2px,transparent 2px 4px,var(--fg) 4px 5px,transparent 5px 9px,var(--fg) 9px 12px,transparent 12px 14px)}',
    '.dt-sum b{font-family:var(--font-display);font-size:1.3rem;line-height:1.25;color:var(--fg);padding-top:4px}',
    '.dt-sum span{font-size:.98rem;font-weight:600;overflow-wrap:anywhere}',
    '.dt-bot .note{font-family:var(--font-display);font-style:italic;font-weight:600;font-size:1.05rem;color:var(--accent)}',
    '.dt-link{display:flex;gap:8px;flex-wrap:wrap}.dt-link input{flex:1;min-width:180px;font:inherit;padding:12px 14px;border:1.5px solid color-mix(in srgb,var(--accent) 25%,var(--line));border-radius:16px;background:var(--surface);color:var(--fg)}',
    /* confetti */
    '.dt-conf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}',
    '.dt-conf i{position:absolute;top:-16px;width:9px;height:14px;border-radius:2px;animation:dtFall cubic-bezier(.3,.1,.6,1) forwards;box-shadow:0 0 6px rgba(255,255,255,.35)}',
    '.dt-conf i.r{border-radius:50%;width:10px;height:10px}.dt-conf i.s{width:6px;height:18px;border-radius:3px}',
    '@keyframes dtFall{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(var(--dx,20px),55vh,0) rotate(280deg)}100%{transform:translate3d(calc(var(--dx,20px) * -.6),108vh,0) rotate(640deg);opacity:.85}}',
    '@media (max-width:420px){.dt-card{padding:26px 16px 22px;border-radius:28px}.dt-card h2{font-size:1.5rem}}'
  ].join('');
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
    var box = el('div', 'dt-conf'), cols = ['#f0668f', '#f2b134', '#6ec1e4', '#8f6fc7', '#3aa07d', '#ff8fb3', '#ffd36e'];
    for (var i = 0; i < 70; i++) {
      var p = el('i', i % 5 === 0 ? 'r' : i % 5 === 1 ? 's' : ''); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
      p.style.setProperty('--dx', Math.round(Math.random() * 120 - 60) + 'px');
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
    var sum = el('div', 'dt-sum'), top = el('div', 'dt-top'), bot = el('div', 'dt-bot');
    top.appendChild(el('b', '', niceDate(r.date) + ' · ' + r.time));
    if (r.place) top.appendChild(el('span', '', '📍 ' + r.place));
    if (extras(r)) top.appendChild(el('span', '', extras(r)));
    bot.appendChild(el('span', 'note', d.from + ' ♥ ' + d.to));
    sum.appendChild(top); sum.appendChild(bot);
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
    function progress() {
      var p = el('div', 'dt-prog');
      p.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < flow.length; k++) p.appendChild(el('i', k < at ? 'done' : k === at ? 'now' : ''));
      return p;
    }
    function head(title, emoji) { clear(); app.appendChild(progress()); app.appendChild(el('div', 'dt-hero', emoji || '💌')); app.appendChild(el('p', 'dt-pair', d.from + ' ♥ ' + d.to)); app.appendChild(el('h2', '', title)); }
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
