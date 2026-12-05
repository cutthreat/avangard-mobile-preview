(() => {
  const form = document.getElementById('lfFaqForm');
  const consent = document.getElementById('lfFaqConsent');
  const status = document.getElementById('lfFaqStatus');
  if (!form || !consent || !status) return;

  function showError(message) {
    status.classList.remove('ok');
    status.classList.add('err');
    status.textContent = message;
  }

  consent.addEventListener('invalid', () => {
    showError('Подтвердите согласие на обработку персональных данных.');
  });

  form.addEventListener('submit', (event) => {
    // The First Deal application handles submission once its script has loaded.
    event.preventDefault();
    if (form.closest('#leasing-fl-page')?.getAttribute('data-lf-init-done') !== '1') {
      showError('Отправка пока недоступна. Скопируйте вопрос и обновите страницу.');
    }
  }, true);
})();
