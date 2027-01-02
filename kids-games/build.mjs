/* בונה את רשימת המשחקים של "המשחקים של חן" (25.12.26) מתוך התוכניות אונליין עצמן.
   מקור: yy/ww/all_games_raw.json (נאסף ב-collect_all.mjs). משחקים וסרטוני הקריאה של חן, בלי הדרכות. הסדר הוא הסדר של חן בתוכנית.
   הרצה: node build.mjs   פלט: training/data.json, prep/data.json */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), WG = path.join(DIR, '..'), BASE = 'https://hen-kalimian.github.io/writing-games/';
const raw = JSON.parse(fs.readFileSync(path.join(WG, '../ww/all_games_raw.json'), 'utf8'));
/* ימי הפתיחה של כל פרק בתוכנית ההכנה הרגילה (חן, 30.12.26): d = כמה ימים אחרי ההצטרפות הנושא נפתח באפליקציה. אם אין חיבור, נשארים הימים מהבנייה הקודמת */
const DL = {}, OLD = {};
try { JSON.parse(fs.readFileSync(path.join(DIR, 'prep/data.json'), 'utf8')).groups.forEach(g => g.topics.forEach(t => { if (t.d) OLD[t.id] = t.d })) } catch (e) { }
const dripOk = await (async () => { try {
  const key = fs.readFileSync('C:/Users/USER/.config/agents-hub/wix-programs-key.txt', 'utf8').trim();
  for (const p of ['5f4cea94', '251a0f21', '24c1bd44']) { const pid = raw.find(x => x.pid.startsWith(p)).pid;
    const r = await fetch('https://www.wixapis.com/online-programs/v3/sections/query', { method: 'POST', headers: { Authorization: key, 'wix-site-id': 'bb8527bf-769e-45a0-8b73-bd207b68dc55', 'content-type': 'application/json' }, body: JSON.stringify({ query: { filter: { programId: pid }, cursorPaging: { limit: 100 } } }) });
    const j = await r.json(); if (!r.ok || !(j.sections || []).length) throw new Error(p + ' ' + r.status); j.sections.forEach(x => DL[pid + '|' + (x.description.title || '').trim()] = x.delayInDays || 0) }
  return true } catch (e) { console.log('ימי הפתיחה לא נקראו, נשארים הקודמים:', e.message); return false } })();
