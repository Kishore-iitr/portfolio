/* Builds the page from js/projects.js. You should not need to edit this file to change content. */
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  // Show projects in category order so the spectrum, the page and Previous/Next all agree.
  const ordered = CATEGORIES.flatMap(c => PROJECTS.filter(p => p.cat === c.id));
  const catName = id => CATEGORIES.find(c => c.id === id).name;
  // Charts and diagrams on white must not be cropped; photos, screenshots and drawings can be.
  const FIT = /^(qst|finetune|event-graph|house|fraud|invest|iv|needle-circuit)/;
  const picture = (file, alt) => el('img', { src: 'img/' + file, alt, className: FIT.test(file) ? 'fit' : '', loading: 'lazy', decoding: 'async' });

  let filter = 'all';
  let current = -1;
  let opener = null;

  /* spectrum */
  const hint = $('readout').textContent;
  for (const c of CATEGORIES) {
    const items = ordered.filter(p => p.cat === c.id);
    const zone = el('div', { className: 'zone' });
    zone.dataset.cat = c.id;
    zone.style.setProperty('--n', items.length);
    for (const p of items) {
      const b = el('button', { type: 'button', tabIndex: -1 });
      b.onmouseenter = () => { $('readout').textContent = `${p.title}. ${p.line}`; };
      b.onclick = () => open(p.id, document.querySelector(`.card[data-id="${p.id}"]`));
      zone.append(b);
    }
    $('lines').append(zone);
  }
  $('lines').onmouseleave = () => { $('readout').textContent = hint; };
  if (matchMedia('(max-width: 820px)').matches) $('readout').textContent = 'Each line is a project. Choose a category below.';

  /* filters */
  for (const c of [{ id: 'all', name: 'All projects' }, ...CATEGORIES]) {
    const n = c.id === 'all' ? ordered.length : ordered.filter(p => p.cat === c.id).length;
    const b = el('button', { type: 'button' }, c.name, el('span', { className: 'n', textContent: n }));
    b.dataset.filter = c.id;
    if (c.id !== 'all') b.dataset.cat = c.id;
    b.onclick = () => setFilter(c.id, true);
    $('filters').append(b);
  }

  /* project groups */
  for (const c of CATEGORIES) {
    const grid = el('div', { className: 'grid' });
    for (const p of ordered.filter(q => q.cat === c.id)) {
      const pic = el('span', { className: 'pic' }, picture(p.images[0][0], ''));
      const card = el('button', { type: 'button', className: 'card' }, pic,
        el('span', { className: 'name', textContent: p.title }),
        el('span', { className: 'line', textContent: p.line }));
      if (p.stat) card.append(el('span', { className: 'stat', textContent: p.stat.join(' ') }));
      card.dataset.id = p.id;
      card.setAttribute('aria-haspopup', 'dialog');
      card.onclick = () => open(p.id, card);
      grid.append(card);
    }
    const section = el('section', { className: 'group' },
      el('header', {}, el('h2', { textContent: c.name }), el('p', { textContent: c.blurb })), grid);
    section.dataset.cat = c.id;
    $('projects').append(section);
  }

  function setFilter(id, scroll) {
    filter = id;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === id));
    document.querySelectorAll('.group').forEach(g => { g.hidden = id !== 'all' && g.dataset.cat !== id; });
    document.querySelectorAll('.zone').forEach(z => z.classList.toggle('off', id !== 'all' && z.dataset.cat !== id));
    if (!scroll) return;
    const bar = document.querySelector('.filters');
    const top = $('projects').getBoundingClientRect().top + scrollY - bar.offsetHeight;
    if (scrollY > top) scrollTo({ top });
  }

  /* detail */
  const dialog = $('detail');
  const visible = () => filter === 'all' ? ordered : ordered.filter(p => p.cat === filter);

  function showImage(p, i) {
    const [file, caption] = p.images[i];
    const img = $('d-img');
    img.src = 'img/' + file;
    img.alt = caption;
    img.className = FIT.test(file) ? 'fit' : '';
    $('d-cap').textContent = caption;
    [...$('d-thumbs').children].forEach((t, k) => t.setAttribute('aria-pressed', k === i));
  }

  function fill(p) {
    dialog.dataset.cat = p.cat;
    $('d-cat').textContent = catName(p.cat);
    $('d-title').textContent = p.title;
    $('d-when').textContent = p.when || '';
    $('d-stat').hidden = !p.stat;
    if (p.stat) { $('d-stat').children[0].textContent = p.stat[0]; $('d-stat').children[1].textContent = p.stat[1]; }
    $('d-what').textContent = p.what;
    $('d-usp').textContent = p.usp;
    $('d-result').textContent = p.result;
    $('d-stack').textContent = p.stack.join(', ');
    $('d-links').replaceChildren(...p.links.map(([t, href]) => el('a', { href, textContent: t, target: '_blank', rel: 'noopener' })));
    $('d-thumbs').replaceChildren(...(p.images.length > 1 ? p.images.map(([f, cap], i) => {
      const b = el('button', { type: 'button', ariaLabel: cap }, picture(f, ''));
      b.onclick = () => showImage(p, i);
      return b;
    }) : []));
    showImage(p, 0);
    $('d-body').scrollTop = 0;
  }

  function open(id, from) {
    if (!visible().some(p => p.id === id)) setFilter('all');
    current = visible().findIndex(p => p.id === id);
    if (current < 0) return;
    fill(visible()[current]);
    history.replaceState(null, '', '#' + id);
    if (!dialog.open) { opener = from || null; dialog.showModal(); }
    $('d-title').focus({ preventScroll: true });
  }
  const step = d => { const v = visible(); open(v[(current + d + v.length) % v.length].id); };

  $('d-prev').onclick = () => step(-1);
  $('d-next').onclick = () => step(1);
  $('d-close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  dialog.addEventListener('close', () => {
    history.replaceState(null, '', location.pathname + location.search);
    const last = document.querySelector(`.card[data-id="${visible()[current]?.id}"]`);
    (last || opener)?.focus();
  });

  /* shared links: …/#project-id or …/#category */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (PROJECTS.some(p => p.id === h)) open(h);
    else if (CATEGORIES.some(c => c.id === h)) setFilter(h, true);
  }
  setFilter('all');
  addEventListener('hashchange', route);
  route();
})();
