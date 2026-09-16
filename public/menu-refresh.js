(function () {
  "use strict";

  /*
   * Chocodew Premium menu controls
   *
   * Responsibilities:
   * - Search action
   * - Refresh action
   * - Veg / Non-Veg / All filters
   * - Menu-only controls
   *
   * No full-body MutationObserver.
   * No continuous animation.
   * No automatic page scrolling.
   */

  var initialized = false;
  var currentFilter = "all";
  var dietaryObserver = null;
  var dietaryTimer = null;

  var NON_VEG_PATTERN =
    /\b(chicken|mutton|fish|prawn|prawns|egg|omelet|omelette|non.?veg|fried chicken|chicken burger|chicken sandwich|chicken sub|chicken wrap|chicken pizza)\b/i;

  function getLanguage() {
    return document.documentElement.lang === "te"
      ? "te"
      : "en";
  }

  function getStickyNav() {
    return document.querySelector(".sticky-nav");
  }

  function getSearchInput() {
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

  function getCardText(card) {
    if (!card) {
      return "";
    }

    return (
      (card.innerText || card.textContent || "") +
      " " +
      (card.getAttribute("aria-label") || "") +
      " " +
      (card.dataset.name || "")
    );
  }

  function isNonVeg(card) {
    return NON_VEG_PATTERN.test(getCardText(card));
  }

  function isVeg(card) {
    return !isNonVeg(card);
  }

  function applyDietaryFilter() {
    var cards = getCards();

    cards.forEach(function (card) {
      var shouldShow = true;

      if (currentFilter === "veg") {
        shouldShow = isVeg(card);
      }

      if (currentFilter === "nonveg") {
        shouldShow = isNonVeg(card);
      }

      card.hidden = !shouldShow;

      /*
       * Keep accessibility state synchronized.
       */
      card.setAttribute(
        "aria-hidden",
        shouldShow ? "false" : "true"
      );
    });
  }

  function queueDietaryFilter() {
    if (dietaryTimer) {
      return;
    }

    dietaryTimer = window.setTimeout(function () {
      dietaryTimer = null;
      applyDietaryFilter();
    }, 80);
  }

  function setFilter(filter) {
    currentFilter = filter;

    var buttons = document.querySelectorAll(
      ".premium-dietary-row button"
    );

    Array.prototype.forEach.call(buttons, function (button) {
      var active =
        button.getAttribute("data-filter") === currentFilter;

      button.classList.toggle("active", active);
      button.setAttribute(
        "aria-pressed",
        active ? "true" : "false"
      );
    });

    applyDietaryFilter();
  }

  function createButton(label, icon, className) {
    var button = document.createElement("button");

    button.type = "button";
    button.className = className || "";

    if (icon) {
      var iconSpan = document.createElement("span");
      iconSpan.className = "premium-control-icon";
      iconSpan.setAttribute("aria-hidden", "true");
      iconSpan.textContent = icon;

      button.appendChild(iconSpan);
    }

    var textSpan = document.createElement("span");
    textSpan.className = "premium-control-text";
    textSpan.textContent = label;

    button.appendChild(textSpan);

    return button;
  }

  function createSearchControl() {
    var button = createButton(
      getLanguage() === "te" ? "వెతుకు" : "Search",
      "⌕",
      "premium-nav-action premium-search-action"
    );

    button.setAttribute(
      "aria-label",
      getLanguage() === "te"
        ? "మెనూలో వెతకండి"
        : "Search the menu"
    );

    button.addEventListener("click", function () {
      var input = getSearchInput();

      if (!input) {
        return;
      }

      input.focus();

      /*
       * Do not scroll the page.
       * Only focus the search input.
       */
      try {
        input.select();
      } catch (error) {
        /* Selection is optional. */
      }
    });

    return button;
  }

  function createRefreshControl() {
    var button = createButton(
      getLanguage() === "te" ? "రిఫ్రెష్" : "Refresh",
      "↻",
      "premium-nav-action premium-refresh-action"
    );

    button.setAttribute(
      "aria-label",
      getLanguage() === "te"
        ? "మెనూను రిఫ్రెష్ చేయండి"
        : "Refresh menu"
    );

    button.addEventListener("click", function () {
      /*
       * No spinning animation.
       * Reload immediately so there is no perceived hanging.
       */
      window.location.reload();
    });

    return button;
  }

  function createDietaryControls() {
    var row = document.createElement("div");

    row.className = "premium-dietary-row";
    row.setAttribute(
      "aria-label",
      getLanguage() === "te"
        ? "ఆహార రకం ఫిల్టర్"
        : "Dietary filters"
    );

    var filters = [
      {
        id: "all",
        en: "All",
        te: "అన్నీ",
        icon: "•"
      },
      {
        id: "veg",
        en: "Veg",
        te: "వెజ్",
        icon: "◉"
      },
      {
        id: "nonveg",
        en: "Non-Veg",
        te: "నాన్-వెజ్",
        icon: "◆"
      }
    ];

    filters.forEach(function (item) {
      var button = createButton(
        getLanguage() === "te" ? item.te : item.en,
        item.icon,
        "premium-dietary-button"
      );

      button.type = "button";
      button.setAttribute("data-filter", item.id);
      button.setAttribute("aria-pressed", "false");

      button.addEventListener("click", function () {
        setFilter(item.id);
      });

      row.appendChild(button);
    });

    return row;
  }

  function updateLanguageLabels() {
    var lang = getLanguage();

    var searchButton = document.querySelector(
      ".premium-search-action"
    );

    var refreshButton = document.querySelector(
      ".premium-refresh-action"
    );

    if (searchButton) {
      var searchText = searchButton.querySelector(
        ".premium-control-text"
      );

      if (searchText) {
        searchText.textContent =
          lang === "te" ? "వెతుకు" : "Search";
      }

      searchButton.setAttribute(
        "aria-label",
        lang === "te"
          ? "మెనూలో వెతకండి"
          : "Search the menu"
      );
    }

    if (refreshButton) {
      var refreshText = refreshButton.querySelector(
        ".premium-control-text"
      );

      if (refreshText) {
        refreshText.textContent =
          lang === "te" ? "రిఫ్రెష్" : "Refresh";
      }

      refreshButton.setAttribute(
        "aria-label",
        lang === "te"
          ? "మెనూను రిఫ్రెష్ చేయండి"
          : "Refresh menu"
      );
    }

    var dietaryButtons = document.querySelectorAll(
      ".premium-dietary-row button"
    );

    Array.prototype.forEach.call(
      dietaryButtons,
      function (button) {
        var filter = button.getAttribute("data-filter");

        var labels = {
          all: {
            en: "All",
            te: "అన్నీ"
          },
          veg: {
            en: "Veg",
            te: "వెజ్"
          },
          nonveg: {
            en: "Non-Veg",
            te: "నాన్-వెజ్"
          }
        };

        if (!labels[filter]) {
          return;
        }

        var text = button.querySelector(
          ".premium-control-text"
        );

        if (text) {
          text.textContent =
            lang === "te"
              ? labels[filter].te
              : labels[filter].en;
        }
      }
    );
  }

  function setupScopedObserver() {
    var main = document.querySelector("main");

    if (!main) {
      return;
    }

    if (dietaryObserver) {
      dietaryObserver.disconnect();
    }

    dietaryObserver = new MutationObserver(function (mutations) {
      var menuChanged = false;

      mutations.forEach(function (mutation) {
        if (mutation.type !== "childList") {
          return;
        }

        var target = mutation.target;

        if (
          target &&
          target.closest &&
          target.closest(".menu-section")
        ) {
          menuChanged = true;
        }

        Array.prototype.forEach.call(
          mutation.addedNodes || [],
          function (node) {
            if (
              node.nodeType === 1 &&
              node.closest &&
              node.closest(".menu-section")
            ) {
              menuChanged = true;
            }
          }
        );
      });

      if (menuChanged) {
        queueDietaryFilter();
      }
    });

    dietaryObserver.observe(main, {
      childList: true,
      subtree: true
    });
  }

  function createControls() {
    var nav = getStickyNav();

    if (!nav) {
      return false;
    }

    /*
     * Search + refresh action group.
     */
    if (!nav.querySelector(".premium-nav-actions")) {
      var actions = document.createElement("div");

      actions.className = "premium-nav-actions";

      actions.appendChild(createSearchControl());
      actions.appendChild(createRefreshControl());

      nav.appendChild(actions);
    }

    /*
     * Dietary filters.
     */
    if (!nav.querySelector(".premium-dietary-row")) {
      nav.appendChild(createDietaryControls());
    }

    updateLanguageLabels();
    setFilter(currentFilter);
    setupScopedObserver();

    return true;
  }

  function boot() {
    if (createControls()) {
      initialized = true;
      return true;
    }

    return false;
  }

  /*
   * React may render after this script.
   */
  var tries = 0;

  var bootTimer = window.setInterval(function () {
    tries += 1;

    if (boot()) {
      window.clearInterval(bootTimer);
      return;
    }

    if (tries >= 40) {
      window.clearInterval(bootTimer);
    }
  }, 250);

  /*
   * Language changes.
   */
  var languageObserver = new MutationObserver(function () {
    if (!initialized) {
      return;
    }

    updateLanguageLabels();
  });

  languageObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });
})();
