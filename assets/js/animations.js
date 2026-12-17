/* GSAP reveals, hero Swiper, counters, parallax, accordions, gallery strip drag.
   Everything degrades gracefully without GSAP / with reduced motion. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('DOMContentLoaded', function () {
    /* Accordions (why-choose, FAQ) */
    document.querySelectorAll('.acc').forEach(function (acc) {
      acc.querySelectorAll('.acc-item').forEach(function (item) {
        var btn = item.querySelector('.acc-btn');
        var body = item.querySelector('.acc-body');
        if (!btn || !body) return;
        btn.addEventListener('click', function () {
          var wasOpen = item.classList.contains('open');
          acc.querySelectorAll('.acc-item').forEach(function (x) {
            x.classList.remove('open');
            x.querySelector('.acc-body').style.maxHeight = '0px';
            x.querySelector('.acc-btn').setAttribute('aria-expanded', 'false');
          });
          if (!wasOpen) {
            item.classList.add('open');
            body.style.maxHeight = body.scrollHeight + 'px';
            btn.setAttribute('aria-expanded', 'true');
          }
        });
      });
    });
    /* Language change can change accordion heights */
    document.addEventListener('nirman:lang', function () {
      document.querySelectorAll('.acc-item.open .acc-body').forEach(function (b) {
        b.style.maxHeight = b.scrollHeight + 'px';
      });
    });

    /* Hero slider */
    var heroEl = document.getElementById('heroSwiper');
    if (heroEl && window.Swiper) {
      var idx = document.getElementById('heroIdx');
      var hero = new Swiper('#heroSwiper', {
        effect: 'fade', fadeEffect: { crossFade: true },
        speed: 1100, loop: true,
        autoplay: reduced ? false : { delay: 5200, disableOnInteraction: false },
        keyboard: { enabled: true },
        on: { slideChange: function (s) {
          if (idx) idx.textContent = String(s.realIndex + 1).padStart(2, '0') + ' / 03';
        } }
      });
      var nx = document.getElementById('heroNext'), pv = document.getElementById('heroPrev');
      if (nx) nx.addEventListener('click', function () { hero.slideNext(); });
      if (pv) pv.addEventListener('click', function () { hero.slidePrev(); });
    }

    /* Horizontal showcase drag */
    var strip = document.getElementById('strip');
    if (strip) {
      var down = false, sx = 0, sl0 = 0, moved = false;
      strip.addEventListener('pointerdown', function (e) { down = true; moved = false; sx = e.clientX; sl0 = strip.scrollLeft; });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 6) moved = true;
        strip.scrollLeft = sl0 - (e.clientX - sx);
      });
      window.addEventListener('pointerup', function () { down = false; });
      strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    }

    /* Reveals */
    var els = document.querySelectorAll('.reveal');
    if (reduced || !window.gsap) {
      els.forEach(function (e) { e.style.opacity = '1'; });
      document.querySelectorAll('.clip-reveal').forEach(function (e) { e.classList.add('done'); });
      document.querySelectorAll('.count').forEach(function (c) { c.textContent = c.getAttribute('data-to'); });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    els.forEach(function (el) {
      gsap.fromTo(el, { y: 44, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    document.querySelectorAll('.clip-reveal').forEach(function (el) {
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: function () { el.classList.add('done'); }
      });
    });
    document.querySelectorAll('.count').forEach(function (c) {
      ScrollTrigger.create({
        trigger: c, start: 'top 90%', once: true,
        onEnter: function () {
          gsap.fromTo(c, { textContent: 0 }, {
            textContent: +c.getAttribute('data-to'), duration: 1.4,
            snap: { textContent: 1 }, ease: 'power2.out'
          });
        }
      });
    });
    if (window.innerWidth > 860) {
      document.querySelectorAll('[data-parallax]').forEach(function (el) {
        gsap.fromTo(el, { y: -30 }, {
          y: 30, ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    }
    /* Hero entrance */
    if (document.querySelector('.hero h1')) {
      gsap.from('.hero h1', { y: 60, opacity: 0, duration: 1.2, delay: 0.25, ease: 'power3.out' });
      gsap.from('.hero .hero-lead,.hero-cta', { y: 36, opacity: 0, duration: 1, delay: 0.55, stagger: 0.15, ease: 'power3.out' });
      gsap.from('.hero-meta div', { y: 26, opacity: 0, duration: 0.9, delay: 0.85, stagger: 0.12, ease: 'power3.out' });
    }
    /* Safety: never leave reveal content invisible */
    setTimeout(function () {
      els.forEach(function (e) {
        if (getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().top < window.innerHeight) {
          e.style.opacity = '1';
        }
      });
    }, 3500);
  });
})();
