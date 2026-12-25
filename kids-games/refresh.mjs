/* רענון "המשחקים של חן" אחרי שינוי בתוכניות: רשימה, תמונות חסרות, העלאה. רץ מבדיקת המשחקים השבועית אחרי collect_all.
   אם משהו לא תקין או שהרשימה הצטמצמה ביותר מ-10%, חוזרים לרשימה הקודמת ולא מעלים. */
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), F = ['training/data.json', 'prep/data.json', 'all.json'].map(f => path.join(DIR, f));
const old = F.map(f => fs.readFileSync(f, 'utf8')), cnt = s => { const d = JSON.parse(s); return d.count || Object.keys(d).length };
const run = (c, a, cwd = DIR) => spawnSync(c, a, { cwd, encoding: 'utf8', timeout: 20 * 60000, windowsHide: true });
const back = why => { F.forEach((f, i) => fs.writeFileSync(f, old[i])); console.log('kids-games: ' + why); process.exit(1) };
const b = run(process.execPath, ['build.mjs']); if (b.status !== 0) back('הבנייה נעצרה ' + (b.stdout || '').slice(-300));
const now = F.map(f => fs.readFileSync(f, 'utf8')); if (now.some((s, i) => cnt(s) < cnt(old[i]) * .9)) back('הרשימה הצטמצמה ' + old.map(cnt) + ' -> ' + now.map(cnt));
if (now.every((s, i) => s === old[i])) { console.log('kids-games: אין שינוי'); process.exit(0) }
run(process.execPath, ['shots.mjs', '900']); const miss = Object.keys(JSON.parse(now[2])).filter(id => !fs.existsSync(path.join(DIR, 'thumbs', id + '.jpg'))); if (miss.length) back('חסרות תמונות ' + miss);
if (process.argv.includes('--dry')) back('ניסיון בלבד, לא הועלה');
const WG = path.join(DIR, '..'), P = ['kids-games/training/data.json', 'kids-games/prep/data.json', 'kids-games/all.json', 'kids-games/thumbs'];
run('git', ['add', ...P], WG); const c = run('git', ['commit', '-m', 'המשחקים של חן: רענון רשימת המשחקים', '--', ...P], WG), p = run('git', ['push'], WG);
if (c.status !== 0 || p.status !== 0) { console.log('kids-games: ההעלאה נכשלה ' + (c.stderr + p.stderr).slice(-300)); process.exit(1) }
console.log('kids-games: עודכן ' + now.map(cnt));
