/* מסך מלא בתוך אותו עמוד (חן, 18.12.26: "יוצאים מהתוכנית, סוגרים מסך מלא ולא מצליחים לחזור לתוכנית").
   באייפד ובאייפון אין מסך מלא אמיתי בתוך האתר, והמשחק נפתח בלשונית חדשה שממנה הלכו לאיבוד.
   כשהאתר תומך (fs-overlay.js באתר שולח wgTopFs), כפתור המסך המלא פותח את המשחק בשכבה מעל השיעור, באותו עמוד.
   בתוך השכבה (wgov=1): כפתורי המסך המלא של המשחק מוסתרים, וה-X של סיום המשחק סוגר את השכבה. */
(function () {
  if (window.__wgFsTop) return; window.__wgFsTop = 1;
  var top = window.self === window.top; if (top) return;
  var OV = /[?&]wgov=1/.test(location.search);
  var SEL = '#fs,#gofs,#full,#btn-fs,button[aria-label="מסך מלא"],button[aria-label="מסך מלא לרוחב"],[data-fsb],#wgfs2';
  var T = window.top;
  function post(m) { try { T.postMessage(m, '*') } catch (e) {} }
  if (OV) {
    window.__wgInOverlay = 1;
    var s = document.createElement('style');
    s.textContent = SEL.split(',').filter(function (x) { return x !== '#gofs' }).join(',') + '{display:none!important}';
    (document.head || document.documentElement).appendChild(s);
    /* המשחק כותב לכפתור display בסגנון ישיר, לכן מסתירים גם בסגנון ישיר */
    var hide = function () { try { [].forEach.call(document.querySelectorAll(SEL), function (b) { if (b.id !== 'gofs' && b.style.getPropertyValue('display') !== 'none') b.style.setProperty('display', 'none', 'important') }) } catch (e) {} };
    setInterval(hide, 400); hide();
    window.__wgOvExit = function () { post({ wgFsExit: 1 }) };
    return;
  }
  addEventListener('message', function (e) {
    if (e.source !== T || !e.data) return;
    if (e.data.wgTopFs) { window.__wgTopFs = 1; window.__wgTopFsForce = !!e.data.force; if (e.data.inplace && !window.__wgTopIn) post({ wgHere: 1 }); window.__wgTopIn = !!e.data.inplace }
    if (e.data.wgMute) hush();
    if ('wgOv' in e.data) over(!!e.data.wgOv);
    if (e.data.wgOpen && !window.__wgInOverlay) ask(''); /* האתר פותח את המשחק הזה כהבא ברצף */
  });
  post({ wgHere: 1 });
  window.__wgOvNext = function () { post({ wgNext: 1 }) };
  /* הגדלה במקום (30.12.26): האתר מגדיל את המשחק הזה עצמו, בלי לטעון אותו מחדש. כאן רק מסתירים את כפתורי המסך המלא ומדווחים את הגודל */
  var st = null, drew = 0, size = function () { return { w: innerWidth, h: innerHeight, fix: /coloring/.test(location.pathname) || document.documentElement.classList.contains('clrg') || drew ? 1 : 0 } }, tell = function () { if (st) post({ wgSize: size() }) };
  function over(on) {
    window.__wgInOverlay = on ? 1 : 0; window.__wgOvExit = on ? function (done) { post({ wgFsExit: 1, done: done ? 1 : 0 }) } : null; if (on) wake();
    if (on && !st) { st = document.createElement('style'); st.textContent = SEL + '{display:none!important}'; (document.head || document.documentElement).appendChild(st); tell(); [300, 650, 1200].forEach(function (t) { setTimeout(tell, t) }); hid = []; hideB(); hiv = setInterval(hideB, 400) }
    if (!on) { var we = document.getElementById('wgend'); if (we) we.remove() }
    if (!on && st) { st.remove(); st = null; clearInterval(hiv); hid.forEach(function (a) { if (a[1]) a[0].style.setProperty('display', a[1], a[2]); else a[0].style.removeProperty('display') }) }
  }
  var hid = [], hiv = 0;
  function hideB() { [].forEach.call(document.querySelectorAll(SEL), function (b) { if (getComputedStyle(b).display === 'none') return; hid.push([b, b.style.getPropertyValue('display'), b.style.getPropertyPriority('display')]); b.style.setProperty('display', 'none', 'important') }) }
  /* fix: משחק צביעה או כתיבה על לוח. שינוי הגודל הפנימי מוחק את מה שהילד כבר צייר, ולכן האתר רק מגדיל אותו כמו זכוכית מגדלת */
  addEventListener('pointerdown', function (e) { if (/\/play\//.test(location.pathname) && e.target && e.target.tagName === 'CANVAS') drew = 1 }, true);
  addEventListener('resize', tell);
  /* קול אחד בכל רגע (30.12.26): כשנוגעים במשחק הזה, האתר משתיק את האחרים. משחק מושתק ממשיך בשקט ולא נתקע, וחוזר להישמע בנגיעה בו */
  var hushed = 0, active = 0, meds = [], ctxs = [], off = function () { try { return sessionStorage.getItem('twk_mute') === '1' } catch (e) { return false } };
  function own(m) { meds.forEach(function (a) { try { if (m && !a.muted) { a.muted = true; a.__hu = 1 } else if (!m && a.__hu) { a.muted = false; a.__hu = 0 } } catch (e) {} }); ctxs.forEach(function (c) { try { c.__hg.gain.value = m ? 0 : 1 } catch (e) {} }) }
  function hush() { active = 0; if (hushed) return; hushed = 1; if (window.__twkMute) { if (!off()) window.__twkMute(true) } else own(true) }
  function wake() { if (hushed) { hushed = 0; if (window.__twkMute) { if (!off()) window.__twkMute(false) } else own(false) } if (!active) { active = 1; post({ wgTouch: 1 }) } }
  ['pointerdown', 'touchstart'].forEach(function (t) { addEventListener(t, wake, { capture: true, passive: true }) });
  /* משחקים בלי בקר הקול הקבוע */
  function track() {
    if (window.__twkAudio) return;
    try { var op = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (meds.indexOf(this) < 0) meds.push(this); if (hushed && !this.muted) { this.muted = true; this.__hu = 1 } return op.apply(this, arguments) } } catch (e) {}
    try { var oc = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d) { if (d instanceof AudioDestinationNode) { var c = d.context; if (!c.__hg) { c.__hg = c.createGain(); oc.call(c.__hg, d); c.__hg.gain.value = hushed ? 0 : 1; ctxs.push(c) } if (this !== c.__hg) { var a = [].slice.call(arguments); a[0] = c.__hg; return oc.apply(this, a) } } return oc.apply(this, arguments) } } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', track); else track();
  function ask(extra) {
    var u = location.href.split('#')[0].replace(/[?&]fsm=1/g, '');
    u += (u.indexOf('?') < 0 ? '?' : '&') + 'wgov=1' + extra;
    post({ wgFsReq: 1, url: u, size: window.__wgTopIn ? size() : null });
  }
  addEventListener('click', function (ev) {
    if (document.fullscreenElement || document.webkitFullscreenElement) return; /* המשחק עצמו במסך מלא אמיתי: הכפתור יוצא ממנו כרגיל (23.12.26) */
    var ua = navigator.userAgent, apple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    /* משחקים בלי הסקריפט של מסך מלא לא מדווחים __fsOK: במחשב ובאנדרואיד המסגרת מתירה מסך מלא אמיתי (23.12.26) */
    var fsOK = window.__fsOK !== undefined ? window.__fsOK : (!apple && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled));
    if (!window.__wgTopFs || (fsOK && !window.__wgTopFsForce && !(window.__wgTopIn && /Android/i.test(ua)))) return; // מסך מלא אמיתי עובד (מחשב, אנדרואיד): נשאר כמו שהיה
    var t = ev.target && ev.target.closest && ev.target.closest(SEL); if (!t) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    ask(t.id === 'gofs' ? '&autostart=1' : '');
    if (window.__wgTopIn && t.id === 'gofs') { var g = document.getElementById('go'); if (g) g.click() }
  }, true);
})();

/* בלי הגדלה בצביטה (חן, 18.12.26: "הילד לחץ עם שתי אצבעות וזה הגדיל את המסך ואני לא מצליחה להקטין"): באייפד ובאייפון הדפדפן מתעלם מ-user-scalable=no,
   ולכן חוסמים בעצמנו מחוות של שתי אצבעות והקשה כפולה בתוך המשחק, וגם במסך מלא. */
(function () { try { if (window.__wgNoZoom) return; window.__wgNoZoom = 1;
  var o = { passive: false }, stop = function (e) { if (e.cancelable) e.preventDefault() };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) { document.addEventListener(t, stop, o) });
  document.addEventListener('touchstart', function (e) { if (e.touches && e.touches.length > 1) stop(e) }, o);
  document.addEventListener('touchmove', function (e) { if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) stop(e) }, o);
  document.addEventListener('wheel', function (e) { if (e.ctrlKey) stop(e) }, o);
  var m = document.querySelector('meta[name=viewport]'); if (m && !/maximum-scale/.test(m.content)) m.content += ',maximum-scale=1,user-scalable=no';
  var st = document.createElement('style'); st.textContent = 'html{touch-action:pan-x pan-y}'; (document.head || document.documentElement).appendChild(st);
} catch (x) {} })();
