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
      <div class="startbtns"><button type="button" class="bigbtn mint" data-tab="new"><b>יוצאים להרפתקה חדשה</b><span>מיפוי חדש: אורזים תיק, בוחרים שביל ומתחילים</span></button>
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
    card.querySelector('h2').textContent = 'אורזים תיק להרפתקה';
    card.querySelector('p.note').textContent = 'כל פרט שממלאים מכניס חפץ לתיק. כשהתיק ארוז, בוחרים שביל ויוצאים.';
    const wrap = document.createElement('div'); wrap.className = 'advpack';
    wrap.innerHTML = `<div class="advscene noprint">
      <div class="advpick" role="group" aria-label="בחירת דמות">${HEROES.map(h => `<button type="button" data-hero="${h[0]}" aria-pressed="false"><img src="img/hero-${h[0]}.png" alt="">${h[1]}</button>`).join('')}</div>
      <div class="advstage"><div class="advitems">${ITEMS.filter(i => i[1] !== 'bag').map(i => `<figure data-for="${i[0]}"><img src="${art(i[1])}" alt="${i[2]}"><figcaption></figcaption></figure>`).join('')}</div>
      <div class="advme"><img class="advhero" src="img/hero-${hero()}.png" alt=""><img class="advbag" src="${art('bag')}" alt="התיק"></div></div>
      <div class="advcount" aria-live="polite"></div></div>`;
    const form = document.createElement('div'); form.className = 'advform';
    meta.parentNode.insertBefore(wrap, meta); wrap.appendChild(form); form.appendChild(meta);
    if (h3) { h3.textContent = 'בחרי שביל ויוצאים'; form.appendChild(h3); } if (btns) form.appendChild(btns);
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
      o.innerHTML = `<div class="advpaper"><img class="advmedal" src="${art('medal')}" alt=""><h2>תעודת ${girl ? 'הרפתקנית' : boy ? 'הרפתקן' : 'הרפתקה'}</h2><p class="advname">${esc(m.name || '')}</p><p>עברת את היער הקסום ופתחת את תיבת האוצר!</p><img class="advch" src="${heroImg(m)}" alt=""><button type="button" class="btn">סגירה</button></div>`;
      o.querySelector('button').addEventListener('click', () => o.remove()); document.body.appendChild(o);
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
  function heroSay(m, key) {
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
    const seen = (m.wz.hid || {})[key];
    if (!seen) {
      if (document.querySelector('.advstage2')) return;
      const o = document.createElement('div'); o.className = 'advstage2 noprint'; o.dataset.k = m.id + key;
      o.innerHTML = bub + '<img class="advbig" src="img/hero-' + h + '.png" alt=""><button type="button" class="btn solid advhide" disabled>הסתרת הדמות</button><div class="advwait">לבודקת: לחצי על הרמקול. אחרי שההנחיה נשמעה, הסתירי את הדמות ורק אז הקריאי.</div><button type="button" class="advback">חזרה</button>';
      const hide = o.querySelector('.advhide');
      o.querySelector('.advspk').addEventListener('click', () => speak(s, () => { hide.disabled = false; }));
      hide.addEventListener('click', () => { if (PLAYER) PLAYER.pause(); (m.wz.hid = m.wz.hid || {})[key] = true; touch(m, 'map:' + m.id); o.remove(); renderMap(); deck(); });
      o.querySelector('.advback').addEventListener('click', () => { o.remove(); wzGo(m, m.wz.step - 1); });
      (document.querySelector('.wzlayout') || document.body).appendChild(o);
    } else if (!root.querySelector('.advagain')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm advagain noprint'; b.textContent = 'להשמיע שוב את הדמות';
      b.addEventListener('click', () => { delete m.wz.hid[key]; renderMap(); deck(); });
      root.prepend(b);
    }
  }
  /* חצי מסך ימני לבוחנת, חצי שמאלי לילד: מתאימים את גובה החלון של הילד לאזור התוכן */
  function budPlace() {
    const b = document.querySelector('.wzbody'); if (!BUD) return;
    if (!b || !matchMedia('(min-width:761px)').matches) { BUD.style.top = BUD.style.height = ''; return; }
    const r = b.getBoundingClientRect(), top = Math.max(0, r.top) + 8, bottom = Math.min(innerHeight, r.bottom) - 8;
    BUD.style.top = top + 'px'; BUD.style.height = Math.max(220, bottom - top) + 'px';
  }
  addEventListener('resize', () => setTimeout(() => { if (BUD && !BUD.hidden) budPlace(); }, 300));
  const baseDeck = deck;
  deck = function () {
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
    document.querySelectorAll('.advstage2').forEach(o => { if (!m || o.dataset.k !== m.id + key) o.remove(); });
    if (m && key) heroSay(m, key);
    const wm = document.querySelector('.wzmain'); if (wm) wm.classList.toggle('advhassay', !!wm.querySelector('.advsay')); if (wm) wm.classList.toggle('advt2', key === 't2');
    const out = baseDeck.apply(this, arguments);
    if (budOn) budPlace();
    return out;
  };
  render();
})();
