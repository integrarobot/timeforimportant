/* Progressive filtering; the complete panel is available without JavaScript. */
(function () {
  'use strict';
  function init() {
    var controls = document.querySelector('[data-panel-controls]');
    if (!controls) return;
    var query = document.getElementById('panel-query');
    var filter = document.getElementById('panel-filter');
    var results = document.querySelector('[data-panel-results]');
    var sections = Array.from(document.querySelectorAll('[data-panel-section]'));
    function normalise(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    function apply() {
      var words = normalise(query.value).trim().split(/\s+/).filter(Boolean);
      var ids = new Set(), rows = 0;
      sections.forEach(function (section) {
        var sectionCount = 0;
        section.querySelectorAll('[data-panel-category]').forEach(function (category) {
          var count = 0;
          category.querySelectorAll('[data-panel-agent]').forEach(function (row) {
            var matches = words.every(function (word) { return normalise(row.dataset.panelSearch).includes(word); });
            if (filter.value !== 'all') matches = matches && row.dataset[filter.value] === 'yes';
            row.hidden = !matches;
            if (matches) { count++; rows++; ids.add(row.dataset.panelAgent); }
          });
          category.hidden = count === 0;
          sectionCount += count;
        });
        section.hidden = sectionCount === 0;
      });
      results.textContent = ids.size + ' distinct workflows · ' + rows + ' category rows. Shared workflows appear in each relevant category.';
      document.querySelector('[data-panel-empty]').hidden = ids.size !== 0;
    }
    controls.hidden = false;
    query.addEventListener('input', apply);
    filter.addEventListener('change', apply);
    document.getElementById('panel-reset').addEventListener('click', function () { query.value = ''; filter.value = 'all'; apply(); query.focus(); });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
