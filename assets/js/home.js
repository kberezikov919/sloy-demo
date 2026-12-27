/* Главная: интерактивная стопка «Пять слоёв сайта». */
(function () {
  'use strict';

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-layer-tab]'));
  var sheets = Array.prototype.slice.call(document.querySelectorAll('[data-sheet]'));
  var titleEl = document.querySelector('[data-layer-title]');
  var textEl = document.querySelector('[data-layer-text]');
  var panelEl = document.getElementById('layer-panel');
  if (!tabs.length || !sheets.length || !titleEl || !textEl) return;

  var COPY = [
    {
      title: 'Структура',
      text: 'Сначала карта смыслов: что ищет клиент, какие блоки отвечают и в каком порядке. Прототип согласуем до дизайна.'
    },
    {
      title: 'Дизайн',
      text: 'Фирменный характер без шаблона: типографика, сетка, цвет и понятные состояния – для ПК и для телефона.'
    },
    {
      title: 'Код',
      text: 'Чистая вёрстка без тяжёлых конструкторов: быстро грузится, нормально открывается на слабой связи, остаётся у вас.'
    },
    {
      title: 'Контент',
      text: 'Тексты, которые объясняют, а не продают в лоб. Заголовки, ответы на вопросы, кейсы и карточки услуг.'
    },
    {
      title: 'Продвижение',
      text: 'SEO, аналитика, GEO в ИИ-поиске и боты в мессенджерах – чтобы сайт находили и с него писали.'
    }
  ];

  function setLayer(index, focusTab) {
    index = Math.max(0, Math.min(tabs.length - 1, index));
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    var z = 0;
    sheets.forEach(function (sheet, i) {
      sheet.classList.toggle('is-active', i === index);
      sheet.style.setProperty('--z', i === index ? String(sheets.length - 1) : String(z++));
    });
    var copy = COPY[index] || COPY[0];
    titleEl.textContent = copy.title;
    textEl.textContent = copy.text;
    tabs.forEach(function (tab, i) {
      if (i === index && panelEl) {
        panelEl.setAttribute('aria-labelledby', tab.id);
      }
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { setLayer(i); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      setLayer(next, true);
    });
  });

  setLayer(0);
})();
