/* הסבר התקנה מותאם למכשיר ולדפדפן (חן, 29.12.26). מקור אחד: כפתור האפליקציה בשיעורים (app-button.js באתר) וגם "הוסיפו למסך הבית" בתוך האפליקציה (app.js).
   twkGuide(ua, touchPoints) מחזיר { id, dev, steps[], note }. הצעדים מתחילים אחרי שהאפליקציה נפתחה בדפדפן. */
(function () {
  'use strict';
  var S = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;vertical-align:-4px" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>' };
  var share = S('<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>'), dots = S('<path d="M12 5v.01M12 12v.01M12 19v.01"/>'), dotsH = S('<path d="M5 12v.01M12 12v.01M19 12v.01"/>'), lines = S('<path d="M4 6h16M4 12h16M4 18h16"/>');
  window.twkGuide = function (ua, tp) {
    ua = ua || navigator.userAgent; if (tp === undefined) tp = navigator.maxTouchPoints || 0;
    var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && tp > 1), ios = ipad || /iPhone|iPod/.test(ua), an = /Android/.test(ua), tab = an && !/Mobile/.test(ua);
    var inapp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|; wv\)/.test(ua) || (ios && !/Safari\//.test(ua)), sams = /SamsungBrowser/.test(ua), ff = /Firefox|FxiOS/.test(ua), edge = /Edg/.test(ua), criOS = /CriOS/.test(ua), othIos = /FxiOS|EdgiOS|GSA\/|OPiOS|OPT\/|DuckDuckGo/.test(ua), mac = /Macintosh/.test(ua) && !ipad, chr = /Chrome\//.test(ua);
    var it = 'האייקון "המשחקים של חן" יופיע ', dev = ipad ? 'באייפד' : ios ? 'באייפון' : tab ? 'בטאבלט אנדרואיד' : an ? 'בטלפון אנדרואיד' : mac ? 'במחשב מק' : 'במחשב';
    /* חן, 29.12.26: שם הדפדפן מופיע בכותרת, כי באייפון הצעדים בספארי ובכרום שונים */
    var brw = inapp ? '' : ios ? (criOS ? 'כרום' : othIos ? '' : 'ספארי') : sams ? 'סמסונג' : ff ? 'פיירפוקס' : edge ? 'אדג\'' : mac && !chr ? 'ספארי' : chr ? 'כרום' : '';
    if (brw) dev += ', בדפדפן ' + brw;
    if (ios && othIos && !inapp) return { id: 'ios-other', dev: dev, steps: ['העתיקו את הכתובת שבשורת הכתובת.', 'פתחו את ספארי או את כרום, והדביקו בו את הכתובת.', 'שם יופיע ההסבר המתאים לדפדפן.'] };
    if (inapp) return { id: 'inapp', dev: dev, steps: ['לחצו על שלוש הנקודות ' + (ios ? dotsH : dots) + ' בפינה' + (ios ? ', או על כפתור השיתוף ' + share : '') + '.', ios ? 'בחרו "פתיחה בדפדפן" או "פתיחה ב-Safari".' : 'בחרו "פתיחה בדפדפן".', 'בדפדפן יופיע ההסבר המתאים למכשיר.'] };
    if (ios) return { id: (ipad ? 'ipad' : 'iphone') + (criOS ? '-chrome' : ''), dev: dev, steps: ['לחצו על כפתור השיתוף ' + share + (criOS ? ' למעלה, ליד שורת הכתובת' : ipad ? ' למעלה' : ' בתחתית המסך') + '.' + (criOS ? '' : ' אם הוא לא מופיע, לחצו קודם על שלוש הנקודות ' + dotsH + '.'), 'גללו ובחרו "הוספה למסך הבית".', 'לחצו על "הוספה". ' + it + 'במסך הבית.'], note: 'בפתיחה הראשונה מהאייקון ייתכן שתצטרכו להתחבר שוב, פעם אחת.' };
    if (an) return { id: tab ? 'android-tablet' : 'android', dev: dev, steps: sams ? ['לחצו על שלושת הקווים ' + lines + ' בתחתית המסך.', 'בחרו "הוספת דף אל" ואז "מסך הבית".', 'אשרו. ' + it + 'במסך הבית.'] : ['לחצו על שלוש הנקודות ' + dots + ' למעלה.', 'בחרו "הוספה למסך הבית" או "התקנת האפליקציה".', 'לחצו על "התקנה". ' + it + 'במסך הבית.'] };
    if (ff) return { id: 'desktop-firefox', dev: dev, steps: ['פתחו את האפליקציה בדפדפן כרום או אדג\'.', 'לחצו שם על סמל ההתקנה שבקצה שורת הכתובת.', 'לחצו על "התקנה".'] };
    if (mac && !chr) return { id: 'mac-safari', dev: dev, steps: ['פתחו את התפריט "קובץ" למעלה.', 'בחרו "הוספה ל-Dock".', 'לחצו על "הוספה". ' + it + 'ב-Dock.'] };
    return { id: edge ? 'desktop-edge' : 'desktop', dev: dev, steps: ['לחצו על סמל ההתקנה שבקצה שורת הכתובת.', 'לחצו על "התקנה".', it + (mac ? 'בין היישומים.' : 'בתפריט "התחל", ואפשר להוסיף אותו גם לשולחן העבודה.')], note: 'לא רואים את הסמל? ייתכן שהאפליקציה כבר מותקנת במחשב.' };
  };
})();
