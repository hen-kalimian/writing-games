/* יוצר את שני הדפים ואת קובצי האייקון למסך הבית */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), V = Date.now().toString(36);
const P = { training: ["למשתתפות תוכנית ההכשרה.", 'המשחקים הדיגיטליים לילדים, למשתתפות ההכשרה'], prep: ["לתוכנית \"הכנה לכיתה א' + בונוסים\".", "המשחקים הדיגיטליים לילדים, למשתתפי הכנה לכיתה א' + בונוסים"] };
for (const [k, [who, desc]] of Object.entries(P)) {
  fs.writeFileSync(path.join(DIR, k, 'index.html'), `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>המשחקים של חן</title><meta name="description" content="${desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#FDE1EA">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="המשחקים של חן"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="../art/apple-touch-icon.png"><link rel="icon" href="../art/icon-192.png"><link rel="stylesheet" href="../app.css?v=${V}"></head>
<body><script>window.GS=${JSON.stringify({ key: k, who })}</script><script src="../install-guide.js?v=${V}"></script><script src="../app.js?v=${V}"></script></body></html>
`);
  fs.writeFileSync(path.join(DIR, k, 'manifest.json'), JSON.stringify({ id: `/writing-games/kids-games/${k}/`, name: 'המשחקים של חן', short_name: 'המשחקים של חן', description: desc, start_url: './', scope: './', display: 'standalone', background_color: '#FFFAF9', theme_color: '#FDE1EA', dir: 'rtl', lang: 'he', icons: [['icon-192', 192, 'any'], ['icon-512', 512, 'any'], ['icon-maskable-512', 512, 'maskable']].map(([n, s, purpose]) => ({ src: `../art/${n}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose })) }, null, 1));
}
