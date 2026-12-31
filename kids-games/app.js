(function () { /* פס "חזרה לקיצורים" (חן, 30.12.26), רק למי שהגיעה מדפי הקיצורים */
  try {
    if (window.top !== window.self) return;
    var m = /[?&]hub=(0|1|mom)(?=&|$)/.exec(location.search); if (m) sessionStorage.setItem('twk-hub', m[1]);
    if (!sessionStorage.getItem('twk-hub')) return;
    var s = document.createElement('script'); s.src = 'https://hen-kalimian.github.io/talkwithkids-programs-shortcut/hub-back.js?v=3'; document.head.appendChild(s);
  } catch (e) { }
})();
/* "המשחקים של חן" (חן, 25.12.26): מסך משחקים לילדים בקיצור נפרד. רק משחקים, בלי סרטונים והדרכות.
   training = משתתפות ההכשרה, prep = הכנה לכיתה א' + בונוסים. הכניסה: שם משתמש וסיסמה של האתר, ורק עם מנוי פעיל באותה תוכנית (gate-return.html).
   הנתונים: data.json (נבנה ב-build.mjs מתוך התוכניות). המשחקים עצמם לא משתנים, הם נפתחים כאן במסגרת. */
(function () {
  'use strict';
  var K = window.GS.key, WG = 'https://hen-kalimian.github.io/writing-games/', ROOT = '../../', $ = function (s, r) { return (r || document).querySelector(s) };
  var qs = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !qs.has('wgtest');
  var ls = { g: function (k) { try { return localStorage.getItem(k) } catch (e) { return null } }, s: function (k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
  var ic = { next: '<path d="M15 5l-7 7 7 7"/>', prev: '<path d="M9 5l7 7-7 7"/>', skip: '<path d="M19 5l-7 7 7 7M11 5l-7 7 7 7"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', home: '<path d="M4 11l8-7 8 7v9H4z"/>', ok: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', down: '<path d="M5 9l7 7 7-7"/>', again: '<path d="M4 12a8 8 0 1 0 3-6.2M7 2v4h4"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>' };
  ic.lock = '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>';
  var I = function (n, c) { return '<svg viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[n] + '</svg>' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };

  /* ---------- כניסה ---------- */
  var OK = 'gs-ok-' + K, DAY = 864e5;
  var cookie = function () { var m = document.cookie.match(new RegExp('(?:^|; )' + OK + '=(\\d+)')); return m ? +m[1] : 0 };
  /* ?check = מצב בדיקה (חן, 26.12.26): מתעלם ממה שהמכשיר זוכר ומהחריג של חן, ובודק את החשבון כמו כל משתתפת */
  var CHECK = qs.has('check');
  /* ?add=1 = הגיעו מכפתור האפליקציה בשיעור: אחרי הכניסה נפתח לבד הסבר ההתקנה. נזכר חצי שעה, כי הכניסה עוברת דרך האתר וחוזרת */
  if (qs.has('add')) { ls.s('gs-add-' + K, String(Date.now())); try { history.replaceState(null, '', location.pathname + location.hash) } catch (e) {} }
  var until = CHECK ? 0 : Math.max(+ls.g(OK) || 0, cookie());
  /* פתיחה לפי תאריך ההצטרפות (חן, 30.12.26), רק בהכנה לכיתה א': start = 'open' (כל השיעורים פתוחים) או תאריך ההצטרפות, נקבע בכניסה (gate-return.html). t.d = כמה ימים אחרי ההצטרפות הנושא נפתח */
  var ST = 'gs-start-' + K, DRIP = K === 'prep', start = ls.g(ST) || (document.cookie.match(new RegExp('(?:^|; )' + ST + '=(\\w+)')) || [])[1] || '';
  if (local) start = qs.has('start') && qs.get('start') !== 'open' ? String(Date.now() - qs.get('start') * DAY) : 'open';
  var RE = DRIP && !start && until > Date.now(); if (RE) until = 0;
  var opAt = function (t) { if (!DRIP || !t.d || !(+start > 0)) return 0; var x = new Date(+start); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + t.d); return +x };
  var isO = function (t) { return opAt(t) <= Date.now() };
  var when = function (t) { var x = new Date(opAt(t)), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((x - n) / DAY) === 1 ? 'ייפתח מחר' : 'ייפתח ב-' + x.getDate() + '.' + (x.getMonth() + 1) };
  if (local || until > Date.now()) {
    if (until > Date.now()) { ls.s(OK, String(until)); if (DRIP && !local) { ls.s(ST, start); try { document.cookie = ST + '=' + start + ';path=/writing-games/kids-games/;max-age=2592000;samesite=lax;secure' } catch (e) {} } try { document.cookie = OK + '=' + until + ';path=/writing-games/kids-games/;max-age=2592000;samesite=lax;secure' } catch (e) {} }
    try { sessionStorage.setItem('wgok', '1') } catch (e) {}
    fetch('data.json?d=' + Math.floor(Date.now() / 36e5)).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(boot).catch(function () { document.body.innerHTML = '<div class="gate"><div class="box"><h1>אין חיבור לאינטרנט</h1><p>בדקו את החיבור ונסו שוב.</p><button class="btn" onclick="location.reload()">נסו שוב</button></div></div>' });
  } else gate();
  function gate(up) {
    document.body.innerHTML = '<main class="gate"><div class="box"><img src="../art/tablet.png" alt="" width="110"><h1>המשחקים של חן</h1><p>' + (up ? 'קיבלתם גישה לכל השיעורים? היכנסו שוב, וכל המשחקים ייפתחו.' : RE ? 'עדכנו את האפליקציה, וצריך להיכנס פעם אחת מחדש.' : esc(window.GS.who)) + '<br>היכנסו עם שם המשתמש והסיסמה ' + (K === 'training' ? 'שלכן באתר. המכשיר יזכור אתכן' : 'שלכם באתר. המכשיר יזכור אתכם') + ' בפעם הבאה.</p><button class="btn" id="go" type="button">כניסה למשחקים</button>' + (up ? '<br><button class="btn alt" type="button" onclick="location.reload()" style="margin-top:12px">חזרה למשחקים</button>' : '') + '<div class="msg" id="msg" role="status"></div></div></main>';
    $('#go').onclick = function () {
      var b = this; b.disabled = true; $('#msg').textContent = 'עוברים לדף הכניסה...';
      import('https://esm.sh/@wix/sdk@1.21.16').then(function (m) {
        var RET = WG + 'gate-return.html', c = m.createClient({ auth: m.OAuthStrategy({ clientId: '4eb1ece7-08e9-4d05-9fc7-09c5824b2fc0' }) }), od = c.auth.generateOAuthData(RET, RET);
        ls.s('wg-gate-oauth', JSON.stringify(od)); ls.s('wg-gate-back', WG + 'kids-games/' + K + '/'); ls.s('gs-check', CHECK ? '1' : '');
        return c.auth.getAuthUrl(od).then(function (r) { location.href = r.authUrl });
      }).catch(function () { b.disabled = false; $('#msg').textContent = 'דף הכניסה לא נפתח. בדקו את החיבור לאינטרנט ונסו שוב.' });
    };
  }

  /* ---------- המסך ---------- */
  var D, T = [], done = {}, cur = null, deferred = null, openS = {}, trail = [], swap = 0;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; var o = $('#inst'); if (o && o.redraw) o.redraw() });
  addEventListener('appinstalled', function () { var o = $('#inst'); if (o) o.remove() });
  var ART = [[/חלוקת/, 'drum'], [/צליל פותח/, 'ear'], [/צליל סוגר/, 'talk'], [/היכרות/, 'tablet'], [/מבדק|הגדרה/, 'find'], [/מיון/, 'basket'], [/להבין/, 'book'], [/לספר/, 'talk'], [/חברתיים/, 'faces'], [/כתיבה וקריאה/, 'pencil']];
  var thumb = function (g) { return '../thumbs/' + g.id + '.jpg' };
  var plain = function (s) { return String(s).replace(/[֑-ׇ]/g, '').replace(/[^א-ת0-9a-z ]/gi, ' ').replace(/\s+/g, ' ').trim() };
  /* חמישה תחומים > נושא > תת נושא (חן, 26.12.26). מסכים: ראשי, תחום (הנושאים, וכל נושא פותח את הרמות שלו תחתיו), רשימת משחקים, משחק. בכל מסך חוזרים רמה אחת אחורה. העץ המלא נמצא בתפריט */
  var byId = function (id) { return T.filter(function (t) { return t.id === id })[0] };
  var areaArt = function (g) { return /^[a-z]+$/.test(g.art) ? '<img src="../art/' + g.art + '.png" alt="">' : '<bdi' + (/\d/.test(g.art) ? ' dir="ltr"' : '') + '>' + g.art + '</bdi>' };
  var lk = function (t) { return isO(t) ? '' : ' lk' };
  var leaf = function (x, n) { return '<button class="leaf' + lk(x) + '" type="button" data-t="' + x.id + '"><b>' + esc(n) + '</b><i>' + cnt(x) + (isO(x) ? '' : I('lock')) + '</i></button>' };
  function subs(i, menu) { var g = D.groups[i]; return g.subs.map(function (u, j) { var t = byId(u.ids[0]), one = u.ids.length === 1, bd = badge({ b: u.b, t: u.n });
    if (one) return menu ? mt(t, u.n) : '<div class="sub' + lk(t) + '"><button class="sh" type="button" data-t="' + t.id + '">' + bd + '<span><b>' + esc(u.n) + '</b><i>' + cnt(t) + '</i></span>' + I(isO(t) ? 'next' : 'lock') + '</button></div>';
    return '<div class="sub' + (u.ids.some(function (id) { return isO(byId(id)) }) ? '' : ' lk') + '"><button class="sh" type="button" aria-expanded="false" data-as="' + i + '.' + j + '">' + bd + '<span><b>' + esc(u.n) + '</b><i>' + cntAll(u.ids) + '</i></span>' + I('down') + '</button><div class="sb" hidden>' + u.ids.map(function (id) { var x = byId(id), n = x.sub || x.t; return menu ? mt(x, n) : leaf(x, n) }).join('') + '</div></div>' }).join('') }
  var ahead = function (g) { return '<span class="aa" aria-hidden="true">' + areaArt(g) + '</span><b>' + esc(g.n) + '<i class="ac">' + cntAll([].concat.apply([], g.subs.map(function (u) { return u.ids }))) + '</i></b>' };
  function tree() { return D.groups.map(function (g, i) { return '<section class="area ' + g.tone + '"><button class="ah" type="button" aria-expanded="false" data-ag="' + i + '">' + ahead(g) + I('down') + '</button><div class="ab" hidden>' + subs(i, 1) + '</div></section>' }).join('') }
  var mt = function (t, n) { return !isO(t) ? leaf(t, n) : '<div class="mt" data-m="' + t.id + '"><button type="button" aria-expanded="false"><span>' + esc(n) + '</span>' + I('down') + '</button><div class="ml"></div></div>' };
  function where(t) { for (var i = 0; i < D.groups.length; i++) for (var j = 0; j < D.groups[i].subs.length; j++) if (D.groups[i].subs[j].ids.indexOf(t.id) >= 0) return [i, D.groups[i].subs[j].ids.length > 1 ? j : -1]; return [-1, -1] }
  function show(root, g, s) {
    [].forEach.call(root.querySelectorAll('[data-ag],[data-as]'), function (b) { var on = b.dataset.ag ? +b.dataset.ag === g : b.dataset.as === g + '.' + s; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on; b.parentNode.classList.toggle('op', on) });
  }
  function wire(root, g, s, save) {
    show(root, g, s); root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ag],[data-as]'); if (!b) return; var on = b.getAttribute('aria-expanded') === 'true';
      if (b.dataset.ag) { g = on ? -1 : +b.dataset.ag; s = -1 } else { g = +b.dataset.as.split('.')[0]; s = on ? -1 : +b.dataset.as.split('.')[1] }
      show(root, g, s); if (save) openS[g] = s; if (!on) see(b.parentNode);
    });
  }
  /* הענף שנפתח נשאר על המסך: אם הוא גולש למטה, גוללים אותו למעלה */
  function see(x) { var r = x.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) x.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
  function badge(t) { if (t.b) return '<div class="bd' + (t.b.length > 7 ? ' l' : '') + '" aria-hidden="true"><bdi' + (/^[\d+\-×, ]+$/.test(t.b) ? ' dir="ltr"' : '') + '>' + t.b + '</bdi></div>'; for (var i = 0; i < ART.length; i++) if (ART[i][0].test(t.t)) return '<div class="bd"><img src="../art/' + ART[i][1] + '.png" alt=""></div>'; return '<div class="bd"><img src="../art/tablet.png" alt=""></div>' }
  var nDone = function (t) { return t.g.filter(function (g) { return done[t.id + g.id] }).length };
  var cnt = function (t) { if (!isO(t)) return when(t); var d = nDone(t), n = t.g.length; return d ? 'שיחקתם ב-' + d + ' מתוך ' + n : (n === 1 ? 'משחק אחד' : n + ' משחקים') };
  /* כמה משחקים יש בנושא שלם או בתחום שלם (חן, 30.12.26: "למה כתוב כמה משחקים רק בחלק?") */
  var cntAll = function (ids) { var L = [], N = 0, X = ids.map(byId).filter(Boolean); if (X.length && !X.some(isO)) return when(X.sort(function (a, b) { return a.d - b.d })[0]); X.forEach(function (t) { N += t.g.length }); ids.forEach(function (id) { var t = byId(id); if (t && isO(t)) t.g.forEach(function (g) { L.push({ id: g.id, k: t.id }) }) }); var d = L.filter(function (x) { return done[x.k + x.id] }).length, n = L.length; return d ? 'שיחקתם ב-' + d + ' מתוך ' + n : N > n ? (n === 1 ? 'משחק אחד פתוח' : n + ' משחקים פתוחים') + ' מתוך ' + N : (n === 1 ? 'משחק אחד' : n + ' משחקים') };
  function boot(d) {
    D = d; d.groups.forEach(function (g) { g.topics.forEach(function (t) { t.tone = g.tone; t.gn = g.n; T.push(t) }) });
    try { done = JSON.parse(ls.g('gs-done-' + K) || '{}') || {} } catch (e) {}
    document.body.innerHTML = '<main id="home"></main><section id="play" hidden></section>';
    addEventListener('hashchange', route); addEventListener('message', onMsg); route();
    if (Date.now() - (+ls.g('gs-add-' + K) || 0) < 18e5) { ls.s('gs-add-' + K, '0'); if (!standalone()) install() }
  }
  /* כפתור החזרה של הטלפון ושל המסך הולכים יחד: מעבר ממשחק למשחק מחליף את הכתובת, ולכן חזרה מובילה לרשימה ולא למשחק הקודם */
  function route() {
    closeMenu(); var hs = location.hash.slice(1), h = hs.split('/'), t = byId(h[0]), a = /^area-\d$/.test(h[0]) ? D.groups[+h[0].slice(5)] : null;
    if (swap) trail[Math.max(0, trail.length - 1)] = hs; else if (trail.length > 1 && trail[trail.length - 2] === hs) trail.pop(); else if (trail[trail.length - 1] !== hs) trail.push(hs); swap = 0;
    if (t) { var w = where(t); if (w[1] >= 0) openS[w[0]] = w[1] }
    if (t && h[1] && isO(t)) { var i = t.g.map(function (g) { return g.id }).indexOf(h[1]); if (i >= 0) return play(t, i) }
    stop(); scrollTo(0, 0); if (t) topic(t); else if (a) area(D.groups.indexOf(a)); else home();
  }
  function to(hs, rep) { if (location.hash.slice(1) === hs) return closeMenu(); if (rep) { swap = 1; location.replace('#' + hs) } else location.hash = hs }
  function up(hs) { if (trail.length > 1 && trail[trail.length - 2] === hs) history.back(); else to(hs, 1) }
  var go = function (t, g, rep) { to(t ? t.id + (g ? '/' + g.id : '') : '', rep) };
  function stop() { cur = null; var p = $('#play'); p.hidden = true; p.innerHTML = ''; $('#home').hidden = false }
  var gcard = function (t, g, w) { return '<button class="game" data-t="' + t.id + '" data-g="' + g.id + '"><img loading="lazy" src="' + thumb(g) + '" alt=""><b>' + esc(g.n) + '</b>' + (w ? '<small>' + esc(t.t + (t.sub ? ', ' + t.sub : '')) + '</small>' : '') + (done[t.id + g.id] ? '<span class="ok" role="img" aria-label="שיחקתם">' + I('ok', '#fff') + '</span>' : '') + '</button>' };
  function find(q) {
    var w = plain(q).split(' ').filter(Boolean), out = []; if (!w.length) return out;
    T.filter(isO).forEach(function (t) { t.g.forEach(function (g) { var s = ' ' + plain(g.n + ' ' + t.t + ' ' + t.sub + ' ' + t.gn) + ' ', name = ' ' + plain(g.n + ' ' + t.t) + ' ';
      if (w.every(function (x) { return x.length === 1 ? s.indexOf(' ' + x + ' ') >= 0 : s.indexOf(x) >= 0 })) out.push([w.every(function (x) { return (' ' + plain(g.n) + ' ').indexOf(x.length === 1 ? ' ' + x + ' ' : x) >= 0 }) ? 0 : w.every(function (x) { return name.indexOf(x) >= 0 }) ? 1 : 2, t, g]) }) });
    return out.sort(function (a, b) { return a[0] - b[0] }).slice(0, 60);
  }
  /* שכן פתוח: "הבא" ו"הקודם" מדלגים על נושאים שעוד לא נפתחו */
  var near = function (t, k) { for (var i = T.indexOf(t) + k; T[i]; i += k) if (isO(T[i])) return T[i] };
  var upBtn = '<button class="btn alt" type="button" data-re>קיבלתי גישה לכל השיעורים</button>';
  function soon() { var L = T.filter(function (t) { return !isO(t) }).sort(function (a, b) { return a.d - b.d }); if (!L.length) return ''; var d = L[0].d, seen = {}, N = L.filter(function (t) { return t.d === d && !seen[t.t] && (seen[t.t] = 1) }).map(function (t) { return esc(t.t) });
    return '<div class="soon">' + I('lock') + '<p>המשחקים נפתחים בהדרגה, לפי הקצב של התוכנית.<br><b>' + when(L[0]).replace('ייפתח', 'ייפתחו') + ':</b> ' + N.join(', ') + '</p></div>' }
  function home() {
    var L = null; try { L = JSON.parse(ls.g('gs-last-' + K)) } catch (e) {}
    var lt = L && T.filter(function (t) { return t.id === L[0] && isO(t) })[0], lg = lt && lt.g.filter(function (g) { return g.id === L[1] })[0], sa = standalone();
    $('#home').innerHTML = '<div class="wrap"><header class="head"><img src="../art/tablet.png" alt=""><h1>המשחקים של חן</h1><p>בחרו נושא ושחקו</p></header>' +
      (lg ? '<button class="cont" data-t="' + lt.id + '" data-g="' + lg.id + '"><img src="' + thumb(lg) + '" alt=""><span><b>המשיכו מכאן</b>' + esc(lg.n) + '<br>' + esc(lt.t + (lt.sub ? ', ' + lt.sub : '')) + '</span></button>' : '') +
      soon() + '<div class="tree">' + D.groups.map(function (g, i) { return '<button class="area ah ' + g.tone + '" type="button" data-a="' + i + '">' + ahead(g) + I('next') + '</button>' }).join('') + '</div>' +
      '<div class="foot">' + (sa ? '' : '<button class="btn" id="add" type="button">הורדת האפליקציה</button>') + (T.every(isO) ? '' : upBtn) + '</div>' + '<p class="copy">© חן קלימיאן, לדבר עם ילדים. הגישה אישית ואין להעביר אותה.</p></div>';
    if ($('#add')) $('#add').onclick = install;
  }
  function area(i) {
    var g = D.groups[i], os = openS[i] === undefined ? -1 : openS[i];
    $('#home').innerHTML = '<div class="wrap"><div class="bar"><button class="pill" type="button" data-up="">' + I('prev') + 'למסך הראשי</button></div><section class="area page ' + g.tone + '"><h1 class="ah">' + ahead(g) + '</h1><div class="ab">' + subs(i) + '</div></section></div>';
    var r = $('.area'); wire(r, i, os, 1); var o = $('.sub.op'); if (o) see(o);
  }
  /* "הרמה הבאה" כשממשיכים באותו נושא, "הנושא הבא" כשעוברים לנושא אחר */
  var nextName = function (t, n) { var a = where(t), b = where(n); return a[0] === b[0] && a[1] >= 0 && a[1] === b[1] ? 'הרמה הבאה' : 'הנושא הבא' };
  /* ההסבר של חן למה פותחים בהדרגה (1.1.27). אותו נוסח גם בקורסים באתר: program-locked.js */
  var WHY = '<div class="why"><p>התוכנית נפתחת בהדרגה, ובכל שבוע תראו 3 עד 4 אותיות חדשות. לצד כל קבוצת אותיות תוכלו להמשיך ולתרגל חשבון ומודעות פונולוגית.</p><p>כדי לא להתקדם מהר מדי ולא להקשות על הילדים לזכור, מומלץ לעצור גם כשאנחנו או הילדים מבקשים "עוד". עדיף לחזור שוב על אותם שלבים, או לתרגל גם בעזרת הערכה, בכל שבוע את מה שרלוונטי.</p><p>למעבר לתוכנית הפתוחה "מספרים בקלות" <a href="#area-0">לחצו כאן</a></p></div>';
  function topic(t) {
    var n = near(t, 1), w = where(t), o = isO(t);
    $('#home').innerHTML = '<div class="wrap"><div class="bar"><button class="pill" type="button" data-up="area-' + w[0] + '">' + I('prev') + 'ל' + esc(D.groups[w[0]].n) + '</button>' + (n ? '<button class="pill" type="button" data-t="' + n.id + '" data-r>' + nextName(t, n) + I('next') + '</button>' : '') + '</div><div class="tt">' + (t.b && t.t.indexOf(t.b) >= 0 ? '' : badge(t)) + '<h1>' + esc(t.t) + '</h1><p>' + (t.sub ? esc(t.sub) + '<br>' : '') + (o ? 'בחרו משחק' : '') + '</p></div><section class="panel ' + t.tone + '">' + (o ? '<div class="grid">' + t.g.map(function (g) { return gcard(t, g) }).join('') + '</div>' : '<div class="lkp">' + I('lock') + '<h2>' + when(t) + '</h2>' + WHY + upBtn + '</div>') + '</section></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-t],[data-a],[data-up],[data-re]'); if (!b) return; if (b.hasAttribute('data-re')) { scrollTo(0, 0); return gate(1) }
    if (b.hasAttribute('data-up')) return up(b.dataset.up); if (b.dataset.a) return to('area-' + b.dataset.a);
    var t = byId(b.dataset.t); if (t) go(t, b.dataset.g && t.g.filter(function (g) { return g.id === b.dataset.g })[0], b.hasAttribute('data-r') || (cur && b.closest('#menu')));
  });

  /* ---------- משחק ---------- */
  function play(t, i) {
    var g = t.g[i], pt = near(t, -1), nt = near(t, 1), last = i === t.g.length - 1; cur = { t: t, i: i, g: g };
    ls.s('gs-last-' + K, JSON.stringify([t.id, g.id])); $('#home').hidden = true; var p = $('#play'); p.hidden = false;
    var pv = i ? [t, t.g[i - 1]] : pt ? [pt, pt.g.slice(-1)[0]] : null, nx = !last ? [t, t.g[i + 1]] : nt ? [nt, nt.g[0]] : null; cur.nx = nx; cur.last = last; cur.nt = nt;
    var nn = nt ? nextName(t, nt) : 'הנושא הבא'; cur.nn = nn;
    p.innerHTML = '<header class="tb"><button data-up="' + t.id + '" type="button">' + I('prev') + '<span class="bl">רשימת<br>המשחקים</span></button><div><b>' + esc(t.t) + '</b><span>' + esc(t.sub ? t.sub.replace(/:.*/, '') + ', ' : '') + 'משחק ' + (i + 1) + ' מתוך ' + t.g.length + '</span></div><button id="bm" type="button">' + I('menu') + 'תפריט</button></header>' +
      '<div class="fr' + (/^(games|abgd)$/.test(g.t) ? ' wide' : '') + '"><div class="ld" role="status">המשחק נטען...</div></div>' +
      '<nav class="nav" aria-label="מעבר בין משחקים"><button id="pv" type="button"' + (pv ? '' : ' disabled') + '>' + I('prev') + 'המשחק הקודם</button><button id="nt" type="button"' + (nt ? '' : ' disabled') + '>' + nn + '</button><button id="nx" class="go" type="button"' + (nx ? '' : ' disabled') + '>המשחק הבא' + I('next') + '</button></nav>';
    $('#bm').onclick = openMenu; $('#pv').onclick = function () { pv && go(pv[0], pv[1], 1) }; $('#nx').onclick = function () { nx && go(nx[0], nx[1], 1) }; $('#nt').onclick = function () { nt && go(nt, nt.g[0], 1) };
    var f = document.createElement('iframe'), me = cur; f.title = g.n + ', ' + t.t; f.allow = 'autoplay; fullscreen'; f.onload = function () { if (cur !== me) return; var l = $('.ld'); if (l) l.remove(); tame(f, me) };
    f.src = ROOT + g.u + (g.u.indexOf('?') < 0 ? '?' : '&') + 'wgov=1&wgwake=1'; $('.fr').prepend(f);
  }
  /* בתוך המשחק: בלי כפתורי "חזרה לשיעור" וקישורים החוצה, ומזהים שהמשחק נגמר */
  function tame(f, me) {
    var d; try { d = f.contentDocument; if (!d || !d.body) return } catch (e) { return }
    var s = d.createElement('style'); s.textContent = '#wgend,#back,#closebtn,#gofs,#fs,#full,#btn-fs,#wgfs2,[data-fsb],button[aria-label="מסך מלא"],button[aria-label="מסך מלא לרוחב"],.gs-hide{display:none!important}'; d.head.appendChild(s); f.contentWindow.__wgInOverlay = 1;
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && a.host && a.host !== location.host) { e.preventDefault(); e.stopPropagation() } }, true);
    var iv = setInterval(function () {
      if (cur !== me || !f.isConnected) return clearInterval(iv);
      try { d = f.contentDocument; [].forEach.call(d.querySelectorAll('a,button'), function (b) { if (/^(חזרה לשיעור|חזרה לאתר|סגירה|לכניסה לאתר של חן קלימיאן|התחילו במסך מלא( לרוחב)?|מסך מלא)$/.test(b.textContent.trim())) b.classList.add('gs-hide') });
        var w = d.getElementById('wgend'); if (w && !me.shown) finish(me, function () { me.shown = 0; var a = w.querySelector('.wgagain'); if (a) a.click(); else f.contentWindow.location.reload() }) } catch (e) {}
    }, 500);
  }
  function mark(me) { done[me.t.id + me.g.id] = 1; ls.s('gs-done-' + K, JSON.stringify(done)) }
  function onMsg(e) { if (!cur || !e.data || typeof e.data !== 'object') return; var f = $('#play iframe'); if (!f || e.source !== f.contentWindow) return;
    if (e.data.wgFsExit) up(cur.t.id); else if (e.data.wgSeen) mark(cur); /* סרטון קריאה: מסך הסיום שלו נשאר, עם קריאה חוזרת */ else if (e.data.wgNext) { if (cur.nx) go(cur.nx[0], cur.nx[1], 1); else up(cur.t.id) } else if (e.data.wgDone) { mark(cur); if (!cur.shown) { var me = cur; setTimeout(function () { if (cur === me && !me.shown) finish(me, function () { me.shown = 0; f.contentWindow.location.reload() }) }, 3500) } } }
  function finish(me, again) {
    me.shown = 1; mark(me); var o = document.createElement('div'); o.className = 'done'; o.innerHTML = '<div><img src="../art/tablet.png" alt=""><h2>כל הכבוד!</h2><div class="bt">' + (me.nx ? '<button class="btn" id="dn" type="button">' + (me.last ? me.nn + (me.nn === 'הנושא הבא' ? ': ' + esc(me.nt.t) : '') : 'המשחק הבא') + I('next') + '</button>' : '') + '<button class="btn alt" id="da" type="button">' + I('again') + 'שחקו שוב</button><button class="btn alt" type="button" data-up="' + me.t.id + '">לרשימת המשחקים</button></div></div>';
    $('.fr').appendChild(o); if ($('#dn')) $('#dn').onclick = function () { go(me.nx[0], me.nx[1], 1) }; $('#da').onclick = function () { o.remove(); again() };
  }

  /* ---------- תפריט ---------- */
  function closeMenu() { var m = $('#menu'); if (m) m.remove() }
  function openMenu() {
    closeMenu(); var m = document.createElement('div'); m.id = 'menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'כל הנושאים והמשחקים');
    m.innerHTML = '<div class="in"><div class="bar"><button class="pill" type="button" data-up="">' + I('home') + 'למסך הראשי</button><button class="pill" id="mx" type="button">' + I('x') + 'סגרו</button></div>' + '<input class="srch" type="search" placeholder="חפשו משחק או נושא" aria-label="חפשו משחק או נושא" autocomplete="off"><div id="res" hidden></div><div class="tree">' + tree() + '</div></div>';
    document.body.appendChild(m); m.onclick = function (e) { if (e.target === m) closeMenu() }; $('#mx').onclick = closeMenu;
    var tr = m.querySelector('.tree'), q = m.querySelector('.srch'), rs = m.querySelector('#res'); var w = cur ? where(cur.t) : [-1, -1]; wire(tr, w[0], w[1]);
    q.oninput = function () { var r = find(q.value), on = !!plain(q.value); rs.hidden = !on; tr.hidden = on; if (on) rs.innerHTML = r.length ? '<div class="grid">' + r.map(function (x) { return gcard(x[1], x[2], 1) }).join('') + '</div>' : '<p class="empty">לא מצאנו משחק כזה. נסו מילה אחרת.</p>' };
    var open = function (x, on) { x.classList.toggle('op', on); x.firstChild.setAttribute('aria-expanded', on); if (on) { var t = T.filter(function (q) { return q.id === x.dataset.m })[0]; x.lastChild.innerHTML = t.g.map(function (g) { return '<button class="mg' + (cur && cur.t === t && cur.g === g ? ' cur' : '') + '" data-t="' + t.id + '" data-g="' + g.id + '"><img loading="lazy" src="' + thumb(g) + '" alt="">' + esc(g.n) + (done[t.id + g.id] ? '<span class="ok">' + I('ok', '#fff') + '</span>' : '') + '</button>' }).join('') } };
    [].forEach.call(m.querySelectorAll('.mt'), function (x) { x.firstChild.onclick = function () { open(x, !x.classList.contains('op')) }; if (cur && cur.t.id === x.dataset.m) { open(x, true); var c = x.querySelector('.cur') || x; c.scrollIntoView({ block: 'center' }) } });
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); var x = $('#inst'); if (x) x.remove() } });

  /* ---------- הוספה למסך הבית ---------- */
  function standalone() { return navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches }
  /* 29.12.26: ההסבר לפי המכשיר והדפדפן בא מ-install-guide.js. כשהדפדפן מאפשר התקנה בלחיצה (כרום, אדג'), מוצג גם כפתור התקנה */
  function install() {
    var old = $('#inst'); if (old) old.remove();
    var G = window.twkGuide(), o = document.createElement('div'); o.id = 'inst';
    var st = '<div class="st"><b>' + G.dev + '</b><ol>' + G.steps.map(function (x) { return '<li>' + x + '</li>' }).join('') + '</ol></div>' + (G.note ? '<p>' + G.note + '</p>' : '');
    o.innerHTML = '<div class="box" role="dialog" aria-label="הורדת האפליקציה"><img src="../art/icon-192.png" alt="" width="84" style="border-radius:20px"><h2>הורדת האפליקציה</h2><div id="ib"></div></div>';
    document.body.appendChild(o);
    var body = function () { $('#ib').innerHTML = deferred ? '<p>האייקון יופיע ליד שאר האפליקציות, והמשחקים ייפתחו בלחיצה אחת.</p><button class="btn" id="ip" type="button">התקינו עכשיו</button> <button class="btn alt" data-x type="button">לא עכשיו</button>' : st + '<button class="btn" data-x type="button">הבנתי</button>' };
    body(); o.redraw = body;
    o.onclick = function (e) {
      if (e.target === o || e.target.closest('[data-x]')) return o.remove();
      if (e.target.closest('#ip') && deferred) { var d = deferred; deferred = null; d.prompt(); d.userChoice.then(function (r) { if (r.outcome === 'accepted') o.remove(); else body() }) }
    };
  }
})();
