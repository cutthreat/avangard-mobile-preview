(function () {
  if (window.__DOCS_NEEDED_INIT__) return;
  window.__DOCS_NEEDED_INIT__ = true;

  var LEAD_URL = '/assets/snippets/landing/leads_proxy.php';
  var CONSENT_URL = 'https://avangard.by/home/company/personalnye-dannie/';

  function byId(id) {
    return document.getElementById(id);
  }

  function trim(value) {
    return String(value || '').trim();
  }

  function maskPhone(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.indexOf('375') === 0) digits = digits.slice(3);
    digits = digits.slice(0, 9);

    var out = '+375';
    if (digits.length > 0) out += ' (' + digits.slice(0, 2);
    if (digits.length >= 2) out += ')';
    if (digits.length > 2) out += ' ' + digits.slice(2, 5);
    if (digits.length > 5) out += '-' + digits.slice(5, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    return out;
  }

  function setStatus(text, ok) {
    var status = byId('docsContactStatus');
    if (!status) return;
    status.className = 'docs-contact-status' + (text ? (ok ? ' ok' : ' err') : '');
    status.textContent = text || '';
  }

  function getActiveTabLabel() {
    var button = document.querySelector('.docs-tab-button.is-active');
    return button ? trim(button.textContent) : '';
  }

  function initTabs() {
    var buttons = document.querySelectorAll('.docs-tab-button');
    var panes = document.querySelectorAll('.docs-pane');
    if (!buttons.length || !panes.length) return;

    function activate(button) {
      var targetId = button.getAttribute('data-docs-tab');
      var pane = targetId ? byId(targetId) : null;
      var i;

      for (i = 0; i < buttons.length; i += 1) {
        buttons[i].classList.remove('is-active');
        buttons[i].setAttribute('aria-selected', 'false');
        buttons[i].tabIndex = -1;
      }

      for (i = 0; i < panes.length; i += 1) {
        panes[i].classList.remove('is-active');
        panes[i].setAttribute('aria-hidden', 'true');
        panes[i].tabIndex = -1;
      }

      button.classList.add('is-active');
      button.setAttribute('aria-selected', 'true');
      button.tabIndex = 0;

      if (pane) {
        pane.classList.add('is-active');
        pane.setAttribute('aria-hidden', 'false');
        pane.tabIndex = 0;
      }
    }

    function onKey(button, event) {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
        return;
      }

      event.preventDefault();
      var index = Array.prototype.indexOf.call(buttons, button);
      var nextIndex = index;

      if (event.key === 'ArrowRight') nextIndex = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = buttons.length - 1;

      var nextButton = buttons[nextIndex];
      activate(nextButton);
      nextButton.focus({ preventScroll: true });
      var list = nextButton.closest('.docs-tabs-nav');
      if (list) {
        var listBox = list.getBoundingClientRect();
        var tabBox = nextButton.getBoundingClientRect();
        if (tabBox.left < listBox.left || tabBox.right > listBox.right) {
          list.scrollLeft += tabBox.left - listBox.left;
        }
      }
    }

    Array.prototype.forEach.call(buttons, function (button) {
      var pane = byId(button.getAttribute('data-docs-tab'));
      if (pane) {
        button.id = button.id || pane.id + '-tab';
        pane.setAttribute('aria-labelledby', button.id);
      }
      button.addEventListener('click', function () {
        activate(button);
      });

      button.addEventListener('keydown', function (event) {
        onKey(button, event);
      });
    });

    activate(document.querySelector('.docs-tab-button.is-active') || buttons[0]);
  }

  function buildLeadPayload() {
    var name = trim((byId('docsContactName') || {}).value);
    var phone = trim((byId('docsContactPhone') || {}).value);
    var comments = [
      'Заявка с формы "Необходимые документы"',
      'Страница: ' + (window.location.href || ''),
      'Категория: ' + (getActiveTabLabel() || '-'),
      'Согласие ПД: ' + CONSENT_URL
    ].join('\n');

    var params = new URLSearchParams();
    params.append('fields[TITLE]', 'Лид с формы: НЕОБХОДИМЫЕ ДОКУМЕНТЫ');
    params.append('fields[NAME]', name);
    params.append('fields[PHONE][0][VALUE]', phone);
    params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    params.append('fields[ASSIGNED_BY_ID]', '16');
    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[COMMENTS]', comments);
    params.append('lf_consent_given', 'Y');
    params.append('lf_consent_url', CONSENT_URL);
    params.append('lf_consent_text', 'Согласен на обработку персональных данных.');
    params.append('lf_consent_source', 'docs-needed-tabs');
    params.append('lf_consent_page', window.location.href || '');
    params.append('lf_consent_page_title', document.title || '');
    return params;
  }

  function sendLead(params) {
    return fetch(LEAD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: params.toString()
    })
      .then(function (resp) {
        return resp.text().then(function (text) {
          var data = null;
          try { data = JSON.parse(text); } catch (e) {}
          if (data && data.result) return { ok: true, result: data.result };
          if (data && data.error) return { ok: false, error: data.error_description || data.error };
          if (resp.ok) return { ok: true };
          return { ok: false, error: 'HTTP ' + resp.status };
        });
      })
      .catch(function (err) {
        return { ok: false, error: (err && err.message) ? err.message : 'request_failed' };
      });
  }

  function showSuccessModal() {
    var modal = byId('docsSuccessModal');
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function hideSuccessModal() {
    var modal = byId('docsSuccessModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function initPhoneMask() {
    var phone = byId('docsContactPhone');
    if (!phone) return;

    phone.addEventListener('focus', function () {
      if (!this.value) this.value = '+375';
    });

    phone.addEventListener('input', function () {
      this.value = maskPhone(this.value);
    });

    phone.addEventListener('blur', function () {
      if (this.value === '+375') this.value = '';
    });
  }

  function initModal() {
    var closeBtn = byId('docsSuccessClose');
    var modal = byId('docsSuccessModal');

    if (closeBtn) {
      closeBtn.addEventListener('click', hideSuccessModal);
    }

    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) hideSuccessModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hideSuccessModal();
    });
  }

  function initForm() {
    var form = byId('docsContactForm');
    var submit = byId('docsContactSubmit');
    var consent = byId('docsContactConsent');
    var consentLink = byId('docsContactConsentLink') || document.querySelector('.docs-contact-consent a');

    if (!form || !submit) return;
    if (consentLink) consentLink.href = CONSENT_URL;
    if (consent) consent.checked = false;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', true);

      var name = trim((byId('docsContactName') || {}).value);
      var phone = trim((byId('docsContactPhone') || {}).value);

      if (!name) {
        setStatus('Заполните поле "Ваше имя".', false);
        return;
      }

      if (!phone || phone.length < 19) {
        setStatus('Введите телефон в формате +375 (XX) XXX-XX-XX.', false);
        return;
      }

      if (!consent || !consent.checked) {
        setStatus('Подтвердите согласие на обработку персональных данных.', false);
        return;
      }

      submit.disabled = true;
      var oldText = submit.textContent;
      submit.textContent = 'Отправка...';

      sendLead(buildLeadPayload()).then(function (result) {
        submit.disabled = false;
        submit.textContent = oldText;

        if (!result.ok) {
          setStatus('Ошибка отправки: ' + (result.error || 'unknown error'), false);
          return;
        }

        form.reset();
        if (consent) consent.checked = false;
        setStatus('Заявка отправлена. Мы свяжемся с вами.', true);
        showSuccessModal();
      });
    });
  }

  function run() {
    if (!document.querySelector('.docs-page')) return false;
    initTabs();
    initPhoneMask();
    initModal();
    initForm();
    return true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
