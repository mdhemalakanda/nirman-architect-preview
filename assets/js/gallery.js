/* Fullscreen lightbox: keyboard, swipe, caption, counter. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var lb = document.getElementById('lb');
    if (!lb) return;
    var img = document.getElementById('lbImg');
    var cap = document.getElementById('lbCap');
    var count = document.getElementById('lbCount');
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
    var i = 0, lastFocus = null;

    function show() {
      var el = items[i];
      if (!el) return;
      img.src = el.getAttribute('data-full') || el.src;
      var bn = el.getAttribute('data-cap-bn') || '', en = el.getAttribute('data-cap-en') || bn;
      var text = window.NirmanLang.get() === 'bn' ? bn : en;
      img.alt = text;
      cap.textContent = text;
      if (count) count.textContent = (i + 1) + ' / ' + items.length;
    }
    function open(n) {
      i = n; lastFocus = document.activeElement;
      show();
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      var x = document.getElementById('lbX');
      if (x) x.focus();
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (el, n) {
      el.addEventListener('click', function () { open(n); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); }
      });
    });
    var bx = document.getElementById('lbX'), bp = document.getElementById('lbP'), bn2 = document.getElementById('lbN');
    if (bx) bx.addEventListener('click', close);
    if (bp) bp.addEventListener('click', function () { i = (i + items.length - 1) % items.length; show(); });
    if (bn2) bn2.addEventListener('click', function () { i = (i + 1) % items.length; show(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && bn2) bn2.click();
      if (e.key === 'ArrowLeft' && bp) bp.click();
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (dx < -50 && bn2) bn2.click();
      if (dx > 50 && bp) bp.click();
      tx = null;
    }, { passive: true });
    document.addEventListener('nirman:lang', function () {
      if (lb.classList.contains('open')) show();
    });
  });
})();
