import {offerFileError} from './lease.js?v=30';

export function bindOfferFile(input, onChange) {
  if (!input) return;

  const upload = input.closest('[data-file-upload]');
  const name = upload.querySelector('[data-file-name]');
  const action = upload.querySelector('[data-file-action]');
  const remove = upload.querySelector('[data-file-remove]');
  const status = upload.querySelector('[data-file-status]');

  function update() {
    const file = input.files[0];
    name.textContent = file?.name || '';
    name.hidden = !file;
    remove.hidden = !file;
    action.textContent = file ? 'Заменить файл' : 'Прикрепить файл';
  }

  input.addEventListener('change', () => {
    update();
    const file = input.files[0];
    const error = offerFileError(file);
    status.textContent = file && !error ? 'Выбран файл ' + file.name : '';
    onChange?.(error);
  });
  remove.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('change',{bubbles:true}));
    status.textContent = 'Вложение удалено.';
    input.focus();
  });
  input.form.addEventListener('reset', () => requestAnimationFrame(() => {
    update();
    status.textContent = '';
  }));
  update();
}
