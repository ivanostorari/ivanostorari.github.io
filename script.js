// Portfólio Ivan Wagner — interações leves, sem dependências.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Ano no rodapé
  $('#ano').textContent = new Date().getFullYear();

  // Menu mobile
  const toggle = $('.nav-toggle'), menu = $('#menu');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('open', !open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
  }));

  // Barra de progresso e borda do topo
  const bar = $('.progress'), top = $('.topbar');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
    top.classList.toggle('scrolled', h.scrollTop > 8);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Revelar ao rolar
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(el); });

  // Link ativo no menu
  const links = new Map($$('#menu a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        links.get(e.target.id)?.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Contadores do hero
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1100;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + (k === 1 ? suf : '');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = end + suf; }, dur + 300); // garante o valor final mesmo em aba oculta
  });

  // Filtros por seção
  $$('[data-filter-group]').forEach(group => {
    const grid = $(`[data-grid="${group.dataset.filterGroup}"]`);
    group.addEventListener('click', ev => {
      const btn = ev.target.closest('.filter'); if (!btn) return;
      $$('.filter', group).forEach(b => b.classList.toggle('is-on', b === btn));
      const f = btn.dataset.filter;
      $$('.card', grid).forEach(card => {
        const show = f === 'all' || card.dataset.cat.split(' ').includes(f);
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('in');
      });
    });
  });

  // Modal de estudo de caso
  const modal = $('#modal'), content = $('#modal-content');
  $$('[data-open]').forEach(btn => btn.addEventListener('click', () => {
    const detail = btn.closest('.card').querySelector('.card-detail');
    content.innerHTML = detail.innerHTML;
    const h = content.querySelector('h3'); if (h) h.id = 'modal-title';
    modal.showModal();
  }));
  $('.modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
})();
