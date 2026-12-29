/* נעילה בזמן הקראת ההוראה (חן, 3.12.26: "אני לא רוצה שתהיה אפשרות לחיצה לפני שמסיימים את הקראת ההוראה").
   קובץ אחד לכל המשחקים: נטען לבד מתוך end-fs.js, ובחבילות המועדון מתוך התבנית (season-agent/lib/common.mjs).
   מה נחשב הוראה: קול שהמשחק השמיע לבד, ולא מיד אחרי נגיעה של הילד:
   1. הקול הראשון אחרי הנגיעה הראשונה במשחק (כפתור הפליי / ההתחלה),
   2. כל קול שמתחיל יותר מ-250ms אחרי הנגיעה האחרונה (שאלה חדשה שעולה לבד, השלב הבא).
   קול שנשמע מיד בנגיעה (משוב, רמקול, שם של כרטיס) לא נועל. מוזיקת רקע (loop), סרטונים וקול מושתק לא נועלים.
   בזמן הנעילה כל נגיעה במשחק נבלעת, חוץ מכפתורי מסך מלא, השתקה ומסך הסיום. מקסימום 20 שניות לכל קול, ליתר ביטחון.
   כיבוי למשחק מסוים: window.WG_INS_LOCK=false לפני הטעינה, או ?noinslock בכתובת (לבדיקות). */
