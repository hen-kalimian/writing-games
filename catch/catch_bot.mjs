/* בוט בדיקה למשחק השק (5.12.26): משחק כל שלב עד הזר, עם טעות מכוונת אחת, ומזיז את הדמות רק בריחוף העכבר.
   node catch_bot.mjs <base> <outdir> <levels,...> <sizes m390,d1000,m280> */
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire('C:/Users/USER/.config/agents-hub/momclub-agent/'); const { chromium } = require('playwright-core');
const [base, out, lvArg, szArg] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const J = JSON.parse(fs.readFileSync(new URL('./levels.json', import.meta.url), 'utf8'));
const SZ = { m390: { w: 390, h: 760, m: 1 }, m280: { w: 280, h: 600, m: 1 }, d1000: { w: 1000, h: 640, m: 0 } };
const b = await chromium.launch({ channel: 'chrome' }); const res = [];
try {
  for (const sz of (szArg || 'm390,d1000').split(',')) for (const lv of lvArg.split(',')) {
    const S = SZ[sz], L = J.levels[lv];
    const ctx = await b.newContext({ viewport: { width: S.w, height: S.h }, isMobile: !!S.m, hasTouch: !!S.m });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.goto(base + 'catch/index.html?noinslock&l=' + lv); await p.waitForTimeout(1500);
      const yesImgs = L.yes.map(y => y.i).filter(Boolean), gly = L.glyph ? L.glyph.yes : null;
      await p.mouse.click(S.w / 2, S.h / 2); await p.waitForTimeout(300);
      await p.keyboard.down('ArrowRight'); await p.waitForTimeout(200); await p.keyboard.up('ArrowRight');
      await p.waitForTimeout(L.warn ? 12000 : 7000); /* ההנחיה והאזהרה */
      let wrongDone = false, lostSeen = false, maxOn = 0, shotMid = false, t0 = Date.now(), ended = false;
      while (Date.now() - t0 < 150000) {
        const st = await p.evaluate(([yesImgs, gly]) => {
          const r = document.getElementById('stage').getBoundingClientRect();
          const hero = document.getElementById('hero'), hb = hero.getBoundingClientRect();
          const it = [...document.querySelectorAll('#stage .fl')].map(e => {
            const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(e.style.transform || ''); if (!m) return null;
            const g = e.querySelector('.gl'), im = e.querySelector('.disc img');
            const ok = g ? g.textContent === gly : yesImgs.some(s => im && im.src.includes(s));
            return { x: +m[1] + e.offsetWidth / 2, y: +m[2] + e.offsetHeight / 2, ok, op: +(e.style.opacity || 1) };
          }).filter(Boolean);
          return { left: r.left, top: r.top, W: r.width, H: r.height, heroTop: hb.top - r.top, heroH: hb.height, it, on: document.querySelectorAll('.slot.on').length, lost: document.querySelectorAll('.slot.lost').length, end: document.getElementById('endc').classList.contains('show') };
        }, [yesImgs, gly]);
        if (st.end) { ended = true; break }
        if (st.on < maxOn) wrongDone = true;
        maxOn = Math.max(maxOn, st.on); if (st.lost) lostSeen = true;
        if (!shotMid && st.it.length >= 2) { await p.screenshot({ path: `${out}/${lv}_${sz}_mid.png` }); shotMid = true }
        const open = st.heroTop + st.heroH * .56, live = st.it.filter(f => f.y < open + 10 && f.op > .9).sort((a, b) => b.y - a.y);
        let want = !wrongDone && st.on >= 2 ? live.find(f => !f.ok) : live.find(f => f.ok);
        if (want && !want.ok && want.y > open - 30) wrongDone = true;
        let tx;
        const zone = 130, danger = live.find(f => !f.ok && f !== want && f.y > open - 160 && (!want || f.y > want.y));
        if (want && danger && Math.abs(want.x - danger.x) < zone) tx = Math.max(30, Math.min(st.W - 30, danger.x + (want.x >= danger.x ? zone : -zone)));
        else if (want) tx = want.x; else { const bad = live.find(f => !f.ok); tx = bad ? (bad.x > st.W / 2 ? st.W * .15 : st.W * .85) : st.W / 2 }
        await p.mouse.move(st.left + tx, st.top + 20 + Math.random() * 60); /* גובה העכבר לא משנה */
        await p.waitForTimeout(80);
      }
      await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/${lv}_${sz}_end.png` });
      const r = { lv, sz, ended, wrongDone, lostSeen, maxOn, errs };
      res.push(r); console.log(JSON.stringify(r));
    } finally { await ctx.close() }
  }
} finally { await b.close() }
fs.writeFileSync(out + '/result.json', JSON.stringify(res, null, 1));
