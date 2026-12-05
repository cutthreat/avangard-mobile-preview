export async function prepareNewsArchive(original) {
  const mobile = matchMedia('(max-width: 767px)');
  const source = new URL('news-months.json', document.baseURI);
  const response = await fetch(source);
  if (!response.ok) return;
  const months = await response.json();
  const periods = Object.keys(months).sort().reverse();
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
  section.append(label);
  const list = document.createElement('ul');
  list.className = 'av-news-list';
  section.append(list);

  function update() {
    const items = months[select.value].map(([day,path,title]) => {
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
  }
  const current = new URL(location.href);
  const period = current.searchParams.get('month');
  if (periods.includes(period)) select.value = period;
  select.addEventListener('change', () => {
    current.searchParams.set('month',select.value);
    history.replaceState(null,'',current);
    update();
  });
  update();
  original.after(section);
  function adapt() {
    original.hidden = mobile.matches;
    section.hidden = !mobile.matches;
  }
  adapt();
  mobile.addEventListener('change',adapt);
}
