(function () {
  'use strict';
  var SC = window.SC, el = SC.el;
  var stage = document.getElementById('stage');
  var cta = document.getElementById('cta');
  var m = /^\/c\/([a-f0-9]{32})$/.exec(location.pathname);

  function fail(msg) {
    stage.textContent = '';
    stage.appendChild(el('p', 'note', msg));
    cta.hidden = false;
  }
  if (!m) { fail('Холбоос буруу байна.'); return; }

  var st = document.createElement('style'); st.id = 'env-style';
  st.textContent = [
    '/* Romantic envelope: paper texture, wax seal, soft glow. Letter slides out, sparkles burst, then the card rises */',
    '.env-wrap{transition:opacity .4s ease,transform .4s ease;position:relative;gap:18px}',
    '.env-wrap.leave{opacity:0;transform:translateY(-14px) scale(.96)}',
    '.env-title{text-shadow:0 2px 14px color-mix(in srgb,var(--surface) 70%,transparent)}',
    '.env-body,.env-front,.env-letter,.env-flap,.env-edge{pointer-events:none}',
    '.envelope{width:min(100%,340px);overflow:visible;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 22px 22px color-mix(in srgb,var(--env1) 40%,transparent))}',
    '.envelope:focus-visible{outline:3px solid var(--accent);outline-offset:8px;border-radius:16px}',
    '.env-glow{position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;z-index:-1;background:radial-gradient(circle,color-mix(in srgb,var(--env2) 45%,transparent),color-mix(in srgb,var(--env1) 18%,transparent) 45%,transparent 70%);animation:envGlow 4s ease-in-out infinite}',
    '@keyframes envGlow{0%,100%{opacity:.7;transform:translate(-50%,-50%) scale(.96)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}}',
    '.env-wrap:before{content:"";position:absolute;left:50%;top:42%;width:min(130%,460px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;z-index:-1;background:radial-gradient(circle,color-mix(in srgb,var(--surface) 55%,transparent),transparent 65%)}',
    '.env-body{border-radius:14px;background:radial-gradient(120% 90% at 18% 0,rgba(255,255,255,.34),transparent 58%),repeating-linear-gradient(135deg,rgba(255,255,255,.055) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(0,0,0,.035) 0 1px,transparent 1px 5px),linear-gradient(150deg,color-mix(in srgb,var(--env1) 88%,#000),var(--env2));box-shadow:0 1px 2px rgba(0,0,0,.18),inset 0 0 0 1px rgba(255,255,255,.18),inset 0 -30px 50px -20px rgba(0,0,0,.25)}',
    '.env-letter{position:absolute;left:8%;right:8%;top:9%;bottom:8%;border-radius:8px;background:linear-gradient(180deg,#fffdf8,#fbf3e6);box-shadow:0 1px 4px rgba(0,0,0,.2);padding:16% 12% 0;display:flex;flex-direction:column;gap:9px;transition:transform .7s cubic-bezier(.2,.8,.2,1) .55s}',
    '.env-letter:before{content:"♥";position:absolute;right:9%;top:7%;font-size:.8rem;color:color-mix(in srgb,var(--env1) 60%,#fff);opacity:.8}',
    '.env-letter i{display:block;height:5px;border-radius:3px;background:color-mix(in srgb,var(--env1) 28%,#fff)}',
    '.env-letter i:nth-child(2){width:80%}.env-letter i:nth-child(3){width:55%}',
    '.envelope.open .env-letter{transform:translateY(-52%)}',
    '.env-edge{position:absolute;inset:0;border-radius:14px;background:linear-gradient(150deg,rgba(255,255,255,.7),rgba(255,255,255,.25));clip-path:polygon(0 100%,100% 100%,100% 29%,50% 61%,0 29%);transform:translateY(-1.5px)}',
    '.env-front{position:absolute;left:0;right:0;bottom:0;top:0;border-radius:14px;background:radial-gradient(110% 80% at 80% 100%,rgba(255,255,255,.2),transparent 60%),repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 1px,transparent 1px 4px),linear-gradient(150deg,var(--env1),var(--env2));clip-path:polygon(0 100%,100% 100%,100% 30%,50% 62%,0 30%);filter:brightness(1.1)}',
    '.env-flap{z-index:2;height:62%;clip-path:polygon(0 0,100% 0,100% 48%,50% 100%,0 48%);transition:transform .6s ease,z-index 0s .3s;border-radius:14px 14px 0 0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),linear-gradient(180deg,color-mix(in srgb,var(--env1) 78%,#000),color-mix(in srgb,var(--env1) 92%,var(--env2)))}',
    '.envelope.open .env-flap{z-index:0}',
    /* wax seal */
    '.env-seal{z-index:3;top:54%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:46% 54% 50% 50%/52% 46% 54% 48%;color:var(--env-ink);background:radial-gradient(circle at 34% 28%,color-mix(in srgb,var(--env2) 55%,#fff) 0,var(--env2) 22%,color-mix(in srgb,var(--env1) 80%,#000) 78%,color-mix(in srgb,var(--env1) 55%,#000));box-shadow:0 5px 10px rgba(0,0,0,.35),0 1px 2px rgba(0,0,0,.4),inset 0 2px 3px rgba(255,255,255,.45),inset 0 -3px 5px rgba(0,0,0,.35);transition:opacity .3s ease,transform .3s ease}',
    '.env-seal:before{content:"";position:absolute;inset:7px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--env-ink) 38%,transparent);box-shadow:inset 0 2px 4px rgba(0,0,0,.35),0 1px 0 rgba(255,255,255,.25)}',
    '.env-seal:after{content:"";position:absolute;left:-5px;bottom:-3px;width:16px;height:16px;border-radius:50%;background:inherit;z-index:-1;box-shadow:0 2px 3px rgba(0,0,0,.3)}',
    '.env-seal svg{width:27px;height:27px;filter:drop-shadow(0 1px 0 rgba(255,255,255,.35)) drop-shadow(0 -1px 1px rgba(0,0,0,.45));position:relative}',
    '.envelope.open .env-seal{opacity:0;transform:scale(1.3)}',
    '.env-sp{position:absolute;pointer-events:none;color:color-mix(in srgb,var(--env-ink) 70%,#fff);font-size:1rem;line-height:1;text-shadow:0 0 8px currentColor;animation:envTw 3s ease-in-out infinite;z-index:5}',
    '.env-sp.a{left:-6%;top:6%}.env-sp.b{right:-5%;top:-8%;animation-delay:-1s;font-size:1.3rem}.env-sp.c{right:6%;bottom:-12%;animation-delay:-2s;font-size:.85rem}',
    '@keyframes envTw{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(25deg)}}',
    '.spark{position:absolute;left:50%;top:40%;width:var(--sz,18px);height:var(--sz,18px);color:var(--env-ink);opacity:0;z-index:4;pointer-events:none;animation:spark 1s ease-out forwards;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--env2) 80%,#fff))}',
    '.spark svg{width:100%;height:100%;display:block}',
    '@keyframes spark{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1) rotate(40deg)}}',
    '#cta a.btn{box-shadow:0 10px 24px -8px color-mix(in srgb,var(--accent) 70%,transparent);border-radius:999px;padding:13px 26px;background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 62%,#ff8a4c))}',
    '.hello{text-shadow:0 2px 12px color-mix(in srgb,var(--surface) 60%,transparent);font-size:1.25rem}',
    '.reveal .card{box-shadow:0 2px 4px rgba(0,0,0,.1),0 26px 60px -12px color-mix(in srgb,var(--t2,var(--accent)) 55%,transparent)}',
    /* page ambience behind the envelope (this page only) */
    'body.recipient.themed:before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(45% 35% at 12% 12%,color-mix(in srgb,var(--t2) 35%,transparent),transparent 70%),radial-gradient(45% 35% at 90% 85%,color-mix(in srgb,var(--t1) 30%,transparent),transparent 70%),radial-gradient(30% 22% at 85% 10%,rgba(255,255,255,.35),transparent 70%)}',
    '@media (prefers-color-scheme:dark){body.recipient.themed:before{background:radial-gradient(45% 35% at 12% 12%,color-mix(in srgb,var(--t2) 35%,transparent),transparent 70%),radial-gradient(45% 35% at 90% 85%,color-mix(in srgb,var(--t1) 30%,transparent),transparent 70%)}}',
    '@media (prefers-color-scheme:dark){body.recipient.themed:before{opacity:.7}.env-body{box-shadow:0 1px 2px rgba(0,0,0,.4),inset 0 0 0 1px rgba(255,255,255,.12),inset 0 -30px 50px -20px rgba(0,0,0,.35)}}',
    '@media (max-width:420px){.env-title{font-size:1.35rem}}',
    '@media (prefers-reduced-motion:reduce){.env-letter,.env-flap,.env-wrap,.env-seal{transition:none}.spark{display:none}.env-glow,.env-sp{animation:none}}'
  ].join('\n');
  document.head.appendChild(st);
  // The "write your own card" button jumps straight to the composer on the home page.
  var ctaLink = cta.querySelector('a.btn');
  if (ctaLink) ctaLink.setAttribute('href', '/#compose-title');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HEX = /^#[0-9a-fA-F]{6}$/;

  // Tint the whole page with the card's own colours and let a few of its motifs drift upward.
  function theme(card) {
    var c1 = HEX.test(card.c1) ? card.c1 : '#8e1b4a';
    var c2 = HEX.test(card.c2) ? card.c2 : '#d6456f';
    document.body.style.setProperty('--t1', c1);
    document.body.style.setProperty('--t2', c2);
    document.body.classList.add('themed');
    var box = document.getElementById('floaty');
    var motif = SC.MOTIFS[card.motif] && SC.MOTIFS[card.motif].svg ? SC.MOTIFS[card.motif].svg : SC.MOTIFS.heart.svg;
    if (!box || reduce) return;
    box.textContent = '';
    for (var i = 0; i < 12; i++) {
      var s = el('span', 'fl');
      s.innerHTML = motif;
      var size = 16 + Math.round(Math.random() * 26);
      s.style.width = size + 'px'; s.style.height = size + 'px';
      s.style.left = Math.round(Math.random() * 96) + '%';
      s.style.animationDuration = (14 + Math.random() * 14).toFixed(1) + 's';
      s.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      box.appendChild(s);
    }
  }

  // A little tune for each occasion when the envelope opens. Phones block sound until the first tap, so a small button appears if needed.
  function playOpen(card) {
    if (!window.FX) return;
    var name = 'open:' + (card.type || 'love');
    FX.play(name).then(function (ok) {
      if (ok || !FX.enabled() || document.getElementById('snd-open')) return;
      var b = el('button', 'btn ghost', '🔊 Дуутай болгох');
      b.id = 'snd-open'; b.type = 'button';
      b.addEventListener('click', function () { b.remove(); FX.play(name); });
      cta.insertBefore(b, cta.firstChild);
    });
  }

  function showCard(card) {
    stage.textContent = '';
    var wrap = el('div', 'reveal');
    var from = String(card.from || '').trim();
    wrap.appendChild(el('p', 'hello', from ? from + '-аас танд' : 'Танд'));
    wrap.appendChild(SC.buildCard(card));
    stage.appendChild(wrap);
    cta.hidden = false;
  }

  function envelope(card) {
    var c1 = HEX.test(card.c1) ? card.c1 : '#8e1b4a';
    var c2 = HEX.test(card.c2) ? card.c2 : '#d6456f';
    var ink = HEX.test(card.ink) ? card.ink : '#fff3f7';
    var from = String(card.from || '').trim();

    stage.textContent = '';
    var box = el('div', 'env-wrap');
    box.appendChild(el('p', 'env-title', from ? from + '-аас танд мэндчилгээ ирлээ' : 'Танд мэндчилгээ ирлээ'));

    var env = el('button', 'envelope');
    env.type = 'button';
    env.setAttribute('aria-label', 'Мэндчилгээг нээх');
    env.style.setProperty('--env1', c1);
    env.style.setProperty('--env2', c2);
    env.style.setProperty('--env-ink', ink);
    env.appendChild(el('span', 'env-body'));
    var letter = el('span', 'env-letter');
    letter.appendChild(el('i')); letter.appendChild(el('i')); letter.appendChild(el('i'));
    env.appendChild(letter);
    env.appendChild(el('span', 'env-edge'));
    env.appendChild(el('span', 'env-front'));
    env.appendChild(el('span', 'env-flap'));
    var seal = el('span', 'env-seal');
    seal.innerHTML = SC.MOTIFS.heart.svg;
    env.appendChild(seal);
    ['a', 'b', 'c'].forEach(function (k) { env.appendChild(el('span', 'env-sp ' + k, '✦')); });
    box.appendChild(env);
    box.appendChild(el('p', 'note', 'Нээхийн тулд дарна уу'));
    stage.appendChild(box);

    var opened = false, auto = null;
    function burst() {
      var motif = SC.MOTIFS[card.motif] && SC.MOTIFS[card.motif].svg ? SC.MOTIFS[card.motif].svg : SC.MOTIFS.heart.svg;
      for (var i = 0; i < 16; i++) {
        var s = el('span', 'spark'); s.innerHTML = motif;
        var a = (i / 16) * Math.PI * 2 + Math.random() * .4, d = 90 + Math.random() * 110;
        s.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
        s.style.setProperty('--dy', Math.round(Math.sin(a) * d - 40) + 'px');
        s.style.setProperty('--sz', (12 + Math.round(Math.random() * 14)) + 'px');
        s.style.animationDelay = (Math.random() * .15).toFixed(2) + 's';
        env.appendChild(s);
      }
    }
    function openIt() {
      if (opened) return;
      opened = true; clearTimeout(auto);
      if (reduce) { showCard(card); playOpen(card); return; }
      env.classList.add('open');
      playOpen(card);
      setTimeout(burst, 500);
      setTimeout(function () { box.classList.add('leave'); }, 1350);
      setTimeout(function () { showCard(card); }, 1750);
    }
    env.addEventListener('click', openIt);
    // Arriving by link: the envelope opens by itself, no tap needed.
    auto = setTimeout(openIt, 1700);
  }

  fetch('/api/cards/' + m[1]).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (card) {
    card.imageSrcs = SC.imageUrls(m[1], card.images);
    card.videoSrc = SC.videoUrl(m[1], card.video);
    theme(card);
    cta.hidden = false;
    if (window.FX) FX.button();
    // Every card arrives in an envelope that opens by itself (or on tap).
    if (reduce) showCard(card); else envelope(card);
  }).catch(function () { fail('Мэндчилгээ олдсонгүй. Холбоосыг бүтнээр нь хуулсан эсэхээ шалгана уу.'); });
})();
