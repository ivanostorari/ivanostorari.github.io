// Portfólio — interações pequenas, sem biblioteca.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#ano').textContent = new Date().getFullYear();

  // menu no celular
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => { burger.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // borda da barra ao rolar
  const bar = $('.bar');
  const onScroll = () => bar.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // item ativo no menu
  const links = new Map($$('#menu a[href^="#"]').map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.remove('active'));
    links.get(e.target.id)?.classList.add('active');
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // aparecer ao rolar (só nos blocos grandes, para não virar enfeite)
  const targets = $$('.sec-head, .row, .tile, .jobs > li, .edu-col, .note, .courses');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .1 });
  targets.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = `${(i % 4) * 50}ms`; io.observe(el); });

  // acordeão dos projetos de dados
  $$('.row-head').forEach(h => h.addEventListener('click', () => {
    const row = h.closest('.row'), open = !row.classList.contains('open');
    row.classList.toggle('open', open);
    h.setAttribute('aria-expanded', String(open));
  }));

  // prévia do gráfico seguindo o mouse (só desktop)
  const peek = $('.peek');
  if (peek && !calm && matchMedia('(hover: hover)').matches) {
    let x = 0, y = 0, raf;
    const move = () => { peek.style.left = x + 24 + 150 + 'px'; peek.style.top = y + 'px'; raf = null; };
    $$('.row[data-img]').forEach(row => {
      const head = $('.row-head', row);
      head.addEventListener('mouseenter', () => {
        if (row.classList.contains('open')) return;
        peek.src = row.dataset.img; peek.classList.add('on');
      });
      head.addEventListener('mouseleave', () => peek.classList.remove('on'));
      head.addEventListener('click', () => peek.classList.remove('on'));
      head.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; raf ||= requestAnimationFrame(move); });
    });
  }

  // filtros
  $$('[data-filter-group]').forEach(group => {
    const list = $(`[data-list="${group.dataset.filterGroup}"]`);
    group.addEventListener('click', ev => {
      const btn = ev.target.closest('.chip'); if (!btn) return;
      $$('.chip', group).forEach(b => b.classList.toggle('is-on', b === btn));
      const f = btn.dataset.filter;
      $$('[data-cat]', list).forEach(item => {
        const show = f === 'all' || item.dataset.cat.split(' ').includes(f);
        item.classList.toggle('is-hidden', !show);
        if (show) item.classList.add('in');
      });
    });
  });
})();