const dayOf = (s, id) => (dripOk ? DL[s.pid + '|' + s.section.trim()] : OLD[id]) || 0;
const steps = p => raw.filter(x => x.pid.startsWith(p)).sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order);
const MODE = { 3: 'drag', 46: 'find', 71: 'balloon', 45: 'mole', 48: 'plane', 49: 'maze', 82: 'fly', 30: 'box', 35: 'tf', 5: 'quiz', 69: 'tv', 25: 'memory', 2: 'sort', 81: 'speed', 8: 'wheel', 70: 'deck', 22: 'labels', 38: 'anagram', 72: 'order', 36: 'cloze', 54: 'order', 99: 'connect', 86: 'pinsort' };
const NAME = { drag: 'גררו והתאימו', find: 'מצאו את הנכון', balloon: 'בלונים', mole: 'חפרפרת', plane: 'טיסה במטוס', maze: 'מבוך', fly: 'פרפרים', box: 'פתחו את הקופסאות', tf: 'נכון או לא נכון', quiz: 'חידון', tv: 'חידון בטלוויזיה', memory: 'משחק זיכרון', sort: 'מיון לקבוצות', speed: 'רכבת', train: 'רכבת', wheel: 'גלגל', deck: 'קלפים', labels: 'התאמת אותיות', anagram: 'סדרו את האותיות', order: 'בנו משפט', cloze: 'השלימו את החסר', connect: 'מתיחת קו', pinsort: 'גררו לצד המתאים', fish: 'דגים', match: 'התאימו זוגות', ldeck: 'לוטו', lotto: 'לוטו', reread: 'קראו שוב', pick: 'מצאו את הנכון' };
const KIND = { ktav: 'כתבו באצבע בכתב יד', snake: 'הנחש הרעב', bubbles: 'בועות', pop: 'פוצצו בלונים', jump: 'הרפתקה', race: 'מירוץ מכוניות', combo: 'משימות מכל הסוגים', catch: 'אספו פרחים לזר', match: 'התאמת אותיות', puzzle: 'פאזל', 'guy-story': 'האותיות הסודיות של גיא', coins: 'מטבעות וקופות' };
const LET = { alef: 'א', bet: 'ב', gimel: 'ג', dalet: 'ד', he: 'ה', hey: 'ה', vav: 'ו', zayin: 'ז', het: 'ח', chet: 'ח', tet: 'ט', yod: 'י', yud: 'י', kaf: 'כ', lamed: 'ל', mem: 'מ', nun: 'נ', samekh: 'ס', samech: 'ס', ayin: 'ע', pe: 'פ', pey: 'פ', tsadi: 'צ', tzadi: 'צ', qof: 'ק', kuf: 'ק', resh: 'ר', shin: 'ש', tav: 'ת' };
const TT = { g5pk2: 'אותיות דפוס וכתב', g4gry: 'מספרים וקבוצות \u20661-5\u2069', g3sf2: 'חיבור וחיסור מעל 10', g3k6l: 'חיבור עד 20', g4s6e: 'חיסור עד 20', g3tmo: 'חיבור תאומים', g2eq6: 'חידות חשבון 1', g2eup: 'חידות חשבון 2', g2ey8: 'חידות חשבון 3', g2eqd: 'חידות חשבון 4', g3zve: 'מספרים עד 20', g4dqg: 'מי יוצא דופן?', g1aan: 'מה יוצא דופן? רמה 2', g4l53: 'מיון מאכלים', g4l54: 'מיון לקבוצות', g4l58: 'מיון לפי סוג', g4l5a: 'מיון בדרכים שונות', g4l5d: 'עוד דרכים למיין', g24cr: 'האותיות ף ץ', g24cq: 'האותיות ך ם ן', g4dq0: 'משחק היכרות', g5ndb: 'לעזור לחבר', g5nd7: 'מה עושים כשכועסים?', g5ndf: 'לשחק ביחד', g5nd8: 'בוקר טוב, אדם!', g5nc4: 'קשת הרגשות', g5nd6: 'הרגשות שלי', g435p: 'מבדק אותיות ומספרים' };
const SOC = ['g5nd6', 'g5nc4', 'g5nd7', 'g5ndb', 'g5ndf', 'g5nd8'];
const title = f => ((fs.readFileSync(path.join(WG, f), 'utf8').match(/<title>([^<|]*)/) || [])[1] || '').trim();
const bad = [];
function one(url, topic) {
  const u = url.replace(/&amp;/g, '&'); if (!u.startsWith(BASE)) { bad.push(u); return null }
  const U = new URL(u), p = decodeURIComponent(U.pathname.replace('/writing-games/', '')), k = p.split('/')[0], q = U.searchParams;
  if (k === 'letter-videos') return null;
  if (!fs.existsSync(path.join(WG, p))) { bad.push(u); return null }
  let n = KIND[k], t = k;
  if (k === 'games') { const g = p.split('/')[1]; t = 'games'; n = TT[g] || (/האותיות|הספרות/.test(title(p)) ? title(p).replace(/,/g, '').replace(/הספרות (.*)/, (m, a) => 'הספרות \u2066' + a.split(' ').join(', ') + '\u2069') : 'משימות: ' + topic.short) }
  else if (k === 'play') { const d = JSON.parse(fs.readFileSync(path.join(WG, 'play/data', q.get('g') + '.json'), 'utf8')); const labels = d.kind === 'labels'; t = (labels ? 'labels' : null) || q.get('m') || MODE[q.get('t') || d.tpl] || d.kind; n = NAME[t]; if (!n) bad.push('סוג בלי שם ' + t + ' ' + u);
    if (d.readFirst) n = 'קראו ומצאו את הציור'; else if (/^גלובל|מילים גלובליות(?!:)/.test(d.title || '')) n = 'מילים גלובליות'; else if (q.get('seq') === 'letters') n = 'רצף האותיות' }
  else if (k === 'letters' || k === 'numbers' || k === 'coloring') { const s = title(p), num = (s.match(/\d+/) || [])[0], l = (s.match(/(?:אות|צביעה:?)\s+([א-ת])(?![א-ת])/) || [])[1]; const c = num || l || ''; if (!c) bad.push('בלי אות: ' + s + ' ' + p); n = (k === 'coloring' ? 'צבעו את ' : 'כתבו את ') + (num ? (num.length > 1 ? 'המספר ' : 'הספרה ') : 'האות ') + c; t = k + ':' + c }
  else if (k === 'ktav' && q.get('pair')) { n = 'כתבו וגררו לאות הדפוס'; t = 'ktav-pair' }
  else if (k === 'story') { const sid = (q.get('s') || '').toLowerCase(); const m = fs.readFileSync(path.join(WG, 'story/data.js'), 'utf8').match(new RegExp('\\b' + sid + ": \\{\\s*title: '([^']+)'")); n = m ? m[1] : (bad.push('סיפור לא ידוע ' + u), 'סיפור') }
  else if (k === 'abgd') n = 'האותיות א ב ג ד'; else if (k === 'mult') n = 'כפולות של ' + q.get('n'); else if (k === 'drive') n = topic.num ? 'הובילו את המספר' : 'הובילו את האות';
  /* סרטוני הקריאה שחן הקליטה (חן, 31.12.26: "שהסרטונים של קריאת פירמידה ייכנסו לאפליקציית המשחקים"): p=1 הברות ומילים בתחילת הנושא, p=2 משפטי פירמידה בסופו, כמו בשיעור */
  if (k === 'reading') { t = 'reading'; n = q.get('p') === '1' ? 'סרטון קריאה: הברות ומילים' : 'סרטון קריאה: משפטי פירמידה' }
  if (k === 'spell') { t = 'spell-' + (q.get('m') || 'wood'); n = { copy: 'העתיקו את המילה', wood: 'פאזל עץ: כתבו מילים', keys: 'הקלידו את המילה', read: 'קראו את המילה' }[q.get('m') || 'wood'] }
  if (k === 'match' && topic.num) n = 'התאמת מספרים';
  if (!n) { bad.push('בלי שם ' + u); n = 'משחק' }
  return { id: crypto.createHash('md5').update(p + '?' + [...q].filter(([a]) => a !== 'v').sort().map(x => x.join('=')).join('&')).digest('hex').slice(0, 8), n, t, u: p + (U.search || '') };
}
const LEV = /רמה (\d):\s*(.*)/;
function topicOf(s, over = {}) {
  let t = s.step.replace(/\s+/g, ' ').trim().replace(/^לילדים ?-? ?/, '').replace(/\(המשחקים\)/, '').replace(/^מודעות פונולוגית - /, '').replace(/^שפה - /, '').trim(), sub = '', b = '';
  t = t.replace(/^ש-שמאל$|^שין וסין.*$/, 'שין וסין').replace(/^דגש - הפיצוץ$/, 'דגש הפיצוץ').replace('האותיות ' + '', 'האותיות ');
  const letters = (t.match(/(?:האותיות|הספרות)((?:[ ,]+(?:[א-ת]|\d)(?![א-ת\d]))+)/) || [])[1];
  if (letters) { b = letters.replace(/,/g, '').trim(); if (/הספרות/.test(t)) { b = b.split(' ').join(', '); t = 'הספרות \u2066' + b + '\u2069' } else t = 'האותיות ' + b }
  if (/סופיות/.test(t)) { t = 'האותיות הסופיות'; b = 'ך ם ן ף ץ' }
  const L = t.match(LEV); if (L) { t = t.replace(/ ?- ?רמה.*/, ''); sub = 'רמה ' + L[1] + ': ' + L[2] } else if (/קריאת משפטים/.test(t)) { t = t.replace(/ - קריאת משפטים/, ''); sub = 'קריאת משפטים' }
  const NK = [[/מילים גלובליות/, 'אֶת'], [/^קמץ/, 'אָ אַ'], [/^דגש/, 'בּ כּ פּ'], [/^שין/, 'שׁ שׂ'], [/^שווא/, 'אְ'], [/^חיריק/, 'אִ'], [/^חולם/, 'אֹ אוֹ'], [/^צירה/, 'אֵ אֶ'], [/^שורוק/, 'אוּ אֻ']];
  for (const [r, g] of NK) if (r.test(t)) b = g;
  const B2 = [[/תרגול כל הספרות/, '0-9'], [/^הרצף/, '1, 2, 3'], [/^מנייה/, '1, 2, 3, 4'], [/חיבור$/, '2+1'], [/^חיסור$/, '3-1'], [/מעל 10/, '10+3'], [/עשרה/, '10-20'], [/לוח הכפל/, '3×4'], [/סיכום מוכנות/, '1-10'], [/^חזרה על כל/, 'א-ת'], [/כתיב$|כתיב \(/, 'אבג'], [/קשר אות-צליל/, 'א']];
  if (!b) for (const [r, g] of B2) if (r.test(t)) b = g;
  t = t.replace('פתרון בעיות חשבוניות - חיבור', 'חיבור').replace(/^הכרת מספרי עשרה - תבנית העשר/, 'המספרים 10 עד 20').replace(/^משחקים לסיכום.*/, 'חידות חשבון').replace(/^תרגול כל הספרות יחד/, 'כל הספרות יחד').replace(/^חזרה על כל האותיות/, 'כל האותיות יחד').replace(/^מבדק דיגיטלי/, 'מבדק אותיות ומספרים').replace(/^איך לשפר שטף\?/, 'מילים גלובליות').replace(/^(בונוס - תרגול אותיות כתיב|אותיות הכתיב.*)$/, 'אותיות בכתב יד').replace(/^צעד 4.*/, 'משחקים חברתיים ורגשות').replace(/^כתיב פונטי וקריאה ראשונית/, 'כתיבה וקריאה של מילים ראשונות');
  t = t.replace(/^מנייה והתאמת כמות למספר/, 'מנייה וכמויות').replace(/^משחק ההיכרות|^משחק היכרות/, 'משחק היכרות').replace(/ - המקל| - הרמזור| ?הפיצוץ/, '').trim();
  return { id: s.stepId.slice(0, 8), t, sub, b, num: /ספר|מספר|מנייה|חיבור|חיסור|כפל|חשבון|רצף/.test(t), short: t, ...over };
}
/* כלל קבוע (חן, 30.12.26): משחק TinyTap עם הסרטון תמיד ראשון בכל נושא. אם אין בנושא TinyTap עם סרטון, ה-TinyTap הראשון */
const hasVid = x => /"(?:video|yt)": ?"[^"]/.test(fs.readFileSync(path.join(WG, x.u.split('?')[0].replace(/\/$/, '/index.html')), 'utf8'));
function tinyFirst(g, t) { const T = g.filter(x => x.t === 'games' || x.t === 'abgd'); if (!T.length) return g; const f = T.find(hasVid) || T[0]; if (g[0] !== f) console.log('TinyTap הועבר לראש:', t.t, t.sub, f.n); return [f, ...g.filter(x => x !== f)] }
function group(name, tone, list) {
  return { n: name, tone, topics: list.map(s => { const t = topicOf(s); let g = s.urls.map(u => one(u, t)).filter(Boolean); if (/^צעד 4/.test(s.step)) g.sort((a, b) => SOC.findIndex(x => a.u.includes(x)) - SOC.findIndex(x => b.u.includes(x))); const seen = new Set(); g = g.filter(x => !seen.has(x.id) && seen.add(x.id)); g = tinyFirst(g, t); const c = {}, tot = {}; g.forEach(x => tot[x.n] = (tot[x.n] || 0) + 1); g.forEach(x => { if (tot[x.n] > 1) { c[x.n] = (c[x.n] || 0) + 1; x.n += ' ' + c[x.n] } }); const d = dayOf(s, t.id); return { id: t.id, t: t.t, sub: t.sub, b: t.b, ...(d ? { d } : {}), g } }).filter(t => t.g.length) };
}
/* חמישה תחומים, ובכל תחום שלוש רמות: תחום > נושא > תת נושא (חן, 26.12.26). הנושאים הם הפרקים של חן בתוכניות.
   נושא עם תת נושא אחד נפתח ישר למשחקים. שלב חדש שלא מופיע כאן מקבל נושא משלו. */
