export async function prepareNewsArchive(original) {
  const mobile = matchMedia('(min-width: 320px) and (max-width: 430px)');
  const source = new URL('news-months.json', document.baseURI);
  const response = await fetch(source);
  if (!response.ok) return;
  const months = await response.json();
  const current = new URL(location.href);
  const requested = current.searchParams.get('month');
  const period = requested && /^20\d{2}-(?:0[1-9]|1[0-2])$/.test(requested) ? requested : null;
  const periods = [...new Set([...Object.keys(months), ...(period ? [period] : [])])].sort().reverse();
  if (!periods.length) return;

  const section = document.createElement('section');
  section.className = 'av-preview-archive';
  const label = document.createElement('label');
  label.textContent = 'Месяц публикации';
  const select = document.createElement('select');
  const monthName = new Intl.DateTimeFormat('ru',{month:'long',year:'numeric',timeZone:'UTC'});
  const dayName = new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  for (const period of periods) {
    const text = monthName.format(new Date(period + '-01')).replace(/\s*г\.$/,'');
    select.add(new Option(text.slice(0,1).toUpperCase() + text.slice(1),period));
  }
  label.append(select);
  section.setAttribute('aria-label','Архив новостей');
  section.append(label);
  const list = document.createElement('ul');
  list.className = 'av-news-list';
  section.append(list);
  const empty = document.createElement('p');
  empty.setAttribute('role','status');
  empty.textContent = 'В галерее нет публикаций за этот месяц.';
  section.append(empty);

  function update() {
    const items = (months[select.value] || []).map(([day,path,title]) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'av-news-link';
      link.href = new URL(path.slice(1),document.baseURI).href;
      const date = document.createElement('time');
      date.dateTime = day;
      date.textContent = dayName.format(new Date(day)).replace(/\s*г\.$/,'');
      const text = document.createElement('span');
      text.textContent = title;
      link.append(date,text);
      item.append(link);
      return item;
    });
    list.replaceChildren(...items);
    empty.hidden = items.length > 0;
  }
  if (periods.includes(period)) select.value = period;
  select.addEventListener('change', () => {
    current.searchParams.set('month',select.value);
    history.replaceState(null,'',current);
    update();
  });
  update();
  original.after(section);
  function adapt() {
    const showArchive = mobile.matches || !!period;
    original.hidden = showArchive;
    section.hidden = !showArchive;
  }
  adapt();
  mobile.addEventListener('change',adapt);
}
