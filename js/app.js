/* Builds the page from data/portfolio.json. Edit content in the admin site (admin/), not here. */
(async () => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  /* load: the published file, or the unsaved draft from the admin site when ?preview is in the address */
  let data;
  try {
    const draft = new URLSearchParams(location.search).has('preview') && localStorage.getItem('portfolio-draft');
    if (draft) {
      data = JSON.parse(draft);
      document.body.prepend(el('p', { className: 'preview-note', textContent: 'Preview of your unpublished changes. Visitors still see the published version.' }));
    } else {
      const res = await fetch('data/portfolio.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`(${res.status})`);
      data = await res.json();
    }
  } catch (err) {
    $('projects').append(el('p', { className: 'error', textContent: 'The project list could not be loaded. ' + err.message }));
    return;
  }
  const CATEGORIES = data.categories || [];
  const PROJECTS = (data.projects || []).filter(p => p.show !== false && p.title && p.id && CATEGORIES.some(c => c.id === p.category)).map(p => ({
    id: p.id, cat: p.category, title: p.title, line: p.tagline || '', when: p.when, what: p.what, usp: p.why_different, result: p.result,
    stat: p.stat_value ? [p.stat_value, p.stat_label || ''] : null, features: p.features || [], stack: p.tools || [],
    builtWith: p.built_with || [], code: p.code_link, demo: p.demo_link, demoLabel: p.demo_label || 'Demo',
    images: (p.images || []).filter(i => i[0]), pinned: !!p.pinned, pinRank: p.pin_rank ?? 1e9,
  }));

  /* profile */
  const prof = data.profile || {};
  if (prof.name) { $('name').textContent = prof.name; }
  if (prof.intro) $('intro').textContent = prof.intro;
  if (prof.links?.length) $('links').replaceChildren(...prof.links.map(l => el('a', { href: l.text, textContent: l.label })));
  if (prof.also?.length) $('also').replaceChildren(...prof.also.map(a => el('div', {}, el('dt', { textContent: a.label }), el('dd', { textContent: a.text }))));

  // Show projects in category order so the spectrum, the page and Previous/Next all agree.
  const ordered = CATEGORIES.flatMap(c => PROJECTS.filter(p => p.cat === c.id).sort((a, b) => b.pinned - a.pinned || (a.pinned && a.pinRank - b.pinRank)));
  const catName = id => CATEGORIES.find(c => c.id === id).name;
  // Charts and diagrams on white must not be cropped; photos, screenshots and drawings can be.
  const FIT = /^(qst|finetune|event-graph|house|fraud|invest|iv|needle-circuit)/;
  const picture = (file, alt) => el('img', { src: 'img/' + file, alt, className: FIT.test(file) ? 'fit' : '', loading: 'lazy', decoding: 'async' });

  /* "Built with" marks: a known tool shows its icon, anything else shows its name */
  const LOGOS = { antigravity: 'logo-antigravity.png', claude: 'logo-claude.png', 'vs code': 'logo-vscode.png' };
  function builtWith(names, big) {
    if (!names.length) return null;
    const label = 'Built with ' + new Intl.ListFormat('en', { type: 'conjunction' }).format(names);
    const box = el('span', { className: big ? 'built big' : 'built', title: label });
    box.setAttribute('aria-label', label);
    box.append(el('span', { className: 'bw', textContent: 'Built with' }));
    for (const n of names) {
      const f = LOGOS[n.toLowerCase()];
      box.append(f ? el('img', { src: 'img/' + f, alt: '', width: 16, height: 16 }) : el('span', { className: 'bw-name', textContent: n }));
      if (big) box.append(el('span', { className: 'bw-name', textContent: n }));
    }
    return box;
  }

  let filter = 'all';
  let current = -1;
  let opener = null;

  /* spectrum */
  const hint = $('readout').textContent;
  for (const c of CATEGORIES) {
    const items = ordered.filter(p => p.cat === c.id);
    if (!items.length) continue;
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
    if (!n) continue;
    const b = el('button', { type: 'button' }, c.name, el('span', { className: 'n', textContent: n }));
    b.dataset.filter = c.id;
    if (c.id !== 'all') b.dataset.cat = c.id;
    b.onclick = () => setFilter(c.id, true);
    $('filters').append(b);
  }

  /* project cards */
  function card(p) {
    const pic = el('span', { className: 'pic' }, p.images[0] ? picture(p.images[0][0], '') : '');
    const mark = builtWith(p.builtWith);
    if (mark) pic.append(mark);
    const c = el('button', { type: 'button', className: 'card' }, pic,
      el('span', { className: 'name', textContent: p.title }),
      el('span', { className: 'line', textContent: p.line }));
    if (p.stat) c.append(el('span', { className: 'stat', textContent: p.stat.join(' ') }));
    c.dataset.id = p.id;
    c.dataset.cat = p.cat;
    c.setAttribute('aria-haspopup', 'dialog');
    c.onclick = () => open(p.id, c);
    return c;
  }
  const group = (id, name, blurb, items) => {
    const g = el('section', { className: 'group' },
      el('header', {}, el('h2', { textContent: name }), el('p', { textContent: blurb })), el('div', { className: 'grid' }, ...items.map(card)));
    g.dataset.cat = id;
    $('projects').append(g);
  };
  const pinned = ordered.filter(p => p.pinned).sort((a, b) => a.pinRank - b.pinRank);
  if (pinned.length) group('pinned', 'Pinned', 'The projects I would show first.', pinned);
  for (const c of CATEGORIES) {
    const items = ordered.filter(q => q.cat === c.id);
    if (items.length) group(c.id, c.name, c.blurb, items);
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
  const section = (id, has) => { $(id).hidden = !has; $(id).previousElementSibling.hidden = !has; };

  function showImage(p, i) {
    if (!p.images[i]) { $('d-img').removeAttribute('src'); $('d-cap').textContent = ''; return; }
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
    section('d-what', p.what); section('d-usp', p.usp); section('d-result', p.result);
    $('d-features').replaceChildren(...p.features.map(f => el('li', { textContent: f })));
    section('d-features', p.features.length);
    $('d-stack').replaceChildren(...p.stack.map(([role, tool]) => el('div', {}, el('dt', { textContent: role }), el('dd', { textContent: tool }))));
    section('d-stack', p.stack.length);
    const links = [];
    if (p.code) links.push(el('a', { href: p.code, target: '_blank', rel: 'noopener', className: 'code' }, 'Code'));
    if (p.demo) links.push(el('a', { href: p.demo, target: '_blank', rel: 'noopener', className: 'demo' }, p.demoLabel));
    if (!p.code) links.push(el('span', { className: 'nolink', textContent: 'Code is private' }));
    $('d-links').replaceChildren(...links);
    const mark = builtWith(p.builtWith, true);
    $('d-built').replaceChildren(...(mark ? [mark] : []));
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
    history.replaceState(null, '', location.pathname + location.search + '#' + id);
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
