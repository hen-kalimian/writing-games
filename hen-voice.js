/* הקול של חן בכל משחק (חן, 29.10.26: "תנחה את כל יוצרי המשחקים שלך להשתמש בקול שלי").
   כל משחק חדש טוען את הקובץ הזה ומשמיע דרכו כל טקסט: אם חן הקליטה אותו באולפן, נשמעת ההקלטה שלה; אחרת הקול הממוחשב שהמשחק נותן.
   שימוש:  <script src="../hen-voice.js"></script>
           HenVoice.url('מצאו שתי אותיות זהות', 'audio/i_x.mp3', function(u){ play(u) })
           HenVoice.letter('ג', fallbackUrl, cb)  // שם האות בקול של חן
           HenVoice.number(5, fallbackUrl, cb)     // שם המספר בקול של חן
   המפתח של כל טקסט זהה למפתח באולפן (ttsKey), ולכן כל טקסט שחסר באולפן מוסיפים ל-studio/requests.json. */
(function () {
  var base = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/hen-voice\.js.*$/, '') : '../' })();
  var HEN = null, ALIAS = {}, wait = [];
  /* חן, 29.10.26: "הקלטתי כבר את כל אלה, למה אני מקליטה מחדש?" הקלטה שנעשתה בלשונית אחרת (הברות, מילים, תשובות) שמורה בשם פנימי;
     studio/alias.json ממפה כל טקסט (ניקוד מנורמל) לשם הזה, כדי שכל משחק ישתמש בה */
  function norm(t) { return String(t || '').normalize('NFD').replace(/[֑-ׇ]+/g, function (m) { return m.split('').sort().join('') }).replace(/\s+/g, ' ').trim() }
  function load(cb) { if (HEN) return cb(HEN); wait.push(cb); if (wait.length > 1) return;
    var v = Math.floor(Date.now() / 3e5), get = function (u) { return fetch(u + '?v=' + v).then(function (r) { return r.ok ? r.json() : {} }).catch(function () { return {} }) };
    Promise.all([get(base + 'play/assets/hen/index.json'), get(base + 'studio/alias.json')])
      .then(function (j) { HEN = j[0] || {}; ALIAS = j[1] || {}; var w = wait; wait = []; w.forEach(function (f) { f(HEN) }) }) }
  /* __WPKEYS (חן, 17.12.26: "תירס" בהאותיות הסודיות של גיא נשמע בקול ממוחשב למרות שהקליטה אותו): הקלטות של מילים (w) ושל שמות תמונות (p)
     שמורות עם תחילית, כמו ב-henWordUrl במנוע play. בודקים גם אותן */
  function find1(text) { var k = key(text); if (HEN && HEN[k]) return k; if (HEN && HEN['w' + k]) return 'w' + k; if (HEN && HEN['p' + k]) return 'p' + k; var a = ALIAS[norm(text)] || []; for (var i = 0; i < a.length; i++) if (HEN && HEN[a[i]]) return a[i]; return null }
  /* __SAMESOUND (חן, 3.12.26: בסנייק חיריק "באיסופים הבאים לא שומעים כלום"): לִי, קִי, גִי לא הוקלטו ולכן היה שקט.
     הברה שנשמעת בדיוק אותו דבר משתמשת בהקלטה הקיימת: חיריק עם יוד = חיריק, חולם מלא = חולם חסר, שורוק = קובוץ (בשני הכיוונים) */
  function variants(t) { var s = String(t || '').normalize('NFC'), v = [];
    if (s.length > 8) return v;
    v.push(s.replace(/ִי/g, 'ִ'));
    v.push(s.replace(/וֹ/g, 'ֹ')); v.push(s.replace(/([א-ת][ּׁׂ]*)ֹ(?!ו)/g, '$1וֹ'));
    v.push(s.replace(/וּ/g, 'ֻ')); v.push(s.replace(/ֻ/g, 'וּ'));
    return v.filter(function (x) { return x && x !== s }) }
  /* __SYLREC (חן, 3.12.26, "תסיק מסקנות גם לגבי משחקים אחרים"): חן הקליטה כל הברה (hen/sda.mp3 = דַ/דָ, sho = הוֹ...),
     אבל הנחש, הבועות והבלונים לא מצאו אותן והיו שקטים. אותו מיפוי כמו sylKey במנוע play */
  function sylKey(t) { t = String(t || '').replace(/\s+/g, ''); var m = t.match(/^([א-ת])([֑-ׇ]*)(?:([וי])([֑-ׇ]*))?$/); if (!m) return ''; var L = m[1], d = m[2] || '', V = m[3] || '', vd = m[4] || '', dg = d.indexOf('ּ') >= 0, C;
    var MP = { 'א': 'q', 'ע': 'q', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ז': 'z', 'ח': 'x', 'ך': 'x', 'ט': 't', 'ת': 't', 'י': 'y', 'ק': 'k', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'צ': 'c', 'ץ': 'c', 'ר': 'r', 'ף': 'f', 'ו': 'v' };
    if (L === 'ב') C = dg ? 'b' : 'v'; else if (L === 'כ') C = dg ? 'k' : 'x'; else if (L === 'פ') C = dg ? 'p' : 'f'; else if (L === 'ש') C = d.indexOf('ׂ') >= 0 ? 's' : 'w'; else C = MP[L]; if (!C) return '';
    var v = ''; if (V === 'ו' && /ּ/.test(vd) && !/[ְ-ֻ]/.test(vd)) v = 'u'; else if (V === 'ו' && /ֹ/.test(vd)) v = 'o'; else if (/[ֲֳַָ]/.test(d)) v = 'a'; else if (/[ֱֵֶ]/.test(d)) v = 'e'; else if (/ִ/.test(d)) v = 'i'; else if (/[ֹֺ]/.test(d)) v = 'o'; else if (/ֻ/.test(d)) v = 'u';
    if (V === 'ו' && v !== 'u' && v !== 'o') return ''; if (V === 'ו' && /[ְ-ֻ]/.test(d)) return ''; if (V === 'י' && v !== 'i' && v !== 'e') return ''; if (!v && (C === 'q' || C === 'h')) return ''; if (!v && !/[ְּ]/.test(d) && !d) return ''; return 's' + C + v }
  function find(text) { var k = find1(text); if (k) return k; var vs = variants(text); for (var i = 0; i < vs.length; i++) { k = find1(vs[i]); if (k) return k } k = sylKey(String(text || '').normalize('NFC')); if (k && HEN && HEN[k]) return k; return null }
  function key(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return ('0000000' + h.toString(16)).slice(-8) }
  var LN = { 'א': 'אָלֶף', 'ב': 'בֵּית', 'ג': 'גִּימֶל', 'ד': 'דָּלֶת', 'ה': 'הֵא', 'ו': 'וָו', 'ז': 'זַיִן', 'ח': 'חֵית', 'ט': 'טֵית', 'י': 'יוֹד', 'כ': 'כָּף', 'ל': 'לָמֶד', 'מ': 'מֵם', 'נ': 'נוּן', 'ס': 'סָמֶךְ', 'ע': 'עַיִן', 'פ': 'פֵּא', 'צ': 'צָדִי', 'ק': 'קוֹף', 'ר': 'רֵישׁ', 'ש': 'שִׁין', 'ת': 'תָּו',
    'ך': 'כָּף סוֹפִית', 'ם': 'מֵם סוֹפִית', 'ן': 'נוּן סוֹפִית', 'ף': 'פֵּא סוֹפִית', 'ץ': 'צָדִי סוֹפִית' };
  var SUP = {'א':'אלף - אווירון','ב':'בית - ברז','ג':'גימל - גיבור','ד':'דלת - דחליל','ה':'הא - הופ','ו':'וו - וופל','ז':'זין - זקן','ח':'חית - חדר','ט':'טית - טלפון','י':'יוד - קטנה','כ':'כף - כפכף','ל':'למד - לשון','מ':'מם - משולש','ם':'מם סופית - מרובע','נ':'נון - נו נו נו','ס':'סמך - סל','ע':'עין - עין','פ':'פא - פרח','צ':'צדי - צעק','ק':'קוף - קוף','ר':'ריש - רגל','ש':'שין - שיניים','ת':'תו - תרימי'};
  var NUM = ['אֶפֶס', 'אַחַת', 'שְׁתַּיִם', 'שָׁלוֹשׁ', 'אַרְבַּע', 'חָמֵשׁ', 'שֵׁשׁ', 'שֶׁבַע', 'שְׁמוֹנֶה', 'תֵּשַׁע', 'עֶשֶׂר', 'אַחַת עֶשְׂרֵה', 'שְׁתֵּים עֶשְׂרֵה', 'שְׁלוֹשׁ עֶשְׂרֵה', 'אַרְבַּע עֶשְׂרֵה', 'חֲמֵשׁ עֶשְׂרֵה', 'שֵׁשׁ עֶשְׂרֵה', 'שְׁבַע עֶשְׂרֵה', 'שְׁמוֹנֶה עֶשְׂרֵה', 'תְּשַׁע עֶשְׂרֵה', 'עֶשְׂרִים'];
  function url(text, fallback, cb) { load(function (h) { var k = find(text); cb(k ? base + 'play/assets/hen/' + k + '.mp3?v=' + h[k] : fallback) }) }
  function urlSync(text, fallback) { var k = find(text); return k ? base + 'play/assets/hen/' + k + '.mp3?v=' + HEN[k] : fallback }
  window.HenVoice = { key: key, load: load, url: url, urlSync: urlSync, letterName: function (l) { return LN[l] || '' }, numberName: function (n) { return NUM[+n] || '' },
    /* __LETTERSUP (חן, 19.11.26): בערך פעם בשלוש האות נשמעת עם תומך הזיכרון שלה ('דלת - דחליל'), רק אם חן הקליטה את הצירוף; אחרת שם האות כרגיל */
    letter: function (l, fb, cb) { var sp = SUP[l]; /* במיפוי ובמבדקים - בלי תומך, כדי לא לרמוז */ if (/\/mapping\/|test/i.test(location.pathname + location.search) || /מבדק|מיפוי/.test(document.title)) sp = ''; if (sp && Math.random() < .38) { load(function () { var k = find(sp); if (k) cb(base + 'play/assets/hen/' + k + '.mp3?v=' + HEN[k]); else url(LN[l] || l, fb, cb) }); return } url(LN[l] || l, fb, cb) },
    letterSupport: function (l) { return SUP[l] || '' }, number: function (n, fb, cb) { url(NUM[+n] || String(n), fb, cb) } };
  load(function () {});
})();
