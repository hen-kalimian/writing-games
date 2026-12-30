/* אוספים פרחים לזר (רעיון של חן, 29.11.26). דמות מחזיקה שק, על השק הכלל (עיגולים לפי מספר ההברות, אות, תמונה או סימן),
   מלמעלה נופלים פרחים עם תמונות, ותופסים רק את המתאימים. 10 פרחים = זר (חן 5.12.26). כל שלב חדש = רשומה ב-levels.json (?l=).
   חן 5.12.26: אות או מספר בגופני דפוס שונים (glyph), טעות מורידה נקודה, אזהרה אחרי ההנחיה, במחשב הדמות זזה אחרי העכבר ימינה ושמאלה. */
(function () {
  var Q = new URLSearchParams(location.search), BASE = '../play/', NEED = 10, FONTS = 12, COLS = ['#B8236B', '#EF406E', '#2E7FB8', '#1F8A70', '#7A4FB5', '#D9731F', '#4A2C3A', '#C2185B'];
  var $ = function (id) { return document.getElementById(id) };
  var stage = $('stage'), hero = $('hero'), heroImg = hero.querySelector('img');
  var L, CH, chars, ch, got = [], state = 'wait', muted = false, AC = null;
  var W = 0, H = 0, hw = 0, hh = 0, x = 0, tx = 0, fs = 90, items = [], last = 0, spawnT = 0, keys = {}, lastX = -1, wrongRun = 0, bagY = [], bagN = [], flowerI = 0, hold = 0;

  /* קול: ההקלטה של חן, ואם אין, קול זמני. בתור, כדי שהקלטה לא תיקטע */
  function key(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return ('0000000' + h.toString(16)).slice(-8) }
  var q = [], busy = false, aud = null, stamp = 0;
  function hush() { q = []; busy = false; stamp++; try { aud && aud.pause() } catch (e) {} }
  function say(t, cb) { q.push([t, cb]); next() }
  function next() {
    if (busy || !q.length) return; var it = q.shift(), me = ++stamp; busy = true;
    function done() { if (me !== stamp) return; stamp++; busy = false; it[1] && it[1](); next() }
    if (muted) return void setTimeout(done, 300);
    HenVoice.url(it[0], BASE + 'assets/tts/' + key(it[0]) + '.mp3', function (u) {
      if (me !== stamp) return;
      aud = window.WGAudio ? WGAudio.play(u) : new Audio(u);
      aud.onended = done; aud.onerror = done; var p = aud.play(); if (p && p.catch) p.catch(done); setTimeout(done, 9000);
    });
  }
  function tone(f1, f2, d, type, vol, at) {
    if (muted) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (at || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(vol || .14, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d) } catch (e) {}
  }
  var SFX = {
    good: function () { tone(660, 990, .12, 'triangle'); tone(990, 1320, .18, 'triangle', .13, .11) },
    bad: function () { tone(260, 180, .18, 'square', .09); tone(200, 120, .32, 'square', .09, .2) },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f * 1.01, .3, 'triangle', .14, i * .13) }) }
  };

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t } return a }

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; if (!ch) return;
    hh = Math.round(Math.max(136, Math.min(H * .3, 185))); hw = hh * ch.r; /* חן 29.11.26: דמות קטנה, ושק קטן ביחס אליה */
    fs = Math.round(Math.max(74, Math.min(W * .24, H * .21, 128)));
    stage.style.setProperty('--fs', fs + 'px');
    var sw = Math.floor(Math.min(30, (W - 16) / NEED - 4)); [].forEach.call($('slots').children, function (e) { e.style.width = e.style.height = sw + 'px' });
    hero.style.width = hw + 'px'; hero.style.height = hh + 'px'; $('al').style.bottom = $('ar').style.bottom = (hh + 14) + 'px'; /* החצים מעל הדמות, שלא יסתירו אותה */
    var m = $('sackmark'), s = ch.sack;
    m.style.left = s[0] * 100 + '%'; m.style.top = s[1] * 100 + '%'; m.style.width = s[2] * 100 + '%'; m.style.height = s[3] * 100 + '%';
    var c = m.querySelectorAll('i'), d = Math.min(s[3] * hh * .95, s[2] * hw * 1.4 / Math.max(c.length, 1) - 2);
    c.forEach(function (e) { e.style.width = e.style.height = d + 'px' });
    var b = m.querySelector('b'); if (b) b.style.fontSize = s[3] * hh * .85 + 'px';
    var p = $('peek'); p.style.left = s[0] * 100 + '%'; p.style.width = s[2] * 100 + '%'; p.style.top = (ch.open - .025) * 100 + '%'; p.style.height = '6%';
    x = tx = x ? Math.max(hw / 2, Math.min(W - hw / 2, x)) : W / 2; place();
    items.forEach(function (f) { f.el.style.width = f.el.style.height = fs + 'px' });
  }
  function place() { hero.style.transform = 'translateX(' + (x - hw / 2) + 'px)' }

  function sackMark() {
    var s = L.sack, h = '';
    if (s.type === 'circles') for (var i = 0; i < s.n; i++) h += '<i></i>';
    else if (s.type === 'pic') h = '<img src="' + BASE + 'assets/' + s.i + '" alt="">';
    else h = '<b>' + s.t + '</b>';
    $('sackmark').innerHTML = h;
  }
  /* העיגולים נדלקים אחד אחד, כמו שמוחאים כף לכל הברה */
  function clap() { var c = [].slice.call($('sackmark').querySelectorAll('i')); c.forEach(function (e, i) { setTimeout(function () { e.classList.add('lit'); tone(520 + i * 90, 520 + i * 90, .12, 'sine', .08); setTimeout(function () { e.classList.remove('lit') }, 330) }, i * 380) }) }

  /* אותיות ומספרים: כל צורה בגופן דפוס ובצבע אחרים, כדי שהילד יזהה את האות גם כשהיא נראית אחרת */
  function glyphs() {
    var G = L.glyph; if (!G) return; var f = shuffle(Array.from({ length: FONTS }, function (_, i) { return i })), c = shuffle(COLS);
    L.yes = f.map(function (k, i) { return { t: G.yes, f: k, c: c[i % c.length], w: G.yes + k } });
    L.no = []; G.no.split('').forEach(function (t, j) { for (var r = 0; r < 3; r++) { var k = (j * 5 + r * 4 + (Math.random() * 3 | 0)) % FONTS; L.no.push({ t: t, f: k, c: COLS[(j + r * 3) % COLS.length], w: t + k + '_' + r }) } });
  }
  function face(d) { return d.t ? '<b class="gl" style="font-family:cf' + d.f + ';color:' + d.c + '">' + d.t + '</b>' : '<img src="' + BASE + 'assets/' + d.i + '" alt="">' }
  function nameOf(d) { return !d.t ? d.w : /^\d$/.test(d.t) ? (HenVoice.numberName(d.t) || d.t) : (HenVoice.letterName(d.t) || d.t) }
  function newGame() {
    glyphs(); clearTimeout(introT); $('spk').classList.remove('talk');
    hush(); items.forEach(function (f) { f.el.remove() }); items = []; got = []; bagY = []; bagN = []; wrongRun = 0; spawnT = .4; state = 'wait'; x = 0;
    var n = 0; try { n = (+localStorage.getItem('wg-catch-ch') || 0); localStorage.setItem('wg-catch-ch', n + 1) } catch (e) { n = Math.random() * chars.length | 0 }
    ch = chars[n % chars.length]; heroImg.src = ch.img; $('peek').innerHTML = '';
    $('endc').classList.remove('show');
    var sl = ''; for (var i = 0; i < NEED; i++) sl += '<span class="slot"></span>'; $('slots').innerHTML = sl;
    sackMark(); size();
  }
  /* חן 29.11.26: קודם שומעים את ההנחיה עד הסוף, ורק אז הפרחים מתחילים ליפול */
  var introT = 0;
  function start() {
    if (state !== 'wait') return; state = 'intro'; $('spk').classList.add('talk');
    hush(); if (L.warn) { say(L.ins); say(L.warn, go) } else say(L.ins, go); introT = setTimeout(go, 22000);
  }
  function go() { if (state !== 'intro') return; clearTimeout(introT); $('spk').classList.remove('talk'); state = 'play'; last = 0; requestAnimationFrame(loop) }

  function pick() {
    /* בערך מחצית מתאימים, ולא יותר משניים לא מתאימים ברצף. בלי אותה מילה פעמיים על המסך */
    var ok = wrongRun >= 2 || Math.random() < .55; if (got.length === 0 && !items.length) ok = true;
    var on = items.map(function (f) { return f.d.w }), used = got.map(function (g) { return g.d.w });
    var src = ok ? L.yes : L.no, bag = ok ? bagY : bagN;
    for (var t = 0; t < src.length * 2; t++) {
      if (!bag.length) bag.push.apply(bag, shuffle(src));
      var d = bag.shift();
      if (on.indexOf(d.w) < 0 && (!ok || used.indexOf(d.w) < 0)) { wrongRun = ok ? 0 : wrongRun + 1; return { d: d, ok: ok } }
    }
    return null;
  }
  function spawn() {
    var p = pick(); if (!p) return;
    var nc = W < 560 ? 3 : 4, ci; do { ci = Math.random() * nc | 0 } while (ci === lastX); lastX = ci;
    var px = Math.max(fs / 2 + 4, Math.min(W - fs / 2 - 4, W / nc * (ci + .5) + (Math.random() - .5) * 24));
    var fi = flowerI++ % 6 + 1, el = document.createElement('div'); el.className = 'fl'; el.style.width = el.style.height = fs + 'px';
    el.innerHTML = '<img class="petal" src="img/f' + fi + '.png" alt=""><div class="disc">' + face(p.d) + '</div>';
    stage.appendChild(el);
    items.push({ el: el, d: p.d, ok: p.ok, x: px, y: -fs / 2, fi: fi, ph: Math.random() * 6.28, done: false });
  }

  function loop(ts) {
    if (state !== 'play') return;
    var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts;
    var dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
    hold = dir ? hold + dt : 0;
    if (dir) tx += dir * (60 + Math.min(1, Math.max(0, hold - .12) / .8) * (Math.min(340, W * .55) - 60)) * dt;
    tx = Math.max(hw / 2, Math.min(W - hw / 2, tx));
    x += (tx - x) * (dir ? 1 : Math.min(1, dt * 14)); place();
    var openY = H - hh + ch.open * hh, speed = Math.max(40, (openY + fs / 2) / 5.6);
    spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = 2.3 }
    for (var i = items.length - 1; i >= 0; i--) {
      var f = items[i]; var py = f.y; f.y += speed * dt;
      var sway = Math.sin(ts / 700 + f.ph) * 5;
      if (!f.done && py < openY && f.y >= openY) {
        f.done = true;
        if (Math.abs(f.x + sway - x) < ch.sack[2] * hw / 2 + fs * .38) { items.splice(i, 1); f.ok ? good(f) : bad(f); if (state !== 'play') return; continue }
      }
      if (f.y > openY) f.el.style.opacity = Math.max(0, 1 - (f.y - openY) / (H - openY));
      if (f.y > H + fs / 2) { f.el.remove(); items.splice(i, 1); continue }
      f.el.style.transform = 'translate(' + (f.x + sway - fs / 2) + 'px,' + (f.y - fs / 2) + 'px) rotate(' + sway + 'deg)';
    }
    requestAnimationFrame(loop);
  }

  function good(f) {
    got.push(f); SFX.good(); sparks(f.x, H - hh + ch.open * hh);
    f.el.style.transition = 'transform .35s ease-in,opacity .35s ease-in';
    f.el.style.transform = 'translate(' + (x - fs / 2) + 'px,' + (H - hh * (1 - ch.open) - fs * .3) + 'px) scale(.3)'; f.el.style.opacity = 0;
    setTimeout(function () { f.el.remove() }, 380);
    var s = $('slots').children[got.length - 1]; s.className = 'slot on'; s.innerHTML = '<img src="img/f' + f.fi + '.png" alt="">';
    var im = document.createElement('img'), n = got.length - 1; im.src = 'img/f' + f.fi + '.png'; im.style.left = [33, 8, 58, 20, 46, 0, 66, 33, 14, 52][n] + '%'; im.style.top = (n % 3) * -18 + '%'; $('peek').appendChild(im);
    clap(); say(nameOf(f.d));
    if (got.length >= NEED) { state = 'end'; setTimeout(finish, 1500) }
  }
  function bad(f) {
    SFX.bad(); hero.classList.remove('no'); void hero.offsetWidth; hero.classList.add('no');
    f.el.style.transition = 'transform .6s ease-in,opacity .6s';
    f.el.style.transform = 'translate(' + (f.x + (f.x > x ? fs : -fs) - fs / 2) + 'px,' + H + 'px) rotate(200deg) scale(.7)'; f.el.style.opacity = 0;
    setTimeout(function () { f.el.remove() }, 650);
    /* חן 29.11.26: בטעות לא שומעים את המילה, רק צליל שגיאה. חן 5.12.26: טעות מורידה נקודה, הפרח האחרון יוצא מהזר */
    if (got.length) { got.pop(); var s = $('slots').children[got.length]; s.className = 'slot lost'; s.innerHTML = ''; setTimeout(function () { if (s.className === 'slot lost') s.className = 'slot' }, 500); var pk = $('peek').lastChild; if (pk) pk.remove() }
  }
  function sparks(px, py) {
    for (var i = 0; i < 12; i++) { (function (i) {
      var s = document.createElement('span'); s.className = 'spark'; s.style.left = px + 'px'; s.style.top = py + 'px'; s.style.background = ['#EF406E', '#FBC5D6', '#FFD45C', '#8FD9C4'][i % 4]; stage.appendChild(s);
      var a = i / 12 * 6.28; if (s.animate) s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * 70 + 'px,' + Math.sin(a) * 55 + 'px) scale(.3)', opacity: 0 }], { duration: 600, easing: 'ease-out' });
      setTimeout(function () { s.remove() }, 600);
    })(i) }
  }

  /* מסך הסיום: הדמות עם זר גדול מהפרחים שנאספו */
  function finish() {
    items.forEach(function (f) { f.el.remove() }); items = [];
    $('endc').classList.add('show'); $('endt').textContent = L.end;
    var sc = $('scene'), h = Math.min(innerHeight - 170, (innerWidth - 20) * 1.15, 520), w = h * .86;
    sc.style.width = w + 'px'; sc.style.height = h + 'px';
    var heroH = h * .82, heroW = heroH * ch.r;
    var bw = w * .9, bh = h * .66, fd = bw * .34;
    var pos = [[33, 0], [8, 8], [58, 8], [0, 27], [66, 27], [21, 22], [46, 22], [33, 39], [10, 42], [56, 42]];
    var html = '<img class="hero" src="' + ch.img + '" style="left:' + (w - heroW) / 2 + 'px;width:' + heroW + 'px;height:' + heroH + 'px" alt="">';
    html += '<div id="bq" style="left:' + (w - bw) / 2 + 'px;bottom:0;width:' + bw + 'px;height:' + bh + 'px"><img src="img/wrap.png" style="height:72%" alt="">';
    got.forEach(function (g, i) { html += '<div class="bf" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;width:' + fd + 'px;height:' + fd + 'px;--fs:' + fd + 'px;transform:rotate(' + [0, -14, 14, -22, 22, -7, 9, 0, -18, 18][i] + 'deg)"><img class="petal" src="img/f' + g.fi + '.png" style="position:absolute;inset:0;width:100%;height:100%" alt=""><div class="disc">' + face(g.d) + '</div></div>' });
    sc.innerHTML = html + '</div>';
    SFX.win(); confetti(); hush(); setTimeout(function () { say(L.end) }, 600);
    try { parent.postMessage({ wgDone: 1 }, '*') } catch (e) {}
    if (window.WGEnd) WGEnd();
  }
  function confetti() { for (var i = 0; i < 70; i++) { var c = document.createElement('span'); c.className = 'conf'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = ['#EF406E', '#FBC5D6', '#FFD45C', '#8FD9C4', '#9FD3F5'][i % 5]; c.style.animationDuration = 2.2 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * .9 + 's'; document.body.appendChild(c); (function (c) { setTimeout(function () { c.remove() }, 5600) })(c) } }

  /* שליטה: גוררים באצבע או בעכבר, חצים על המסך ובמקלדת */
  var drag = false;
  function point(e) { var r = stage.getBoundingClientRect(); tx = e.clientX - r.left }
  stage.addEventListener('pointerdown', function (e) { if (e.target.closest('.arrow')) return; drag = true; try { stage.setPointerCapture(e.pointerId) } catch (er) {} point(e); e.preventDefault() });
  stage.addEventListener('pointermove', function (e) { if (drag) point(e) });
  /* חן 5.12.26: במחשב מספיק להזיז את העכבר ימינה ושמאלה, בכל גובה בדף (גם מעל הכותרת או הדמות) */
  document.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !drag && state === 'play' && !(keys.l || keys.r)) point(e) });
  ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function () { drag = false }) });
  stage.addEventListener('touchmove', function (e) { e.preventDefault() }, { passive: false });
  [['al', 'l'], ['ar', 'r']].forEach(function (a) {
    var b = $(a[0]);
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); tx = x; keys[a[1]] = 1 });
    b.addEventListener('contextmenu', function (e) { e.preventDefault() });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { keys[a[1]] = 0 }) });
  });
  addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { if (!keys.l) tx = x; keys.l = 1; e.preventDefault(); start() } if (e.key === 'ArrowRight') { if (!keys.r) tx = x; keys.r = 1; e.preventDefault(); start() } });
  addEventListener('keyup', function (e) { if (e.key === 'ArrowLeft') keys.l = 0; if (e.key === 'ArrowRight') keys.r = 0 });
  addEventListener('blur', function () { keys = {}; drag = false });
  addEventListener('resize', size);
  document.addEventListener('click', function (e) { if (L && !(e.target.closest && e.target.closest('#mute,#fs,#wgfs2,#again'))) start() }, true);
  stage.addEventListener('pointerdown', start);

  $('spk').onclick = function () { if (!L || state === 'intro') return; if (state === 'wait') return start(); hush(); say(L.ins); if (L.warn) say(L.warn) };
  $('mute').onclick = function () { muted = !muted; $('muteX').style.display = muted ? '' : 'none'; if (muted) { hush(); go() } };
  $('fs').onclick = function () { var d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d) };
  $('again').onclick = function () { newGame(); start() };
  function fit() { var e = $('ins'), s = 20; e.style.fontSize = s + 'px'; while (s > 12 && e.scrollHeight > s * 3.2 + 2) { e.style.fontSize = --s + 'px'; window.InsShow && InsShow.apply(e) } }
  addEventListener('resize', fit); if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit) }

  window.__C = function () { return { state: state, got: got.length, x: x, W: W, H: H, openY: ch ? H - hh + ch.open * hh : 0, items: items.map(function (f) { return { x: f.x, y: f.y, ok: f.ok, w: f.d.w } }), ch: ch && ch.img } };
  window.__Cx = function (v) { tx = v };

  fetch('levels.json?v=12').then(function (r) { return r.json() }).then(function (j) {
    chars = j.chars; L = j.levels[Q.get('l')] || j.levels.syl2; NEED = L.need || NEED; $('ins').textContent = L.show || L.ins; /* show: בלי אות כתובה בשלב הצלילים (חן, 30.12.26) */ window.InsShow && InsShow.apply($('ins')); fit(); newGame();
  });
})();
