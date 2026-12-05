const previewPages = [{"title": "Главная", "path": ""}, {"title": "Каталог", "path": "home/lessees/leasing_objects/"}, {"title": "Легковые авто", "path": "home/lessees/leasing_objects/car/"}, {"title": "Лизинг жилья", "path": "home/fizlitsa/zhilaya-nedvizhimost/"}, {"title": "Калькулятор", "path": "home/lessees/ca/"}, {"title": "Мини-калькулятор", "path": "home/lessees/"}, {"title": "Первая сделка", "path": "home/lessees/first_deal/"}, {"title": "Документы", "path": "home/aboutleasing/important_info/required_documents/"}, {"title": "Условия лизинга", "path": "home/lessees/lease_standards/"}, {"title": "Виды лизинга", "path": "home/aboutleasing/leasing_products/"}, {"title": "Контакты", "path": "home/company/contacts/"}, {"title": "Инвесторам", "path": "home/investors/"}, {"title": "Облигации", "path": "home/investors/bonds/"}, {"title": "Отчётность 2026", "path": "home/investors/avangard_financials/financials_2026/"}, {"title": "Архив новостей", "path": "home/company/news/"}, {"title": "Купонный доход за ноябрь", "path": "home/company/news/03-12-2026-cupon.html"}, {"title": "Купонный доход за октябрь", "path": "home/company/news/03-11-2026-cupon.html"}, {"title": "Новости о токенах", "path": "home/company/news/10_10_2026_tokens/"}, {"title": "Статья в свободной форме", "path": "home/company/news/dengi-est-stavki-padayut-kuda-biznesu-vlozhit-svobodnye-sredstva-v-2026-godu/"}, {"title": "Короткое сообщение", "path": "home/company/news/profilaktika-ekstremizma/"}];
document.addEventListener('submit',event=>{
  event.preventDefault();
  event.stopImmediatePropagation();
  const form=event.target;
  if(form.id==='ajaxSearch_form') return showResults(form);
  let note=form.querySelector('[data-preview-notice]');
  if(!note){note=document.createElement('p');note.dataset.previewNotice='';note.setAttribute('role','status');form.append(note);}
  note.textContent='Заявки на демонстрационной версии не отправляются.';
},true);
function showResults(form){
  const query=form.querySelector('input[name=search]')?.value.trim().toLocaleLowerCase('ru');
  if(!query) return;
  let pane=form.parentElement.querySelector('[data-preview-results]');
  if(!pane){pane=document.createElement('div');pane.dataset.previewResults='';pane.style.padding='8px';form.after(pane);}
  const words=query.split(/\s+/);
  const result=previewPages.filter(row=>words.every(word=>row.title.toLocaleLowerCase('ru').includes(word)));
  pane.replaceChildren();
  for(const row of result){const a=document.createElement('a');a.href=new URL(row.path||'./',document.baseURI);a.textContent=row.title;a.style.display='block';pane.append(a);}
  if(!result.length) pane.textContent='В макетах ничего не найдено.';
}
