(() => {
  'use strict';

  if (document.body.dataset.route === 'catalog') {
    document.querySelector('.av-destination')?.setAttribute('aria-current', 'page');
  }
  const backToTop = document.getElementById('gotop');
  if (backToTop) {
    const showBackToTop = () => {
      backToTop.style.display = window.scrollY > window.innerHeight ? 'block' : 'none';
    };
    window.addEventListener('scroll', showBackToTop, {passive: true});
    showBackToTop();
  }

  const gallery = document.querySelector('.route-gallery');
  if (!gallery) return;

  const photos = JSON.parse(document.getElementById('route-photos').textContent);
  const hero = gallery.querySelector('.route-gallery__hero');
  const heroImage = hero.querySelector('img');
  const heroCount = gallery.querySelector('.route-gallery__count');
  const lightbox = document.querySelector('.route-lightbox');
  const modalImage = lightbox.querySelector('img');
  const modalCount = lightbox.querySelector('.route-lightbox__count');
  const back = document.querySelectorAll('[data-prev]');
  const forward = document.querySelectorAll('[data-next]');
  let index = 0;
  let start = null;
  let swipe = false;

  function setPhoto(image, photo, sizes) {
    if (photo.small && photo.smallWidth && photo.width) {
      image.srcset = `${photo.small} ${photo.smallWidth}w, ${photo.full} ${photo.width}w`;
      image.sizes = sizes;
    } else {
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
    }
    image.src = photo.full;
    image.alt = photo.alt;
  }

  function showPhoto(position) {
    index = Math.max(0, Math.min(photos.length - 1, position));
    const photo = photos[index];
    const count = `${index + 1} из ${photos.length}`;
    setPhoto(heroImage, photo, '(max-width: 767px) 94vw, 824px');
    heroCount.textContent = count;
    hero.setAttribute('aria-label', `Развернуть фото ${count}. ${photo.alt}`);
    back.forEach(button => { button.disabled = index === 0; });
    forward.forEach(button => { button.disabled = index === photos.length - 1; });
    if (lightbox.open) {
      modalCount.textContent = count;
      setPhoto(modalImage, photo, '(max-width: 960px) 90vw, 936px');
    }
  }

  back.forEach(button => button.addEventListener('click', () => showPhoto(index - 1)));
  forward.forEach(button => button.addEventListener('click', () => showPhoto(index + 1)));
  hero.addEventListener('pointerdown', event => {
    swipe = false;
    start = event.pointerType === 'touch' ? {x: event.clientX, y: event.clientY} : null;
  });
  hero.addEventListener('pointercancel', () => { start = null; });
  hero.addEventListener('pointerup', event => {
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = null;
    if (Math.abs(x) < 42 || Math.abs(x) < Math.abs(y) * 1.2) return;
    swipe = true;
    showPhoto(index + (x < 0 ? 1 : -1));
  });
  hero.addEventListener('click', event => {
    if (swipe && event.detail) {
      swipe = false;
      return;
    }
    lightbox.showModal();
    showPhoto(index);
  });
  lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('close', () => hero.focus({preventScroll: true}));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showPhoto(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  showPhoto(0);
})();
