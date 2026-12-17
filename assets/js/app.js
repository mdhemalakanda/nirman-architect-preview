/* App glue: year, share/copy-link buttons. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var yr = document.getElementById('yr');
    if (yr) yr.textContent = new Date().getFullYear();

    document.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-share');
        var url = location.href;
        var title = document.title;
        if (kind === 'facebook') {
          window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener');
        } else if (kind === 'whatsapp') {
          window.open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + url), '_blank', 'noopener');
        } else if (kind === 'copy') {
          var done = function () {
            var old = btn.innerHTML;
            btn.innerHTML = window.NirmanLang.t('লিংক কপি হয়েছে ✓', 'Link copied ✓');
            setTimeout(function () { btn.innerHTML = old; }, 2200);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done, done);
          } else {
            var ta = document.createElement('textarea');
            ta.value = url; document.body.appendChild(ta);
            ta.select(); try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta); done();
          }
        }
      });
    });
  });
})();
