// First names from the site's existing calculator, with Belarusian variants.
const names = [
  'Александр', 'Алексей', 'Анатолий', 'Андрей', 'Антон', 'Аркадий', 'Артём', 'Артур',
  'Богдан', 'Борис', 'Вадим', 'Валентин', 'Валерий', 'Василий', 'Виктор', 'Виталий',
  'Владимир', 'Владислав', 'Всеволод', 'Вячеслав', 'Геннадий', 'Георгий', 'Глеб', 'Григорий',
  'Даниил', 'Денис', 'Дмитрий', 'Евгений', 'Егор', 'Захар', 'Иван', 'Игорь', 'Илья',
  'Кирилл', 'Константин', 'Лев', 'Леонид', 'Максим', 'Марат', 'Матвей', 'Михаил', 'Никита',
  'Николай', 'Олег', 'Павел', 'Пётр', 'Роман', 'Ростислав', 'Руслан', 'Савелий', 'Святослав',
  'Семён', 'Сергей', 'Станислав', 'Степан', 'Тимофей', 'Фёдор', 'Эдуард', 'Юрий', 'Ярослав',
  'Агата', 'Аделина', 'Александра', 'Алёна', 'Алина', 'Алла', 'Анастасия', 'Ангелина',
  'Анжела', 'Анна', 'Валентина', 'Валерия', 'Варвара', 'Вера', 'Вероника', 'Виктория',
  'Галина', 'Дарья', 'Диана', 'Ева', 'Евгения', 'Екатерина', 'Елена', 'Елизавета', 'Инна',
  'Ирина', 'Карина', 'Кира', 'Кристина', 'Ксения', 'Лариса', 'Лидия', 'Любовь', 'Людмила',
  'Маргарита', 'Марина', 'Мария', 'Милана', 'Надежда', 'Наталья', 'Ника', 'Оксана', 'Олеся',
  'Ольга', 'Полина', 'Светлана', 'София', 'Таисия', 'Тамара', 'Татьяна', 'Ульяна', 'Юлия', 'Яна',
  'Аляксандр', 'Аляксей', 'Андрэй', 'Арцём', 'Вольга', 'Ганна', 'Дар’я', 'Дзмітрый',
  'Іван', 'Ігар', 'Ірына', 'Мікалай', 'Марыя', 'Наталля', 'Сяргей', 'Таццяна', 'Юлія', 'Яўген'
];

const latinLetters = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu',
  я: 'ya', і: 'i', ў: 'u'
};

const latinSpellings = {
  'Александр': 'Alexander', 'Алексей': 'Alexey', 'Анастасия': 'Anastasia',
  'Валерия': 'Valeria', 'Дарья': 'Daria', 'Дмитрий': 'Dmitry', 'Евгений': 'Evgeny',
  'Екатерина': 'Ekaterina', 'Елизавета': 'Elizaveta', 'Илья': 'Ilya',
  'Ксения': 'Kseniya', 'Мария': 'Maria', 'Наталья': 'Natalia', 'София': 'Sofia',
  'Татьяна': 'Tatiana', 'Ульяна': 'Ulyana'
};

function normalize(value) {
  return value.normalize('NFC').trim().toLowerCase().replaceAll('ё', 'е').replaceAll('’', "'");
}

const orderedNames = [...names].sort(new Intl.Collator('ru').compare);
const entries = orderedNames.map(name => {
  const normalized = normalize(name);
  const latin = [...normalized].map(letter => latinLetters[letter] ?? letter).join('');
  const display = latinSpellings[name] || latin[0].toUpperCase() + latin.slice(1);
  return {name, normalized, latin: display};
});

export function matchingNames(value) {
  const prefix = normalize(value);
  if (!/^\p{L}[\p{L}'-]*$/u.test(prefix)) return [];
  const useLatin = /^[a-z]/.test(prefix);
  const matches = new Set();
  for (const entry of entries) {
    const choice = useLatin ? entry.latin : entry.name;
    const comparison = useLatin ? normalize(entry.latin) : entry.normalized;
    if (comparison.startsWith(prefix) && choice !== value.trim()) matches.add(choice);
    if (matches.size === 5) break;
  }
  return [...matches];
}

export function bindNameSuggestions(input) {
  const wrapper = input.closest('.page-name-field');
  const controller = new AbortController();
  const {signal} = controller;
  const attributes = ['role', 'aria-autocomplete', 'aria-controls', 'aria-expanded', 'aria-activedescendant'];
  const previous = attributes.map(name => [name, input.getAttribute(name)]);
  const list = document.createElement('div');
  list.className = 'page-name-options';
  list.id = input.id + '-options';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Варианты имени');
  list.hidden = true;
  wrapper.append(list);

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-expanded', 'false');
  let active = -1;

  function close() {
    list.hidden = true;
    active = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function place() {
    if (list.hidden) return;
    const viewport = window.visualViewport;
    const rect = wrapper.getBoundingClientRect();
    const start = viewport?.offsetTop ?? 0;
    const below = start + (viewport?.height ?? innerHeight) - rect.bottom - 8;
    const above = rect.top - start - 8;
    const openAbove = below < Math.min(list.children.length, 3) * 44 && above > below;
    list.classList.toggle('page-name-options--above', openAbove);
    list.style.maxHeight = Math.max(44, Math.min(224, openAbove ? above : below)) + 'px';
  }

  function render() {
    close();
    const options = matchingNames(input.value);
    if (!options.length) return;
    list.replaceChildren(...options.map((name, index) => {
      const option = document.createElement('div');
      option.id = list.id + '-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.textContent = name;
      return option;
    }));
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    place();
  }

  function choose(option) {
    input.value = option.textContent;
    input.focus({preventScroll: true});
    input.dispatchEvent(new Event('input', {bubbles: true}));
    close();
  }

  input.addEventListener('focus', render, {signal});
  input.addEventListener('blur', close, {signal});
  input.addEventListener('compositionend', render, {signal});
  input.addEventListener('input', event => { if (!event.isComposing) render(); }, {signal});
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    }
    if (event.key === 'Enter' && !list.hidden && active !== -1) {
      event.preventDefault();
      choose(list.children[active]);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (list.hidden) render();
      if (list.hidden) return;
      event.preventDefault();
      const count = list.children.length;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      active = active === -1 ? (step === 1 ? 0 : count - 1) : (active + step + count) % count;
      [...list.children].forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
      const selected = list.children[active];
      input.setAttribute('aria-activedescendant', selected.id);
      selected.scrollIntoView({block: 'nearest'});
    }
  }, {signal});
  list.addEventListener('pointerdown', event => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  }, {signal});
  list.addEventListener('click', event => {
    const option = event.target.closest('[role="option"]');
    if (option) choose(option);
  }, {signal});
  window.addEventListener('scroll', place, {passive: true, signal});
  window.visualViewport?.addEventListener('resize', place, {signal});
  window.visualViewport?.addEventListener('scroll', place, {signal});
  return () => {
    controller.abort();
    list.remove();
    for (const [name, value] of previous) {
      if (value === null) input.removeAttribute(name);
      else input.setAttribute(name, value);
    }
  };
}
