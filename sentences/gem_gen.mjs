// יוצר בג'מיני (אתר, כרום מחובר 9333) את הגיליונות שמסומנים missing ב-pic_manifest_30_11.json כשקנבה חסום. שומר raw/sheet<g>.png ומעדכן status=sheet.
// node gem_gen.mjs [sheet,sheet]   (מנעול: לא רץ פעמיים)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire('C:/Users/USER/.config/agents-hub/momclub-agent/');
const { chromium } = require('playwright-core');
const WG = 'C:/Users/USER/yy/wg/', MF = WG + 'sentences/pic_manifest_30_11.json', RAW = WG + 'play/assets/img/snt/raw/';
const LOCK = RAW + '.gemlock';
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } };
if (fs.existsSync(LOCK) && alive(+fs.readFileSync(LOCK, 'utf8'))) { console.log('already running, exit'); process.exit(0) }
fs.writeFileSync(LOCK, String(process.pid)); process.on('exit', () => { try { fs.unlinkSync(LOCK) } catch { } });
const only = process.argv[2] ? process.argv[2].split(',') : null;
const b = await chromium.connectOverCDP('http://127.0.0.1:9333', { timeout: 120000 });
const ctx = b.contexts()[0];
const POS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
while (true) {
  const mf = JSON.parse(fs.readFileSync(MF, 'utf8'));
  const SH = {}; Object.keys(mf.items).filter(k => mf.items[k].status === 'missing').forEach(k => { const g = mf.items[k].sheet; (SH[g] = SH[g] || []).push(k) });
  const g = Object.keys(SH).find(g => !fs.existsSync(RAW + 'sheet' + g + '.png') && (!only || only.includes(g)) && SH[g].length === 4);
  if (!g) break;
  const prompt = 'Generate an image: a square 2x2 grid of four separate illustrations on a plain white background with wide white gaps between them, each in its own quarter, not touching, no borders or frames. ' + SH[g].map((k, i) => POS[i] + ': ' + mf.items[k].scene).join('; ') + '. Style: flat pastel children\'s book illustration, warm soft pastel colors with light pink touches, thin brown sketchy outline, cute friendly faces, clean and simple, no shadow, no text, no letters, no numbers.';
  let ok = false;
  for (let att = 0; att < 3 && !ok; att++) {
    const p = await ctx.newPage();
    try {
      await p.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(8000);
      const box = p.locator('rich-textarea .ql-editor, div[contenteditable=true]').first();
      await box.click(); await p.keyboard.insertText(prompt); await p.waitForTimeout(800); await p.keyboard.press('Enter');
      let src = null;
      for (let i = 0; i < 60 && !src; i++) { await p.waitForTimeout(3000); src = await p.evaluate(() => { const i = [...document.querySelectorAll('img')].find(i => i.naturalWidth >= 500 && /googleusercontent|lh3\.google\.com|blob:/.test(i.src)); return i ? i.src : null }); }
      if (!src) { const t = await p.evaluate(() => document.body.innerText.slice(-400)); console.log('no image', g, att, t.replace(/\s+/g, ' ')); }
      else {
        const full = /googleusercontent/.test(src) ? src.replace(/=[^=\/]*$/, '') + '=s0' : src;
        let b64 = null;
        for (const u of [full, src]) { b64 = await p.evaluate(async u => { try { const r = await fetch(u, { credentials: 'include' }); if (!r.ok) return null; const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let k = 0; k < a.length; k += 32768) s += String.fromCharCode.apply(null, a.subarray(k, k + 32768)); return btoa(s) } catch { return null } }, u); if (b64) break; }
        if (!b64) b64 = await p.evaluate(s => { const i = [...document.querySelectorAll('img')].find(i => i.src === s); if (!i) return null; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); try { return c.toDataURL('image/png').split(',')[1] } catch { return null } }, src);
        if (!b64) { const h = await p.locator(`img[src="${src}"]`).first().screenshot().catch(() => null); if (h) b64 = h.toString('base64'); }
        if (b64) {
          const buf = Buffer.from(b64, 'base64'); fs.writeFileSync(RAW + 'sheet' + g + '.png', buf);
          const mf2 = JSON.parse(fs.readFileSync(MF, 'utf8')); SH[g].forEach(k => { mf2.items[k].status = 'sheet'; mf2.items[k].media = 'gemini' }); fs.writeFileSync(MF, JSON.stringify(mf2, null, 1));
          ok = true; console.log('saved', g, buf.length);
        } else { console.log('fetch fail', g, src.slice(0, 80)); att = 9; }
      }
    } catch (e) { console.log('ERR', g, String(e).slice(0, 160)) }
    finally { await p.close().catch(() => { }) }
  }
  if (!ok) { console.log('giving up', g); break }
  if (only && only.length === 1) break;
}
console.log('end'); process.exit(0);
