(() => {
  'use strict';
  const list = document.getElementById('demoList'), empty = document.getElementById('empty');
  const search = document.getElementById('search'), filter = document.getElementById('filter');
  const heading = document.getElementById('resultsHeading'), count = document.getElementById('resultCount');
  const allButton = document.getElementById('allApps'), featuredButton = document.getElementById('featuredApps');
  const publicDemos = (window.DEMOS || []).filter(d => d.visibility !== 'unlisted');
  const categoryOf = d => d.category || 'Experimental lab';
  const categories = [...new Set(publicDemos.map(categoryOf))];
  const catalogueUrl = new URL('./', location.href).href;
  const icon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8"/></svg>';
  let mode = 'all';
  const fromLink = new URL(location.href).searchParams.get('app');
  if (fromLink && /^\d{3}$/.test(fromLink)) search.value = fromLink;

  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category; option.textContent = category; filter.append(option);
  }

  function makeCard(d) {
    const card = document.createElement('article');
    card.className = 'demo-card'; card.id = 'app-' + d.id;
    const link = document.createElement('a');
    link.className = 'demo-card-link'; link.href = d.path;
    const title = document.createElement('h3');
    title.className = 'demo-title';
    const id = document.createElement('span');
    id.className = 'app-id'; id.textContent = d.id;
    id.setAttribute('aria-label', 'App ' + d.id);
    title.append(id, document.createTextNode(d.title));
    const summary = document.createElement('p');
    summary.className = 'demo-summary'; summary.textContent = d.summary;
    link.append(title, summary);
    const share = document.createElement('button');
    share.type = 'button'; share.className = 'sod-share-button card-share';
    share.setAttribute('data-demo-share', '');
    share.dataset.shareId = d.id;
    share.dataset.shareTitle = d.title;
    share.dataset.shareUrl = new URL(d.path, catalogueUrl).href;
    share.setAttribute('aria-label', 'Share app ' + d.id + ': ' + d.title);
    share.innerHTML = icon;
    share.title = 'Share app ' + d.id;
    card.append(link, share);
    return card;
  }

  function makeGroup(items, title) {
    const section = document.createElement('section'); section.className = 'demo-group';
    if (title) {
      const h = document.createElement('h3'); h.className = 'group-heading'; h.textContent = title; section.append(h);
    }
    const grid = document.createElement('div'); grid.className = 'demo-grid';
    for (const d of items) grid.append(makeCard(d));
    section.append(grid); return section;
  }

  function render() {
    const term = search.value.trim().toLowerCase();
    const exactId = term.match(/^#?(\d{3})$/)?.[1];
    if (exactId) { mode = 'all'; filter.value = 'all'; }
    const selected = filter.value;
    allButton.setAttribute('aria-pressed', String(mode === 'all'));
    featuredButton.setAttribute('aria-pressed', String(mode === 'featured'));
    const visible = publicDemos.filter(d => {
      if (exactId) return d.id === exactId;
      const hay = [d.id, d.title, d.summary, d.parent, categoryOf(d), ...(d.tags || [])].join(' ').toLowerCase();
      return (!term || hay.includes(term)) && (mode === 'all' || d.featured) && (selected === 'all' || categoryOf(d) === selected);
    });
    list.replaceChildren();
    heading.textContent = exactId ? 'App ' + exactId : term ? 'Search results' : mode === 'featured' ? 'Featured Apps' : selected === 'all' ? 'All Apps' : selected;
    count.textContent = visible.length + (visible.length === 1 ? ' app' : ' apps');
    empty.hidden = visible.length > 0;
    if (!visible.length) return;
    if (mode === 'featured' || exactId) {
      visible.sort((a,b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
      list.append(makeGroup(visible)); return;
    }
    if (selected !== 'all') { list.append(makeGroup(visible)); return; }
    for (const category of categories) {
      const items = visible.filter(d => categoryOf(d) === category);
      if (items.length) list.append(makeGroup(items, category));
    }
  }

  function setMode(next) {
    mode = next; search.value = ''; filter.value = 'all';
    if (new URL(location.href).searchParams.has('app')) history.replaceState(null, '', catalogueUrl);
    render();
  }
  search.addEventListener('input', () => {
    if (new URL(location.href).searchParams.has('app')) history.replaceState(null, '', catalogueUrl);
    render();
  });
  filter.addEventListener('change', () => {
    if (/^#?\d{3}$/.test(search.value.trim())) search.value = '';
    render();
  });
  allButton.addEventListener('click', () => setMode('all'));
  featuredButton.addEventListener('click', () => setMode('featured'));
  // Explicit catalogue share always shares the full directory, not the current filter.
  document.getElementById('shareCatalogue').dataset.shareUrl = catalogueUrl;
  render();

  const install = document.getElementById('installApp');
  const dialog = document.getElementById('installDialog');
  let deferredPrompt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) install.hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); deferredPrompt = event; install.hidden = standalone;
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; install.hidden = true; });
  install.addEventListener('click', async () => {
    if (deferredPrompt) {
      const prompt = deferredPrompt; deferredPrompt = null;
      try { await prompt.prompt(); await prompt.userChoice; return; } catch {}
    }
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    document.getElementById('installInstructions').textContent = ios
      ? 'In Safari, open Share, choose Add to Home Screen, enable Open as Web App if offered, and tap Add.'
      : 'Open your browser menu and select Install app or Add to Home Screen. The web version also works without installation.';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open','');
  });
  dialog.querySelector('[data-close-install]').addEventListener('click', () => {
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./service-worker.js', {scope:'./'}).catch(error => console.warn('Catalogue service worker:', error));
  }
})();
