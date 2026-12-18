/* Portfolio admin. Edits data/portfolio.json and uploads images in the GitHub repository,
   through the GitHub API, using an access token the owner types in. There is no other server. */
(() => {
  const REPO = 'Kishore-iitr/portfolio', BRANCH = 'main', DATA = 'data/portfolio.json';
  const API = `https://api.github.com/repos/${REPO}`;
  // Test mode for working on this page locally: ?local on localhost reads ../data and never writes to GitHub.
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('local');
  const KNOWN_TOOLS = ['Antigravity', 'Claude', 'VS Code'];
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };

  let token = sessionStorage.getItem('gh-token') || localStorage.getItem('gh-token') || '';
  let data = null, sha = null, dirty = false, tab = 'projects', current = null, query = '';
  const uploaded = new Set();

  /* ---------- GitHub ---------- */
  const b64encode = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const b64decode = str => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function gh(path, opts = {}) {
    const res = await fetch(API + path, { ...opts, cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.headers || {}) } });
    if (res.status === 404 && opts.allow404) return null;
    if (!res.ok) {
      let m = ''; try { m = (await res.json()).message; } catch {}
      const e = new Error(res.status === 401 ? 'GitHub did not accept the token. It may be wrong or expired.' : res.status === 403 ? 'The token is not allowed to do that. Check that Contents is set to Read and write for the portfolio repository.' : res.status === 409 ? 'Someone changed the file on GitHub since you opened it.' : `GitHub said: ${m || res.status}`);
      e.status = res.status; throw e;
    }
    return res.status === 204 ? null : res.json();
  }
  async function loadData() {
    if (LOCAL) { data = await (await fetch('../' + DATA, { cache: 'no-store' })).json(); sha = 'local'; return; }
    const f = await gh(`/contents/${DATA}?ref=${BRANCH}`);
    data = JSON.parse(b64decode(f.content)); sha = f.sha;
  }
  async function putFile(path, base64, message, fileSha) {
    if (LOCAL) { console.info('[local] would write', path, base64.length, 'base64 chars'); return { content: { sha: 'local' } }; }
    return gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message, content: base64, branch: BRANCH, ...(fileSha ? { sha: fileSha } : {}) }) });
  }

  /* ---------- sign in ---------- */
  async function signIn(t, remember, msg = $('login-msg')) {
    token = t.trim();
    msg.textContent = '';
    try {
      if (!LOCAL) {
        const repo = await gh('');
        if (!repo.permissions?.push) throw new Error('This token can read the repository but cannot save to it. Set Contents to Read and write.');
      }
      await loadData();
      renumberPins();
      (remember ? localStorage : sessionStorage).setItem('gh-token', token);
      $('login').hidden = true; $('app').hidden = false;
      setStatus('Loaded the published version.');
      render();
    } catch (e) {
      $('login').hidden = false; $('app').hidden = true;
      msg.textContent = e.message;
      sessionStorage.removeItem('gh-token'); localStorage.removeItem('gh-token');
    }
  }
  $('login-form').onsubmit = e => { e.preventDefault(); signIn($('token').value, $('remember').checked); };
  $('logout').onclick = () => {
    if (dirty && !confirm('You have unpublished changes. Sign out and lose them?')) return;
    dirty = false; sessionStorage.removeItem('gh-token'); localStorage.removeItem('gh-token'); location.reload();
  };
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

  function setStatus(text, kind = '') { const s = $('status'); s.textContent = text; s.className = 'status ' + kind; }
  function touch() { dirty = true; setStatus('Unpublished changes', 'dirty'); }

  /* ---------- side list ---------- */
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  $('search').oninput = e => { query = e.target.value.toLowerCase(); renderList(); };
  $('add').onclick = () => {
    const p = { id: '', category: data.categories[0]?.id || '', title: 'New project', tagline: '', when: '', what: '', why_different: '', result: '', stat_value: '', stat_label: '', features: [], tools: [], built_with: [...KNOWN_TOOLS], code_link: '', demo_link: '', demo_label: '', images: [], show: false, pinned: false };
    data.projects.unshift(p); current = p; touch(); render();
    $('editor').querySelector('input')?.select();
  };

  function render() {
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    $('side-projects').hidden = tab !== 'projects';
    if (tab === 'projects') { if (!current || !data.projects.includes(current)) current = data.projects[0] || null; renderList(); renderProject(); }
    if (tab === 'profile') renderProfile();
    if (tab === 'categories') renderCategories();
  }

  function renderList() {
    const ul = $('list'); ul.replaceChildren();
    const catName = id => data.categories.find(c => c.id === id)?.name || 'No category';
    const match = p => !query || (p.title + ' ' + p.tagline + ' ' + p.category).toLowerCase().includes(query);
    const pinned = pinnedList().filter(match);
    if (pinned.length) { ul.append(el('li', { className: 'group-h', textContent: '★ Pinned (order on the site)' })); pinned.forEach(p => ul.append(item(p, 'pinned'))); }
    for (const c of [...data.categories, { id: '__none' }]) {
      const items = data.projects.filter(p => (c.id === '__none' ? !data.categories.some(k => k.id === p.category) : p.category === c.id) && match(p));
      if (!items.length) continue;
      ul.append(el('li', { className: 'group-h', textContent: c.id === '__none' ? 'No category' : catName(c.id) }));
      items.forEach(p => ul.append(item(p, 'category')));
    }
  }
  /* pinned projects keep their own order, stored as pin_rank 1, 2, 3… */
  const pinnedList = () => data.projects.filter(p => p.pinned).sort((a, b) => (a.pin_rank ?? 1e9) - (b.pin_rank ?? 1e9));
  const renumberPins = () => { data.projects.forEach(p => { if (!p.pinned) delete p.pin_rank; }); pinnedList().forEach((p, i) => { p.pin_rank = i + 1; }); };
  function setPinned(p, on) {
    p.pinned = on;
    if (on) p.pin_rank = 1e8; // newly pinned goes last
    renumberPins(); touch(); renderList();
  }
  function item(p, where) {
    const li = el('li', { className: p === current ? 'on' : '' });
    const pin = el('button', { type: 'button', className: 'pin', textContent: p.pinned ? '★' : '☆', title: p.pinned ? 'Unpin' : 'Pin to the top of the site' });
    pin.setAttribute('aria-pressed', !!p.pinned); pin.setAttribute('aria-label', (p.pinned ? 'Unpin ' : 'Pin ') + p.title);
    pin.onclick = () => { setPinned(p, !p.pinned); if (p === current) renderProject(); };
    const pick = el('button', { type: 'button', className: 'pick' + (p.show === false ? ' off' : '') }, p.title || '(no title)', el('span', { textContent: p.show === false ? 'Hidden' : (p.tagline || '').slice(0, 48) }));
    pick.onclick = () => { current = p; renderList(); renderProject(); };
    li.append(pin, pick);
    if (where === 'pinned') {
      const peers = pinnedList();
      const mv = (d, label, sym) => {
        const b = el('button', { type: 'button', className: 'mv', textContent: sym, title: label + ' in Pinned' });
        b.setAttribute('aria-label', label + ' in Pinned: ' + p.title);
        const other = peers[peers.indexOf(p) + d];
        b.disabled = !other;
        b.onclick = () => { [p.pin_rank, other.pin_rank] = [other.pin_rank, p.pin_rank]; touch(); renderList(); };
        return b;
      };
      li.append(mv(-1, 'Move up', '▲'), mv(1, 'Move down', '▼'));
    }
    if (where === 'category') {
      const peers = data.projects.filter(q => q.category === p.category);
      const mv = (d, label, sym) => {
        const b = el('button', { type: 'button', className: 'mv', textContent: sym, title: label });
        b.setAttribute('aria-label', label + ': ' + p.title);
        const k = peers.indexOf(p), other = peers[k + d];
        b.disabled = !other;
        b.onclick = () => { const a = data.projects.indexOf(p), z = data.projects.indexOf(other); [data.projects[a], data.projects[z]] = [data.projects[z], data.projects[a]]; touch(); renderList(); };
        return b;
      };
      li.append(mv(-1, 'Move up', '▲'), mv(1, 'Move down', '▼'));
    }
    return li;
  }

  /* ---------- form helpers ---------- */
  const uid = () => 'f' + Math.random().toString(36).slice(2, 8);
  function field(obj, key, label, opts = {}) {
    const id = uid();
    const input = opts.area ? el('textarea', { id, rows: opts.rows || 3 }) : el('input', { id, type: opts.type || 'text' });
    input.value = opts.get ? opts.get() : (obj[key] ?? '');
    if (opts.placeholder) input.placeholder = opts.placeholder;
    input.oninput = () => { opts.set ? opts.set(input.value) : (obj[key] = input.value); touch(); opts.after?.(); };
    return el('div', {}, el('label', { htmlFor: id }, label, opts.hint ? el('small', { textContent: ' ' + opts.hint }) : null), input);
  }
  const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

  /* ---------- project editor ---------- */
  function renderProject() {
    const ed = $('editor'); ed.replaceChildren();
    const p = current;
    if (!p) { ed.append(el('p', { textContent: 'No projects yet. Choose New project.' })); return; }
    const refreshList = () => renderList();
    const del = el('button', { type: 'button', className: 'danger', textContent: 'Delete project' });
    del.onclick = () => { if (!confirm(`Delete “${p.title}”? It disappears from the site when you publish.`)) return; data.projects.splice(data.projects.indexOf(p), 1); current = null; touch(); render(); };
    const view = el('button', { type: 'button', className: 'ghost', textContent: 'Preview this project' });
    view.onclick = () => preview(p.id);
    ed.append(el('div', { className: 'head' }, el('h2', { textContent: 'Edit project' }), view, del));

    const flags = el('div', { className: 'flags' });
    for (const [k, t] of [['show', 'Show on the site'], ['pinned', '★ Pinned to the top']]) {
      const c = el('input', { type: 'checkbox', checked: k === 'show' ? p.show !== false : !!p.pinned });
      c.onchange = () => { if (k === 'pinned') setPinned(p, c.checked); else { p[k] = c.checked; touch(); refreshList(); } };
      flags.append(el('label', { className: 'check' }, c, t));
    }
    ed.append(flags);

    const idField = field(p, 'id', 'Short name for links', { hint: '(letters, numbers and dashes; the link is …/portfolio/#name)', set: v => { p.id = slug(v) || v; } });
    ed.append(el('div', { className: 'row2' },
      field(p, 'title', 'Title', { after: () => { refreshList(); if (!p._idTouched && !p.id_locked) { p.id = slug(p.title); idField.querySelector('input').value = p.id; } } }),
      idField));
    idField.querySelector('input').addEventListener('input', () => { p._idTouched = true; });
    if (p.id) p._idTouched = true;

    const catId = uid();
    const cat = el('select', { id: catId }, ...data.categories.map(c => el('option', { value: c.id, textContent: c.name, selected: c.id === p.category })));
    if (!data.categories.some(c => c.id === p.category)) cat.prepend(el('option', { value: '', textContent: 'Choose…', selected: true }));
    cat.onchange = () => { p.category = cat.value; touch(); refreshList(); };
    ed.append(el('div', { className: 'row2' }, el('div', {}, el('label', { htmlFor: catId, textContent: 'Category' }), cat), field(p, 'when', 'When', { placeholder: 'e.g. June 2026, or In progress' })));
    ed.append(field(p, 'tagline', 'One-line summary', { hint: '(shown on the card)', after: refreshList }));
    ed.append(el('div', { className: 'row2' }, field(p, 'stat_value', 'Headline number', { hint: '(optional)', placeholder: 'e.g. 94.5%' }), field(p, 'stat_label', 'What the number means', { placeholder: 'e.g. macro F1' })));

    ed.append(el('h3', { textContent: 'Description' }));
    ed.append(field(p, 'what', 'What it is', { area: true }));
    ed.append(field(p, 'why_different', 'What makes it different', { area: true }));
    ed.append(field(p, 'result', 'Result or achievement', { area: true }));
    ed.append(field(p, 'features', 'Key features', { area: true, rows: 6, hint: '(one per line)', get: () => (p.features || []).join('\n'), set: v => { p.features = lines(v); } }));

    ed.append(el('h3', { textContent: 'Tools and frameworks' }), el('p', { className: 'hint', textContent: 'For example: LLM gateway → Portkey, Vector database → Qdrant, Observability → LangSmith.' }));
    p.tools = p.tools || [];
    const tools = el('div', { className: 'rows' });
    const drawTools = () => {
      tools.replaceChildren(...p.tools.map((t, i) => {
        const role = el('input', { type: 'text', value: t[0], placeholder: 'Role, e.g. Reranker', ariaLabel: 'Role' });
        const tool = el('input', { type: 'text', value: t[1], placeholder: 'Tool, e.g. Jina reranker', ariaLabel: 'Tool' });
        role.oninput = () => { t[0] = role.value; touch(); }; tool.oninput = () => { t[1] = tool.value; touch(); };
        const x = el('button', { type: 'button', className: 'x', textContent: 'Remove' }); x.onclick = () => { p.tools.splice(i, 1); touch(); drawTools(); };
        return el('div', { className: 'r' }, role, tool, x);
      }));
    };
    drawTools();
    const addTool = el('button', { type: 'button', className: 'small', textContent: '+ Add tool' });
    addTool.onclick = () => { p.tools.push(['', '']); touch(); drawTools(); tools.lastChild.querySelector('input').focus(); };
    ed.append(tools, addTool);

    ed.append(el('h3', { textContent: 'Links' }));
    ed.append(el('div', { className: 'row3' },
      field(p, 'code_link', 'Code link', { type: 'url', placeholder: 'https://github.com/…' }),
      field(p, 'demo_link', 'Demo link', { type: 'url', placeholder: 'https://…' }),
      field(p, 'demo_label', 'Demo button text', { placeholder: 'Demo' })));

    ed.append(el('h3', { textContent: 'Built with' }));
    p.built_with = p.built_with || [];
    const bw = el('div', { className: 'flags' });
    for (const t of KNOWN_TOOLS) {
      const c = el('input', { type: 'checkbox', checked: p.built_with.includes(t) });
      c.onchange = () => { p.built_with = c.checked ? [...new Set([...p.built_with, t])] : p.built_with.filter(x => x !== t); touch(); };
      bw.append(el('label', { className: 'check' }, c, t));
    }
    ed.append(bw, field(p, 'built_with', 'Other tools for the badge', { hint: '(comma separated, shown as text)', get: () => p.built_with.filter(t => !KNOWN_TOOLS.includes(t)).join(', '), set: v => { p.built_with = [...p.built_with.filter(t => KNOWN_TOOLS.includes(t)), ...v.split(',').map(s => s.trim()).filter(Boolean)]; } }));

    ed.append(el('h3', { textContent: 'Images' }), el('p', { className: 'hint', textContent: 'The first image is the card cover. Start a caption with “Illustration” for drawings that are not real photos or results.' }));
    p.images = p.images || [];
    const imgs = el('div', { className: 'rows' });
    const drawImgs = () => {
      imgs.replaceChildren(...p.images.map((im, i) => {
        const thumb = el('img', { src: '../img/' + im[0], alt: '' });
        thumb.onerror = () => { thumb.removeAttribute('src'); thumb.title = uploaded.has(im[0]) ? 'Uploaded; it appears on the site after publishing' : 'Not found in the img folder'; };
        const file = el('input', { type: 'text', value: im[0], placeholder: 'file name in img/', ariaLabel: 'Image file name' });
        const cap = el('input', { type: 'text', value: im[1], placeholder: 'Caption', ariaLabel: 'Caption' });
        file.onchange = () => { im[0] = file.value.trim(); touch(); drawImgs(); }; cap.oninput = () => { im[1] = cap.value; touch(); };
        const x = el('button', { type: 'button', className: 'x', textContent: 'Remove' }); x.onclick = () => { p.images.splice(i, 1); touch(); drawImgs(); };
        const up = el('button', { type: 'button', className: 'x', textContent: '↑', title: 'Make this the first image' });
        up.style.color = 'inherit'; up.disabled = i === 0;
        up.onclick = () => { p.images.unshift(p.images.splice(i, 1)[0]); touch(); drawImgs(); };
        return el('div', { className: 'r img' }, thumb, file, cap, el('span', {}, up, ' ', x));
      }));
    };
    drawImgs();
    const picker = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif', hidden: true });
    const upBtn = el('button', { type: 'button', className: 'small', textContent: '+ Upload an image' });
    upBtn.onclick = () => picker.click();
    picker.onchange = async () => {
      const f = picker.files[0]; picker.value = '';
      if (!f) return;
      if (f.size > 5e6) { alert('That image is over 5 MB. Please make it smaller (under 500 KB is best) and try again.'); return; }
      const name = (slug(f.name.replace(/\.[^.]+$/, '')) || 'image') + '.' + (f.name.split('.').pop() || 'png').toLowerCase();
      try {
        setStatus('Uploading ' + name + '…');
        let existing = null;
        if (!LOCAL) existing = await gh(`/contents/img/${name}?ref=${BRANCH}`, { allow404: true });
        if (existing && !confirm(`img/${name} already exists. Replace it?`)) { setStatus(''); return; }
        await putFile('img/' + name, b64encode(new Uint8Array(await f.arrayBuffer())), `Add image ${name} from admin`, existing?.sha);
        uploaded.add(name);
        p.images.push([name, '']); touch(); drawImgs();
        setStatus('Uploaded ' + name + '. Publish to show it on the site.', 'dirty');
      } catch (e) { setStatus(e.message, 'bad'); }
    };
    const byName = el('button', { type: 'button', className: 'small', textContent: '+ Use an image already in img/' });
    byName.onclick = () => { p.images.push(['', '']); touch(); drawImgs(); imgs.lastChild.querySelector('input[type=text]').focus(); };
    ed.append(imgs, el('div', { className: 'flags' }, upBtn, byName), picker);
  }

  /* ---------- profile ---------- */
  function renderProfile() {
    const ed = $('editor'); ed.replaceChildren(el('div', { className: 'head' }, el('h2', { textContent: 'Profile' })));
    const pr = data.profile;
    ed.append(field(pr, 'name', 'Name'), field(pr, 'intro', 'Introduction', { area: true }));
    for (const [key, title, a, b] of [['links', 'Links at the top', 'Label, e.g. LinkedIn', 'https://…'], ['also', '“Also” section', 'Heading, e.g. Leadership', 'Text']]) {
      pr[key] = pr[key] || [];
      const box = el('div', { className: 'rows' });
      const draw = () => box.replaceChildren(...pr[key].map((it, i) => {
        const l = el('input', { type: 'text', value: it.label, placeholder: a, ariaLabel: a }), t = el('input', { type: 'text', value: it.text, placeholder: b, ariaLabel: b });
        l.oninput = () => { it.label = l.value; touch(); }; t.oninput = () => { it.text = t.value; touch(); };
        const x = el('button', { type: 'button', className: 'x', textContent: 'Remove' }); x.onclick = () => { pr[key].splice(i, 1); touch(); draw(); };
        return el('div', { className: 'r' }, l, t, x);
      }));
      draw();
      const add = el('button', { type: 'button', className: 'small', textContent: '+ Add' }); add.onclick = () => { pr[key].push({ label: '', text: '' }); touch(); draw(); };
      ed.append(el('h3', { textContent: title }), box, add);
    }
  }

  /* ---------- categories ---------- */
  function renderCategories() {
    const ed = $('editor'); ed.replaceChildren(el('div', { className: 'head' }, el('h2', { textContent: 'Categories' })),
      el('p', { className: 'hint', textContent: 'The order here is the order on the site. The short name is used in links and must stay the same once projects use it. The four colours belong to dev, ai, data and embedded.' }));
    const box = el('div', { className: 'rows' });
    const draw = () => box.replaceChildren(...data.categories.map((c, i) => {
      const used = data.projects.filter(p => p.category === c.id).length;
      const row = el('div', {},
        el('div', { className: 'row3' }, field(c, 'id', 'Short name', { set: v => { const old = c.id; c.id = slug(v); data.projects.forEach(p => { if (p.category === old) p.category = c.id; }); } }), field(c, 'name', 'Name'), field(c, 'blurb', 'Description')));
      const x = el('button', { type: 'button', className: 'x', textContent: used ? `In use by ${used} projects` : 'Remove', disabled: !!used });
      x.onclick = () => { data.categories.splice(i, 1); touch(); draw(); };
      const up = el('button', { type: 'button', className: 'x', textContent: 'Move up', disabled: i === 0 }); up.style.color = 'inherit';
      up.onclick = () => { data.categories.splice(i - 1, 0, data.categories.splice(i, 1)[0]); touch(); draw(); };
      row.append(el('div', { className: 'flags' }, up, x), el('hr', { style: 'border:0;border-top:1px solid var(--rule);margin:16px 0 0' }));
      return row;
    }));
    draw();
    const add = el('button', { type: 'button', className: 'small', textContent: '+ Add category' });
    add.onclick = () => { data.categories.push({ id: 'new', name: 'New category', blurb: '' }); touch(); draw(); };
    ed.append(box, add);
  }

  /* ---------- checks, preview, publish ---------- */
  function problems() {
    const out = [], seen = new Set();
    data.projects.forEach(p => {
      const n = `“${p.title || '(no title)'}”`;
      if (!p.title) out.push(`A project has no title.`);
      if (!p.id) out.push(`${n} needs a short name for links.`);
      else if (seen.has(p.id)) out.push(`${n}: the short name “${p.id}” is used by another project.`);
      seen.add(p.id);
      if (!data.categories.some(c => c.id === p.category)) out.push(`${n} has no category.`);
      for (const k of ['code_link', 'demo_link']) if (p[k] && !/^https?:\/\//.test(p[k])) out.push(`${n}: the ${k === 'code_link' ? 'code' : 'demo'} link must start with https://`);
      if (p.show !== false && !p.images?.some(i => i[0])) out.push(`${n} is shown but has no image.`);
    });
    const ids = data.categories.map(c => c.id);
    if (new Set(ids).size !== ids.length) out.push('Two categories have the same short name.');
    return out;
  }
  const clean = () => JSON.parse(JSON.stringify(data, (k, v) => (k.startsWith('_') ? undefined : v)));

  function preview(id) {
    localStorage.setItem('portfolio-draft', JSON.stringify(clean()));
    window.open('../index.html?preview' + (id ? '#' + id : ''), 'portfolio-preview');
  }
  $('preview').onclick = () => preview();

  $('publish').onclick = async () => {
    document.querySelectorAll('.problems').forEach(b => b.remove());
    const list = problems();
    if (list.length) {
      setStatus('Fix these before publishing', 'bad');
      const box = el('div', { className: 'problems', role: 'alert' }, ...list.map(t => el('p', { textContent: t })));
      $('editor').prepend(box); $('editor').scrollTop = 0;
      return;
    }
    if (!dirty && !confirm('Nothing has changed. Publish anyway?')) return;
    $('publish').disabled = true; setStatus('Publishing…');
    try {
      if (!LOCAL) {
        const remote = await gh(`/contents/${DATA}?ref=${BRANCH}`);
        if (remote.sha !== sha && !confirm('The published file changed since you opened the admin (maybe from another device). Publishing now replaces those changes. Continue?')) throw new Error('Not published. Reload the page to get the latest version.');
        sha = remote.sha;
      }
      const json = JSON.stringify(clean(), null, 1) + '\n';
      const res = await putFile(DATA, b64encode(new TextEncoder().encode(json)), 'Update portfolio from admin', sha);
      sha = res.content.sha; dirty = false;
      setStatus('Published. The live site updates in about a minute.', 'ok');
    } catch (e) { setStatus(e.message, 'bad'); }
    $('publish').disabled = false;
  };

  /* ---------- password: the token, locked with the owner's password, lives in admin/lock.json ---------- */
  const LOCK = 'admin/lock.json', ITER = 600000;
  const fromB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function keyFrom(password, salt, iter) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function lockToken(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(password, salt, ITER), new TextEncoder().encode(token));
    return { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, cipher: 'AES-256-GCM', salt: b64encode(salt), iv: b64encode(iv), data: b64encode(new Uint8Array(data)) };
  }
  async function unlockToken(lock, password) {
    const key = await keyFrom(password, fromB64(lock.salt), lock.iter);
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(lock.iv) }, key, fromB64(lock.data))); }
    catch { throw new Error('That password is not right.'); }
  }
  async function readLock() {
    if (LOCAL) { const l = localStorage.getItem('local-lock'); return l ? JSON.parse(l) : null; }
    try { const r = await fetch('lock.json', { cache: 'no-store' }); return r.ok ? r.json() : null; } catch { return null; }
  }

  let lock = null;
  $('pw-form').onsubmit = async e => {
    e.preventDefault();
    $('pw-msg').textContent = ''; $('pw-go').disabled = true; $('pw-go').textContent = 'Unlocking…';
    try { await signIn(await unlockToken(lock, $('pw').value), $('pw-remember').checked, $('pw-msg')); }
    catch (err) { $('pw-msg').textContent = err.message; }
    $('pw-go').disabled = false; $('pw-go').textContent = 'Sign in';
  };
  $('use-token').onclick = () => { $('pw-form').hidden = true; $('token-box').hidden = false; $('token').focus(); };

  const dlg = $('pw-dialog');
  $('setpw').onclick = () => { $('setpw-form').reset(); $('np-msg').textContent = ''; dlg.showModal(); };
  $('np-cancel').onclick = () => dlg.close();
  $('setpw-form').onsubmit = async e => {
    e.preventDefault();
    const a = $('np1').value, b = $('np2').value;
    if (a.length < 14) { $('np-msg').textContent = 'Use at least 14 characters. Four random words work well.'; return; }
    if (a !== b) { $('np-msg').textContent = 'The two passwords are different.'; return; }
    $('np-save').disabled = true; $('np-msg').textContent = 'Saving…';
    try {
      const locked = await lockToken(a);
      if (LOCAL) localStorage.setItem('local-lock', JSON.stringify(locked));
      else {
        const existing = await gh(`/contents/${LOCK}?ref=${BRANCH}`, { allow404: true });
        await putFile(LOCK, b64encode(new TextEncoder().encode(JSON.stringify(locked, null, 1) + '\n')), existing ? 'Change admin password' : 'Set admin password', existing?.sha);
      }
      dlg.close();
      setStatus('Password saved. It works for sign-in in about a minute.', 'ok');
    } catch (err) { $('np-msg').textContent = err.message; }
    $('np-save').disabled = false;
  };

  /* start */
  (async () => {
    if (token) return signIn(token, !!localStorage.getItem('gh-token'));
    lock = await readLock();
    if (lock) { $('pw-form').hidden = false; $('token-box').hidden = true; $('pw').focus(); }
    if (LOCAL) document.querySelector('.login h1').textContent = 'Portfolio admin (local test)';
  })();
})();
