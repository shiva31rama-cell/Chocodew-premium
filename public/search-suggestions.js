(() => {
  /*
   * Chocodew Premium - Live Search Suggestions
   *
   * Responsibilities:
   * 1. Show suggestions immediately while typing.
   * 2. Search the complete menu catalog.
   * 3. Continue working after category changes.
   * 4. Continue working after language changes.
   * 5. Open the correct live menu card.
   * 6. Never interfere with category scrolling.
   */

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

  const normalize = (value) => {
    return String(value || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ');
  };

  const escapeHtml = (value) => {
    return String(value || '').replace(
      /[&<>"']/g,
      character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[character])
    );
  };

  /*
   * Local fallback catalog.
   *
   * React will provide the complete catalog through
   * window.__CHOCODEW_SEARCH_CATALOG__.
   */
  const localCatalog = new Map();

  const getGlobalCatalog = () => {
    const source =
      window.__CHOCODEW_SEARCH_CATALOG__;

    if (!Array.isArray(source)) {
      return [];
    }

    return source;
  };

  /*
   * Collect currently visible cards.
   *
   * This is only a fallback.
   */
  const collectVisibleItems = () => {
    document.querySelectorAll('.menu-section').forEach(section => {
      const categoryId = section.id || '';

      const categoryName =
        section
          .querySelector('.section-head h2')
          ?.textContent
          ?.trim() || '';

      section.querySelectorAll('.card').forEach(card => {
        const name =
          card
            .querySelector('.card-info h3')
            ?.textContent
            ?.trim() || '';

        if (!name) {
          return;
        }

        const key =
          `${categoryId}:${normalize(name)}`;

        localCatalog.set(key, {
          name,
          price:
            card
              .querySelector('.price strong')
              ?.textContent
              ?.trim() || '',
          image:
            card
              .querySelector('.card-image img')
              ?.currentSrc ||
            card
              .querySelector('.card-image img')
              ?.getAttribute('src') ||
            '',
          categoryId,
          categoryName
        });
      });
    });
  };

  /*
   * Always prefer the complete React catalog.
   * If it isn't available yet, use visible cards.
   */
  const getCatalog = () => {
    const globalCatalog = getGlobalCatalog();

    if (globalCatalog.length) {
      return globalCatalog;
    }

    collectVisibleItems();

    return [...localCatalog.values()];
  };

  /*
   * Find the currently rendered card.
   */
  const getLiveCard = (item) => {
    if (!item?.categoryId) {
      return null;
    }

    const section =
      document.getElementById(item.categoryId);

    if (section) {
      const matchingCard =
        [...section.querySelectorAll('.card')]
          .find(card => {
            const name =
              card
                .querySelector('.card-info h3')
                ?.textContent || '';

            return normalize(name) === normalize(item.name);
          });

      if (matchingCard) {
        return matchingCard;
      }
    }

    return [
      ...document.querySelectorAll('.card')
    ].find(card => {
      const name =
        card
          .querySelector('.card-info h3')
          ?.textContent || '';

      return normalize(name) === normalize(item.name);
    }) || null;
  };

  /*
   * Search ranking.
   */
  const rank = (item, query) => {
    const name = normalize(item.name);
    const category = normalize(item.categoryName);

    if (name === query) {
      return 100;
    }

    if (name.startsWith(query)) {
      return 90;
    }

    if (name.includes(query)) {
      return 80;
    }

    if (category === query) {
      return 70;
    }

    if (category.startsWith(query)) {
      return 60;
    }

    if (category.includes(query)) {
      return 50;
    }

    /*
     * Also search alternate/transliterated names
     * if React provides them.
     */
    const aliases = Array.isArray(item.aliases)
      ? item.aliases
      : [];

    if (
      aliases.some(alias =>
        normalize(alias).includes(query)
      )
    ) {
      return 75;
    }

    return 0;
  };

  const install = () => {
    const search =
      document.querySelector('.hero-search');

    const input =
      search?.querySelector('input');

    if (!search || !input) {
      return false;
    }

    /*
     * Prevent duplicate installations.
     */
    if (search.dataset.suggestionsReady === 'true') {
      return true;
    }

    search.dataset.suggestionsReady = 'true';

    /*
     * Create the suggestion panel once.
     */
    const panel =
      document.createElement('div');

    panel.className =
      'search-suggestions';

    panel.setAttribute(
      'role',
      'listbox'
    );

    panel.setAttribute(
      'aria-label',
      'Menu search suggestions'
    );

    search.appendChild(panel);

    /*
     * Render current query.
     */
    const render = () => {
      const query = normalize(input.value);

      /*
       * Empty search = hide panel.
       */
      if (!query) {
        panel.classList.remove('visible');
        panel.innerHTML = '';
        return;
      }

      const catalog = getCatalog();

      const matches = catalog
        .map(item => ({
          ...item,
          score: rank(item, query)
        }))
        .filter(item => item.score > 0)
        .sort(
          (a, b) =>
            b.score - a.score ||
            a.name.localeCompare(b.name)
        )
        .slice(0, 8);

      panel.innerHTML = '';

      /*
       * Nothing found.
       */
      if (!matches.length) {
        panel.innerHTML = `
          <div class="search-empty">
            <span>⌕</span>
            <div>
              <strong>No matching dish</strong>
              <small>
                Try fish, burger, pizza, pasta or dessert
              </small>
            </div>
          </div>
        `;

        panel.classList.add('visible');

        return;
      }

      /*
       * Create every suggestion.
       */
      matches.forEach(item => {
        const button =
          document.createElement('button');

        button.type = 'button';

        button.className =
          'search-suggestion';

        button.setAttribute(
          'role',
          'option'
        );

        button.innerHTML = `
          <span
            class="suggestion-icon"
            aria-hidden="true"
          >
            ${CATEGORY_ICONS[item.categoryId] || '🍽️'}
          </span>

          <span class="suggestion-photo">
            ${
              item.image
                ? `<img
                    src="${escapeHtml(item.image)}"
                    alt=""
                    loading="lazy"
                  >`
                : ''
            }
          </span>

          <span class="suggestion-copy">
            <strong>
              ${escapeHtml(item.name)}
            </strong>

            <small>
              ${escapeHtml(item.categoryName)}
            </small>
          </span>

          <span class="suggestion-price">
            ${escapeHtml(item.price)}
          </span>

          <span
            class="suggestion-arrow"
            aria-hidden="true"
          >
            ›
          </span>
        `;

        /*
         * Suggestion click.
         *
         * This is an explicit user action.
         * It may move the page to the item.
         *
         * It does NOT use smooth scrolling.
         */
        button.addEventListener('click', () => {
          /*
           * Hide suggestions immediately.
           */
          panel.classList.remove('visible');

          /*
           * Find the current card.
           */
          let card = getLiveCard(item);

          /*
           * If the category is currently filtered out,
           * ask React to show that category.
           */
          if (!card && item.categoryId) {
            const categoryButton =
              [...document.querySelectorAll(
                '.sticky-nav .chips button'
              )].find(button =>
                button.dataset.categoryId ===
                item.categoryId
              );

            if (categoryButton) {
              categoryButton.click();
            }

            /*
             * React needs one frame to render the category.
             */
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                openCard(item);
              });
            });

            return;
          }

          openCard(item);
        });

        panel.appendChild(button);
      });

      panel.classList.add('visible');
    };

    /*
     * Open a menu card.
     */
    const openCard = (item) => {
      const card = getLiveCard(item);

      if (!card) {
        return;
      }

      /*
       * Keep the search value synchronized.
       */
      input.value = item.name;

      /*
       * Notify React.
       */
      input.dispatchEvent(
        new Event('input', {
          bubbles: true
        })
      );

      /*
       * Explicit user action:
       * move directly to the card.
       */
      const cardTop =
        card.getBoundingClientRect().top +
        window.scrollY;

      const nav =
        document.querySelector('.sticky-nav');

      const navHeight =
        nav?.getBoundingClientRect().height || 0;

      window.scrollTo({
        top: Math.max(
          0,
          cardTop - navHeight - 18
        ),
        behavior: 'auto'
      });

      /*
       * Open the same interaction the user gets
       * when clicking the card.
       */
      window.setTimeout(() => {
        const clickable =
          card.querySelector(
            '.card-image, .card-info'
          );

        if (clickable) {
          clickable.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true
            })
          );
        }
      }, 0);
    };

    /*
     * Live typing.
     */
    input.addEventListener(
      'input',
      render
    );

    /*
     * Re-render when search receives focus.
     */
    input.addEventListener(
      'focus',
      () => {
        if (input.value.trim()) {
          render();
        }
      }
    );

    /*
     * Escape closes suggestions.
     */
    input.addEventListener(
      'keydown',
      event => {
        if (event.key === 'Escape') {
          panel.classList.remove('visible');
        }
      }
    );

    /*
     * Clicking outside closes the panel.
     */
    document.addEventListener(
      'click',
      event => {
        const target = event.target;

        if (
          target instanceof Node &&
          !search.contains(target)
        ) {
          panel.classList.remove('visible');
        }
      }
    );

    return true;
  };

  /*
   * React can re-render menu sections when:
   * - category changes
   * - language changes
   * - search changes
   *
   * We therefore use a small debounced observer.
   *
   * IMPORTANT:
   * We do NOT continuously call install/render.
   */
  let refreshTimer = 0;

  const scheduleRefresh = () => {
    window.clearTimeout(refreshTimer);

    refreshTimer = window.setTimeout(() => {
      collectVisibleItems();

      /*
       * If the search bar was replaced, install again.
       */
      const search =
        document.querySelector('.hero-search');

      if (
        search &&
        search.dataset.suggestionsReady !== 'true'
      ) {
        install();
      }

      /*
       * If the user is currently typing,
       * refresh the suggestions against the
       * newest catalog.
       */
      const input =
        search?.querySelector('input');

      if (
        input &&
        input.value.trim()
      ) {
        input.dispatchEvent(
          new Event('input', {
            bubbles: true
          })
        );
      }
    }, 80);
  };

  /*
   * Watch only the application root.
   * This avoids an expensive document-wide observer.
   */
  const root =
    document.getElementById('root');

  if (root) {
    const observer =
      new MutationObserver(scheduleRefresh);

    observer.observe(root, {
      childList: true,
      subtree: true
    });
  }

  /*
   * Initial startup.
   */
  collectVisibleItems();
  install();
})();
