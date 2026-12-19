/* Shared behaviour for every page: mobile menu, language switch, cookie consent. */
(function () {
  var html = document.documentElement;
  html.classList.remove('no-js');
  html.classList.add('js');

  /* Mobile menu */
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.setAttribute('data-open', String(!open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        btn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-open', 'false');
        btn.focus();
      }
    });
  }

  /* Language switch keeps the visitor on the same page (and the same
     reschedule link, if one is open). Booking form entries are kept by book.js. */
  document.querySelectorAll('a[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
      if (window.dlsSaveDraft) window.dlsSaveDraft();
    });
  });

  /* Cookie consent (analytics stays off until "Accept") */
  var banner = document.getElementById('cookie-banner');
  function setConsent(choice) {
    try { localStorage.setItem('dls_cookie_consent', choice); } catch (e) {}
    if (typeof gtag === 'function') gtag('consent', 'update', { analytics_storage: choice === 'accepted' ? 'granted' : 'denied' });
    if (choice === 'declined') {
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (name.indexOf('_ga') === 0) {
          document.cookie = name + '=; Max-Age=0; path=/';
          document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
        }
      });
    }
    banner.classList.remove('show');
  }
  if (banner) {
    var saved = null;
    try { saved = localStorage.getItem('dls_cookie_consent'); } catch (e) {}
    if (!saved && navigator.globalPrivacyControl !== true) banner.classList.add('show');
    document.getElementById('cookie-decline').addEventListener('click', function () { setConsent('declined'); });
    document.getElementById('cookie-accept').addEventListener('click', function () { setConsent('accepted'); });
    var settingsBtn = document.getElementById('cookie-settings-btn');
    if (settingsBtn) settingsBtn.addEventListener('click', function () {
      banner.classList.add('show');
      document.getElementById('cookie-decline').focus();
    });
  }

  /* Clickjacking guard: refuse to run inside another site's frame */
  if (window.top !== window.self && !html.hasAttribute('data-preview')) {
    document.body.innerHTML = '';
    window.top.location = window.self.location.href;
  }
})();
