(() => {
  const qs = (s, root = document) => root.querySelector(s);
  const qsa = (s, root = document) => [...root.querySelectorAll(s)];

  function readFavouriteIds() {
    try { return JSON.parse(localStorage.getItem('chocodew-favourites') || '[]'); } catch { return []; }
  }

  function lang() { return document.documentElement.lang === 'te' ? 'te' : 'en'; }

  function labels() {
    return lang() === 'te'
      ? { title:'నా ఇష్టాలు', eyebrow:'మీకు నచ్చినవి', empty:'ఇంకా ఇష్టమైన డిష్‌లు లేవు', emptyCopy:'హార్ట్ గుర్తును నొక్కితే మీకు నచ్చిన డిష్‌లు ఇక్కడ కనిపిస్తాయి.', explore:'మెనూ చూడండి', picks:'మీ కోసం మా ఎంపికలు', add:'ఆర్డర్‌కి యాడ్', close:'మూసివేయండి' }
      : { title:'My Favourites', eyebrow:'Your saved picks', empty:'No favourites yet', emptyCopy:'Tap the heart on any dish and your favourites will appear here.', explore:'Explore the menu', picks:'Popular picks for you', add:'Add to order', close:'Close' };
  }

  function getCards() {
    return qsa('.menu-section .card');
  }

  function makeItem(card, original, l) {
    const clone = card.cloneNode(true);
    clone.classList.remove('featured');
    clone.removeAttribute('tabindex');
    clone.removeAttribute('role');
    clone.style.cursor = 'default';
    const like = qs('.like', clone); if (like) like.remove();
    const add = qs('.add', clone);
    if (add) {
      add.textContent = '';
      add.innerHTML = `<span aria-hidden="true">+</span>${l.add}`;
      add.addEventListener('click', e => { e.stopPropagation(); qs('.add', original)?.click(); });
    }
    clone.addEventListener('click', () => qs('.card-copy', original)?.scrollIntoView({ behavior:'smooth', block:'center' }));
    return clone;
  }

  function openPanel() {
    let panel = qs('.favourites-panel');
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'favourites-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      document.body.appendChild(panel);
    }
    render(panel);
    requestAnimationFrame(() => panel.classList.add('open'));
  }

  function closePanel() {
    const panel = qs('.favourites-panel');
    if (!panel) return;
    panel.classList.remove('open');
    setTimeout(() => panel.remove(), 220);
  }

  function render(panel) {
    const l = labels();
    const ids = readFavouriteIds();
    const all = getCards();
    const favourites = all.filter(card => {
      const button = qs('.like', card);
      return button?.classList.contains('liked') || ids.some(id => button?.getAttribute('aria-label')?.includes(id));
    });
    const selected = favourites.length ? favourites : all.slice(0, 3);

    panel.innerHTML = `
      <div class="favourites-backdrop" data-close="true"></div>
      <div class="favourites-sheet">
        <header class="favourites-head">
          <div><span>${l.eyebrow}</span><h2>${l.title}</h2></div>
          <button class="favourites-close" type="button" aria-label="${l.close}">×</button>
        </header>
        ${favourites.length ? '' : `<div class="favourites-empty"><div class="favourites-empty-icon">♡</div><h3>${l.empty}</h3><p>${l.emptyCopy}</p><button class="favourites-explore" type="button">${l.explore}</button></div>`}
        <div class="favourites-section-title">${favourites.length ? '' : l.picks}</div>
        <div class="favourites-grid"></div>
      </div>`;

    const grid = qs('.favourites-grid', panel);
    selected.forEach(card => grid.appendChild(makeItem(card, card, l)));
    qs('.favourites-close', panel)?.addEventListener('click', closePanel);
    qs('.favourites-backdrop', panel)?.addEventListener('click', closePanel);
    qs('.favourites-explore', panel)?.addEventListener('click', () => { closePanel(); document.querySelector('main')?.scrollIntoView({ behavior:'smooth', block:'start' }); });
  }

  window.addEventListener('chocodew:open-favourites', openPanel);
  window.addEventListener('storage', event => { if (event.key === 'chocodew-favourites' && qs('.favourites-panel.open')) render(qs('.favourites-panel')); });
  window.addEventListener('pageshow', () => { if (qs('.favourites-panel.open')) render(qs('.favourites-panel')); });
})();
