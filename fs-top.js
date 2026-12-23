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
    if (e.data.wgTopFs) { window.__wgTopFs = 1; window.__wgTopFsForce = !!e.data.force }
    if (e.data.wgMute) { try { [].forEach.call(document.querySelectorAll('audio,video'), function (a) { a.pause() }) } catch (x) {} }
  });
  addEventListener('click', function (ev) {
    if (document.fullscreenElement || document.webkitFullscreenElement) return; /* המשחק עצמו במסך מלא אמיתי: הכפתור יוצא ממנו כרגיל (23.12.26) */
    var ua = navigator.userAgent, apple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    /* משחקים בלי הסקריפט של מסך מלא לא מדווחים __fsOK: במחשב ובאנדרואיד המסגרת מתירה מסך מלא אמיתי (23.12.26) */
    var fsOK = window.__fsOK !== undefined ? window.__fsOK : (!apple && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled));
    if (!window.__wgTopFs || (fsOK && !window.__wgTopFsForce)) return; // מסך מלא אמיתי עובד (מחשב, אנדרואיד): נשאר כמו שהיה
    var t = ev.target && ev.target.closest && ev.target.closest(SEL); if (!t) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var u = location.href.split('#')[0].replace(/[?&]fsm=1/g, '');
    u += (u.indexOf('?') < 0 ? '?' : '&') + 'wgov=1' + (t.id === 'gofs' ? '&autostart=1' : '');
    post({ wgFsReq: 1, url: u });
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
