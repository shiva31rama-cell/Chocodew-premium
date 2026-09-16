(function () {
  "use strict";

  /*
   * Chocodew Premium search suggestions
   *
   * Compact, relevant and stable.
   *
   * Does NOT:
   * - take over the screen
   * - automatically scroll the page
   * - create full-screen overlays
   * - continuously animate
   */

  var panel = null;
  var input = null;
  var lastQuery = "";

  function getInput() {
    return (
      document.querySelector(".hero-search input") ||
      document.querySelector('input[type="search"]')
    );
  }

  function getCards() {
    return Array.prototype.slice.call(
      document.querySelectorAll("main .menu-section .card")
    );
  }

  function cleanText(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getCardData(card) {
    var nameElement =
      card.querySelector("h3") ||
      card.querySelector("h2") ||
      card.querySelector(".card-title") ||
      card.querySelector("[data-name]");

    var name = cleanText(
      nameElement
        ? nameElement.textContent
        : card.dataset.name || ""
    );

    if (!name) {
      name = cleanText(card.textContent).slice(0, 80);
    }

    var section =
      card.closest(".menu-section");

    var category = section
      ? cleanText(
          section.querySelector("h2, h3")
            ? section.querySelector("h2, h3").textContent
            : section.id
        )
      : "";

    var image =
      card.querySelector("img");

    var priceElement =
      card.querySelector(".price") ||
      card.querySelector("[class*='price']");

    var price = priceElement
      ? cleanText(priceElement.textContent)
      : "";

    return {
      card: card,
      name: name,
      category: category,
      image: image ? image.currentSrc || image.src : "",
      price: price
    };
  }

  function scoreItem(item, query) {
    var q = query.toLowerCase();

    var name = item.name.toLowerCase();
    var category = item.category.toLowerCase();

    if (name === q) {
      return 100;
    }

    if (name.indexOf(q) === 0) {
      return 85;
    }

    if (name.indexOf(q) !== -1) {
      return 70;
    }

    if (category.indexOf(q) === 0) {
      return 60;
    }

    if (category.indexOf(q) !== -1) {
      return 50;
    }

    /*
     * Search individual words.
     */
    var words = q.split(/\s+/).filter(Boolean);

    var matchedWords = 0;

    words.forEach(function (word) {
      if (
        name.indexOf(word) !== -1 ||
        category.indexOf(word) !== -1
      ) {
        matchedWords += 1;
      }
    });

    if (matchedWords > 0) {
      return 30 + matchedWords * 5;
    }

    return 0;
  }

  function findResults(query) {
    var items = getCards().map(getCardData);

    return items
      .map(function (item) {
        return {
          item: item,
          score: scoreItem(item, query)
        };
      })
      .filter(function (entry) {
        return entry.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 7)
      .map(function (entry) {
        return entry.item;
      });
  }

  function createPanel() {
    if (panel && document.body.contains(panel)) {
      return panel;
    }

    panel = document.createElement("div");

    panel.className = "search-suggestions";

    panel.setAttribute(
      "role",
      "listbox"
    );

    panel.setAttribute(
      "aria-label",
      "Menu search suggestions"
    );

    /*
     * Attach to hero search, not body.
     * This keeps it physically tied to the search field.
     */
    var container =
      input.closest(".hero-search");

    if (!container) {
      container = input.parentElement;
    }

    if (!container) {
      return null;
    }

    container.appendChild(panel);

    return panel;
  }

  function clearPanel() {
    if (!panel) {
      return;
    }

    panel.innerHTML = "";
    panel.hidden = true;
  }

  function makeSuggestion(item) {
    var button = document.createElement("button");

    button.type = "button";

    button.className = "search-suggestion";

    button.setAttribute(
      "role",
      "option"
    );

    if (item.image) {
      var image = document.createElement("img");

      image.className = "search-suggestion-image";

      image.src = item.image;

      image.alt = "";

      image.loading = "lazy";

      button.appendChild(image);
    }

    var content = document.createElement("span");

    content.className =
      "search-suggestion-content";

    var name = document.createElement("span");

    name.className =
      "search-suggestion-name";

    name.textContent = item.name;

    content.appendChild(name);

    if (item.category) {
      var category =
        document.createElement("span");

      category.className =
        "search-suggestion-category";

      category.textContent =
        item.category;

      content.appendChild(category);
    }

    button.appendChild(content);

    if (item.price) {
      var price =
        document.createElement("span");

      price.className =
        "search-suggestion-price";

      price.textContent =
        item.price;

      button.appendChild(price);
    }

    var arrow =
      document.createElement("span");

    arrow.className =
      "search-suggestion-arrow";

    arrow.setAttribute(
      "aria-hidden",
      "true"
    );

    arrow.textContent = "›";

    button.appendChild(arrow);

    button.addEventListener(
      "click",
      function () {
        /*
         * Put the selected item into the actual search box.
         */
        input.value = item.name;

        /*
         * Notify React / native listeners.
         */
        input.dispatchEvent(
          new Event("input", {
            bubbles: true
          })
        );

        input.dispatchEvent(
          new Event("change", {
            bubbles: true
          })
        );

        clearPanel();

        /*
         * Explicit user selection:
         * move directly to the card.
         */
        var card = item.card;

        if (!card) {
          return;
        }

        var nav =
          document.querySelector(".sticky-nav");

        var offset =
          nav ? nav.offsetHeight : 0;

        var target =
          window.scrollY +
          card.getBoundingClientRect().top -
          offset -
          16;

        window.scrollTo({
          top: Math.max(0, target),
          left: 0,
          behavior: "auto"
        });

        /*
         * Give the selected card a temporary visual state.
         * No animation.
         */
        card.classList.add(
          "search-selected-card"
        );

        window.setTimeout(function () {
          card.classList.remove(
            "search-selected-card"
          );
        }, 1200);
      }
    );

    return button;
  }

  function showSuggestions(query) {
    query = cleanText(query);

    if (!query || query.length < 1) {
      clearPanel();
      return;
    }

    if (query === lastQuery) {
      return;
    }

    lastQuery = query;

    var results =
      findResults(query);

    var target =
      createPanel();

    if (!target) {
      return;
    }

    target.innerHTML = "";

    if (!results.length) {
      var empty =
        document.createElement("div");

      empty.className =
        "search-suggestions-empty";

      empty.textContent =
        "No matching dishes found";

      target.appendChild(empty);

      target.hidden = false;

      return;
    }

    results.forEach(function (item) {
      target.appendChild(
        makeSuggestion(item)
      );
    });

    target.hidden = false;

    /*
     * IMPORTANT:
     * Do not focus or scroll the suggestion list.
     * The user remains exactly where they are.
     */
  }

  function setup() {
    input = getInput();

    if (!input) {
      return false;
    }

    if (
      input.dataset.searchSuggestionsReady ===
      "true"
    ) {
      return true;
    }

    input.dataset.searchSuggestionsReady =
      "true";

    input.setAttribute(
      "autocomplete",
      "off"
    );

    input.addEventListener(
      "input",
      function () {
        showSuggestions(
          input.value
        );
      },
      {
        passive: true
      }
    );

    input.addEventListener(
      "keydown",
      function (event) {
        if (event.key === "Escape") {
          clearPanel();
          return;
        }

        if (
          event.key === "Enter" &&
          panel &&
          !panel.hidden
        ) {
          /*
           * Do not hijack Enter.
           * Existing React search behavior continues.
           */
          clearPanel();
        }
      }
    );

    document.addEventListener(
      "click",
      function (event) {
        if (!panel || panel.hidden) {
          return;
        }

        var container =
          input.closest(".hero-search");

        if (
          container &&
          !container.contains(event.target)
        ) {
          clearPanel();
        }
      },
      true
    );

    return true;
  }

  var tries = 0;

  var timer = window.setInterval(
    function () {
      tries += 1;

      if (setup()) {
        window.clearInterval(timer);
        return;
      }

      if (tries >= 40) {
        window.clearInterval(timer);
      }
    },
    250
  );
})();          price:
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
