(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menú ---------- */
  const top = $('top');
  const menuBtn = $('menu-btn');
  const links = [...document.querySelectorAll('#menu a')];

  const setMenu = (open) => {
    top.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Cerrar' : 'Menú';
  };
  menuBtn.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  links.forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && top.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  /* ---------- Desplazamiento: menú, sección activa y auto ---------- */
  const timeline = $('timeline');
  const car = $('car');
  const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
  const end = $('cierre');
  let waiting = false;

  const onScroll = () => {
    waiting = false;
    const mid = innerHeight * 0.5;
    top.classList.toggle('solid', scrollY > 40);

    // El auto avanza por la carretera a la altura del centro de la pantalla
    const box = timeline.getBoundingClientRect();
    const max = box.height - car.getBoundingClientRect().height;
    const y = Math.max(0, Math.min(max, mid - box.top));
    car.style.transform = `translateY(${y}px)`;

    let current = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) current = i; });
    if (end.getBoundingClientRect().top <= mid) current = -1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  const requestScroll = () => {
    if (!waiting) { waiting = true; requestAnimationFrame(onScroll); }
  };
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestScroll);
  onScroll();

  /* ---------- Animaciones suaves al aparecer ---------- */
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anim');
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          reveal.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('figure, .facts, .traits, .stage-text, .sister-text, .skills, .big, .future-lead')
      .forEach((el) => { el.classList.add('move'); reveal.observe(el); });
  }

  /* ---------- Galería ampliada ---------- */
  const items = [...document.querySelectorAll('#gallery [data-caption]')];
  const viewer = $('viewer');
  let index = 0;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const item = items[index];
    const img = item.querySelector('img');
    $('viewer-img').src = img.src;
    $('viewer-img').alt = img.alt;
    $('viewer-title').textContent = item.querySelector('span').textContent;
    $('viewer-caption').textContent = item.dataset.caption;
  };
  items.forEach((item, i) => item.addEventListener('click', () => { show(i); viewer.showModal(); }));
  $('viewer-prev').addEventListener('click', () => show(index - 1));
  $('viewer-next').addEventListener('click', () => show(index + 1));
  $('viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
})();
