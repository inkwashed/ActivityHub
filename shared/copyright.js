/* Shared text-only copyright footer. Full terms remain in ../LICENSE.txt.
   The Let’s EiGo! home page provides the visible terms link. */
(() => {
  const footer = document.createElement('footer');
  footer.className = 'ah-copyright';
  const notice = document.createElement('span');
  notice.dataset.i18n = 'Let’s EiGo! © 2026 letseigo.com · All rights reserved.';
  notice.textContent = notice.dataset.i18n;
  footer.append(notice);
  const scroller = document.body.hasAttribute('data-anchored-copyright') ? null : document.querySelector('[data-site-scroll]');
  (scroller || document.body).append(footer);
})();
