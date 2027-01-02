/* כותבים אות בכתב יד, ואז גוררים אותה מתחת לאות הדפוס המתאימה (חן, 2.1.27). נפתח עם ktav/index.html?pair=1..4
   22 אותיות לפי סדר הא-ב ב-4 קבוצות של 5-6. האותיות לכתיבה מגיעות בסדר מעורבב, כדי שהילד יזהה את האות ולא ישלים לפי המקום.
   הציור עצמו (נקודת התחלה, חצים, הדגמה) הוא של index.html, ולכן כל תיקון שם חל גם כאן. */
(function () {
  'use strict';
  var m = /[?&]pair=(\d)/.exec(location.search); if (!m) return;
  var G = ['אבגדה', 'וזחטי', 'כלמנסע', 'פצקרשת'], gi = Math.min(4, Math.max(1, +m[1])) - 1, doneG = {};
  var W = 'כִּתְבוּ אֶת הָאוֹת בִּכְתָב יָד', D = 'גִּרְרוּ אוֹתָהּ מִתַּחַת לְאוֹת הַדְּפוּס הַמַּתְאִימָה';
  var order = [], pos = 0, stage = 'write', tile = null, heardD = false, tm = 0, home = null;
  var $ = function (i) { return document.getElementById(i) };
  document.title = 'כותבים בכתב יד וגוררים לאות הדפוס | חן קלימיאן';
  var st = document.createElement('style');
  st.textContent = '.pick{grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 8px}.pick button{height:32px;font-size:17px}' +
    '.title{font-size:20px!important;line-height:1.15;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;text-align:center}.sub{display:none}' +
    '.prow{display:grid;gap:6px;direction:rtl;margin:0 0 8px}.pcol{border:2.5px solid #FBC5D6;border-radius:16px;background:#FDE1EA;padding:2px 3px 4px;cursor:pointer;transition:transform .15s,background .2s}' +
    '.pcol b{display:block;text-align:center;font:800 34px/42px Rubik,sans-serif;color:#4A2C3A}.pslot{aspect-ratio:1;border:2px dashed #E59BB5;border-radius:11px;background:#fff}.pslot svg{display:block;width:100%;height:100%}' +
    '.pcol.ok{background:#C4E8D7;border-color:#8FD3B6;cursor:default}.pcol.ok .pslot{border:2px solid #8FD3B6}.pcol.no{opacity:.45}.pcol.hov{transform:scale(1.07);background:#FBC5D6}' +
    '.drag-on .pcol:not(.ok):not(.no) .pslot{animation:pslot 1.3s ease-in-out infinite}@keyframes pslot{50%{background:#FDE1EA;border-color:#EF406E}}' +
    '.ptile{position:fixed;z-index:60;margin:0;border:3px solid #EF406E;border-radius:24px;background:#fff;box-shadow:0 8px 20px rgba(184,35,107,.25);touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}.ptile svg{display:block;width:100%;height:100%;pointer-events:none}' +
    '.ptile.back{transition:left .3s,top .3s,width .2s,height .2s}.ptile.idle{animation:ptile 1.3s ease-in-out infinite}@keyframes ptile{50%{transform:scale(1.07)}}' +
    '.boardbox{position:relative}.drag-on #layers,.drag-on #markers,.drag-on #demo-layer,.fin #layers,.fin #markers,.fin #demo-layer{visibility:hidden}' +
    '.psum{position:absolute;inset:0;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:8px;padding:10px;direction:rtl}.psum div{width:calc((100% - 17px)/3);height:calc((100% - 9px)/2);display:flex;align-items:center;justify-content:center;background:#fff;border:2.5px solid #8FD3B6;border-radius:18px;min-height:0;overflow:hidden}.psum b{font:800 clamp(30px,10vw,46px)/1 Rubik,sans-serif;color:#4A2C3A}.psum svg{width:55%;max-height:90%}.btns.quiet{visibility:hidden}';
  document.head.appendChild(st);
  var row = document.createElement('div'); row.className = 'prow'; $('boardbox').parentNode.insertBefore(row, $('boardbox'));
  var spk = document.querySelector('.sspk'), btns = document.querySelector('.btns');
  var pic = function (l) { return '<svg viewBox="15 15 270 270" aria-hidden="true"><path d="M24 40H276M24 260H276" stroke="#B7CDE0" stroke-width="5" stroke-dasharray="12 12" stroke-linecap="round"/>' + ALL[l].map(function (s) { return '<path d="' + s.d + '" fill="none" stroke="#2F9C74" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>' }).join('') + '</svg>' };
  function title(t) { var h = $('title'); h.textContent = ''; var s = document.createElement('span'); s.textContent = t; h.appendChild(spk); h.appendChild(s) }
  function play(u) { if (!u) return; vAu.onended = null; vAu.src = u; vAu.play().catch(function () { }) }
  function ins() { var t = stage === 'drag' ? D : W; HenVoice.url(t, '../play/assets/tts/' + HenVoice.key(t) + '.mp3', play) }
  window.sayL = function (full) { if (full) ins() };
  window.pick = function () {
    var b = $('pick'); b.innerHTML = '';
    G.forEach(function (g, i) { var x = document.createElement('button'); x.type = 'button'; x.textContent = g[0] + '-' + g[g.length - 1]; x.setAttribute('aria-label', 'האותיות ' + g.split('').join(' ')); x.className = (i === gi ? 'on ' : '') + (doneG[i] ? 'ok' : ''); x.onclick = function () { start(i) }; b.appendChild(x) })
  };
  function shuffle(a) { var s = a.slice(), k; do { for (k = s.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), t = s[k]; s[k] = s[r]; s[r] = t } } while (s.join() === a.join()); return s }
  function start(i) {
    clearTimeout(tm); gi = i; pos = 0; var L = G[i].split(''); order = shuffle(L); drop(); card.classList.remove('fin'); var o = document.querySelector('.psum'); if (o) o.remove();
    row.style.gridTemplateColumns = 'repeat(' + L.length + ',1fr)'; row.innerHTML = '';
    L.forEach(function (l) { var c = document.createElement('div'); c.className = 'pcol'; c.dataset.l = l; c.innerHTML = '<b>' + l + '</b><div class="pslot"></div>'; c.onclick = function () { if (stage === 'drag' && tile && !tile.__d) put(c) }; row.appendChild(c) });
    window.pick(); write();
  }
  function write() { stage = 'write'; LET = order[pos]; CFG.strokes = ALL[LET]; card.classList.remove('drag-on'); btns.classList.remove('quiet'); title('כתבו את האות בכתב יד'); [].forEach.call(row.children, function (c) { c.classList.remove('no') }); reset() }
  function drop() { if (tile) tile.remove(); tile = null }
  /* האות נכתבה: היא הופכת לכרטיס שאפשר לגרור */
  window.celebrate = function () {
    stopDemo(); clearIdle(); strokeChime(); btns.classList.add('quiet');
    S.forEach(function (s) { s.prog.style.transition = 'stroke .5s ease'; s.prog.setAttribute('stroke', UNI) });
    stage = 'wait'; clearTimeout(tm); tm = setTimeout(grab, 750);
  };
  function place() { if (!tile || tile.__d) return; var r = svg.getBoundingClientRect(), z = Math.min(r.width, r.height) * .56; home = { x: r.left + (r.width - z) / 2, y: r.top + (r.height - z) / 2, z: z }; tile.style.cssText = 'width:' + z + 'px;height:' + z + 'px;left:' + home.x + 'px;top:' + home.y + 'px' }
  function grab() {
    stage = 'drag'; card.classList.add('drag-on'); title('גררו אותה מתחת לאות הדפוס המתאימה');
    tile = document.createElement('div'); tile.className = 'ptile idle'; tile.setAttribute('role', 'img'); tile.setAttribute('aria-label', 'האות שכתבתם'); tile.innerHTML = pic(LET); document.body.appendChild(tile); place();
    var t = tile, dx = 0, dy = 0, hov = null;
    t.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault() }, { passive: false });
    t.onpointerdown = function (e) { if (stage !== 'drag') return; e.preventDefault(); t.__d = 1; t.classList.remove('idle', 'back'); try { t.setPointerCapture(e.pointerId) } catch (x) { }
      var z = Math.max(74, Math.min(home.z, row.children[0].offsetWidth * 1.5)), r = t.getBoundingClientRect(); dx = (e.clientX - r.left) / r.width * z; dy = (e.clientY - r.top) / r.height * z; t.style.width = t.style.height = z + 'px'; mv(e); note(392, .12, .06) };
    function mv(e) { t.style.left = e.clientX - dx + 'px'; t.style.top = e.clientY - dy + 'px'; var h = col(t); if (h !== hov) { if (hov) hov.classList.remove('hov'); if (h) h.classList.add('hov'); hov = h } }
    t.onpointermove = function (e) { if (t.__d) mv(e) };
    t.onpointerup = t.onpointercancel = function (e) { if (!t.__d) return; t.__d = 0; if (hov) hov.classList.remove('hov'); var c = e.type === 'pointerup' ? col(t) : null; hov = null; if (c) put(c); else back() };
    if (!heardD) { heardD = true; ins() }
  }
  /* הטור הקרוב ביותר למרכז האות, כשהיא נוגעת בשורה. סלחני לאצבע קטנה */
  function col(t) { var r = t.getBoundingClientRect(), R = row.getBoundingClientRect(), x = r.left + r.width / 2; if (r.top > R.bottom + 4 || r.bottom < R.top - 20) return null; var b = null, bd = 1e9; [].forEach.call(row.children, function (c) { var q = c.getBoundingClientRect(), d = Math.abs(q.left + q.width / 2 - x); if (d < bd) { bd = d; b = c } }); return bd < R.width / row.children.length && !b.classList.contains('ok') && !b.classList.contains('no') ? b : null }
  function back() { var t = tile; if (!t) return; t.classList.add('back'); t.style.left = home.x + 'px'; t.style.top = home.y + 'px'; t.style.width = t.style.height = home.z + 'px'; setTimeout(function () { if (tile === t && !t.__d) { t.classList.remove('back'); t.classList.add('idle'); place() } }, 340) }
  function put(c) {
    if (stage !== 'drag' || c.classList.contains('ok') || c.classList.contains('no')) return;
    if (c.dataset.l !== LET) { c.classList.add('no'); note(262, .22, .07); note(208, .3, .06, .12); back(); return }   /* טעות: ניסיון נוסף, בלי לגלות את התשובה */
    stage = 'wait'; c.classList.add('ok'); c.querySelector('.pslot').innerHTML = pic(LET); drop(); strokeChime(); confetti();
    HenVoice.letter(LET, '', play); pos++; clearTimeout(tm); tm = setTimeout(pos < order.length ? write : finish, 1500);
  }
  function finish() {
    stage = 'end'; doneG[gi] = 1; window.pick(); card.classList.remove('drag-on'); card.classList.add('fin'); title('כל הכבוד!');
    var o = document.createElement('div'); o.className = 'psum'; o.innerHTML = G[gi].split('').map(function (l) { return '<div><b>' + l + '</b>' + pic(l) + '</div>' }).join(''); $('boardbox').appendChild(o);
    fanfare(); confetti(); setTimeout(confetti, 600); btns.classList.remove('quiet');
    ['btn-demo', 'btn-reset'].forEach(function (i) { $(i).classList.add('hidden') }); $('btn-again').classList.remove('hidden'); $('btn-next').classList.remove('hidden');
    if (G.every(function (g, i) { return doneG[i] })) { try { parent.postMessage({ wgDone: true }, '*') } catch (e) { } try { if (window.WGEnd) { WGEnd.replay = function () { doneG = {}; start(0) }; WGEnd() } } catch (e) { } }
  }
  $('btn-again').onclick = function () { start(gi) };
  $('btn-next').textContent = 'לאותיות הבאות'; $('btn-next').onclick = function () { start((gi + 1) % G.length) };
  ['resize', 'orientationchange'].forEach(function (ev) { addEventListener(ev, function () { setTimeout(place, 250) }) });
  window.__pair = { st: function () { return { stage: stage, let: LET, gi: gi, pos: pos, n: order.length } } };
  start(gi);
})();