const SUBS = {
  num: [[/^הספרות|^כל הספרות/, 'הכרת הספרות', '0-9'], [/^הרצף|^חיבור$|^חיסור$/, 'פתרון בעיות חשבוניות', '2+1'], [/^חידות|מעל 10|10 עד 20/, 'מתקדמים', '10+3']],
  let: [[/^האותיות [א-ת] /, 'הכרת האותיות', 'אבג']],
  pho: [[/^חלוקת/, 'חלוקת מילים לצלילים', '']],
  lan: [],
  rea: [[/^כל האותיות|^כתיבה וקריאה/, 'מתחילים', 'א-ת'], [/^קמץ/, 'קמץ ופתח', 'אָ אַ'], [/^דגש|^שין/, 'דגש ושין-סין', 'בּ שׂ'], [/^שווא|^מילים גלובליות/, 'שווא', 'אְ'], [/^חיריק/, 'חיריק', 'אִ'], [/^חולם/, 'חולם', 'אֹ אוֹ'], [/^צירה/, 'צירה וסגול', 'אֵ אֶ'], [/^שורוק/, 'שורוק וקובוץ', 'אוּ אֻ']] };
/* חלוקת מילים: רמה 1 הברות, רמה 2 צלילים, כמו הכותרות בשלב עצמו. המשחק הראשון של רמה 2 הוא units_mole */
const split = t => { const i = /^חלוקת/.test(t.t) ? t.g.findIndex(x => /units_mole/.test(x.u)) : -1; return i < 1 ? [t] : [{ ...t, sub: 'רמה 1: חלוקה להברות', g: t.g.slice(0, i) }, { ...t, id: t.id + 'b', sub: 'רמה 2: חלוקה לצלילים', g: t.g.slice(i) }] };
function area(key, name, tone, art, steps) {
  const subs = []; for (const t of group(name, tone, steps).topics.flatMap(split)) { const r = SUBS[key].find(([x]) => x.test(t.t)) || [0, t.t, t.b]; let u = subs.find(x => x.n === r[1]); if (!u) subs.push(u = { n: r[1], b: r[2], t: [] }); u.t.push(t) }
  return { n: name, tone, art, subs: subs.map(u => ({ n: u.n, b: u.b, ids: u.t.map(t => t.id) })), topics: subs.flatMap(u => u.t) };
}
const five = (num, let_, pho, lan, rea) => [area('num', 'מספרים בקלות', 'butter', '1 2 3', num), area('let', 'אותיות בקלות', 'pink', 'א ב ג', let_), area('pho', 'מודעות פונולוגית בקלות', 'mint', 'ear', pho), area('lan', 'שפה בקלות', 'blue', 'talk', lan), area('rea', 'קוראים בקלות', 'rose', 'book', rea)];
const isLang = x => /שפה - /.test(x.step) && !/^להורים/.test(x.step), isLet = x => /האותיות|^מבדק/.test(x.step);
const out = {};
{ const s = steps('b0f07b62'), sec = n => s.filter(x => x.section.includes(n));
  /* פרק "שפה בקלות" נוסף לתוכנית משחקי ההכשרה ב-28.12.26 */
  out.training = { name: 'המשחקים של חן', plan: 'training', groups: five(sec('מספרים'), sec('אותיות'), sec('מודעות'), sec('שפה'), sec('קוראים')) } }
{ const a = steps('5f4cea94'), soc = x => /^צעד 4/.test(x.step), rest = a.filter(x => !isLang(x) && !soc(x));
  out.prep = { name: 'המשחקים של חן', plan: 'prep', groups: five(steps('251a0f21'), rest.filter(isLet), rest.filter(x => !isLet(x)), [...a.filter(isLang), ...a.filter(soc)], steps('24c1bd44')) } }