(function () {
  if (window.WGInsLock) return;
  var L = location, q = L.search;
  if (window.WG_INS_LOCK === false || /[?&](noinslock|nogate)\b/.test(q) || /\/(mapping|progress|studio|review|prompter|voice-test|lectures|letter-videos|vid|reviews)\//.test(L.pathname)) { window.WGInsLock = { locked: function () { return false } }; return }
  var GAP = 250, CAP = 20000;
  var firstTap = 0, lastTap = 0, lastUp = 0, lastMove = 0, pressing = false, firstAudioSeen = false, act = [], blockedSeq = 0;
  function now() { return Date.now() }
  function isInstr() {
    if (window.WG_INS_LOCK === false) return false;
    if (!firstTap) return true; /* קול לפני כל נגיעה (נדיר) */
    if (!firstAudioSeen) { firstAudioSeen = true; return true }
    /* __HOLDFIX (חן, 4.12.26: "כבר ביקשתי, בדוק למה זה לא היה ככה"): אצבע שנשארה על המסך אחרי מבוך או פאזל
       נחשבה "ציור", והשאלה הבאה לא ננעלה. עכשיו רק אצבע שזזה ממש עכשיו (עד 1.5 שניות) נחשבת תגובה לילד */
    var act0 = Math.max(lastTap, lastMove);
    if (pressing && now() - act0 < 1500) return false;
    return now() - Math.max(act0, lastUp) > GAP;
  }
  function track(o) { act.push(o); upd() }
  function alive(o) {
    if (now() - o.t > CAP) return false;
    if (o.k === 'a') { var a = o.a; if (a.ended || a.error) return false; if (a.paused && now() - o.t > 600) return false; return true }
    if (o.k === 'b') return !o.done && now() < o.end;
    if (o.k === 's') { if (now() - o.t < 400) return true; return !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) }
    return false;
  }
  var root = document.documentElement;
  function locked() { act = act.filter(alive); return act.length > 0 }
  /* __VEIL (חן, 14.12.26: "אני רוצה מסך עם שקיפות בזמן ההנחיה, אחרת הילד מנסה ללחוץ שוב ושוב"): כל עוד המשחק נעול רואים
     מעליו מסך בהיר שקוף, וכשהוא נעלם אפשר לשחק. קול קצר (שם של אות, משוב) לא מקפיץ מסך: רק קול שנשאר לו יותר מ-0.9 שניות */
  function longOne() { return act.some(function (o) { if (o.v) return true; var left = o.k === 'a' ? (o.a.duration || 0) - (o.a.currentTime || 0) : o.k === 'b' ? (o.end - now()) / 1000 : 1; if (left > .9) o.v = 1; return !!o.v }) }
  var veilOff = 0;
  function upd() { var on = locked(); root.classList.toggle('wg-ins-locked', on); if (on && longOne()) { clearTimeout(veilOff); veilOff = 0; root.classList.add('wg-ins-veil') } else if (!on && !veilOff) veilOff = setTimeout(function () { veilOff = 0; if (!locked()) root.classList.remove('wg-ins-veil') }, 180); if (on) setTimeout(upd, 80) }
  /* קול רגיל */
  try {
    var P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      var r = P.apply(this, arguments), a = this;
      try {
        if (!(a instanceof HTMLVideoElement) && !a.loop && !a.muted && a.volume > 0 && !/^data:/.test(a.src || a.currentSrc || '') && isInstr()) {
          var o = { k: 'a', a: a, t: now() }; track(o);
          if (r && r.catch) r.catch(function () { o.t = 0; upd() });
        }
      } catch (e) {}
      return r;
    };
  } catch (e) {}
  /* Web Audio (קבצים ארוכים מחצי שנייה, לא צלילי משוב קצרים) */
  try {
    var S = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function () {
      var r = S.apply(this, arguments);
      try { if (this.buffer && this.buffer.duration > .8 && !this.loop && isInstr()) { var o = { k: 'b', t: now(), end: now() + this.buffer.duration * 1000 / ((this.playbackRate && this.playbackRate.value) || 1) + 100 }; this.addEventListener('ended', function () { o.done = true; upd() }); track(o) } } catch (e) {}
      return r;
    };
  } catch (e) {}
  /* קול ממוחשב */
  try {
    if (window.speechSynthesis) { var sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = function (u) { try { if (isInstr()) track({ k: 's', t: now() }) } catch (e) {} return sp(u) } }
  } catch (e) {}
  function allowed(t) {
    if (!t || !t.closest) return false;
    return !!t.closest('#wgend,#wgcover,.wgx,.wgagain,[aria-label*="מסך מלא"],[aria-label*="השתק"],[aria-label*="צליל"],[aria-label*="מוזיקה"],[aria-label*="יציאה"],[data-ins-ok]');
  }
  function down(e) {
    if (!e.isTrusted) return;
    if (locked() && !allowed(e.target)) { blockedSeq = now(); e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); return }
    /* __NEWTOUCH (30.12.26): נגיעה חדשה אחרי שההנחיה נגמרה. בלי זה השחרור שלה נבלע בגלל נגיעה קודמת שנחסמה, והפריט נשאר תקוע באוויר */
    if (e.type === 'pointerdown') blockedSeq = 0;
    if (e.type === 'pointerdown' || (e.type === 'touchstart' && !window.PointerEvent)) { var t = now(); if (!firstTap) firstTap = t; lastTap = t; pressing = true }
  }
  function after(e) {
    if (!e.isTrusted) return;
    if ((e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'touchend') && !blockedSeq) { pressing = false; lastUp = now() }
    if (blockedSeq && now() - blockedSeq < 1500) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); if (e.type === 'click') blockedSeq = 0 }
  }
  function mv(e) { if (e.isTrusted && pressing) lastMove = now() }
  ['pointermove', 'touchmove'].forEach(function (n) { window.addEventListener(n, mv, { capture: true, passive: true }) });
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (n) { window.addEventListener(n, down, { capture: true, passive: false }) });
  ['pointerup', 'pointercancel', 'mouseup', 'touchend', 'click'].forEach(function (n) { window.addEventListener(n, after, { capture: true, passive: false }) });
  var st = document.createElement('style'); st.textContent = 'html.wg-ins-locked,html.wg-ins-locked *{cursor:progress!important}body::after{content:"";position:fixed;inset:0;z-index:2147482000;pointer-events:none;background:rgba(255,255,255,0);transition:background .22s}html.wg-ins-veil body::after{background:rgba(255,250,252,.62)}';
  (document.head || root).appendChild(st);
  window.WGInsLock = { locked: locked };
})();
