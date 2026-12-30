/* האות או הספרה בתוך הנחיה (חן, 13.12.26): "שיהיה כתוב האות ק ולא האות קוף, הספרה 1 ולא המספר 1,
   והסימן גדול ומודגש עם רקע ורוד בהיר, ושאר ההנחיה בלי רקע". קובץ אחד לכל המשחקים (נטען מ-end-fs.js) ולאולפן.
   רק התצוגה משתנה: הטקסט המקורי נשאר ב-textContent, ולכן ההקלטות, המפתחות והרמקול ממשיכים לעבוד כרגיל.
   ?scope: <script data-scope=".nik"> מגביל לאלמנטים מסוימים. */
(function () {
  if (window.InsShow) return;
  var d = document, SC = (d.currentScript && d.currentScript.getAttribute('data-scope')) || '';
  var L = { 'אלף': 'א', 'בית': 'ב', 'גימל': 'ג', 'דלת': 'ד', 'הא': 'ה', 'וו': 'ו', 'זין': 'ז', 'חית': 'ח', 'טית': 'ט', 'יוד': 'י', 'כף': 'כ', 'למד': 'ל', 'מם': 'מ', 'נון': 'נ', 'סמך': 'ס', 'עין': 'ע', 'פא': 'פ', 'פה': 'פ', 'צדי': 'צ', 'צדיק': 'צ', 'קוף': 'ק', 'ריש': 'ר', 'שין': 'ש', 'סין': 'שׂ', 'תו': 'ת' };
  var F = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  var N = { 'אפס': '0', 'אחת': '1', 'אחד': '1', 'שתיים': '2', 'שתים': '2', 'שלוש': '3', 'ארבע': '4', 'חמש': '5', 'שש': '6', 'שבע': '7', 'שמונה': '8', 'תשע': '9', 'עשר': '10' };
  var TEEN = { 'אחת': '11', 'שתים': '12', 'שתיים': '12', 'שלוש': '13', 'ארבע': '14', 'חמש': '15', 'שש': '16', 'שבע': '17', 'שמונה': '18', 'תשע': '19' };
  var RE = new RegExp("(^|[^א-ת])([והבלמכש]{0,3}(?:אות|ספרה|מספר)) (?:((?:" + Object.keys(TEEN).join('|') + ") עשרה)|(" + Object.keys(L).join('|') + ")( סופית)?|(" + Object.keys(N).join('|') + ")|([א-ת]|\\d{1,3}))(?![א-ת\\d'׳])", 'g');
  var ISM = /[֑-ׇ]/;
  function find(raw) {
    var s = '', map = [], i, m, out = []; for (i = 0; i < raw.length; i++) if (!ISM.test(raw[i])) { s += raw[i] === ' ' ? ' ' : raw[i]; map.push(i) } map.push(raw.length);
    RE.lastIndex = 0;
    while ((m = RE.exec(s))) {
      var num = /ספרה|מספר/.test(m[2]), w = m[3] || m[4] || m[6] || m[7]; if (num ? m[4] || /[א-ת]/.test(m[7] || '') : m[3] || m[6] || /\d/.test(m[7] || '')) continue;
      var sym = m[3] ? TEEN[m[3].split(' ')[0]] : m[4] ? (m[5] && F[L[m[4]]]) || L[m[4]] : m[6] ? N[m[6]] : m[7];
      var a = m.index + m[0].length - (m[5] || '').length - w.length;
      out.push([map[a], map[a + w.length], sym]) }
    return out }
  /* הסימן מצויר ב-before והמילה נשארת בפנים בגודל 0, כדי ש-textContent לא ישתנה */
  function split(t) {
    var raw = t.nodeValue, f = find(raw); if (!f.length) return;
    var w = d.createElement('span'), p = 0; w.className = 'isw';
    f.forEach(function (x) { if (x[0] > p) w.appendChild(d.createTextNode(raw.slice(p, x[0]))); var b = d.createElement('span'); b.className = 'isl'; b.setAttribute('data-l', x[2]); b.textContent = raw.slice(x[0], x[1]); p = x[1];
      /* סימן שאלה או פסיק צמוד לסימן, לא יורד לבד לשורה חדשה (30.12.26) */ var q = /^\s*[?!.,:]+/.exec(raw.slice(p)); if (q) { var k = d.createElement('span'); k.style.whiteSpace = 'nowrap'; k.appendChild(b); k.appendChild(d.createTextNode(q[0])); w.appendChild(k); p += q[0].length } else w.appendChild(b) });
    if (p < raw.length) w.appendChild(d.createTextNode(raw.slice(p)));
    t.parentNode.replaceChild(w, t) }
  var SKIP = 'script,style,textarea,select,option,svg,title,.isw,.hl,[data-noins]';
  function ok(t) { var e = t.parentElement; if (!e || e.closest(SKIP)) return false; if (SC) return !!e.closest(SC);
    if (e.closest('#ttl,.ttl') && d.querySelector('#ins')) return false; /* שם המשחק הקטן, לא הנחיה */ return true }
  function apply(root) { if (!root) return; if (root.nodeType === 3) { if (ok(root)) split(root); return } if (root.nodeType !== 1 || root.closest(SKIP)) return;
    if (!/אות|ספרה|מספר/.test((root.textContent || '').replace(/[֑-ׇ]/g, ''))) return;
    var tw = d.createTreeWalker(root, 4), l = [], n; while ((n = tw.nextNode())) if (n.nodeValue.length < 400) l.push(n); l.forEach(function (t) { if (ok(t)) split(t) }) }
  var st = d.createElement('style'); st.textContent = '.isl{display:inline-block;font-size:0;line-height:0;vertical-align:baseline;white-space:nowrap}.isl::before{content:attr(data-l);display:inline-block;font-size:var(--isl,26px);line-height:1.12;font-weight:800;background:#FBD0DD;color:#B8236B;border-radius:.3em;padding:0 .3em;margin:.04em .05em}'; (d.head || d.documentElement).appendChild(st);
  /* הגודל: פי 1.45 מהטקסט שמסביב */
  function size(root) { [].forEach.call((root || d).querySelectorAll('.isl'), function (b) { var p = b.parentElement, v = Math.round(parseFloat(getComputedStyle(p).fontSize) * 1.45) + 'px'; if (b.__v !== v) { b.__v = v; b.style.setProperty('--isl', v) } }) }
  function run(root) { apply(root); size(root.nodeType === 1 ? root : root.parentElement || d) }
  window.InsShow = { apply: run, find: find };
  function boot() { run(d.body);
    new MutationObserver(function (ms) { var any = 0; ms.forEach(function (m) { if (m.type === 'characterData') { if (m.target.parentNode) { apply(m.target); any = 1 } } else [].forEach.call(m.addedNodes, function (n) { if (n.parentNode) { apply(n); any = 1 } }) }); if (any && d.querySelector('.isl')) size(d) }).observe(d.body, { childList: true, characterData: true, subtree: true });
    addEventListener('resize', function () { size(d) }); setInterval(function () { if (d.querySelector('.isl')) size(d) }, 700) }
  if (d.body) boot(); else d.addEventListener('DOMContentLoaded', boot);
})();
