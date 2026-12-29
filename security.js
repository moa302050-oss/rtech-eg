/* R-TECH — clickjacking guard.
   GitHub Pages cannot send X-Frame-Options or a frame-ancestors CSP, so the
   page refuses to stay inside someone else's frame: it breaks out, and if the
   parent is cross-origin (where the browser forbids the redirect) it hides
   itself instead of showing a page that can be clicked through.
   The real fix is a header, and it lands with the Cloudflare Pages deployment
   (docs/SECURITY-CHECKLIST.md, ب4). This file is the layer that works today. */
(function () {
  "use strict";
  try {
    if (window.top !== window.self) {
      window.top.location = window.self.location.href;
    }
  } catch (e) {
    document.documentElement.style.visibility = "hidden";
  }
})();