/* לוח הפתיחה באפליקציית ההכנה (חן, 31.12.26): כל המספרים פתוחים מההתחלה, א ב ג ד כבר בשבוע הראשון ובכל שבוע עוד קבוצת אותיות (שבוע לפני השיעור בתוכנית), וקוראים בקלות מתחיל בשבוע 7.
   רק כשהימים נקראו עכשיו מהתוכנית: OLD כבר כולל את ההזזה. ההכשרה תמיד פתוחה כולה */
if (dripOk) { const SHIFT = [d => 0, d => Math.max(0, d - 7), d => d, d => d, d => d + 42]; out.prep.groups.forEach((g, i) => g.topics.forEach(t => { const d = SHIFT[i](t.d || 0); if (d) t.d = d; else delete t.d })) }
for (const [k, d] of Object.entries(out)) for (const g of d.groups) if (!g.topics.length) bad.push('תחום ריק ' + k + ' ' + g.n);
const all = {};
for (const [k, d] of Object.entries(out)) { d.count = d.groups.reduce((s, g) => s + g.topics.reduce((q, t) => q + t.g.length, 0), 0); fs.writeFileSync(path.join(DIR, k, 'data.json'), JSON.stringify(d)); d.groups.forEach(g => g.topics.forEach(t => t.g.forEach(x => all[x.id] = x.u))); console.log(k, d.count, 'משחקים,', d.groups.map(g => g.n + ' ' + g.topics.length).join(', ')) }
fs.writeFileSync(path.join(DIR, 'all.json'), JSON.stringify(all));
console.log('שונים:', Object.keys(all).length, 'בעיות:', bad);
if (process.argv.includes('--list')) for (const [k, d] of Object.entries(out)) for (const g of d.groups) { console.log('\n## ' + k + ' ' + g.n + ' :: ' + g.subs.map(u => u.n + ' (' + u.ids.length + ')').join(', ')); g.topics.forEach(t => console.log(`[${t.b}] ${t.t} | ${t.sub} :: ` + t.g.map(x => x.n).join(', '))) }
if (bad.length) process.exitCode = 1;
