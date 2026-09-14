(() => {
  const CATEGORY_ICONS = {
    appetizers: '🍟',
    salads: '🥗',
    omlet: '🍳',
    maggi: '🍜',
    'fried-chicken': '🍗',
    'white-pasta': '🍝',
    'red-pasta': '🍝',
    burger: '🍔',
    sandwich: '🥪',
    subs: '🥖',
    wraps: '🌯',
    pizza: '🍕',
    'fruit-juices': '🍹',
    'ice-creams': '🍨',
    desserts: '🍰',
    mocktails: '🥤',
    beverages: '☕',
    'stone-base': '🍫'
  };

  const normalize = value => String(value || '').toLowerCase().trim();

  function getItems() {
    return [...document.querySelectorAll('.menu-section')].flatMap(section => {
      const categoryId = section.id || '';
      const categoryName = section.querySelector('.section-head h2')?.textContent?.trim() || '';
      return [...section.querySelectorAll('.card')].map(card => {
        const name = card.querySelector('.card-info h3')?.textContent?.trim() || '';
        const price = card.querySelector('.price strong')?.textContent?.trim() || '';
        const image = card.querySelector('.card-image img')?.getAttribute('src') || '';
        return { card, name, price, image, categoryId, categoryName };
      }).filter(item => item.name);
    });
  }

  function install() {
    const search = document.querySelector('.hero-search');
    const input = search?.querySelector('input');
    if (!search || !input || search.dataset.suggestionsReady) return false;
    search.dataset.suggestionsReady = 'true';

    const panel = document.createElement('div');
    panel.className = 'search-suggestions';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', 'Menu search suggestions');
    search.appendChild(panel);

    const render = () => {
      const q = normalize(input.value);
      if (!q) {
        panel.classList.remove('visible');
        panel.innerHTML = '';
        return;
      }

      const items = getItems();
      const matches = items.filter(item => normalize(item.name).includes(q) || normalize(item.categoryName).includes(q)).slice(0, 8);

      panel.innerHTML = '';
      if (!matches.length) {
        panel.innerHTML = `<div class="search-empty"><span>⌕</span><div><strong>No matching dish</strong><small>Try pizza, burger, pasta, juice or dessert</small></div></div>`;
        panel.classList.add('visible');
        return;
      }

      matches.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-suggestion';
        button.setAttribute('role', 'option');
        button.innerHTML = `
          <span class="suggestion-icon">${CATEGORY_ICONS[item.categoryId] || '🍽️'}</span>
          <span class="suggestion-photo">${item.image ? `<img src="${item.image}" alt="" loading="lazy">` : ''}</span>
          <span class="suggestion-copy"><strong>${item.name}</strong><small>${item.categoryName}</small></span>
          <span class="suggestion-price">${item.price}</span>
          <span class="suggestion-arrow">›</span>
        `;
        button.addEventListener('click', () => {
          panel.classList.remove('visible');
          input.value = item.name;
          item.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => item.card.querySelector('.card-image, .card-info')?.dispatchEvent(new MouseEvent('click', { bubbles: true })), 250);
        });
        panel.appendChild(button);
      });
      panel.classList.add('visible');
    };

    input.addEventListener('input', render);
    input.addEventListener('focus', () => { if (input.value.trim()) render(); });
    document.addEventListener('click', event => {
      if (!search.contains(event.target)) panel.classList.remove('visible');
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape') panel.classList.remove('visible');
    });
    return true;
  }

  const observer = new MutationObserver(() => install());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  install();
})();
