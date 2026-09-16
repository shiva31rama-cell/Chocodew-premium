(() => {
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3l9 7.8v9.2a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4v16H5zM15 4h4v16h-4zM10 7h4v2h-4zM10 15h4v2h-4z"/></svg>',
    order: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h14l-1.2 7.5a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.5L5 4H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5-8.8 10.3-8.8 10.3S3.2 13.7 3.2 8.7a4.7 4.7 0 0 1 8.8-2.6 4.7 4.7 0 0 1 8.8 2.6Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
  };

  const LABELS = {
    en: { home: 'Home', menu: 'Menu', order: 'My Order', favourites: 'Favourites', more: 'More' },
    te: { home: 'హోమ్', menu: 'మెనూ', order: 'నా ఆర్డర్', favourites: 'ఇష్టాలు', more: 'మరిన్ని' }
  };
  const ACTIONS = ['home', 'menu', 'order', 'favourites', 'more'];

  let manualActiveUntil = 0;
  let sectionObserver = null;
  let observedSections = new Set();
  let storagePatched = false;

  function createNav() {
    if (document.querySelector('.mobile-bottom-nav')) {
      setupSectionObserver();
      return;
    }

    const nav = document.createElement('nav');
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile navigation');
    nav.innerHTML = ACTIONS.map(action => {
      const icon = action === 'home'
        ? ICONS.home
        : action === 'menu'
          ? ICONS.menu
          : action === 'order'
            ? ICONS.order
            : action === 'favourites'
              ? ICONS.heart
              : ICONS.more;
      const label = LABELS.en[action];
      return `<button type="button" data-nav="${action}" class="${action === 'order' ? 'nav-order' : ''}" aria-label="${label}">${action === 'order' ? '<b class="nav-order-badge" hidden>0</b>' : ''}<span class="nav-icon">${icon}</span><span class="nav-label">${label}</span></button>`;
    }).join('');
    document.body.appendChild(nav);

    nav.addEventListener('click', event => {
      const button = event.target.closest('button[data-nav]');
      if (!button) return;
      const action = button.dataset.nav;
      if (!action) return;

      manualActiveUntil = Date.now() + 900;
      setActive(action);

      if (action === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
      if (action === 'menu') document.querySelector('main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (action === 'more') document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (action === 'order') window.dispatchEvent(new CustomEvent('chocodew:open-order'));
      if (action === 'favourites') window.dispatchEvent(new CustomEvent('chocodew:open-favourites'));
    });

    const langObserver = new MutationObserver(updateNavText);
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    const root = document.getElementById('root');
    if (root) {
      const rootObserver = new MutationObserver(() => {
        updateBadge();
        setupSectionObserver();
      });
      rootObserver.observe(root, { childList: true, subtree: true });
    }

    window.addEventListener('storage', updateBadge);
    window.addEventListener('chocodew:cart-changed', updateBadge);

    if (!storagePatched) {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        originalSetItem.call(this, key, value);
        if (key === 'chocodew-cart') updateBadge();
      };
      storagePatched = true;
    }

    updateNavText();
    updateBadge();
    setActive('home');
    setupSectionObserver();
  }

  function updateNavText() {
    const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
    document.querySelectorAll('.mobile-bottom-nav [data-nav]').forEach(button => {
      const key = button.dataset.nav;
      const label = button.querySelector('.nav-label');
      if (!key || !LABELS[lang][key]) return;
      if (label) label.textContent = LABELS[lang][key];
      button.setAttribute('aria-label', LABELS[lang][key]);
    });
  }

  function updateBadge() {
    const badge = document.querySelector('.nav-order-badge');
    if (!badge) return;
    let count = 0;
    try {
      const cart = JSON.parse(localStorage.getItem('chocodew-cart') || '[]');
      if (Array.isArray(cart)) count = cart.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
    } catch {}
    const text = String(count);
    const hidden = count === 0;
    if (badge.textContent !== text) badge.textContent = text;
    if (badge.hidden !== hidden) badge.hidden = hidden;
  }

  function setActive(action) {
    document.querySelectorAll('.mobile-bottom-nav [data-nav]').forEach(button => {
      const active = button.dataset.nav === action;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function setupSectionObserver() {
    const sections = [...document.querySelectorAll('.menu-section')];
    if (!sections.length || !('IntersectionObserver' in window)) return false;

    if (!sectionObserver) {
      sectionObserver = new IntersectionObserver(entries => {
        if (Date.now() < manualActiveUntil) return;

        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive('menu');

        const footer = document.querySelector('footer');
        if (footer && footer.getBoundingClientRect().top < window.innerHeight * .55) setActive('more');
      }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .2, .5] });
    }

    const currentSections = new Set(sections);
    observedSections.forEach(section => {
      if (!currentSections.has(section)) {
        sectionObserver.unobserve(section);
        observedSections.delete(section);
      }
    });

    sections.forEach(section => {
      if (!observedSections.has(section)) {
        sectionObserver.observe(section);
        observedSections.add(section);
      }
    });
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createNav);
  else createNav();
})();
