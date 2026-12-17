/* Header scroll state, mega menu, mobile menu, progress, back-to-top. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var header = document.getElementById('header');
    var prog = document.getElementById('progress');
    var totop = document.getElementById('totop');
    function onScroll() {
      var y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 60);
      if (prog) {
        var h = document.body.scrollHeight - window.innerHeight;
        prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      }
      if (totop) totop.classList.toggle('show', y > 700);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (totop) totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* Mega menu: hover/focus photo preview + click toggle + Escape */
    var megaBtn = document.getElementById('megaBtn');
    var mega = document.getElementById('mega');
    if (megaBtn && mega) {
      megaBtn.addEventListener('click', function () {
        var open = mega.classList.toggle('open');
        megaBtn.setAttribute('aria-expanded', open);
      });
      var links = mega.querySelectorAll('.mega-list a');
      var photos = mega.querySelectorAll('.mega-photo img');
      links.forEach(function (a, i) {
        function act() {
          photos.forEach(function (im, j) { im.classList.toggle('on', j === i); });
        }
        a.addEventListener('mouseenter', act);
        a.addEventListener('focus', act);
      });
      document.addEventListener('click', function (e) {
        if (!mega.contains(e.target) && e.target !== megaBtn && !megaBtn.contains(e.target)) {
          mega.classList.remove('open');
          megaBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    /* Mobile full-screen menu */
    var mmenu = document.getElementById('mmenu');
    var burger = document.getElementById('burger');
    var mclose = document.getElementById('mclose');
    function closeMenu() {
      if (!mmenu) return;
      mmenu.classList.remove('open');
      mmenu.setAttribute('aria-hidden', 'true');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    if (burger && mmenu) {
      burger.addEventListener('click', function () {
        mmenu.classList.add('open');
        mmenu.setAttribute('aria-hidden', 'false');
        burger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        if (mclose) mclose.focus();
      });
    }
    if (mclose) mclose.addEventListener('click', closeMenu);
    if (mmenu) mmenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (mega) { mega.classList.remove('open'); if (megaBtn) megaBtn.setAttribute('aria-expanded', 'false'); }
        closeMenu();
      }
    });

    /* Homepage services index: sticky photo preview follows hover/focus */
    var svcList = document.getElementById('svcList');
    var svcPhoto = document.getElementById('svcPhoto');
    if (svcList && svcPhoto) {
      var rows = svcList.querySelectorAll('.svc-row');
      var imgs = svcPhoto.querySelectorAll('img');
      var cap = document.getElementById('svcCap');
      rows.forEach(function (r, i) {
        function act() {
          rows.forEach(function (x) { x.classList.remove('on'); });
          r.classList.add('on');
          imgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
          if (cap) {
            cap.setAttribute('data-bn', r.getAttribute('data-name-bn') || '');
            cap.setAttribute('data-en', r.getAttribute('data-name-en') || '');
            cap.textContent = window.NirmanLang.get() === 'bn'
              ? r.getAttribute('data-name-bn') : r.getAttribute('data-name-en');
          }
        }
        r.addEventListener('mouseenter', act);
        r.addEventListener('focus', act);
      });
    }
  });
})();
