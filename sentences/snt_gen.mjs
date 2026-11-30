// יוצר בקנבה (אתר, כרום מחובר 9333) רק את האיורים שמסומנים missing ב-pic_manifest_30_11.json, שומר ל-play/assets/img/snt/raw/<key>.png ומעדכן status=gen.
// node snt_gen.mjs   (מנעול: לא רץ פעמיים)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire('C:/Users/USER/.config/agents-hub/momclub-agent/');
const { chromium } = require('playwright-core');
const WG = 'C:/Users/USER/yy/wg/', MF = WG + 'sentences/pic_manifest_30_11.json', RAW = WG + 'play/assets/img/snt/raw/';
fs.mkdirSync(RAW, { recursive: true });
const LOCK = RAW + '.lock';
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } };
if (fs.existsSync(LOCK) && Date.now() - fs.statSync(LOCK).mtimeMs < 3 * 3600e3 && alive(+fs.readFileSync(LOCK, 'utf8'))) { console.log('already running, exit'); process.exit(0) }
fs.writeFileSync(LOCK, String(process.pid)); process.on('exit', () => { try { fs.unlinkSync(LOCK) } catch { } });
const TAIL = ". Single scene, centered, on a plain white background. Flat pastel children's book illustration, warm soft pastel colors with light pink touches, thin brown sketchy outline, cute friendly faces, clean and simple, no shadow, no text, no letters.";
const only = process.argv[2] ? process.argv[2].split(',') : null;
const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.connectOverCDP('http://127.0.0.1:9333', { timeout: 120000 });
const ctx = b.contexts()[0];
try {
  let first = true;
  while (true) {
    const mf = JSON.parse(fs.readFileSync(MF, 'utf8'));
    const ks = Object.keys(mf.items).filter(k => mf.items[k].status === 'missing'); const SH = {}; ks.forEach(k => { const g = mf.items[k].sheet; (SH[g] = SH[g] || []).push(k) });
    const g = Object.keys(SH).find(g => !fs.existsSync(RAW + 'sheet' + g + '.png') && (!only || only.includes(g)) && SH[g].length === 4); const key = g;
    if (!g) break;
    if (!first) await wait(45000); first = false;
    const POS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']; const prompt = '2x2 grid of four separate illustrations on a plain white background with wide white gaps, each in its own quarter, not touching: ' + SH[g].map((k, i) => POS[i] + ': ' + mf.items[k].scene).join('; ') + '. Flat pastel children book illustration, warm soft pastel colors with light pink touches, thin brown sketchy outline, cute friendly faces, clean and simple, no shadow, no text, no letters, no borders.';
    let ok = false;
    for (let att = 0; att < 14 && !ok; att++) {
      const p = await ctx.newPage();
      try {
        await p.goto('https://www.canva.com/ai-image-generator/', { waitUntil: 'domcontentloaded' });
        await p.waitForTimeout(7000);
        const box = p.locator('input,textarea').filter({ visible: true }).first();
        await box.fill('x'); await p.getByText('Generate AI Images').first().click(); await p.waitForTimeout(4000);
        const ta = p.locator('[role=dialog] textarea, textarea').filter({ visible: true }).first();
        await ta.fill(prompt);
        await p.getByRole('button', { name: 'יצירת תמונות' }).click();
        let src = null;
        for (let i = 0; i < 40 && !src; i++) { await p.waitForTimeout(3000); src = await p.evaluate(() => { const i = [...document.querySelectorAll('img')].find(i => /image-resize\/format:PNG/.test(i.src)); return i ? i.src : null }); }
        if (!src) { const t = await p.evaluate(() => document.body.innerText.slice(0, 300)); console.log('no image', key, att, t.replace(/\s+/g, ' ').slice(0, 160)); }
        else {
          let buf = null; const m = decodeURIComponent(src).match(/ifs:\/\/M\/([0-9a-f-]+)/);
          if (m) { try {
            const q = await ctx.newPage(); await q.goto('https://www.canva.com/M/' + m[1], { waitUntil: 'domcontentloaded' }); await q.waitForTimeout(10000);
            const b64 = await q.evaluate(async () => { let best = null, area = 0; document.querySelectorAll('img').forEach(i => { const r = i.getBoundingClientRect(); if (r.width * r.height > area && r.width > 250) { area = r.width * r.height; best = i.currentSrc || i.src } }); if (!best) return null; const r = await fetch(best); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let k = 0; k < a.length; k += 32768) s += String.fromCharCode.apply(null, a.subarray(k, k + 32768)); return btoa(s) });
            await q.close(); if (b64) { const t = Buffer.from(b64, 'base64'); if (t[0] === 0x89 || t[0] === 0xff) buf = t }
          } catch (e) { console.log('hires fail', String(e).slice(0, 100)) } }
          if (!buf) { const b64 = await p.evaluate(async u => { const r = await fetch(u); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let k = 0; k < a.length; k += 32768) s += String.fromCharCode.apply(null, a.subarray(k, k + 32768)); return btoa(s) }, src); buf = Buffer.from(b64, 'base64') }
          fs.writeFileSync(RAW + 'sheet' + g + '.png', buf);
          const mf2 = JSON.parse(fs.readFileSync(MF, 'utf8')); SH[g].forEach(k => { mf2.items[k].status = 'sheet'; mf2.items[k].media = m ? m[1] : '' }); fs.writeFileSync(MF, JSON.stringify(mf2, null, 1));
          ok = true; console.log('saved', key, buf.length);
        }
      } catch (e) { console.log('ERR', key, String(e).slice(0, 160)) }
      finally { await p.close().catch(() => { }) }
      if (!ok) await wait(300000);
    }
    if (!ok) { console.log('giving up', key); break }
  }
} finally { /* לא סוגרים את הכרום של חן, רק מתנתקים ביציאה */ }
console.log('end'); process.exit(0);
