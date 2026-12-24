/* שער כניסה למשחקים (חן, 4.11.26): המשחק נפתח בלי בעיה כשהוא בתוך האתר של חן או התוכנית (הטמעה, או כפתור מסך מלא שנפתח משם).
   מי שפותח קישור ישיר שהועבר אליה חייבת להתחבר לאתר, ורק מי שיש לה מנוי פעיל בתוכנית נכנסת.
   שימו לב (גילוי נאות): הדף סטטי, ולכן זו הגנה מפני העברת קישורים, לא הגנה מוחלטת מפני מי שמתעקש ויודע לערוך קוד בדפדפן. */
/* שינה של משחקים רחוקים (חן, 18.12.26: בטאבלט "נתקע, איטי, התוכנית נעלמה"): בשלב אחד יש עד 25 משחקים, וכולם נטענו יחד
   עד שלטאבלט נגמר הזיכרון. משחק בתוך האתר מתחיל "ישן" (דף קל), והאתר (lazy-games.js) מעיר אותו כשמתקרבים אליו
   ומרדים אותו כשמתרחקים מאוד. בלי האתר (אין תשובה תוך 2.5 שניות) המשחק מתעורר לבד. */
(function () {
  try {
    if (window.top === window.self) return;
    var q = location.search;
    if (/[?&](wgov|fsm)=1/.test(q) || /[?&]nosleep/.test(q)) return;
    var T = window.top, woke = /[?&]wgwake=1/.test(q);
    var withWake = function (u) { var h = u.split('#'); return h[0] + (h[0].indexOf('?') < 0 ? '?' : '&') + 'wgwake=1' + (h.length > 1 ? '#' + h.slice(1).join('#') : '') };
    var strip = function (u) { return u.replace(/([?&])wgwake=1(&|(?=#)|$)/, function (m, a, b) { return b === '&' ? a : '' }) };
    var go = function (u) { if (window.__wgNav) return; window.__wgNav = 1; location.replace(u) };
    /* משחק שמשחקים בו לא נרדם (חן, 23.12.26: "במסך מלא זה מתכווץ חזרה לבד"): הרדמה טוענת את המשחק מחדש, יוצאת ממסך מלא ומאפסת התקדמות */
    var lastTouch = 0, fsNow = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement) };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) { addEventListener(t, function () { lastTouch = Date.now() }, true) });
    addEventListener('message', function (e) {
      if (e.source !== T || !e.data || typeof e.data !== 'object') return;
      if (e.data.wgWake || e.data.wgSleep) window.__wgGotTop = 1; // רק הודעת שינה/השכמה מבטלת את ההתעוררות העצמית
      if (e.data.wgWake && !woke) go(withWake(location.href));
      else if (e.data.wgSleep && woke) { if (fsNow() || window.__wgInOverlay || Date.now() - lastTouch < 180000) return; go(strip(location.href)) }
    });
    if (woke) return;
    window.__wgSleeping = 1;
    try { window.stop() } catch (x) {}
    var paint = function () {
      document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
        '<body dir="rtl" style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#FDF5F8;font:700 18px Rubik,Arial,sans-serif;color:#B8236B">המשחק נטען...</body>';
      document.addEventListener('click', function () { go(withWake(location.href)) });
    };
    paint();
    try { T.postMessage({ wgHello: 1 }, '*') } catch (x) {}
    setTimeout(function () { if (!window.__wgGotTop) go(withWake(location.href)) }, 2500);
  } catch (x) {}
})();
(function () {
  if (window.__wgSleeping) return;
  var H = location.hostname;
  var qs = new URLSearchParams(location.search);
  if (/^(localhost|127\.0\.0\.1)$/.test(H) && !qs.has('wgtest')) return;
  /* משחקי דוגמה ציבוריים (חן, 15.11.26): נפתחים לכולן בלי התחברות, כדי לשלוח ללקוחות. להוסיף כאן עוד מזהי משחק לפי בקשה */
  /* חן, 24.12.26: g4yir הוא משחק התנסות ונשאר פתוח לכולם. לא להסיר מהרשימה בלי בקשה מפורשת שלה */
  if (/\/games\/(g4yir)\//.test(location.pathname) && !qs.has('wgtest')) return;
  var okHost = function (h) { return h === H || /^(localhost|127\.0\.0\.1)$/.test(h) || /(^|\.)talkwithkids\.co\.il$/.test(h) || /(^|\.)(wixusercontent\.com|filesusr\.com|usrfiles\.com|wix\.com|wixsite\.com|editorx\.io|wixstudio\.com)$/.test(h) };
  var ok = false;
  /* כלי המיפוי (חן, 22.11.26): מוצר בתשלום, "המיפוי זה משהו אחר לגמרי". הוא נפתח רק מתוך הפאנל החדש בתשלום באתר של חן (הטמעה או קישור משם),
     או אצל חן עצמה (דגל wg-owner שנקבע בדף הפרטי שלה). התחברות לתוכנית ומנוי פעיל אחר, כולל הכשרה, לא פותחים אותו.
     מעקב ההתקדמות (progress) הוא כלי נפרד וחינמי לכל משתתפות ההכשרה, ולכן עובד כמו שאר המשחקים. */
  var isMap = /\/mapping\//.test(location.pathname);
  var isProg = /\/progress\//.test(location.pathname);
  if (isMap) {
    try { ok = localStorage.getItem('wg-owner') === '1' } catch (e) {}
    /* חן, 2.12.26 ("גישה רק לנשים שרכשו ספציפית את המיפוי, ועדיין לא חיברנו אותו לתוכניות"): עד שיהיה זיהוי רכישה,
       הכלי נפתח רק אצל חן (wg-owner). כניסה מתוך עמוד באתר כבר לא מספיקה, כי כל משתתפת יכולה להגיע מעמוד באתר. */
    var MAP_REFERRER_OK = false;
    if (!ok && MAP_REFERRER_OK && !qs.has('wgtest')) {
      var mh = [];
      try { mh.push(new URL(document.referrer).hostname) } catch (e) {}
      try { for (var j = 0; j < (location.ancestorOrigins || []).length; j++) mh.push(new URL(location.ancestorOrigins[j]).hostname) } catch (e) {}
      ok = mh.some(function (h) { return /(^|\.)talkwithkids\.co\.il$/.test(h) || /(^|\.)(wixusercontent\.com|filesusr\.com|usrfiles\.com|wix\.com|wixsite\.com|editorx\.io|wixstudio\.com)$/.test(h) });
    }
    if (ok) return;
  }
  /* קישור אישי (חן, 16.12.26): מי שלא בתוכנית (למשל מישהי מהצוות) מקבלת קישור עם k=<קוד סודי>, שפותח רק את התיקייה שלו.
     כאן שמור רק "טביעת אצבע" של הקוד, לא הקוד עצמו. לביטול גישה: למחוק את השורה שלה. הקוד נשמר במכשיר שלה, ונמחק מהכתובת כדי שלא יועתק בטעות. */
  var KEYS = [
    { who: 'דניאלה מהצוות', path: '/mult/', h: '1b17e6jwg6x' }
  ];
  var hk = function (k) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < k.length; i++) { var c = k.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677) } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36) };
  var keyOk = function (k) { if (!k) return false; var x = hk(k); return KEYS.some(function (e) { return e.h === x && location.pathname.indexOf(e.path) !== -1 }) };
  if (!isMap) {
    var kq = qs.get('k');
    if (kq) {
      if (keyOk(kq)) { try { localStorage.setItem('wg-key', kq) } catch (e) {} ok = true }
      try { qs.delete('k'); var ns = qs.toString(); history.replaceState(null, '', location.pathname + (ns ? '?' + ns : '') + location.hash) } catch (e) {}
    }
    if (!ok) { try { ok = keyOk(localStorage.getItem('wg-key')) } catch (e) {} }
    if (ok) return;
  }
  if (!isMap) { try { ok = sessionStorage.getItem('wgok') === '1' } catch (e) {} }
  if (!ok && !isMap) { try { ok = (+localStorage.getItem('wg-member-until') || 0) > Date.now() } catch (e) {} }
  if (!ok && !isMap && !qs.has('wgtest')) {
    var hosts = [];
    try { hosts.push(new URL(document.referrer).hostname) } catch (e) {}
    try { for (var i = 0; i < (location.ancestorOrigins || []).length; i++) hosts.push(new URL(location.ancestorOrigins[i]).hostname) } catch (e) {}
    ok = hosts.some(okHost);
    if (!ok && document.referrer) { try { ok = new URL(document.referrer).hostname === H } catch (e) {} }
  }
  if (ok) { try { sessionStorage.setItem('wgok', '1') } catch (e) {} return }
  /* נחסם: מחליפים את כל הדף במסך כניסה, וכל קוד המשחק לא ירוץ */
  var back = location.origin + location.pathname + (function () { var p = new URLSearchParams(location.search); ['code', 'state', 'error', 'error_description'].forEach(function (k) { p.delete(k) }); var s = p.toString(); return s ? '?' + s : '' })();
  var headHtml = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>כניסה לתוכנית</title>' +
    /*חן 20.12.26: 'יש פונט אחד ורק אז נטען הפונט התקין': הגופן עכשיו מקומי (מהאתר עצמו), נטען מראש, והמסך נחשף רק כשהוא מוכן*/'<link rel="preload" as="font" type="font/woff2" crossorigin href="https://hen-kalimian.github.io/writing-games/catch/fonts/Rubik-800-hebrew.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="https://hen-kalimian.github.io/writing-games/catch/fonts/Rubik-500-hebrew.woff2">' +
    '<style>@font-face{font-family:Rubik;font-weight:500;font-display:block;src:url('+"https://hen-kalimian.github.io/writing-games/catch/fonts/Rubik-500-hebrew.woff2"+') format("woff2");unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}'+
    '@font-face{font-family:Rubik;font-weight:700;font-display:block;src:url('+"https://hen-kalimian.github.io/writing-games/guy-story/fonts/Rubik-700-hebrew.woff2"+') format("woff2");unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}'+
    '@font-face{font-family:Rubik;font-weight:800;font-display:block;src:url('+"https://hen-kalimian.github.io/writing-games/catch/fonts/Rubik-800-hebrew.woff2"+') format("woff2");unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}'+
    'body.wgwait{opacity:0}</style>' +
    '<style>*{box-sizing:border-box}html,body{margin:0;height:100%;font-family:Rubik,Arial,sans-serif;background:linear-gradient(180deg,#fff,#FEF6F5);color:#4A2C3A}' +
    '.w{min-height:100%;display:grid;place-items:center;padding:20px;text-align:center}.c{max-width:420px;background:#fff;border:3px solid #FBC5D6;border-radius:26px;padding:26px 22px;box-shadow:0 6px 18px rgba(184,35,107,.12)}' +
    'h1{font-size:24px;font-weight:800;color:#B8236B;margin:0 0 10px}p{font-size:17px;line-height:1.5;margin:0 0 18px;color:#6b4a5a}' +
    'button,a.b{font:800 19px Rubik,Arial;color:#fff;background:#EF406E;border:0;border-radius:99px;padding:12px 30px;box-shadow:0 4px 0 #D14175;cursor:pointer;text-decoration:none;display:inline-block}' +
    'a.b.alt{background:#fff;color:#D14175;border:3px solid #F8B9B6;box-shadow:none;margin-top:12px}#msg{margin-top:14px;font-size:16px;color:#B8236B;min-height:22px}</style>';
  var bodyHtml = '' +
    '<div class="w"><div class="c"><h1>' + (/\/mapping\//.test(location.pathname) ? 'כלי המיפוי זמין למשתתפים בתוכנית' : 'המשחק הזה זמין לתלמידות של חן בלבד') + '</h1><p id="t">' + (/\/mapping\//.test(location.pathname) ? 'כדי להיכנס' : 'כדי לשחק') + ', התחברו לאתר עם המשתמש של התוכנית. מי שיש לו מנוי פעיל נכנס מיד.</p>' +
    '<button id="go" type="button">התחברות לתוכנית</button><div id="msg"></div><div><a class="b alt" href="https://www.talkwithkids.co.il/">לאתר של חן</a></div></div></div>' +
    '';
  var code = '' +
    'const CLIENT="4eb1ece7-08e9-4d05-9fc7-09c5824b2fc0",BACK=' + JSON.stringify(back) + ',RET="https://hen-kalimian.github.io/writing-games/gate-return.html",OA="wg-gate-oauth";' +
    'const $=id=>document.getElementById(id),msg=t=>{$("msg").textContent=t};' +
    'let sdk=null;async function client(){if(sdk)return sdk;const m=await import("https://esm.sh/@wix/sdk@1.21.16");sdk={m,c:m.createClient({auth:m.OAuthStrategy({clientId:CLIENT})})};return sdk}' +
    '$("go").onclick=async()=>{$("go").disabled=true;msg("עוברים להתחברות...");try{const s=await client();const od=s.c.auth.generateOAuthData(RET,RET);localStorage.setItem(OA,JSON.stringify(od));localStorage.setItem("wg-gate-back",BACK);const {authUrl}=await s.c.auth.getAuthUrl(od);(window.top||window).location.href=authUrl}catch(e){msg("לא הצלחנו לפתוח את ההתחברות, אפשר לנסות שוב");$("go").disabled=false}};';
  if (isMap) { bodyHtml = '<div class="w"><div class="c"><h1>כלי המיפוי זמין בפאנל המיפוי בלבד</h1><p>הכלי נפתח מתוך הפאנל באתר של חן. התחברות לתוכנית אינה מספיקה כדי להיכנס אליו.</p><a class="b" href="https://www.talkwithkids.co.il/">לאתר של חן</a></div></div>'; code = ''; }
  if (isProg) { bodyHtml = bodyHtml.replace('המשחק הזה זמין', 'מעקב ההתקדמות זמין').replace('כדי לשחק', 'כדי להיכנס'); }
    /* מחליפים את כל הדף בצומת חדש: שאר הדף המקורי ימשיך להיטען אל עץ מנותק, ולכן קוד המשחק והצלילים שלו לא ירוצו */
  var nh = document.createElement('html'); nh.setAttribute('lang', 'he'); nh.setAttribute('dir', 'rtl');
  nh.innerHTML = '<head>' + headHtml + '</head><body class="wgwait">' + bodyHtml + '</body>';
  document.replaceChild(nh, document.documentElement);
  (function () { var sh = function () { document.body.classList.remove('wgwait') }; setTimeout(sh, 1500); try { Promise.all([document.fonts.load('800 24px Rubik', 'המשחק'), document.fonts.load('500 17px Rubik', 'כדי')]).then(sh, sh) } catch (e) { sh() } })();
  var sc = document.createElement('script'); sc.type = 'module'; sc.textContent = code; document.body.appendChild(sc);

})();

