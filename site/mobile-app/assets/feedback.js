import {calculateLease, leaseLink, offerFileError, parametersFromQuery, renderQuote, telephoneDigits} from './lease.js?v=30';
import {bindNameSuggestions} from './name-suggestions.js?v=31';
import {bindOfferFile} from './offer-file.js?v=2';

const form = document.querySelector('[data-feedback]');
const section = form.closest('.page-feedback');
const confirmation = section.querySelector('[data-feedback-complete]');
const back = confirmation.querySelector('[data-feedback-return]');
const card = section.querySelector('[data-quote]');
const contactMode = form.dataset.feedback === 'contact';
const englishMode = form.dataset.feedback === 'english';
const names = ['name', 'phone', 'email', 'consent', 'topic', 'offer', 'item', 'budget'];
const {name, phone, email, consent, topic, offer, item, budget} =
  Object.fromEntries(names.map(key => [key, form.elements.namedItem(key)]));
const offerFile = form.elements.namedItem('offer-file');
const offerFields = form.querySelector('[data-offer]');
const productFields = form.querySelector('[data-product-fields]');

for (const input of form.querySelectorAll('[data-name-suggestions]')) bindNameSuggestions(input);

if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  for (const checkbox of form.querySelectorAll('[data-demo-consent]')) checkbox.defaultChecked = true;
}

function error(field, message) {
  const id = field.id + '-error';
  const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  let text = document.getElementById(id);
  if (message) {
    if (!text) {
      text = document.createElement('p');
      text.id = id;
      text.className = 'page-feedback-error';
      if (field === offerFile) text.setAttribute('role','alert');
      (field.closest('[data-file-upload]') || field.closest('label')).after(text);
    }
    text.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    describedBy.add(id);
  } else {
    text?.remove();
    field.removeAttribute('aria-invalid');
    describedBy.delete(id);
  }
  if (describedBy.size) field.setAttribute('aria-describedby', [...describedBy].join(' '));
  else field.removeAttribute('aria-describedby');
}

function updateTopic() {
  if (!contactMode) return;
  const product = topic.value === 'product';
  const housing = product && offer.value === 'housing';
  const itemRequired = product && !housing;
  offerFields.hidden = !product;
  productFields.hidden = !itemRequired;
  name.required = !housing;
  item.required = itemRequired;
  budget.required = itemRequired;
  for (const field of [name,item,budget]) {
    if (!field.required) error(field, '');
  }
}

function validPhone(value) {
  const digits = telephoneDigits(value);
  if (value.startsWith('+')) return /^375\d{9}$/.test(digits);
  return /^\d{9}$|^375\d{9}$|^80\d{9}$/.test(digits);
}

function validLink(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validate(field) {
  const value = field.value.trim();
  if (field === offerFile) return offerFileError(field.files[0]);
  if (englishMode) {
    if (field === phone && !value && !email.value.trim()) return 'Enter an email address or phone number.';
    if (field === phone && value && !/^\d{7,15}$/.test(telephoneDigits(value))) {
      return 'Check your phone number.';
    }
    if (field === email && field.validity.typeMismatch) return 'Check your email address.';
    if (field === consent && !field.checked) return 'Confirm that you agree to personal data processing.';
    return '';
  }
  if (field === phone && !validPhone(value)) return 'Укажите телефон в формате +375 (XX) XXX-XX-XX.';
  if (field === consent && !field.checked) return 'Подтвердите согласие на обработку данных.';
  if (field === name && field.required && !value) return 'Введите имя.';
  if (field === email && field.validity.typeMismatch) return 'Проверьте адрес электронной почты.';
  if (field === item && (value || field.required) && !validLink(value)) return 'Укажите ссылку на товар, начиная с https://.';
  if (field === budget && field.required && !(/^\d+(?:[.,]\d{1,2})?$/.test(value) && Number(value.replace(',', '.')) > 0)) {
    return 'Укажите сумму больше нуля, например 150,00.';
  }
  return '';
}

const fieldsToCheck = [phone, name, email, item, budget, offerFile, consent].filter(Boolean);
bindOfferFile(offerFile, message => error(offerFile, message));
form.addEventListener('input', event => {
  if (event.target === topic || event.target === offer) updateTopic();
  if (event.target.hasAttribute('aria-invalid')) error(event.target, validate(event.target));
});

form.addEventListener('submit', event => {
  event.preventDefault();
  let firstError = null;
  for (const field of fieldsToCheck) {
    const message = validate(field);
    error(field, message);
    if (!firstError && message) firstError = field;
  }
  if (firstError) {
    const details = firstError.closest('details');
    if (details) details.open = true;
    firstError.focus();
    firstError.scrollIntoView({block: 'center'});
    return;
  }

  form.reset();
  updateTopic();
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.querySelector('p').textContent = card.hidden
    ? (englishMode ? 'The form was validated in the prototype.' : 'Форма успешно проверена в макете.')
    : 'К заявке добавлен ваш расчёт.';
  confirmation.focus({preventScroll: true});
  section.scrollIntoView({block: 'start'});
});

function returnToForm() {
  if (!form.hidden) return;
  confirmation.hidden = true;
  form.hidden = false;
}

confirmation.querySelector('[data-feedback-reset]').addEventListener('click', () => {
  returnToForm();
  phone.focus();
});

if (contactMode) {
  const query = new URLSearchParams(location.search);
  const parameters = parametersFromQuery(query);
  const kind = query.get('calculation');
  const before = ['price','advance','term','currency','audience','mode'];
  const complete = ['general','mini'].includes(kind) && before.every(key => parameters[key] !== undefined);
  const source = document.getElementById(kind === 'mini' ? 'page-mini-rates' : 'page-rates');
  const rules = JSON.parse(source?.textContent || '[]');
  const quote = complete ? calculateLease({...parameters, kind, longTerm: parameters.term > 60}, rules) : null;
  if (quote) {
    const edit = leaseLink(kind === 'mini' ? new URL('home/lessees/',document.baseURI).pathname : back.pathname, quote, '#calculator-section');
    renderQuote(card, quote, edit);
    back.href = edit;
    topic.value = 'consultation';
  } else {
    back.hidden = true;
  }
  updateTopic();
} else {
  document.addEventListener('lease-apply', returnToForm);
  const question = document.querySelector('[data-lease-question]');
  question?.addEventListener('click', () => {
    returnToForm();
    const message = form.elements.namedItem('message');
    message.closest('details').open = true;
    requestAnimationFrame(() => document.getElementById('feedback-title').focus({preventScroll: true}));
  });
}
