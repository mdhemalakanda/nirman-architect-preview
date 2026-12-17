/* Bilingual switch: Bangla default, English toggle.
   Only the language preference is stored (localStorage). No form data. */
(function () {
  var lang = 'bn';
  try { lang = localStorage.getItem('nirman-lang') || 'bn'; } catch (e) {}
  if (lang !== 'en') lang = 'bn';

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-bn]').forEach(function (el) {
      var v = lang === 'bn' ? el.getAttribute('data-bn') : el.getAttribute('data-en');
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll('[data-ph-bn]').forEach(function (el) {
      el.placeholder = lang === 'bn' ? el.getAttribute('data-ph-bn') : el.getAttribute('data-ph-en');
    });
    document.querySelectorAll('[data-aria-bn]').forEach(function (el) {
      el.setAttribute('aria-label', lang === 'bn' ? el.getAttribute('data-aria-bn') : el.getAttribute('data-aria-en'));
    });
    var b = document.getElementById('langBn'), e = document.getElementById('langEn');
    if (b) { b.classList.toggle('on', lang === 'bn'); b.setAttribute('aria-pressed', lang === 'bn'); }
    if (e) { e.classList.toggle('on', lang === 'en'); e.setAttribute('aria-pressed', lang === 'en'); }
    document.dispatchEvent(new CustomEvent('nirman:lang', { detail: { lang: lang } }));
  }
  function set(l) {
    lang = l;
    try { localStorage.setItem('nirman-lang', l); } catch (e) {}
    apply();
  }
  window.NirmanLang = {
    get: function () { return lang; },
    set: set,
    t: function (bn, en) { return lang === 'bn' ? bn : en; }
  };
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('langBn'), e = document.getElementById('langEn');
    if (b) b.addEventListener('click', function () { set('bn'); });
    if (e) e.addEventListener('click', function () { set('en'); });
    apply();
  });
})();
