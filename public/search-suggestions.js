(() => {
  'use strict';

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
    input.setAttribute('aria-autocomplete', 'list');

    const container = input.closest('.hero-search') || input.parentElement;
    if (!container) return false;

    const panel = document.createElement('div');
    panel.className = 'search-suggestions';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', 'Menu search suggestions');
    panel.hidden = true;
    container.appendChild(panel);

    let results = [];
    let activeIndex = -1;

    const close = ({ restoreInput = false } = {}) => {
      panel.hidden = true;
      panel.innerHTML = '';
      results = [];
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
      if (restoreInput) input.focus();
    };

    const scrollToResult = index => {
      const item = results[index];
      if (!item) return;
      const card = getLiveCard(item);
      close();
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('search-selected-card');
      window.setTimeout(() => card.classList.remove('search-selected-card'), 1200);
    };

    const setActive = index => {
      const buttons = [...panel.querySelectorAll('.search-suggestion')];
      activeIndex = Math.max(-1, Math.min(index, buttons.length - 1));

      buttons.forEach((button, buttonIndex) => {
        const active = buttonIndex === activeIndex;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });

      if (activeIndex >= 0) {
        const activeButton = buttons[activeIndex];
        if (activeButton.id) input.setAttribute('aria-activedescendant', activeButton.id);
        activeButton.scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    };

    const open = query => {
      results = findResults(query);
      panel.innerHTML = '';
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');

      if (!results.length) {
        const empty = document.createElement('div');
        empty.className = 'search-suggestions-empty';
        empty.textContent = 'No matching dishes found';
        panel.appendChild(empty);
        panel.hidden = false;
        input.removeAttribute('aria-activedescendant');
        return;
      }

      results.forEach((item, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-suggestion';
        button.id = `chocodew-search-option-${index}`;
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', 'false');

        if (item.image) {
          const image = document.createElement('img');
          image.className = 'search-suggestion-image';
          image.src = item.image;
          image.alt = '';
          image.loading = 'lazy';
          image.addEventListener('error', () => image.remove(), { once: true });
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

        button.addEventListener('mouseenter', () => setActive(index));
        button.addEventListener('click', () => scrollToResult(index));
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
      if (event.key === 'Escape') {
        if (!panel.hidden) {
          event.preventDefault();
          close({ restoreInput: true });
        }
        return;
      }

      if (panel.hidden || !results.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive(activeIndex + 1 >= results.length ? 0 : activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive(activeIndex - 1 < 0 ? results.length - 1 : activeIndex - 1);
      } else if (event.key === 'Enter' && activeIndex >= 0) {
        event.preventDefault();
        scrollToResult(activeIndex);
      } else if (event.key === 'Tab') {
        close();
      }
    });

    input.addEventListener('focus', () => {
      const query = normalize(input.value);
      if (query && panel.hidden) open(query);
    });

    document.addEventListener('click', event => {
      if (!container.contains(event.target)) close();
    }, true);

    window.addEventListener('chocodew:search-catalog-updated', () => {
      const query = normalize(input.value);
      if (query && !panel.hidden) open(query);
    });

    return true;
  };

  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (setup() || attempts >= 40) window.clearInterval(timer);
  }, 250);
})();
