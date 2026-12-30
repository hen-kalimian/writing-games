/* הסגנון של דפי הקיצורים של חן (14.12.26): כמו "הקיצורים של חן": רקע בהיר, אזורים בצבעי פסטל, כרטיסים לבנים ואיורים.
   הדף עצמו לא משתנה (תוכן, קישורים, חיפוש, כפתורים). הסקריפט רק מחליף אייקונים באיורים ומוסיף צבע לאזורים. */
(function () {
  var me = document.currentScript && document.currentScript.src || 'https://hen-kalimian.github.io/writing-games/hen-shortcuts/skin.js';
  var ART = me.replace(/skin\.js.*$/, 'art/');
  var MAP = [
    [/מחפש/, 'mapping'], [/זום|zoom/i, 'video'], [/וואטסאפ/, 'chat'], [/מימוש|קופון/, 'gift'],
    [/מקלדת|החלפת מלל/, 'ideas'], [/תרשים/, 'dash'], [/הזמנות/, 'orders'], [/סליקה/, 'card'], [/אקסל/, 'sheet'], [/תסריט/, 'script'],
    [/קונקטור|אח לעסק/, 'chat'], [/משלוח|תפוז/, 'van'], [/קיצורי הצוות/, 'team'], [/הקלטות|פורטל/, 'recordings'],
    [/צ.?קליסט|מעקב/, 'checklist'], [/סרטון|צפייה/, 'tutorial'], [/הורדות/, 'folder'], [/פעילויות|משחק/, 'games'],
    [/קורסים|תכני|תוכנית/, 'courses'], [/מספרים/, 'progress'], [/אותיות/, 'letters'], [/ניקוד|קוראים/, 'test'],
    [/תאריכי|יומן|פגישה|ימי שלישי/, 'calendar'], [/שאלות/, 'chat'], [/חדש/, 'games']
  ];
  function artFor(t) { for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(t)) return MAP[i][1]; return 'ideas'; }
  function img(name) { var i = new Image(); i.src = ART + name + '.png'; i.alt = ''; i.className = 'hs-art'; return i; }
  function put(holder, text) {
    if (!holder || holder.dataset.hs) return;
    if (holder.querySelector('img')) { holder.dataset.hs = 'logo'; return; }   /* לוגו קיים (קארדקום, תפוז) נשאר */
    holder.dataset.hs = '1'; holder.textContent = ''; holder.appendChild(img(artFor(text)));
  }
  var TONE = [['blue', 'blue'], ['mint', 'mint'], ['gold', 'butter'], ['rose', 'pink'], ['gray', 'blue']];
  function run() {
    document.querySelectorAll('.card').forEach(function (c) { put(c.querySelector('.icon'), (c.textContent || '') + ' ' + (c.getAttribute('href') || '')); });
    document.querySelectorAll('.wide-card .head, .shortcuts-card .head').forEach(function (h) { put(h.querySelector('.icon'), h.textContent); });
    /* קבוצות עם כותרת (צוות, חני): כל קבוצה היא אזור בצבע של הנקודה שלה */
    document.querySelectorAll('.group, .msg-group, .section').forEach(function (g) {
      if (g.dataset.hs) return; g.dataset.hs = '1';
      var t = g.querySelector('.group-title, h2'); var st = t && (t.getAttribute('style') || '') + ' ' + g.className;
      var tone = 'pink'; TONE.forEach(function (x) { if (st && st.indexOf(x[0]) >= 0) tone = x[1]; });
      g.classList.add('hs-panel', 'hs-' + tone);
    });
    /* דפים בלי קבוצות (מועדון, הכשרה, הכנה): רשת הכרטיסים היא אזור ורוד של אריחים */
    document.querySelectorAll('.grid').forEach(function (g) {
      if (g.dataset.hs || g.closest('.group, .hs-panel')) return; g.dataset.hs = '1'; g.classList.add('hs-tiles');
    });
  }
  function start() {
    document.body.classList.add('hs');
    run();
    var q = 0; new MutationObserver(function () { if (!q) q = setTimeout(function () { q = 0; run(); }, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* חזרה לקיצורים (חן, 30.12.26): קישור שנפתח בחלון חדש בתוך וואטסאפ נשאר בלי דרך חזרה.
   בנייד ובטאבלט הקישורים נפתחים באותו חלון, ולדפים שלנו מצורף hub= כדי שיופיע בהם פס "חזרה לקיצורים" (hub-back.js). */
(function () {
  var p = location.pathname, hub = /talkwithkids-prep-links/.test(p) ? '0' : /talkwithkids-training-links/.test(p) ? '1' : /mom-club-home/.test(p) ? 'mom' : null;
  if (!hub) return;
  document.addEventListener('click', function (e) {
    try {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a || !/^https?:$/.test(a.protocol)) return;
      var ours = /(^|\.)talkwithkids\.co\.il$/.test(a.hostname) || (a.hostname === 'hen-kalimian.github.io' && /^\/writing-games\/(kids-games|checklist)\//.test(a.pathname));
      if (ours && !/^\/welcome/.test(a.pathname) && !/[?&]hub=/.test(a.search)) a.search = (a.search ? a.search + '&' : '?') + 'hub=' + hub;
      if ((navigator.maxTouchPoints || 0) > 0 && a.target === '_blank') a.target = '_top';
    } catch (x) { }
  }, true);
})();
