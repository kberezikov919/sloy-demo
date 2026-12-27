/* Блог: фильтр статей по категориям. */
(function () {
  'use strict';

  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-blog-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-post-category]'));
  var empty = document.querySelector('[data-blog-empty]');
  var countEl = document.querySelector('[data-blog-count]');
  if (!chips.length || !cards.length) return;

  var LABELS = { all: 'Все статьи', promo: 'Продвижение', sites: 'Сайты', process: 'Процесс' };

  function apply(filter, updateUrl) {
    var known = chips.some(function (chip) { return chip.getAttribute('data-blog-filter') === filter; });
    if (!known) filter = 'all';
    var shown = 0;
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-blog-filter') === filter ? 'true' : 'false');
    });
    cards.forEach(function (card) {
      var match = filter === 'all' || card.getAttribute('data-post-category') === filter;
      card.hidden = !match;
      if (match) shown++;
    });
    if (countEl) {
      countEl.textContent = shown + ' ' + plural(shown, 'статья', 'статьи', 'статей') + ' · ' + (LABELS[filter] || LABELS.all);
    }
    if (empty) empty.hidden = shown !== 0;
    if (updateUrl && window.history && window.history.replaceState) {
      var url = window.location.pathname + (filter === 'all' ? '' : '?cat=' + filter);
      try { window.history.replaceState(null, '', url); } catch (e) { /* file:// может запрещать – не важно */ }
    }
  }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      apply(chip.getAttribute('data-blog-filter'), true);
    });
  });

  var params = new URLSearchParams(window.location.search);
  apply(params.get('cat') || 'all', false);
})();
