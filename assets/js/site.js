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

  /* Missed-revenue estimator (pricing page). Works from the visitor's own numbers;
     nothing is stored or sent. */
  var est = document.getElementById('estimator');
  if (est) {
    var locale = est.getAttribute('data-locale') || 'en-US';
    var currency = est.getAttribute('data-currency') || '$';
    var retainer = Number(est.getAttribute('data-retainer')) || 1;
    var fmt = function (n, digits) { return n.toLocaleString(locale, { maximumFractionDigits: digits || 0 }); };
    var usd = function (n) { return currency + fmt(Math.round(n)); };
    var num = function (name, max) {
      var v = Number(est.elements[name].value);
      return isFinite(v) ? Math.min(Math.max(v, 0), max) : 0;
    };
    var put = function (key, text) {
      var el = document.querySelector('[data-out="' + key + '"]');
      if (el) el.textContent = text;
    };
    var update = function () {
      var missed = num('calls', 10000) * num('missed', 100) / 100;
      var lost = missed * num('hire', 100) / 100;
      var fee = num('fee', 10000000);
      var months = fee / retainer;
      put('missed', fmt(missed, 1));
      put('lost', fmt(lost, 1));
      put('month', usd(lost * fee));
      put('year', usd(lost * fee * 12));
      put('breakeven', months >= 2 ? fmt(Math.floor(months)) : fmt(months, 1));
      var cost = lost * fee;
      var pct = fmt(retainer / cost * 100, 1);
      put('share', cost > 0 ? (locale.indexOf('es') === 0 ? pct + ' %' : pct + '%') : '–');
    };
    est.addEventListener('input', update);
    est.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  /* Clickjacking guard: refuse to run inside another site's frame */
  if (window.top !== window.self && !html.hasAttribute('data-preview')) {
    document.body.innerHTML = '';
    window.top.location = window.self.location.href;
  }
})();
