/* BrokerMatch: header language switcher (EN <-> AR).
 *
 * Sets the href and the label of every [data-lang-switch] link.
 * The target URL comes from the page's <link rel="alternate" hreflang> tags.
 * Fallback when the page has no version in the other language:
 *   - Arabic page: same path without /ar
 *   - English article or review: the Arabic list (/ar/articles or /ar/reviews)
 *   - any other English page: the Arabic home (/ar)
 *
 * 30 Nov 2026: the old fallback built "/ar" + path, which returned a 404 on the
 * 9 articles that only exist in English. Replaces the inline script
 * bmLangSwitch2 (0.0.1) that was registered in Webflow.
 */
(function () {
  var els = document.querySelectorAll('[data-lang-switch]');
  if (!els.length) return;

  var path = location.pathname;
  var isAr = (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0 ||
    path === '/ar' || path.indexOf('/ar/') === 0;
  var target = isAr ? 'en' : 'ar';

  var href = null;
  var links = document.querySelectorAll('link[rel="alternate"][hreflang]');
  for (var i = 0; i < links.length; i++) {
    var hl = (links[i].getAttribute('hreflang') || '').toLowerCase();
    if (hl.indexOf(target) === 0) { href = links[i].getAttribute('href'); break; }
  }

  if (!href) {
    if (isAr) {
      href = path.replace(/^\/ar(\/|$)/, '/') || '/';
    } else {
      var m = path.match(/^\/(articles|reviews)(\/|$)/);
      href = m ? '/ar/' + m[1] : '/ar';
    }
  }

  var AR_LABEL = '\u0627\u0644\u0639\u0631\u0628\u064a\u0629';
  var AR_ARIA = '\u0627\u0644\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0639\u0631\u0628\u064a\u0629';
  for (var j = 0; j < els.length; j++) {
    var a = els[j];
    a.setAttribute('href', href);
    a.setAttribute('hreflang', isAr ? 'en-AE' : 'ar-AE');
    var lbl = a.querySelector('.lang-switch_label') || a;
    lbl.textContent = isAr ? 'English' : AR_LABEL;
    lbl.setAttribute('lang', isAr ? 'en' : 'ar');
    lbl.setAttribute('dir', isAr ? 'ltr' : 'rtl');
    a.setAttribute('aria-label', isAr ? 'Switch to English' : AR_ARIA);
  }
})();
