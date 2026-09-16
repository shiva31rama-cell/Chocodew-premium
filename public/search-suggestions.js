(() => {
  'use strict';

  /* One search-suggestion implementation. React publishes the complete catalog. */
  const getCatalog = () => {
    const catalog = window.__CHOCODEW_SEARCH_CATALOG__;
    return Array.isArray(catalog) ? catalog : [];
  };

  const normalize = value =>
    String(value || '').toLocaleLowerCase().replace(/\s+/g, ' ').trim();

  const getInput = () =>
    document.querySelector('.hero-search input') ||
    document.querySelector('input[type="search"]');

  const loadStyles = () => {
    if (document.querySelector('link[data-chocodew-search-styles]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/search-suggestions.css';
    link.dataset.chocodewSearchStyles = 'true';
    document.head.appendChild(link);
  };

  const getLiveCard = item => {
    if (!item) return null;
    const section = item.categoryId ? document.getElementById(item.categoryId) : null;
    const cards = section
      ? [...section.querySelectorAll('.card')]
      : [...document.querySelectorAll('main .menu-section .card')];
    const wanted = normalize(item.name);
    return cards.find(card => {
      const name = card.querySelector('.card-info h3')?.textContent ||
        card.querySelector('h3')?.textContent || '';
      return normalize(name) === wanted;
    }) || null;
  };

  const score = (item, query) => {
    const name = normalize(item.name);
    const category = normalize(item.categoryName);
    const aliases = Array.isArray(item.aliases) ? item.aliases : [];
    if (name === query) return 100;
    if (name.startsWith(query)) return 90;
    if (name.includes(query)) return 80;
    if (aliases.some(alias => normalize(alias) === query)) return 85;
    if (aliases.some(alias => normalize(alias).startsWith(query))) return 75;
    if (aliases.some(alias => normalize(alias).includes(query))) return 70;
    if (category === query) return 65;
    if (category.startsWith(query)) return 60;
    if (category.includes(query)) return 50;
    return 0;
  };

  const findResults = query =>
    getCatalog()
      .map(item => ({ item, score: score(item, query) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score || String(a.item.name).localeCompare(String(b.item.name)))
      .slice(0, 8)
      .map(entry => entry.item);

  const setup = () => {
    const input = getInput();
    if (!input) return false;
    if (input.dataset.searchSuggestionsReady === 'true') return true;

    loadStyles();
    input.dataset.searchSuggestionsReady = 'true';
    input.setAttribute('autocomplete', 'off');

    const container = input.closest('.hero-search') || input.parentElement;
    if (!container) return false;

    const panel = document.createElement('div');
    panel.className = 'search-suggestions';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', 'Menu search suggestions');
    panel.hidden = true;
    container.appendChild(panel);

    const close = () => {
      panel.hidden = true;
      panel.innerHTML = '';
    };

    const open = query => {
      const results = findResults(query);
      panel.innerHTML = '';

      if (!results.length) {
        const empty = document.createElement('div');
        empty.className = 'search-suggestions-empty';
        empty.textContent = 'No matching dishes found';
        panel.appendChild(empty);
        panel.hidden = false;
        return;
      }

      results.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-suggestion';
        button.setAttribute('role', 'option');

        if (item.image) {
          const image = document.createElement('img');
          image.className = 'search-suggestion-image';
          image.src = item.image;
          image.alt = '';
          image.loading = 'lazy';
          button.appendChild(image);
        }

        const content = document.createElement('span');
        content.className = 'search-suggestion-content';
        const name = document.createElement('span');
        name.className = 'search-suggestion-name';
        name.textContent = item.name;
        content.appendChild(name);

        if (item.categoryName) {
          const category = document.createElement('span');
          category.className = 'search-suggestion-category';
          category.textContent = item.categoryName;
          content.appendChild(category);
        }
        button.appendChild(content);

        if (item.price) {
          const price = document.createElement('span');
          price.className = 'search-suggestion-price';
          price.textContent = item.price;
          button.appendChild(price);
        }

        const arrow = document.createElement('span');
        arrow.className = 'search-suggestion-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '›';
        button.appendChild(arrow);

        button.addEventListener('click', () => {
          const card = getLiveCard(item);
          close();
          if (!card) return;
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('search-selected-card');
          window.setTimeout(() => card.classList.remove('search-selected-card'), 1200);
        });
        panel.appendChild(button);
      });

      panel.hidden = false;
    };

    input.addEventListener('input', () => {
      const query = normalize(input.value);
      if (!query) close();
      else open(query);
    });

    input.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });

    document.addEventListener('click', event => {
      if (!container.contains(event.target)) close();
    }, true);

    return true;
  };

  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (setup() || attempts >= 40) window.clearInterval(timer);
  }, 250);
})();
