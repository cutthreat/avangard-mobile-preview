const previewPages = [{"title": "Главная", "path": ""}, {"title": "Каталог", "path": "home/lessees/leasing_objects/"}, {"title": "Легковые авто", "path": "home/lessees/leasing_objects/car/"}, {"title": "Лизинг жилья", "path": "home/fizlitsa/zhilaya-nedvizhimost/"}, {"title": "Калькулятор", "path": "home/lessees/ca/"}, {"title": "Мини-калькулятор", "path": "home/lessees/"}, {"title": "Первая сделка", "path": "home/lessees/first_deal/"}, {"title": "Документы", "path": "home/aboutleasing/important_info/required_documents/"}, {"title": "Условия лизинга", "path": "home/lessees/lease_standards/"}, {"title": "Виды лизинга", "path": "home/aboutleasing/leasing_products/"}, {"title": "Контакты", "path": "home/company/contacts/"}, {"title": "Инвесторам", "path": "home/investors/"}, {"title": "Облигации", "path": "home/investors/bonds/"}, {"title": "Отчётность 2026", "path": "home/investors/avangard_financials/financials_2026/"}, {"title": "Архив новостей", "path": "home/company/news/"}, {"title": "Купонный доход за ноябрь", "path": "home/company/news/03-12-2026-cupon.html"}, {"title": "Купонный доход за октябрь", "path": "home/company/news/03-11-2026-cupon.html"}, {"title": "Новости о токенах", "path": "home/company/news/10_10_2026_tokens/"}, {"title": "Статья в свободной форме", "path": "home/company/news/dengi-est-stavki-padayut-kuda-biznesu-vlozhit-svobodnye-sredstva-v-2026-godu/"}, {"title": "Короткое сообщение", "path": "home/company/news/profilaktika-ekstremizma/"}];
const archive=document.querySelector('#content-wrap .mnews');
if(archive) import(new URL('demo-news.js?v=1212-month',document.baseURI).href)
  .then(({prepareNewsArchive}) => prepareNewsArchive(archive)).catch(() => {});
document.addEventListener('submit',event=>{
  event.preventDefault();
  event.stopImmediatePropagation();
  const form=event.target;
  if(form.id==='ajaxSearch_form') return showResults(form);
  let note=form.querySelector('[data-preview-notice]');
  if(!note){note=document.createElement('p');note.dataset.previewNotice='';note.setAttribute('role','status');form.append(note);}
  note.textContent='Заявки на демонстрационной версии не отправляются.';
},true);
let searchRequest=0;
document.addEventListener('input',event=>{
  const field=event.target;
  if(field.id!=='ajaxSearch_input' || field.value.trim()) return;
  searchRequest++;
  field.form?.parentElement.querySelector('[data-preview-results]')?.remove();
});
async function showResults(form){
  const query=form.querySelector('input[name=search]')?.value.trim().toLocaleLowerCase('ru');
  if(!query) return;
  const current=++searchRequest;
  let pane=form.parentElement.querySelector('[data-preview-results]');
  if(!pane){pane=document.createElement('div');pane.dataset.previewResults='';form.after(pane);}
  const status=document.createElement('p');
  status.className='av-site-search-status';
  status.setAttribute('role','status');
  status.textContent='Ищем по сайту…';
  pane.replaceChildren(status);
  let result;
  try {
    const {findPages}=await import(new URL('mobile-app/assets/site-search.js?v=56',document.baseURI).href);
    result=(await findPages(query)).map(row=>({title:row.label,path:row.path.slice(1)}));
  } catch {
    const words=query.split(/\s+/);
    result=previewPages.filter(row=>words.every(word=>row.title.toLocaleLowerCase('ru').includes(word)));
  }
  if(current!==searchRequest) return;
  if(!result.length){status.textContent='Страницы не найдены';return;}
  const list=document.createElement('ul');
  list.className='av-site-search-results';
  const more=document.createElement('button');
  more.type='button';
  more.className='av-site-search-more';
  more.textContent='Показать ещё';
  pane.append(list,more);
  function appendResults(){
    for(const row of result.slice(list.children.length,list.children.length+20)){
      const item=document.createElement('li');
      const link=document.createElement('a');
      link.href=new URL(row.path||'./',document.baseURI);
      link.textContent=row.title;
      item.append(link);
      list.append(item);
    }
    more.hidden=list.children.length>=result.length;
    status.textContent='Показано '+list.children.length+' из '+result.length;
  }
  more.addEventListener('click',appendResults);
  appendResults();
}
