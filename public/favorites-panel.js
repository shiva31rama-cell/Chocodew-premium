(() => {
  const qs = (s, root = document) => root.querySelector(s);
  const qsa = (s, root = document) => [...root.querySelectorAll(s)];
  const lang = () => document.documentElement.lang === 'te' ? 'te' : 'en';

  function labels() {
    return lang() === 'te'
      ? { title:'నా ఇష్టాలు', eyebrow:'మీకు నచ్చినవి', empty:'ఇంకా ఇష్టమైన డిష్‌లు లేవు', emptyCopy:'హార్ట్ గుర్తును నొక్కితే మీకు నచ్చిన డిష్‌లు ఇక్కడ కనిపిస్తాయి.', explore:'మెనూ చూడండి', picks:'మీ కోసం మా ఎంపికలు', add:'ఆర్డర్‌కి యాడ్', close:'మూసివేయండి', remove:'ఇష్టం నుంచి తొలగించండి' }
      : { title:'My Favourites', eyebrow:'Your saved picks', empty:'No favourites yet', emptyCopy:'Tap the heart on any dish and your favourites will appear here.', explore:'Explore the menu', picks:'Popular picks for you', add:'Add to order', close:'Close', remove:'Remove from favourites' };
  }

  function getCards() { return qsa('.menu-section .card'); }

  function makeItem(card, original, l, isFavourite) {
    const clone = card.cloneNode(true);
    clone.classList.remove('featured');
    clone.removeAttribute('tabindex');
    clone.removeAttribute('role');
    clone.style.cursor = 'default';

    const imageWrap = qs('.card-image', clone);
    const like = qs('.like', clone);
    if (like) like.remove();

    if (imageWrap && original && isFavourite) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'favourite-remove';
      remove.setAttribute('aria-label', l.remove);
      remove.setAttribute('title', l.remove);
      remove.innerHTML = '<span aria-hidden="true">×</span>';
      remove.addEventListener('click', e => {
        e.stopPropagation();
        const originalLike = qs('.like', original);
        originalLike?.click();
        clone.remove();
        window.dispatchEvent(new CustomEvent('chocodew:favourite-changed'));
      });
      imageWrap.appendChild(remove);
    }

    const add = qs('.add', clone);
    if (add) {
      add.textContent = '';
      add.innerHTML = `<span aria-hidden="true">+</span>${l.add}`;
      add.addEventListener('click', e => { e.stopPropagation(); qs('.add', original)?.click(); });
    }
    clone.addEventListener('click', () => qs('.card-copy', original)?.scrollIntoView({ behavior:'smooth', block:'center' }));
    return clone;
  }

  function prepareMenuForFavourites() {
    // Keep the hidden React category rail as the single source of truth.
    // Selecting All makes every category mount before favourites are collected.
    const allButton = qs('.sticky-nav [data-category-id="all"]');
    if (allButton && !allButton.classList.contains('active')) allButton.click();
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
    prepareMenuForFavourites();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!panel.isConnected) return;
      render(panel);
      requestAnimationFrame(() => panel.classList.add('open'));
    }));
  }

  function closePanel() {
    const panel = qs('.favourites-panel');
    if (!panel) return;
    panel.classList.remove('open');
    setTimeout(() => panel.remove(), 220);
  }

  function render(panel) {
    const l = labels();
    const all = getCards();
    const favourites = all.filter(card => qs('.like', card)?.classList.contains('liked'));
    const selected = favourites.length ? favourites : all.slice(0, 3);

    panel.innerHTML = `
      <div class="favourites-backdrop"></div>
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
    selected.forEach(card => grid.appendChild(makeItem(card, card, l, favourites.includes(card))));
    qs('.favourites-close', panel)?.addEventListener('click', closePanel);
    qs('.favourites-backdrop', panel)?.addEventListener('click', closePanel);
    qs('.favourites-explore', panel)?.addEventListener('click', () => { closePanel(); document.querySelector('main')?.scrollIntoView({ behavior:'smooth', block:'start' }); });
  }

  window.addEventListener('chocodew:open-favourites', openPanel);
  window.addEventListener('chocodew:favourite-changed', () => {
    const panel = qs('.favourites-panel.open');
    if (panel) render(panel);
  });
  window.addEventListener('pageshow', () => { if (qs('.favourites-panel.open')) render(qs('.favourites-panel')); });
})();