/* __LETTERBIG (חן, 18.11.26): בכל מקום שכתוב שם של אות במילים ("האות גימל", "באות הא") מופיעה האות עצמה,
   גדולה משאר המשפט ומודגשת במסגרת ורודה. רק על התצוגה; הקול נשאר כמו שהוא. */
(function () {
  try {
    var M = '[\u0591-\u05C7]*';
    var sp = function (w) { return w.split('').join(M) + M };
    var NAMES = [['כף סופית', 'ך'], ['מם סופית', 'ם'], ['נון סופית', 'ן'], ['פא סופית', 'ף'], ['פה סופית', 'ף'], ['צדי סופית', 'ץ'], ['צדיק סופית', 'ץ'], ['שין ימנית', 'שׁ'], ['שין שמאלית', 'שׂ'],
      ['אלף', 'א'], ['בית', 'ב'], ['גימל', 'ג'], ['דלת', 'ד'], ['הא', 'ה'], ['הי', 'ה'], ['ואו', 'ו'], ['וו', 'ו'], ['זין', 'ז'], ['חית', 'ח'], ['טית', 'ט'], ['יוד', 'י'], ['כף', 'כ'], ['למד', 'ל'], ['מם', 'מ'], ['נון', 'נ'],
      ['סמך', 'ס'], ['עין', 'ע'], ['פא', 'פ'], ['פה', 'פ'], ['צדיק', 'צ'], ['צדי', 'צ'], ['קוף', 'ק'], ['ריש', 'ר'], ['שין', 'ש'], ['סין', 'שׂ'], ['תיו', 'ת'], ['תו', 'ת']];
    var alt = NAMES.map(function (n) { return n[0].split(' ').map(sp).join('\\s+') }).join('|');
    var RE = new RegExp('((?:^|[^\u05D0-\u05EA\u0591-\u05C7])(?:[\u05D4\u05D1\u05DC\u05DE\u05D5\u05E9]' + M + ')?' + sp('אות') + '(?:' + sp('יות') + ')?\\s+)(' + alt + ')(?![\u05D0-\u05EA])', 'g');
    var strip = function (s) { return s.replace(/[֑-ׇ]/g, '').replace(/\s+/g, ' ') };
    var MAP = {}; NAMES.forEach(function (n) { MAP[n[0]] = n[1] });
    var css = '.wgL{display:inline-block;font-size:1.45em;font-weight:800;color:#B8236B;background:#FDE1EA;border:2px solid #F8B9B6;border-radius:.35em;padding:0 .24em;margin:0 .06em;line-height:1.15;vertical-align:middle;font-style:normal}';
    var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT|CODE)$/;
    function fix(root) {
      if (!root || !document.body) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
      while ((n = w.nextNode())) { var p = n.parentNode; if (!p || SKIP.test(p.nodeName) || (p.closest && (p.closest('.wgL') || p.closest('svg')))) continue; RE.lastIndex = 0; if (RE.test(n.nodeValue)) list.push(n) }
      list.forEach(function (t) {
        var s = t.nodeValue, out = document.createDocumentFragment(), last = 0, m; RE.lastIndex = 0;
        while ((m = RE.exec(s))) {
          var start = m.index + m[1].length; out.appendChild(document.createTextNode(s.slice(last, start)));
          var g = MAP[strip(m[2])] || m[2]; var e = document.createElement('span'); e.className = 'wgL'; e.textContent = g; out.appendChild(e); last = start + m[2].length;
        }
        out.appendChild(document.createTextNode(s.slice(last)));
        t.parentNode.replaceChild(out, t);
      });
    }
    var queued = false;
    function sched() { if (queued) return; queued = true; setTimeout(function () { queued = false; fix(document.body) }, 40) }
    function start() {
      if (!document.getElementById('wgLcss')) { var st = document.createElement('style'); st.id = 'wgLcss'; st.textContent = css; (document.head || document.documentElement).appendChild(st) }
      fix(document.body);
      try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true }) } catch (e) {}
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  } catch (e) {}
})();

/* מסך מלא בתוך אותו עמוד באייפד ובאייפון (18.12.26): fs-top.js */
(function () { try { if (window.__wgSleeping || window.__wgFsTop || document.getElementById('wg-fs-top')) return; var e = document.createElement('script'); e.id = 'wg-fs-top'; e.src = 'https://hen-kalimian.github.io/writing-games/fs-top.js?v=3'; (document.head || document.documentElement).appendChild(e) } catch (x) {} })();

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
