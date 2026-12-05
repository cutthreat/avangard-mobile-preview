(() => {
  'use strict';

  const frame = document.querySelector('iframe');
  const screens = {
    home: { file: '../index.html?v=24', origin: 'https://avangard.by/', name: 'Главная' },
    catalog: { file: 'catalog.html', origin: 'https://avangard.by/home/lessees/leasing_objects/', name: 'Предметы лизинга' },
    stock: { file: 'stock.html', origin: 'https://avangard.by/home/lessees/imuschestvo/', name: 'Реализуемое имущество' },
    apartments: { file: 'apartments.html', origin: 'https://avangard.by/home/lessees/imuschestvo/lopatina7a-1303-71/', name: 'Апартаменты 71,1 м²' },
  };
  const localUrl = screen => new URL(screen.file, location.href);
  const local = new Map(Object.entries(screens).map(([key, screen]) => [localUrl(screen).pathname, key]));
  const origin = new Map(Object.values(screens).map(screen => [new URL(screen.origin).pathname, localUrl(screen)]));
  origin.set('/home/', localUrl(screens.home));
  const links = document.querySelectorAll('[data-step]');

  function render(stage) {
    const screen = screens[stage];
    for (const anchor of links) {
      if (anchor.dataset.step === stage) anchor.setAttribute('aria-current','page');
      else anchor.removeAttribute('aria-current');
    }
    frame.title = 'Мобильный макет «' + screen.name + '»';
    document.querySelector('[data-open]').href = localUrl(screen);
    document.querySelector('[data-source]').href = screen.origin;
  }

  function choose() {
    const hash = location.hash.slice(1);
    const stage = Object.hasOwn(screens, hash) ? hash : 'catalog';
    const url = localUrl(screens[stage]);
    render(stage);
    const current = frame.contentDocument?.URL;
    if (current !== url.href && (current !== 'about:blank' || frame.src !== url.href)) frame.src = url.href;
  }

  frame.addEventListener('load', () => {
    const page = frame.contentDocument;
    if (!page) return;
    const stage = local.get(new URL(page.URL).pathname);
    if (!stage) return;
    for (const link of page.querySelectorAll('a[href]')) {
      const target = new URL(link.href, page.URL);
      if (target.hostname === 'avangard.by' && origin.has(target.pathname)) {
        link.href = origin.get(target.pathname).href;
        link.removeAttribute('target');
      } else if (target.origin !== location.origin && /^https?:$/.test(target.protocol)) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
    render(stage);
    if (location.hash !== '#' + stage) history.replaceState(null, '', '#' + stage);
  });
  for (const button of document.querySelectorAll('[data-width]')) {
    button.addEventListener('click', () => {
      document.querySelector('.device').style.setProperty('--phone-width',button.dataset.width + 'px');
      for (const other of document.querySelectorAll('[data-width]')) {
        other.setAttribute('aria-pressed',String(other === button));
      }
    });
  }
  window.addEventListener('hashchange', choose);
  choose();
})();
