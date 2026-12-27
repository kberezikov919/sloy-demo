/* Страница «Услуги»: демо-калькулятор сметы.
   Цифры – демонстрационные, ничего не отправляется и не сохраняется. */
(function () {
  'use strict';

  var root = document.querySelector('[data-smeta]');
  if (!root) return;

  var FORMATS = {
    landing: { label: 'Лендинг', price: 90000, weeks: 2 },
    multipage: { label: 'Многостраничный сайт', price: 190000, weeks: 4 },
    catalog: { label: 'Сайт-каталог', price: 290000, weeks: 6 },
    shop: { label: 'Интернет-магазин', price: 420000, weeks: 8 }
  };
  var ADDONS = {
    texts: { label: 'Тексты для страниц', price: 18000, weeks: 1 },
    seo: { label: 'SEO-подготовка', price: 25000, weeks: 1 },
    geo: { label: 'Подготовка к GEO', price: 30000, weeks: 1 },
    analytics: { label: 'Аналитика и цели', price: 20000, weeks: 0.5 },
    bot: { label: 'Бот в мессенджере', price: 60000, weeks: 2 },
    crm: { label: 'Интеграция с CRM', price: 45000, weeks: 1 }
  };

  var form = root.querySelector('[data-smeta-form]');
  var totalEl = root.querySelector('[data-smeta-total]');
  var weeksEl = root.querySelector('[data-smeta-weeks]');
  var listEl = root.querySelector('[data-smeta-breakdown]');
  var ctaEl = root.querySelector('[data-smeta-cta]');
  var resetEl = root.querySelector('[data-smeta-reset]');
  if (!form || !totalEl || !weeksEl || !listEl || !ctaEl) return;

  function money(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') + '\u00A0\u20BD';
  }

  function checked(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked')).map(function (el) { return el.value; });
  }

  function update() {
    var formatKey = (form.querySelector('input[name="format"]:checked') || {}).value || 'landing';
    var format = FORMATS[formatKey] || FORMATS.landing;
    var addonKeys = checked('addons').filter(function (key) { return ADDONS[key]; });

    var total = format.price;
    var addonWeeks = 0;
    addonKeys.forEach(function (key) {
      total += ADDONS[key].price;
      addonWeeks += ADDONS[key].weeks;
    });
    var weeks = format.weeks + Math.round(addonWeeks * 0.5);

    totalEl.innerHTML = money(total).replace(/\u00A0\u20BD$/, '') + '\u00A0<small>\u20BD</small>';
    weeksEl.innerHTML = 'Срок – <strong>от ' + weeks + ' недель</strong>';

    var rows = ['<li class="is-base"><span>' + esc(format.label) + '</span><span>' + money(format.price) + '</span></li>'];
    if (addonKeys.length) {
      addonKeys.forEach(function (key) {
        rows.push('<li><span>' + esc(ADDONS[key].label) + '</span><span>+' + money(ADDONS[key].price) + '</span></li>');
      });
    } else {
      rows.push('<li class="is-empty">Допы не выбраны – базовая комплектация.</li>');
    }
    listEl.innerHTML = rows.join('');

    var query = 'service=' + encodeURIComponent(formatKey) +
      (addonKeys.length ? '&addons=' + encodeURIComponent(addonKeys.join(',')) : '') +
      '&total=' + Math.round(total) +
      '&weeks=' + weeks +
      '#lead';
    ctaEl.setAttribute('href', 'contacts.html?' + query);
  }

  function esc(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  if (resetEl) {
    resetEl.addEventListener('click', function () {
      form.reset();
      var first = form.querySelector('input[name="format"][value="landing"]');
      if (first) first.checked = true;
      update();
    });
  }

  /* Ссылки «Собрать смету» из таблицы форматов выбирают нужный формат */
  Array.prototype.slice.call(document.querySelectorAll('[data-pick-format]')).forEach(function (link) {
    link.addEventListener('click', function () {
      var key = link.getAttribute('data-pick-format');
      var input = form.querySelector('input[name="format"][value="' + key + '"]');
      if (input) { input.checked = true; update(); }
    });
  });

  update();
})();
