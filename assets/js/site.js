/* «Слой» – общий скрипт: шапка, мобильное меню, тосты, копирование,
   демо-формы, индикатор чтения, предзаполнение заявки из сметы. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Год в подвале ---------- */
  $$('span[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Тост ---------- */
  var toastEl = null;
  var toastTimer = 0;
  function showToast(message) {
    if (!message) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-visible'); }, 3600);
  }

  /* ---------- Демо-кнопки и копирование ---------- */
  $$('[data-demo-toast]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (el.tagName === 'A') e.preventDefault();
      showToast(el.getAttribute('data-demo-toast'));
    });
  });

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var text = el.getAttribute('data-copy');
      var okMsg = el.getAttribute('data-copy-toast') || ('Скопировано: ' + text);
      copyText(text).then(function (ok) {
        showToast(ok ? okMsg : 'Не получилось скопировать – выделите текст вручную: ' + text);
      });
    });
  });

  /* ---------- Шапка и мобильное меню ---------- */
  var header = $('.site-header');
  var headerInner = $('.header__inner');
  var burger = $('.burger');
  var navList = $('#site-menu');

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  function isMenuOpen() {
    return !!(headerInner && headerInner.classList.contains('is-menu-open'));
  }
  function setMenu(open) {
    if (!headerInner || !burger || !navList) return;
    headerInner.classList.toggle('is-menu-open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) {
      var first = navList.querySelector('a, button');
      if (first) first.focus({ preventScroll: true });
    }
  }
  if (burger && headerInner && navList) {
    burger.addEventListener('click', function () { setMenu(!isMenuOpen()); });
    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!isMenuOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenu(false);
        burger.focus();
        return;
      }
      if (e.key === 'Tab' && header) {
        var items = $$('a[href], button:not([disabled])', header).filter(function (el) {
          return el.offsetParent !== null;
        });
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && isMenuOpen()) setMenu(false);
    });
  }

  /* ---------- Демо-формы заявки ---------- */
  function setFieldError(control, message) {
    var field = control.closest('.field');
    var check = control.closest('.checkbox-wrap') || control.closest('.checkbox');
    var wrap = field || check;
    var errEl = wrap ? wrap.querySelector('.field__error') : null;
    if (field) field.classList.toggle('field--invalid', !!message);
    if (check) check.classList.toggle('checkbox--invalid', !!message);
    if (message) {
      control.setAttribute('aria-invalid', 'true');
      if (errEl) { errEl.textContent = message; errEl.hidden = false; }
    } else {
      control.removeAttribute('aria-invalid');
      if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    }
  }

  $$('[data-lead-form]').forEach(function (form) {
    var wrap = form.closest('[data-form-wrap]') || form.parentElement;
    var success = wrap ? wrap.querySelector('[data-form-success]') : null;
    var successName = success ? success.querySelector('[data-success-name]') : null;
    var successHeading = success ? success.querySelector('[data-success-heading]') : null;

    function validate() {
      var firstBad = null;
      var ok = true;

      $$('[data-required]', form).forEach(function (control) {
        if (control.type === 'checkbox') {
          if (!control.checked) {
            ok = false;
            setFieldError(control, control.getAttribute('data-required-msg') || 'Нужно согласие');
            if (!firstBad) firstBad = control;
          } else {
            setFieldError(control, '');
          }
          return;
        }
        var val = (control.value || '').trim();
        var msg = '';
        if (!val) {
          msg = control.getAttribute('data-required-msg') || 'Заполните поле';
        } else if (control.getAttribute('data-type') === 'name' && val.length < 2) {
          msg = 'Напишите имя – хотя бы две буквы';
        } else if (control.getAttribute('data-type') === 'contact' && val.length < 4) {
          msg = 'Укажите телефон, @telegram или e-mail, чтобы мы могли ответить';
        }
        if (msg) {
          ok = false;
          setFieldError(control, msg);
          if (!firstBad) firstBad = control;
        } else {
          setFieldError(control, '');
        }
      });

      if (firstBad) firstBad.focus({ preventScroll: false });
      return ok;
    }

    form.addEventListener('input', function (e) {
      if (e.target.matches('[data-required]')) setFieldError(e.target, '');
    });
    form.addEventListener('change', function (e) {
      if (e.target.matches('[data-required]')) setFieldError(e.target, '');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;

      var nameControl = $('[name="name"]', form);
      var nameVal = nameControl ? nameControl.value.trim() : '';
      if (successName) successName.textContent = nameVal || 'друг';
      form.hidden = true;
      if (success) {
        success.hidden = false;
        var focusTarget = successHeading || success;
        if (focusTarget && focusTarget.focus) focusTarget.focus({ preventScroll: true });
        if (success.scrollIntoView) {
          success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        }
      }
    });

    $$('[data-form-reset]', wrap || form).forEach(function (btn) {
      btn.addEventListener('click', function () {
        form.reset();
        $$('[data-required]', form).forEach(function (c) { setFieldError(c, ''); });
        if (success) success.hidden = true;
        form.hidden = false;
        var first = form.querySelector('input, select, textarea');
        if (first) first.focus();
      });
    });
  });

  /* ---------- Предзаполнение заявки из сметы ---------- */
  var SERVICE_LABELS = {
    landing: 'Лендинг',
    multipage: 'Многостраничный сайт',
    catalog: 'Сайт-каталог',
    shop: 'Интернет-магазин',
    seo: 'SEO',
    geo: 'GEO-продвижение в генеративном поиске',
    analytics: 'Внедрение аналитики',
    bot: 'Создание ботов в мессенджерах',
    content: 'Контент',
    support: 'Техподдержка',
    custom: 'Разработка на заказ',
    unknown: 'Пока не знаю – нужна консультация'
  };
  var ADDON_LABELS = {
    texts: 'тексты для страниц',
    seo: 'SEO-подготовка',
    geo: 'подготовка к GEO',
    analytics: 'аналитика и цели',
    bot: 'бот в мессенджере',
    crm: 'интеграция с CRM'
  };

  (function prefillFromQuery() {
    var form = $('[data-lead-form][data-prefill]');
    if (!form || !window.URLSearchParams) return;
    var params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    var service = params.get('service');
    var select = $('select[name="service"]', form);
    if (service && select && SERVICE_LABELS[service]) {
      var has = $$('option', select).some(function (o) { return o.value === service; });
      if (has) select.value = service;
    }

    var addons = (params.get('addons') || '').split(',').filter(Boolean);
    var total = parseInt(params.get('total') || '', 10);
    var weeks = parseInt(params.get('weeks') || '', 10);
    var msg = $('textarea[name="message"]', form);
    if (msg && !msg.value.trim() && (service || addons.length || total)) {
      var lines = [];
      if (service && SERVICE_LABELS[service]) lines.push('Интересует: ' + SERVICE_LABELS[service] + '.');
      if (addons.length) {
        lines.push('Дополнительно: ' + addons.map(function (a) { return ADDON_LABELS[a] || a; }).join(', ') + '.');
      }
      if (total > 0) {
        lines.push('Ориентировочная смета с сайта: от ' + String(total).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') + '\u00A0\u20BD' + (weeks > 0 ? ', срок – от ' + weeks + ' нед' : '') + '.');
      }
      lines.push('Кратко о задаче: ');
      msg.value = lines.join('\n');
    }

    var budget = $('select[name="budget"]', form);
    if (budget && total > 0) {
      var b = total <= 100000 ? 'before-100' : total <= 300000 ? '100-300' : total <= 600000 ? '300-600' : 'over-600';
      var hasB = $$('option', budget).some(function (o) { return o.value === b; });
      if (hasB) budget.value = b;
    }
  })();

  /* ---------- Индикатор чтения статьи ---------- */
  var progress = $('[data-reading-progress]');
  if (progress) {
    var bar = progress.querySelector('span') || progress;
    var articleBody = $('[data-article]') || $('article');
    var ticking = false;
    function updateReading() {
      ticking = false;
      if (!articleBody) return;
      var rect = articleBody.getBoundingClientRect();
      var top = rect.top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 72);
      var total = articleBody.offsetHeight - window.innerHeight * 0.6;
      var val = total > 0 ? (window.scrollY - top + window.innerHeight * 0.15) / total : 0;
      val = Math.max(0, Math.min(1, val));
      bar.style.transform = 'scaleX(' + val.toFixed(4) + ')';
    }
    function onReadingScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateReading); }
    }
    updateReading();
    window.addEventListener('scroll', onReadingScroll, { passive: true });
    window.addEventListener('resize', onReadingScroll);
  }
})();
