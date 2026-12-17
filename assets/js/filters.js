/* Project filter + search, blog category filter. Empty state + count. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    function setup(gridId, pillSel, searchId, countId, emptyId, itemSel) {
      var grid = document.getElementById(gridId);
      if (!grid) return;
      var items = Array.prototype.slice.call(grid.querySelectorAll(itemSel));
      var pills = Array.prototype.slice.call(document.querySelectorAll(pillSel));
      var search = searchId ? document.getElementById(searchId) : null;
      var count = countId ? document.getElementById(countId) : null;
      var empty = emptyId ? document.getElementById(emptyId) : null;
      var cat = 'all';

      function run() {
        var q = search ? search.value.trim().toLowerCase() : '';
        var visible = 0;
        items.forEach(function (it) {
          var cats = (it.getAttribute('data-cat') || '').split(' ');
          var hay = (it.getAttribute('data-search') || '').toLowerCase();
          var ok = (cat === 'all' || cats.indexOf(cat) !== -1) && (!q || hay.indexOf(q) !== -1);
          it.classList.toggle('hide', !ok);
          if (ok) visible++;
        });
        if (count) {
          var bn = count.getAttribute('data-count-bn') || '';
          var en = count.getAttribute('data-count-en') || '';
          count.textContent = (window.NirmanLang.get() === 'bn' ? bn : en).replace('{n}', visible);
        }
        if (empty) empty.classList.toggle('show', visible === 0);
      }
      pills.forEach(function (p) {
        p.addEventListener('click', function () {
          pills.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
          p.classList.add('on'); p.setAttribute('aria-pressed', 'true');
          cat = p.getAttribute('data-filter');
          run();
        });
      });
      if (search) search.addEventListener('input', run);
      var clear = document.getElementById('clearFilters');
      if (clear && gridId === 'projList') clear.addEventListener('click', function () {
        if (search) search.value = '';
        cat = 'all';
        pills.forEach(function (x) {
          var on = x.getAttribute('data-filter') === 'all';
          x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
        });
        run();
      });
      document.addEventListener('nirman:lang', run);
      run();
    }
    setup('projList', '[data-filter-group="projects"] .pill', 'projSearch', 'projCount', 'projEmpty', '.proj');
    setup('blogList', '[data-filter-group="blog"] .pill', null, null, 'blogEmpty', '.brow');
  });
})();
