(() => {
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3l9 7.8v9.2a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4v16H5zM15 4h4v16h-4zM10 7h4v2h-4zM10 15h4v2h-4z"/></svg>',
    order: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h14l-1.2 7.5a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.5L5 4H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5-8.8 10.3-8.8 10.3S3.2 13.7 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
  };

  const LABELS = {
    en: { home: 'Home', menu: 'Menu', order: 'My Order', favourites: 'Favourites', more: 'More' },
    te: { home: 'హోమ్', menu: 'మెనూ', order: 'నా ఆర్డర్', favourites: 'ఇష్టాలు', more: 'మరిన్ని' }
  };

  function createNav() {
    if (document.querySelector('.mobile-bottom-nav')) return;
    const nav = document.createElement('nav');
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile navigation');
    nav.innerHTML = `
      <button type="button" data-nav="home">${ICONS.home}<span></span></button>
      <button type="button" data-nav="menu">${ICONS.menu}<span></span></button>
      <button type="button" data-nav="order" class="nav-order">${ICONS.order}<b class="nav-order-badge" hidden>0</b><span></span></button>
      <button type="button" data-nav="favourites">${ICONS.heart}<span></span></button>
      <button type="button" data-nav="more">${ICONS.more}<span></span></button>
    `;
    document.body.appendChild(nav);

    nav.addEventListener('click', event => {
      const button = event.target.closest('button[data-nav]');
      if (!button) return;
      const action = button.dataset.nav;
      if (action === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
      if (action === 'menu') document.querySelector('main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (action === 'more') document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (action === 'order') document.querySelector('.cart-pill')?.click();
      if (action === 'favourites') {
        const favourite = document.querySelector('.like.liked');
        if (favourite) favourite.closest('.card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        else document.querySelector('.menu-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      updateActive(action);
    });

    const observer = new MutationObserver(() => updateNavText());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    observer.observe(document.body, { childList: true, subtree: true });
    updateNavText();
    updateBadge();
    setInterval(updateBadge, 500);
  }

  function updateNavText() {
    const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
    document.querySelectorAll('.mobile-bottom-nav [data-nav]').forEach(button => {
      const key = button.dataset.nav;
      const span = button.querySelector('span');
      if (span) span.textContent = LABELS[lang][key];
    });
  }

  function updateBadge() {
    const badge = document.querySelector('.nav-order-badge');
    const cartButton = document.querySelector('.cart-pill');
    if (!badge || !cartButton) return;
    const count = cartButton.querySelector('b')?.textContent?.trim() || '0';
    badge.textContent = count;
    badge.hidden = count === '0';
  }

  function updateActive(action) {
    document.querySelectorAll('.mobile-bottom-nav [data-nav]').forEach(button => button.classList.toggle('active', button.dataset.nav === action));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createNav);
  else createNav();
})();
