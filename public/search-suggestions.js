(() => {
  const CATEGORY_ICONS = {
    appetizers: '🍟', salads: '🥗', omlet: '🍳', maggi: '🍜',
    'fried-chicken': '🍗', 'white-pasta': '🍝', 'red-pasta': '🍝', burger: '🍔',
    sandwich: '🥪', subs: '🥖', wraps: '🌯', pizza: '🍕', 'fruit-juices': '🍹',
    'ice-creams': '🍨', desserts: '🍰', mocktails: '🥤', beverages: '☕', 'stone-base': '🍫'
  };

  const normalize = value => String(value || '').toLowerCase().trim().replace(/\s+/g, ' ');
  const escapeHtml = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch]));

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

  function rank(item, q) {
    const name = normalize(item.name);
    const category = normalize(item.categoryName);
    if (name === q) return 100;
    if (name.startsWith(q)) return 90;
    if (name.includes(q)) return 75;
    if (category === q) return 65;
    if (category.includes(q)) return 55;
    return 0;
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

      const matches = getItems()
        .map(item => ({ ...item, score: rank(item, q) }))
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
        .slice(0, 8);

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
          <span class="suggestion-icon" aria-hidden="true">${CATEGORY_ICONS[item.categoryId] || '🍽️'}</span>
          <span class="suggestion-photo">${item.image ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy">` : ''}</span>
          <span class="suggestion-copy"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.categoryName)}</small></span>
          <span class="suggestion-price">${escapeHtml(item.price)}</span>
          <span class="suggestion-arrow" aria-hidden="true">›</span>
        `;
        button.addEventListener('click', () => {
          input.value = item.name;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          panel.classList.remove('visible');
          item.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => {
            const clickable = item.card.querySelector('.card-image, .card-info');
            clickable?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }, 300);
        });
        panel.appendChild(button);
      });
      panel.classList.add('visible');
    };

    input.addEventListener('input', render);
    input.addEventListener('focus', () => { if (input.value.trim()) render(); });
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape') panel.classList.remove('visible');
    });
    document.addEventListener('click', event => {
      if (!search.contains(event.target)) panel.classList.remove('visible');
    });
    return true;
  }

  const observer = new MutationObserver(() => install());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  install();
})();
