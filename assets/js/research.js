/* Исследование «GEO в малом бизнесе»: переключатель 2025 / 2026. */
(function () {
  'use strict';

  var root = document.querySelector('[data-geo-study]');
  if (!root) return;

  var DATA = {
    '2025': {
      n: '120',
      err: '9',
      big: '38',
      bigLabel: 'знают, что такое GEO',
      note: 'Каждый четвёртый слышал про ИИ-поиск, но почти никто не проверял, что ассистенты говорят о его бизнесе. Отдельный бюджет – редкость.'
    },
    '2026': {
      n: '240',
      err: '6',
      big: '61',
      bigLabel: 'знают, что такое GEO',
      note: 'Знание выросло в полтора раза, но до действий доходит меньше трети: отдельный бюджет есть лишь у каждого пятого.'
    }
  };

  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-year]'));
  var rows = Array.prototype.slice.call(root.querySelectorAll('[data-metric]'));
  var el = {
    year: root.querySelector('[data-geo-year]'),
    n: root.querySelector('[data-geo-n]'),
    err: root.querySelector('[data-geo-err]'),
    big: root.querySelector('[data-geo-big]'),
    bigLabel: root.querySelector('[data-geo-big-label]'),
    note: root.querySelector('[data-geo-note]')
  };

  function render(year) {
    var d = DATA[year];
    if (!d) return;
    root.setAttribute('data-active', year);
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-year') === year ? 'true' : 'false');
    });
    rows.forEach(function (row) {
      var v = row.getAttribute('data-' + year);
      if (v === null) return;
      var val = row.querySelector('.bar-row__value');
      var fill = row.querySelector('.bar-row__fill');
      if (val) val.textContent = v + '%';
      if (fill) fill.style.width = v + '%';
    });
    if (el.year) el.year.textContent = year;
    if (el.n) el.n.textContent = d.n;
    if (el.err) el.err.textContent = d.err;
    if (el.big) el.big.textContent = d.big;
    if (el.bigLabel) el.bigLabel.textContent = d.bigLabel;
    if (el.note) el.note.textContent = d.note;
  }

  buttons.forEach(function (btn, index) {
    btn.addEventListener('click', function () {
      render(btn.getAttribute('data-year'));
    });
    btn.addEventListener('keydown', function (event) {
      var key = event.key;
      if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
      event.preventDefault();
      var dir = (key === 'ArrowRight' || key === 'ArrowDown') ? 1 : -1;
      var next = buttons[(index + dir + buttons.length) % buttons.length];
      next.focus();
      next.click();
    });
  });

  render(root.getAttribute('data-active') || '2026');
})();
