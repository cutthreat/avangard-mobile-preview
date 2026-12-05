const pageSize = 30;
const searchAliases = {
  '/home/lessees/leasing_objects/': ['каталог', 'каталог лизинга'],
  '/home/lessees/ca/': ['расчёт', 'рассчитать платёж', 'калькулятор лизинга'],
  '/home/aboutleasing/important_info/required_documents/': ['документы для лизинга'],
  '/home/company/contacts/': ['телефон', 'адрес', 'позвонить', 'почта'],
  '/home/fizlitsa/zhilaya-nedvizhimost/': ['лизинг квартиры', 'квартира в лизинг', 'жильё', 'дом в лизинг'],
  '/home/lizing-dlya-chastnyh-lits-i-biznesa/legkovye-avtomobili-v-lizing/avtomobili-byd-v-lizing/':
    ['byd', 'автомобили byd', 'каталог byd', 'модели byd'],
};
let cachedPages;

function normalize(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

function loadPages() {
  cachedPages ??= fetch(new URL('mobile-app/inventory.json',document.baseURI)).then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.json();
  }).then(({entries,samples}) => {
    const labels = new Map(samples);
    return Object.entries(entries).map(([path,title]) => {
      const label = labels.get(path) || title || path;
      const terms = [label,title,...(searchAliases[path] || [])].filter(Boolean).map(normalize);
      return {path,title:title || path,label,terms,searchable:[...terms,normalize(path)].join(' ')};
    });
  }).catch(error => {
    cachedPages = undefined;
    throw error;
  });
  return cachedPages;
}

function rank(page, query) {
  if (page.terms.includes(query)) return 3;
  if (page.terms.some(term => term.startsWith(query))) return 2;
  if (page.terms.some(term => term.includes(query))) return 1;
  return 0;
}

export async function findPages(value) {
  const query = normalize(value);
  if (!query) return [];
  const pages = await loadPages();
  const words = query.split(' ');
  return pages.filter(page => words.every(word => page.searchable.includes(word)))
    .sort((a,b) => rank(b,query) - rank(a,query));
}

export function bindSiteSearch(root, {showPaths = true} = {}) {
  const field = root.querySelector('[data-site-search]');
  const results = root.querySelector('[data-site-results]');
  const status = root.querySelector('[data-site-status]');
  const more = root.querySelector('[data-site-more]');
  const shortcuts = root.querySelector('[data-site-shortcuts]');
  let matching = [];
  let request = 0;
  let indexReady = false;

  function showMore() {
    const shown = results.children.length;
    for (const {path,title,label} of matching.slice(shown, shown + pageSize)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = new URL(path.slice(1) || './',document.baseURI).href;
      link.textContent = showPaths ? title : label;
      if (showPaths) {
        const address = document.createElement('small');
        address.textContent = path;
        link.append(address);
      }
      item.append(link);
      results.append(item);
    }
    more.hidden = results.children.length >= matching.length;
    status.textContent = matching.length
      ? 'Показано ' + results.children.length + ' из ' + matching.length
      : 'Страницы не найдены';
  }

  async function search() {
    const current = ++request;
    const query = normalize(field.value);
    results.replaceChildren();
    more.hidden = true;
    if (shortcuts) shortcuts.hidden = !!query;
    status.textContent = query && !indexReady ? 'Загружаем список страниц…' : '';
    if (!query) return;
    try {
      const pages = await findPages(query);
      indexReady = true;
      if (current !== request) return;
      matching = pages;
      showMore();
    } catch {
      if (current === request) status.textContent = 'Поиск не загрузился. Попробуйте ещё раз.';
    }
  }

  field.addEventListener('input',search);
  field.form?.addEventListener('submit',event => {
    event.preventDefault();
    search();
  });
  more.addEventListener('click',showMore);
  search();
}
