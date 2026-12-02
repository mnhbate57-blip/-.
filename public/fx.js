/* Little sounds (made with Web Audio, no files) and a pretty floating background. Used by the date page and the card page. */
(function (g) {
  'use strict';
  var KEY = 'ss_sound', ctx = null, master = null;
  function on() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  function ac() {
    if (ctx) return ctx;
    var C = g.AudioContext || g.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  // Runs fn(ctx) when the browser lets us make sound. Resolves false when it is blocked (phones block sound until the first tap).
  function run(fn) {
    return new Promise(function (resolve) {
      var c = ac();
      if (!c || !on()) return resolve(false);
      if (c.state === 'running') { fn(c); return resolve(true); }
      var late = false;
      try {
        c.resume().then(function () { if (!late && c.state === 'running') { fn(c); resolve(true); } }).catch(function () {});
      } catch (e) {}
      setTimeout(function () { late = true; resolve(false); }, 450);
    });
  }
  function freq(semi) { return 523.25 * Math.pow(2, semi / 12); }
  // One soft bell / music-box note.
  function tone(c, semi, at, dur, type, vol, dest) {
    var t = c.currentTime + at, o = c.createOscillator(), o2 = c.createOscillator(), gn = c.createGain();
    o.type = type || 'triangle'; o.frequency.value = freq(semi);
    o2.type = 'sine'; o2.frequency.value = freq(semi) * 2;
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(vol || 0.22, t + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.5));
    var g2 = c.createGain(); g2.gain.value = 0.25;
    o.connect(gn); o2.connect(g2); g2.connect(gn); gn.connect(dest || master);
    o.start(t); o2.start(t); o.stop(t + (dur || 0.5) + 0.05); o2.stop(t + (dur || 0.5) + 0.05);
  }
  function seq(c, notes, step, type, dur, vol, base) {
    notes.forEach(function (n, i) { tone(c, n + (base || 0), i * step, dur || 0.6, type, vol); });
  }
  function sparkle(c, at) {
    for (var i = 0; i < 5; i++) tone(c, 24 + [0, 4, 7, 9, 12][i], at + i * 0.07, 0.35, 'sine', 0.08);
  }
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  // Each occasion has its own little tune.
  var TUNES = {
    tender: { n: [7, 12, 16, 14, 12, 9, 12, 16, 19], s: 0.32, t: 'triangle', b: 0 },
    bright: { n: [0, 4, 7, 12, 7, 12, 16, 19], s: 0.14, t: 'triangle', b: 0 },
    fanfare: { n: [0, 7, 12, 16, 12, 16, 19, 24], s: 0.16, t: 'triangle', b: 0 },
    lullaby: { n: [7, 4, 0, 4, 7, 4, 0, -5], s: 0.5, t: 'sine', b: -12 },
    playful: { n: [0, 2, 4, 7, 4, 7, 9, 12], s: 0.18, t: 'triangle', b: 0 }
  };
  var KIND = {
    love: 'tender', wedding: 'tender', mother: 'tender', thanks: 'tender', letter: 'tender',
    bday: 'bright', cheers: 'bright', graduation: 'bright', friend: 'bright', gift: 'bright',
    tsagaan: 'fanfare', newyear: 'fanfare', night: 'lullaby', getwell: 'lullaby', sunny: 'playful', baby: 'playful'
  };

  function play(name) {
    return run(function (c) {
      if (name === 'pick') { tone(c, 7, 0, 0.18, 'sine', 0.18); }
      else if (name === 'next') { tone(c, 4, 0, 0.2, 'triangle', 0.16); tone(c, 9, 0.08, 0.25, 'triangle', 0.16); }
      else if (name === 'success') { seq(c, [0, 4, 7, 12, 16, 19, 24], 0.11, 'triangle', 0.7, 0.2); sparkle(c, 0.8); }
      else if (/^open:/.test(name)) {
        var k = TUNES[KIND[name.slice(5)] || 'tender'];
        seq(c, k.n, k.s, k.t, 0.9, 0.2, k.b);
        sparkle(c, k.n.length * k.s);
      }
    });
  }
  function note(i) { return run(function (c) { tone(c, PENTA[Math.abs(i) % PENTA.length], 0, 0.5, 'triangle', 0.2); }); }

  /* Romantic background tune: C G Am Em F C F G, soft music-box arpeggio, a slow bell melody and a warm bass. It loops until muted. */
  var CH = [
    { t: [-12, -8, -5, 0], b: -24, m: [4, 7] },
    { t: [-17, -13, -10, -5], b: -29, m: [7, 2] },
    { t: [-15, -12, -8, -3], b: -27, m: [4, 0] },
    { t: [-20, -17, -13, -8], b: -32, m: [2, -1] },
    { t: [-19, -15, -12, -7], b: -31, m: [0, 5] },
    { t: [-12, -8, -5, 0], b: -24, m: [4, 7] },
    { t: [-19, -15, -12, -7], b: -31, m: [5, 9] },
    { t: [-17, -13, -10, -5], b: -29, m: [7, 2] }
  ];
  var ARP = [0, 1, 2, 3, 2, 1, 2, 1], EIGHTH = 0.4;
  var mus = { want: false, timer: null, gain: null, at: 0, step: 0 };
  function musicTick() {
    var c = ctx;
    if (!c || !mus.gain || c.state !== 'running') return;
    if (mus.at < c.currentTime) mus.at = c.currentTime + 0.05;
    while (mus.at < c.currentTime + 1.2) {
      var ch = CH[Math.floor(mus.step / 8) % CH.length], k = mus.step % 8, rel = mus.at - c.currentTime;
      tone(c, ch.t[ARP[k]], rel, 0.9, 'triangle', 0.07, mus.gain);
      if (k === 0) tone(c, ch.b, rel, 3.0, 'sine', 0.12, mus.gain);
      if (k === 2 || k === 6) tone(c, ch.m[k === 2 ? 0 : 1], rel, 1.6, 'sine', 0.1, mus.gain);
      mus.at += EIGHTH; mus.step++;
    }
  }
  function musicStart() {
    mus.want = true;
    if (mus.timer || !on()) return Promise.resolve(false);
    return run(function (c) {
      if (mus.timer) return;
      mus.gain = c.createGain(); mus.gain.gain.setValueAtTime(0.0001, c.currentTime);
      mus.gain.gain.linearRampToValueAtTime(0.9, c.currentTime + 2.5);
      mus.gain.connect(master);
      mus.at = c.currentTime + 0.1;
      musicTick(); mus.timer = setInterval(musicTick, 250);
    });
  }
  function musicStop() {
    if (mus.timer) { clearInterval(mus.timer); mus.timer = null; }
    if (mus.gain && ctx) {
      var gn = mus.gain; mus.gain = null;
      try { gn.gain.cancelScheduledValues(ctx.currentTime); gn.gain.setValueAtTime(gn.gain.value, ctx.currentTime); gn.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5); } catch (e) {}
      setTimeout(function () { try { gn.disconnect(); } catch (e) {} }, 800);
    }
  }
  // The tune only needs to pause while the page is hidden.
  document.addEventListener('visibilitychange', function () {
    if (!ctx || !mus.timer) return;
    try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (e) {}
  });
  // Starts the tune on the first tap anywhere (phones need a tap before any sound).
  function music() {
    musicStart().then(function (ok) {
      if (ok) return;
      var again = function () { document.removeEventListener('pointerdown', again, true); musicStart(); };
      document.addEventListener('pointerdown', again, true);
    });
  }

  var css = '.fx-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}' +
    '.fx-sky{position:absolute;inset:0;opacity:0;transition:opacity 1s ease}' +
    '.fx-sky.on{opacity:1}' +
    '.fx-sky.s-default{background:linear-gradient(160deg,var(--bg),var(--soft))}' +
    '.fx-sky.s-morning{background:linear-gradient(160deg,#fff3d6,#ffd8c8 60%,#ffc9dc)}' +
    '.fx-sky.s-day{background:linear-gradient(160deg,#dff1ff,#f4e3f7 60%,#ffd9e6)}' +
    '.fx-sky.s-evening{background:linear-gradient(160deg,#ffd9b0,#f7a7c3 60%,#c58be0)}' +
    '.fx-sky.s-night{background:linear-gradient(160deg,#121743,#3d2a6b 65%,#7a3a82)}' +
    '.fx-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:0;animation:fxTw 3s ease-in-out infinite}' +
    '.fx-night .fx-star{opacity:.9}' +
    '@keyframes fxTw{0%,100%{transform:scale(.6);opacity:.25}50%{transform:scale(1.4);opacity:1}}' +
    '.fx-fl{position:absolute;bottom:-50px;line-height:1;animation:fxRise linear infinite;will-change:transform}' +
    '@keyframes fxRise{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}10%{opacity:.8}90%{opacity:.8}100%{transform:translate3d(var(--sx,24px),-118vh,0) rotate(35deg);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.fx-fl{animation:none;bottom:auto;opacity:.35}.fx-star{animation:none}}' +
    '.fx-snd{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:30;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--fg);font-size:1.2rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}';
  function style() {
    if (document.getElementById('fx-style')) return;
    var s = document.createElement('style'); s.id = 'fx-style'; s.textContent = css; document.head.appendChild(s);
  }
  var reduce = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function firstChar(s) { return Array.from(String(s))[0] || ''; }

  // Pretty background: soft sky that follows the chosen time, floating hearts and the emoji of what was picked.
  function bg() {
    style();
    var layer = document.createElement('div'); layer.className = 'fx-bg'; layer.setAttribute('aria-hidden', 'true');
    var skies = {};
    ['default', 'morning', 'day', 'evening', 'night'].forEach(function (n) {
      var d = document.createElement('div'); d.className = 'fx-sky s-' + n; layer.appendChild(d); skies[n] = d;
    });
    for (var i = 0; i < 26; i++) {
      var st = document.createElement('i'); st.className = 'fx-star';
      st.style.left = Math.round(Math.random() * 100) + '%'; st.style.top = Math.round(Math.random() * 70) + '%';
      st.style.animationDelay = (Math.random() * 3).toFixed(1) + 's';
      layer.appendChild(st);
    }
    var box = document.createElement('div'); layer.appendChild(box);
    document.body.insertBefore(layer, document.body.firstChild);
    skies['default'].className += ' on';
    var current = 'default';
    function setSky(n) {
      if (n === current) return;
      skies[current].classList.remove('on'); skies[n].classList.add('on'); current = n;
      layer.classList.toggle('fx-night', n === 'night');
    }
    function float(ch, opts) {
      var s = document.createElement('span'); s.className = 'fx-fl'; s.textContent = ch;
      s.style.fontSize = (opts.min + Math.round(Math.random() * opts.span)) + 'px';
      s.style.left = Math.round(Math.random() * 94) + '%';
      s.style.setProperty('--sx', (Math.round(Math.random() * 80) - 40) + 'px');
      if (reduce) s.style.top = Math.round(Math.random() * 85) + '%';
      else { s.style.animationDuration = opts.dur[0] + Math.random() * opts.dur[1] + 's'; s.style.animationDelay = opts.delay(); }
      return s;
    }
    function fill(list) {
      box.textContent = '';
      for (var j = 0; j < 16; j++) box.appendChild(float(list[j % list.length], { min: 18, span: 22, dur: [13, 12], delay: function () { return (-Math.random() * 20).toFixed(1) + 's'; } }));
    }
    var base = ['💗', '✨', '💕'];
    fill(base);
    return {
      setTime: function (t) {
        var h = parseInt(String(t || '').slice(0, 2), 10);
        if (isNaN(h)) return setSky('default');
        setSky(h >= 5 && h < 12 ? 'morning' : h < 17 ? 'day' : h < 21 ? 'evening' : 'night');
      },
      setItems: function (items) {
        var em = (items || []).map(firstChar).filter(Boolean), list = base.slice();
        em.forEach(function (e) { list.push(e, e, e); });
        fill(list);
      },
      burst: function () {
        for (var k = 0; k < 24; k++) {
          var s = float(k % 2 ? '💖' : '🎉', { min: 22, span: 22, dur: [3, 3], delay: function () { return (Math.random() * 0.8).toFixed(2) + 's'; } });
          s.style.animationIterationCount = '1'; s.style.animationFillMode = 'forwards';
          box.appendChild(s);
          setTimeout((function (n) { return function () { n.remove(); }; })(s), 7000);
        }
      }
    };
  }

  // Round mute button.
  function button() {
    style();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fx-snd';
    function paint() { b.textContent = on() ? '🔊' : '🔇'; b.setAttribute('aria-label', on() ? 'Дууг хаах' : 'Дууг нээх'); }
    b.addEventListener('click', function () { setOn(!on()); paint(); if (on()) { play('pick'); if (mus.want) musicStart(); } else musicStop(); });
    paint(); document.body.appendChild(b);
    return b;
  }

  g.FX = { play: play, note: note, bg: bg, button: button, enabled: on, music: music, stopMusic: function () { mus.want = false; musicStop(); } };
})(window);
