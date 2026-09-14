(() => {
  const EXTRA_ITEMS = [
    { icon: '🧀', title: 'Extra Cheese', telugu: 'ఎక్స్‌ట్రా చీజ్', note: 'On any pizza size', price: '₹30' },
    { icon: '🌶️', title: 'Extra Hot & Spice', telugu: 'ఎక్స్‌ట్రా హాట్ & స్పైస్', note: 'Add extra heat to your pizza', price: '₹20' },
    { icon: '🍕', title: 'Cheese Burst', telugu: 'చీజ్ బర్స్ట్', note: 'Add a rich cheese-filled base', price: '₹80' },
  ];

  const getLang = () => document.documentElement.lang === 'te' ? 'te' : 'en';

  function createWidget() {
    if (document.querySelector('.pizza-extras-widget')) return;

    const root = document.createElement('div');
    root.className = 'pizza-extras-widget';
    root.innerHTML = `
      <button class="pizza-extras-fab" type="button" aria-label="Pizza extras">
        <span class="pizza-extras-fab-icon" aria-hidden="true">🍕</span>
        <span class="pizza-extras-fab-copy">
          <strong data-en="Pizza Extras" data-te="పిజ్జా ఎక్స్‌ట్రాస్">Pizza Extras</strong>
          <small data-en="Tap to customise" data-te="కస్టమైజ్ చేయండి">Tap to customise</small>
        </span>
        <span class="pizza-extras-fab-plus" aria-hidden="true">+</span>
      </button>
      <section class="pizza-extras-popover" aria-label="Pizza extras" aria-hidden="true">
        <div class="pizza-extras-popover-head">
          <div>
            <span class="pizza-extras-kicker" data-en="MAKE IT YOURS" data-te="మీకు నచ్చినట్టు">MAKE IT YOURS</span>
            <h3 data-en="Pizza add-ons" data-te="పిజ్జా యాడ్-ఆన్స్">Pizza add-ons</h3>
          </div>
          <button class="pizza-extras-close" type="button" aria-label="Close">×</button>
        </div>
        <p class="pizza-extras-subtitle" data-en="Small extras, big flavour ✨" data-te="చిన్న యాడ్-ఆన్స్, పెద్ద ఫ్లేవర్ ✨">Small extras, big flavour ✨</p>
        <div class="pizza-extras-list"></div>
      </section>
    `;

    document.body.appendChild(root);
    const fab = root.querySelector('.pizza-extras-fab');
    const popover = root.querySelector('.pizza-extras-popover');
    const close = root.querySelector('.pizza-extras-close');
    const list = root.querySelector('.pizza-extras-list');

    const render = () => {
      const lang = getLang();
      root.querySelectorAll('[data-en][data-te]').forEach((el) => {
        el.textContent = el.dataset[lang] || el.dataset.en || '';
      });
      list.innerHTML = EXTRA_ITEMS.map((item) => `
        <div class="pizza-extra-row">
          <span class="pizza-extra-icon" aria-hidden="true">${item.icon}</span>
          <div class="pizza-extra-info">
            <strong>${lang === 'te' ? item.telugu : item.title}</strong>
            <span>${item.note}</span>
          </div>
          <b>${item.price}</b>
        </div>
      `).join('');
    };

    const setOpen = (open) => {
      root.classList.toggle('is-open', open);
      popover.setAttribute('aria-hidden', String(!open));
      fab.setAttribute('aria-expanded', String(open));
    };

    fab.addEventListener('click', () => setOpen(!root.classList.contains('is-open')));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('click', (event) => {
      if (!root.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOpen(false);
    });

    render();
    const observer = new MutationObserver(render);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    const pizzaSection = document.getElementById('pizza');
    if (!pizzaSection) return;

    const visibilityObserver = new IntersectionObserver((entries) => {
      const visible = entries.some(entry => entry.isIntersecting);
      root.classList.toggle('is-visible', visible);
      if (!visible) setOpen(false);
    }, { threshold: 0.08, rootMargin: '-8% 0px -8% 0px' });
    visibilityObserver.observe(pizzaSection);
  }

  const boot = () => {
    if (document.body) createWidget();
    else requestAnimationFrame(boot);
  };
  boot();
})();
