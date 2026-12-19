/* Runs before Google Analytics loads. Analytics stays off until the visitor accepts. */
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
var dlsConsent = null;
try { dlsConsent = localStorage.getItem('dls_cookie_consent'); } catch (e) {}
if (navigator.globalPrivacyControl === true) { dlsConsent = 'declined'; }
gtag('consent', 'default', {
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'analytics_storage': dlsConsent === 'accepted' ? 'granted' : 'denied'
});
gtag('js', new Date());
gtag('config', 'G-8GK0X6ZLC6');
