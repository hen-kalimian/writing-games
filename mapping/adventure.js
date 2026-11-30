/* 29.11.26: המיפוי כהרפתקה. מסך הפתיחה, אריזת התיק בזמן מילוי הפרטים, חבר ביער בזמן שהבוחנת כותבת, ותעודה בסוף.
   לא נוגע בסימונים, בהנחיות לבוחנת ובדוח. */
(function () {
  if (typeof PROGRESS !== 'undefined' && PROGRESS) return;
  const HEROES = [['girl', 'ילדה'], ['boy', 'ילד'], ['rabbit', 'ארנב'], ['dog', 'כלב']];
  const ITEMS = [['st_name', 'sign', 'שלט עם השם'], ['st_age', 'medal', 'מדליית הגיל'], ['st_date', 'fire', 'מדורה'], ['st_school', 'house', 'הבית שלנו'], ['st_exam', 'jar', 'פנס גחליליות'], ['st_gender', 'bag', 'תיק']];
  let HERO = '';
  const hero = () => HERO || 'girl';
  const art = k => 'img/adv-' + k + '.png';
  const quiet = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== מסך הפתיחה ===== */
  renderHome = function () {
    $('main').innerHTML = `<div class="card advhome"><div class="advsky"><h2>הרפתקה ביער הקסום</h2><div class="advfriends">${HEROES.map(h => `<img src="img/hero-${h[0]}.png" alt="">`).join('')}<img class="advchest" src="img/chest-closed.png" alt=""></div></div>
      <div class="startbtns"><button type="button" class="bigbtn mint" data-tab="new"><b>אנחנו יוצאים להרפתקה חדשה</b><span>מיפוי חדש: אנחנו אורזים תיק, בוחרים שביל ומתחילים</span></button>
      <button type="button" class="bigbtn sky" data-tab="prev"><b>ההרפתקאות הקודמות</b><span>מיפויים קודמים: להמשיך, לערוך או להדפיס שוב</span></button></div></div>`;
  };

  /* ===== מיפוי חדש: אריזת התיק ===== */
  const baseNew = renderNew, baseStart = startMap;
  renderNew = function () {
    baseNew();
    const main = $('main'), card = main.querySelector('.card:not(.noprint) , .card.noprint + .card') || main.lastElementChild;
    if (!card || card.querySelector('.advpack')) return;
    HERO = '';
    const meta = card.querySelector('.meta'), h3 = card.querySelector('h3'), btns = card.querySelector('.startbtns');
    card.classList.add('advnew');
    card.querySelector('h2').textContent = 'אנחנו אורזים תיק להרפתקה';
    card.querySelector('p.note').textContent = 'כל פרט שאנחנו ממלאים מכניס חפץ לתיק. כשהתיק ארוז, אנחנו בוחרים שביל ויוצאים.';
    const wrap = document.createElement('div'); wrap.className = 'advpack';
    wrap.innerHTML = `<div class="advscene noprint">
      <div class="advpick" role="group" aria-label="בחירת דמות">${HEROES.map(h => `<button type="button" data-hero="${h[0]}" aria-pressed="false"><img src="img/hero-${h[0]}.png" alt="">${h[1]}</button>`).join('')}</div>
      <div class="advstage"><div class="advitems">${ITEMS.filter(i => i[1] !== 'bag').map(i => `<figure data-for="${i[0]}"><img src="${art(i[1])}" alt="${i[2]}"><figcaption></figcaption></figure>`).join('')}</div>
      <div class="advme"><img class="advhero" src="img/hero-${hero()}.png" alt=""><img class="advbag" src="${art('bag')}" alt="התיק"></div></div>
      <div class="advcount" aria-live="polite"></div></div>`;
    const form = document.createElement('div'); form.className = 'advform';
    meta.parentNode.insertBefore(wrap, meta); wrap.appendChild(form); form.appendChild(meta);
    if (h3) { h3.textContent = 'בחרי שביל ויוצאים'; form.appendChild(h3); } if (btns) form.appendChild(btns);
    const lg = document.createElement('div'); lg.className = 'advlogo';
    const drawLogo = () => { const l = (S.defaults || {}).logo; lg.innerHTML = '<label class="btn sm">' + (l ? 'החלפת הלוגו שלי' : 'הוספת הלוגו שלי (לא חובה)') + '<input type="file" accept="image/*" hidden></label>' + (l ? '<img src="' + l + '" alt="הלוגו שלי">' : '');
      lg.querySelector('input').addEventListener('change', e => { e.stopPropagation(); const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { loadImg(rd.result).then(im => { if (!im) return; const k = Math.min(1, 420 / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); (S.defaults = S.defaults || {}).logo = c.toDataURL('image/png'); persist(); drawLogo(); }); }; rd.readAsDataURL(f); }); };
    drawLogo(); form.appendChild(lg);
    const rem = document.createElement('div'); rem.className = 'advwait'; rem.textContent = 'לבודקת: לא לשכוח להכין מראש הפתעה קטנה לילד/ה, לרגע שבו הכספת נפתחת.'; form.prepend(rem);
    const ask = document.createElement('div'); ask.className = 'advask';
    const askText = () => { const g = ($('st_gender') || {}).value; ask.textContent = 'איך קוראים לך? מה שם המשפחה שלך? ' + (g === 'ילד' ? 'בן כמה אתה? איפה אתה גר?' : g === 'ילדה' ? 'בת כמה את? איפה את גרה?' : 'בת/בן כמה את/ה? איפה את/ה גר/ה?'); };
    askText(); form.insertBefore(ask, meta); wrap.addEventListener('change', askText);
    wrap.addEventListener('click', e => { const b = e.target.closest('[data-hero]'); if (!b) return; HERO = b.dataset.hero; wrap.querySelectorAll('[data-hero]').forEach(x => x.setAttribute('aria-pressed', x === b)); const im = wrap.querySelector('.advhero'); im.src = 'img/hero-' + HERO + '.png'; jump(im); packUpdate(wrap, false); });
    wrap.addEventListener('input', () => packUpdate(wrap, true));
    wrap.addEventListener('change', () => packUpdate(wrap, true));
    packUpdate(wrap, false);
  };
  function jump(el) { el.classList.remove('advjump'); void el.offsetWidth; el.classList.add('advjump'); }
  function packUpdate(wrap, anim) {
    let n = 0, total = 0;
    wrap.querySelectorAll('.advitems figure').forEach(f => {
      const el = $(f.dataset.for); if (!el) return; total++;
      const v = el.value.trim(), was = f.classList.contains('in'); f.classList.toggle('in', !!v); if (v) n++;
      const cap = f.dataset.for === 'st_date' ? (v ? v.split('-').reverse().slice(0, 2).join('.') : '') : v;
      f.querySelector('figcaption').textContent = cap;
      if (anim && v && !was) { jump(wrap.querySelector('.advhero')); jump(wrap.querySelector('.advbag')); sparkle(f); }
    });
    const g = $('st_gender'); if (!HERO && g && g.value) wrap.querySelector('.advhero').src = 'img/hero-' + (g.value === 'ילד' ? 'boy' : 'girl') + '.png';
    wrap.querySelector('.advcount').textContent = n >= total ? 'התיק ארוז! יוצאים לדרך' : 'בתיק ' + n + ' מתוך ' + total + ' חפצים';
    wrap.classList.toggle('full', n >= total);
  }
  function sparkle(host) {
    if (quiet()) return;
    for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.className = 'advspark'; s.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px'); s.style.setProperty('--dy', (Math.random() * -70 - 10) + 'px'); host.appendChild(s); setTimeout(() => s.remove(), 900); }
  }
  startMap = function (kind) {
    const picked = HERO, before = S.maps.length;
    baseStart(kind);
    if (picked && S.maps.length > before) { const m = S.maps[S.maps.length - 1]; m.hero = picked; touch(m, 'map:' + m.id); render(); }
  };

  /* ===== חבר ביער: בזמן שהבוחנת ממלאת, גחליליות נאספות בצנצנת ===== */
  let BUD = null, flies = 0, budMap = '';
  function buddy(m) {
    if (budMap !== m.id) { budMap = m.id; flies = 0; }
    if (!BUD) {
      BUD = document.createElement('div'); BUD.className = 'advbud noprint';
      BUD.innerHTML = '<div class="advbt"></div><div class="advbr"><img class="advbh" alt=""><img class="advbf" alt="" src="' + art('fire') + '"><span class="advbj"><img alt="" src="' + art('jar') + '"><b>0</b></span></div>';
      BUD.addEventListener('click', () => firefly(BUD.querySelector('.advbh')));
      document.body.appendChild(BUD);
    }
    BUD.querySelector('.advbh').src = heroImg(m);
    BUD.querySelector('.advbt').textContent = (m.name ? m.name + ', ' : '') + 'תראו, הגחליליות מגיעות!';
    BUD.querySelector('b').textContent = flies;
    BUD.hidden = false;
  }
  function firefly(from) {
    if (!BUD || BUD.hidden) return;
    const a = from.getBoundingClientRect(), jar = BUD.querySelector('.advbj'), b = jar.getBoundingClientRect();
    const done = () => { flies++; BUD.querySelector('b').textContent = flies; jump(jar); jump(BUD.querySelector('.advbh')); };
    if (quiet() || !document.body.animate) { done(); return; }
    const f = document.createElement('i'); f.className = 'advfly'; document.body.appendChild(f);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    f.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 90}px) scale(1.4)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.7)` }], { duration: 950, easing: 'ease-in-out' }).onfinish = () => { f.remove(); done(); };
  }
  let lastKey = 0;
  const onFill = e => {
    if (!BUD || BUD.hidden) return; const el = e.target.closest && e.target.closest('.wzmain input,.wzmain textarea,.wzmain select,.wzmain button.trk,.wzmain button.wc'); if (!el) return;
    if (e.type === 'input') { if (Date.now() - lastKey < 700) return; lastKey = Date.now(); }
    firefly(el);
  };
  document.addEventListener('input', onFill, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button.trk,button.wc,.wzmain input[type=checkbox]')) onFill(e); }, true);

  /* ===== תעודת הרפתקה אחרי פתיחת הכספת ===== */
  function certButton(m) {
    const bar = document.querySelector('.vscene.chestscene.opened .vbtns');
    if (!bar || bar.querySelector('.advcertbtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn solid advcertbtn'; b.textContent = 'התעודה שלי';
    b.addEventListener('click', () => {
      const o = document.createElement('div'); o.className = 'advcert noprint';
      const girl = m.gender === 'ילדה', boy = m.gender === 'ילד';
      const logo = (S.defaults || {}).logo || '', ex = m.examiner || (S.defaults || {}).examiner || '';
      const title = 'תעודת ' + (girl ? 'הרפתקנית' : boy ? 'הרפתקן' : 'הרפתקה'), line = 'עברת את היער הקסום ופתחת את תיבת האוצר!';
      o.innerHTML = `<div class="advpaper"><img class="advmedal" src="${art('medal')}" alt=""><h2>${title}</h2><p class="advname">${esc(m.name || '')}</p><p>${line}</p><img class="advch" src="${heroImg(m)}" alt=""><div class="advsign">${logo ? `<img src="${logo}" alt="">` : ''}${ex ? `<span>הבודקת: ${esc(ex)}</span>` : ''}</div><div class="advcbtns"><button type="button" class="btn solid" data-c="print">הדפסה</button><button type="button" class="btn" data-c="png">הורדה כתמונה</button><button type="button" class="btn" data-c="close">סגירה</button></div></div>`;
      o.querySelector('[data-c="close"]').addEventListener('click', () => o.remove());
      const make = () => certImage({ title, line, name: m.name || '', ex, logo, medal: art('medal'), hero: heroImg(m) });
      o.querySelector('[data-c="png"]').addEventListener('click', () => make().then(url => { const a = document.createElement('a'); a.href = url; a.download = 'תעודה - ' + (m.name || 'ילדים') + '.png'; document.body.appendChild(a); a.click(); a.remove(); }).catch(() => toast('לא הצלחתי ליצור את התמונה, נסי שוב')));
      o.querySelector('[data-c="print"]').addEventListener('click', () => make().then(url => {
        let im = document.getElementById('certprint'); if (!im) { im = document.createElement('img'); im.id = 'certprint'; document.body.appendChild(im); }
        im.onload = () => { document.body.classList.add('printcert'); const done = () => { document.body.classList.remove('printcert'); removeEventListener('afterprint', done); }; addEventListener('afterprint', done); window.print(); };
        im.src = url + '';
      }));
      document.body.appendChild(o);
    });
    bar.appendChild(b);
  }

  /* משפט שהבודקת שואלת, בתוך הנחיה: על רקע מנטה */
  function sayMarks() {
    document.querySelectorAll('.wzmain .note').forEach(n => {
      if (n.querySelector('.say') || !/שואלים|אומרים/.test(n.textContent)) return;
      Array.from(n.childNodes).forEach(t => {
        if (t.nodeType !== 3 || !/"[^"]{4,}"/.test(t.textContent)) return;
        const parts = t.textContent.split(/"([^"]{4,})"/), frag = document.createDocumentFragment();
        parts.forEach((x, i) => { if (i % 2) { const sp = document.createElement('span'); sp.className = 'say'; sp.textContent = x; frag.appendChild(sp); } else frag.appendChild(document.createTextNode(x)); });
        t.replaceWith(frag);
      });
    });
  }
  /* בועת דיבור של הדמות שנבחרה. הקול נשמע רק בלחיצה על הרמקול: ההקלטה של חן מהאולפן, ועד שתוקלט קול ג׳ */
  const SAY = {
    t1: { text: 'המשימה הראשונה היא לכתוב את השם', fb: 'audio/t1.mp3' },
    t2: { text: 'בואו נראה אם תצליחו לכתוב את המילים ולעזור לי להשיג את הספרה הבאה לכספת', fb: 'audio/t2.mp3', stage: true },
    t3: { text: 'אתם לא תאמינו מה מצאתי ביער! הקשיבו טוב לחידה ונראה אם תצליחו לפתור אותה', fb: 'audio/t3.mp3', stage: true }
,
    k1: { text: 'בואו נראה אם תצליחו לכתוב את המילים ולעזור לי להשיג את הספרה הבאה לכספת', fb: 'audio/t2.mp3', stage: true },
    read: { text: 'בואו נשמע אתכם קוראים, ותעזרו לי להשיג את הספרה הבאה לכספת', fb: 'audio/read.mp3', stage: true },
    last: { text: 'אתם אלופים, כמעט סיימתם, מוכנים למשימה האחרונה?', fb: 'audio/last.mp3', stage: true }
  };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  let PLAYER = null;
  /* ההקלטה של חן מהאולפן, ועד שתוקלט קול ג׳. onEnd נקרא כשההנחיה נשמעה עד הסוף (או שלא ניתן להשמיע) */
  function speak(s, onEnd) {
    if (!PLAYER) PLAYER = new Audio();
    const play = u => { PLAYER.onended = onEnd || null; PLAYER.onerror = onEnd || null; PLAYER.src = u; PLAYER.play().catch(() => { toast('לא הצלחתי להשמיע, נסי שוב'); if (onEnd) onEnd(); }); };
    PLAYER.onended = PLAYER.onerror = null; PLAYER.src = s.fb; PLAYER.play().catch(() => {}); PLAYER.pause();   /* פתיחת הנגן בנגיעה עצמה, בשביל אייפון */
    if (window.HenVoice) HenVoice.url(s.text, s.fb, play); else play(s.fb);
  }
  function heroSay(m, key, slide) {
    const hk = slide || key;
    const s = SAY[key], root = document.querySelector('.wzmain'); if (!s || !root) return;
    const h = heroOf(m), bub = '<div class="advbub"><span>' + s.text + '</span><button type="button" class="advspk" aria-label="השמעה">' + SPK + '</button></div>';
    if (!s.stage) {
      if (root.querySelector('.advsay')) return;
      const d = document.createElement('div'); d.className = 'advsay noprint';
      d.innerHTML = '<img src="img/face-' + h + '.png" alt="">' + bub;
      d.querySelector('.advspk').addEventListener('click', () => speak(s));
      const ex = root.querySelector('.exbox'); if (ex) ex.after(d); else root.prepend(d);
      return;
    }
    const seen = (m.wz.hid || {})[hk];
    if (!seen) {
      if (document.querySelector('.advstage2')) return;
      const o = document.createElement('div'); o.className = 'advstage2 noprint'; o.dataset.k = m.id + key;
      o.innerHTML = bub + '<img class="advbig" src="img/hero-' + h + '.png" alt=""><button type="button" class="btn solid advhide" disabled>הסתרת הדמות</button><div class="advwait">לבודקת: לחצי על הרמקול. אחרי שההנחיה נשמעה, הסתירי את הדמות ורק אז הקריאי.</div><button type="button" class="advback">חזרה</button>';
      const hide = o.querySelector('.advhide');
      o.querySelector('.advspk').addEventListener('click', () => speak(s, () => { hide.disabled = false; }));
      hide.addEventListener('click', () => { if (PLAYER) PLAYER.pause(); (m.wz.hid = m.wz.hid || {})[hk] = true; touch(m, 'map:' + m.id); o.remove(); renderMap(); deck(); });
      o.querySelector('.advback').addEventListener('click', () => { o.remove(); wzGo(m, m.wz.step - 1); });
      (document.querySelector('.wzlayout') || document.body).appendChild(o);
    } else if (!root.querySelector('.advagain')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm advagain noprint'; b.textContent = 'להשמיע שוב את הדמות';
      b.addEventListener('click', () => { delete m.wz.hid[hk]; renderMap(); deck(); });
      root.prepend(b);
    }
  }
  /* הדמות מטפסת שלב אחד בסולם, ואז נפתח הלוח */
  let CL = { id: '', n: -1 };
  function climb(m, key) {
    const h = document.querySelector('.lwfull .lwhero'); if (!h || !m) return;
    const n = +h.dataset.n, pos = i => (i < 0 ? 0 : (8.2 + i * 12.1) * .8) + '%', same = CL.id === m.id && CL.n === n, from = CL.id === m.id ? CL.n : -1;
    CL = { id: m.id, n };
    const board = document.querySelector('.lwfull .pwboard');
    if (same || quiet()) { h.style.bottom = pos(n); return; }
    h.style.transition = 'none'; h.style.bottom = pos(from); void h.offsetWidth;
    h.style.transition = 'bottom 1.1s steps(4, end)'; h.style.bottom = pos(n); h.classList.add('climbing'); if (board) board.classList.add('wait');
    setTimeout(() => { h.classList.remove('climbing'); if (board) board.classList.remove('wait'); }, 1150);
  }
  /* חצי מסך ימני לבוחנת, חצי שמאלי לילד: מתאימים את גובה החלון של הילד לאזור התוכן */
  function budPlace() {
    const b = document.querySelector('.wzbody'); if (!BUD) return;
    if (!b || !matchMedia('(min-width:761px)').matches) { BUD.style.top = BUD.style.height = ''; return; }
    const r = b.getBoundingClientRect(), top = Math.max(0, r.top) + 8, bottom = Math.min(innerHeight, r.bottom) - 8;
    BUD.style.top = top + 'px'; BUD.style.height = Math.max(220, bottom - top) + 'px';
  }
  addEventListener('resize', () => setTimeout(() => { if (BUD && !BUD.hidden) budPlace(); }, 300));
  function loadImg(src) { return new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
  function certImage(c) {
    return Promise.all([loadImg('img/forest.jpg'), loadImg(c.medal), loadImg(c.hero), loadImg(c.logo), document.fonts && document.fonts.load ? document.fonts.load('800 60px Rubik') : null]).then(([bg, medal, hero, logo]) => {
      const W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2, bg.width * s, bg.height * s); } else { g.fillStyle = '#FDE1EA'; g.fillRect(0, 0, W, H); }
      const box = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      g.fillStyle = '#fff'; box(80, 90, W - 160, H - 180, 60); g.fill(); g.strokeStyle = '#EF406E'; g.lineWidth = 12; g.stroke(); box(108, 118, W - 216, H - 236, 44); g.lineWidth = 4; g.stroke();
      const pic = (im, cy, maxH, maxW) => { if (!im) return; const s = Math.min(maxH / im.height, (maxW || 800) / im.width), w = im.width * s, h = im.height * s; g.drawImage(im, (W - w) / 2, cy, w, h); };
      const text = (t, y, size, color, weight) => { g.fillStyle = color; g.textAlign = 'center'; g.direction = 'rtl'; let s = size; do { g.font = (weight || 800) + ' ' + s + 'px Rubik, Arial, sans-serif'; s -= 2; } while (g.measureText(t).width > W - 280 && s > 24); g.fillText(t, W / 2, y); };
      pic(medal, 170, 260); text(c.title, 540, 96, '#B8236B'); text(c.name, 700, 130, '#EF406E'); text(c.line, 800, 46, '#2b3138', 600);
      pic(hero, 860, 500);
      pic(logo, 1400, 150, 420); if (c.ex) text('הבודקת: ' + c.ex, 1610, 44, '#2b3138', 600);
      return cv.toDataURL('image/png');
    });
  }
  /* דפי A4 לתצוגה מקדימה: מה שרואים הוא מה שמודפס */
  const PH = 1040;
  function paginate() {
    const host = document.getElementById('a4pages'), src = document.querySelector('.pvsrc'); if (!host || !src || host.dataset.done) return;
    host.dataset.done = '1';
    const imgs = Array.from(src.querySelectorAll('img')).map(im => im.complete ? null : new Promise(r => { im.onload = im.onerror = r; }));
    Promise.all(imgs).then(() => {
      host.innerHTML = '';
      src.querySelectorAll(':scope>.sheet').forEach(sheet => {
        let inner = null;
        const page = () => { const pg = document.createElement('div'); pg.className = 'a4'; inner = sheet.cloneNode(false); inner.removeAttribute('id'); pg.appendChild(inner); host.appendChild(pg); };
        page();
        const tooTall = () => inner.offsetHeight > PH;
        const place = (node, chain) => {
          /* chain: העוטפים של הצומת, כדי לפתוח אותם מחדש בעמוד הבא */
          let box = inner; chain.forEach(w => { let c = box.lastElementChild; if (!c || c._w !== w) { c = w.cloneNode(false); c._w = w; box.appendChild(c); } box = c; });
          const c = node.cloneNode(true); box.appendChild(c);
          if (!tooTall()) return;
          c.remove();
          if (node.children.length > 1 && node.offsetHeight > PH * .35 && !node.matches('table,.sline,li,img')) { Array.from(node.childNodes).forEach(k => k.nodeType === 1 ? place(k, chain.concat(node)) : null); return; }
          if (!inner.textContent.trim() && !inner.querySelector('img')) { box.appendChild(c); return; }
          /* כותרת לא נשארת לבד בתחתית העמוד */
          const orphan = box.children.length === 1 && box.firstElementChild.matches('h3') ? box : null;
          /* 29.11.26: גם שורת החתימה לא עוברת לבד לעמוד חדש, הסעיף שלפניה עובר איתה */
          const prev = node.matches('.sign') ? box.lastElementChild : null;
          page(); let b2 = inner; chain.forEach(w => { const x = w.cloneNode(false); x._w = w; b2.appendChild(x); b2 = x; }); if (orphan) { b2.appendChild(orphan.firstElementChild); orphan.remove(); } b2.appendChild(c); if (prev && prev !== orphan) b2.insertBefore(prev, c);
        };
        Array.from(sheet.children).forEach(k => place(k, []));
        host.querySelectorAll('.a4').forEach(pg => { if (!pg.textContent.trim() && !pg.querySelector('img')) pg.remove(); });
      });
      const pages = host.querySelectorAll('.a4');
      pages.forEach((pg, i) => { const n = document.createElement('div'); n.className = 'a4n'; n.textContent = 'עמוד ' + (i + 1) + ' מתוך ' + pages.length; pg.appendChild(n); });
      pages.forEach(pg => { const el = pg.firstElementChild, h = el.offsetHeight; if (h > 1048) el.style.zoom = (1044 / h).toFixed(3); });
      const c = document.getElementById('pvcount'); if (c) c.textContent = pages.length + ' עמודים';
      fitPages();
    });
  }
  function fitPages() { const host = document.getElementById('a4pages'); if (!host) return; host.style.setProperty('--pz', Math.min(1, (host.clientWidth - 8) / 740).toFixed(3)); }
  addEventListener('resize', fitPages);
  addEventListener('beforeprint', () => { const h = document.getElementById('a4pages'); if (h && h.children.length) document.body.classList.add('printpages'); });
  addEventListener('afterprint', () => document.body.classList.remove('printpages'));
  /* הליכה אמיתית: בזמן שהדמות מתקדמת בשביל מתחלפים ארבעה ציורי צעדים (לדמויות שיש להן ציורים) */
  const WALK = { girl: 4, boy: 4, rabbit: 4, dog: 4 };
  Object.keys(WALK).forEach(h => { for (let i = 0; i < WALK[h]; i++) new Image().src = 'img/walk-' + h + '-' + i + '.png'; });
  const baseWalk = walkTo;
  walkTo = function (t, x, ms) {
    baseWalk(t, x, ms);
    const box = t.querySelector('.trhero'), im = box && box.querySelector('img'); if (!im || quiet()) return;
    const m = (/hero-(\w+)\.png/.exec(im.getAttribute('src')) || /walk-(\w+)-/.exec(im.getAttribute('src')) || [])[1]; if (!WALK[m]) return;
    box.classList.add('frames'); let i = 0; clearInterval(box._wk);
    box._wk = setInterval(() => { if (!box.isConnected || !box.classList.contains('walk')) { clearInterval(box._wk); box.classList.remove('frames'); im.src = 'img/hero-' + m + '.png'; return; } im.src = 'img/walk-' + m + '-' + (i++ % WALK[m]) + '.png'; }, 170);
  };
  const sayKey = t => { t = t.replace(/\s+/g, ' ').trim(); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  function saySpeakers(m) {
    if (!m || m.kind !== 'kb') return;
    document.querySelectorAll('.wzmain .exq, .wzlayout .vhq').forEach(q => {
      if (q.querySelector('.qspk')) return; const text = q.textContent.replace(/\s+/g, ' ').trim(); if (!text) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'qspk noprint'; b.setAttribute('aria-label', 'השמעה'); b.innerHTML = SPK;
      b.addEventListener('click', e => { e.stopPropagation(); speak({ text, fb: 'audio/kb/' + sayKey(text) + '.mp3' }); });
      q.appendChild(b); q.style.pointerEvents = 'auto';
    });
  }
  const baseDeck = deck;
  deck = function () {
    /* מסך הסיכום: בלי דפדוף, עם תצוגה מקדימה של כל הדפים */
    if ((S.tab === 'map' || S.tab === 'kb') && document.getElementById('a4pages')) {
      deckReset(); DK.key = ''; DK.sp = null; document.body.classList.remove('deck', 'deckpaged', 'advbudon', 'advnewon'); if (BUD) BUD.hidden = true;
      document.querySelectorAll('.advstage2').forEach(o => o.remove()); paginate(); return;
    }
    /* מסך אריזת התיק הוא שקף אחד: לא מחלקים אותו לעמודים, אלא מתאימים את הגובה למסך */
    const pk = S.tab === 'new' && document.querySelector('.advpack');
    if (pk && deckOn()) {
      deckReset(); DK.key = ''; DK.sp = null; document.body.classList.add('deck', 'advnewon'); document.body.classList.remove('deckpaged', 'advbudon'); if (BUD) BUD.hidden = true;
      const bk = document.querySelector('#main>.card.noprint'); if (bk && !bk.querySelector('.advpack')) bk.classList.add('advback');
      pk.style.height = Math.max(300, innerHeight - pk.getBoundingClientRect().top - scrollY - 24) + 'px';
      return;
    }
    let m = null; try { m = (S.tab === 'map' || S.tab === 'kb') ? curMap() : null; } catch (e) {}
    const wz = document.querySelector('.wzlayout'); let key = '';
    if (m && wz && m.wz && m.wz.on && !m.wz.phase && !m.wz.ov) key = (ST(m)[m.wz.step] || [''])[0];
    if (m && (key === 'parents' || key === 'fin')) buddy(m); else if (BUD) BUD.hidden = true;
    const budOn = !!(BUD && !BUD.hidden);
    document.body.classList.toggle('advbudon', budOn); document.body.classList.remove('advnewon');
    if (m) certButton(m);
    if (m) sayMarks();
    saySpeakers(m);
    document.querySelectorAll('.advstage2').forEach(o => { if (!m || o.dataset.k.indexOf(m.id) !== 0) o.remove(); });
    if (m && key) heroSay(m, TK(m).length && key === TK(m)[TK(m).length - 1] ? 'last' : m.kind === 'kb' && (key === 'k2' || key === 'k3') ? (key === 'k2' && kbPath(m).letters ? '' : 'read') : key === 'knm' || /^kf/.test(key) ? '' : key, key);
    climb(m, key);
    const wm = document.querySelector('.wzmain'); if (wm) wm.classList.toggle('advhassay', !!wm.querySelector('.advsay')); if (wm) wm.classList.toggle('advt2', key === 't2');
    { const wm1 = document.querySelector('.wzmain'); if (wm1) { wm1.classList.toggle('advone', !!(m && (key === 'fin' || key === 'ln' || key === 'lp' || key === 'k1' || key === 'kdp' || key === 'k2' || key === 'k4' || (key === 'lw' && m.lt && m.lt.rev)))); wm1.dataset.k = key; } }
    if (m && (key === 'fin' || key === 'ln' || key === 'lp' || key === 'k1' || key === 'kdp' || key === 'k2' || key === 'k4' || (key === 'lw' && m.lt && m.lt.rev)) && deckOn()) {
      deckReset(); DK.key = ''; DK.sp = null; document.body.classList.add('deck'); document.body.classList.remove('deckpaged');
      if (budOn) budPlace(); return;
    }
    const out = baseDeck.apply(this, arguments);
    if (budOn) budPlace();
    return out;
  };
  render();
})();
