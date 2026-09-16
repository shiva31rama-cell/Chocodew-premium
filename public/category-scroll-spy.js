(function () {
  "use strict";

  /*
   * Chocodew Premium
   * Category navigation controller
   *
   * Responsibilities:
   * 1. Keep category navigation associated with the menu only.
   * 2. Detect the menu section currently visible.
   * 3. Update the active category pill.
   * 4. Allow manual horizontal swipe/scroll.
   * 5. Never force vertical page scrolling automatically.
   * 6. Never continuously animate the category rail.
   */

  var booted = false;
  var observer = null;
  var sections = [];
  var buttons = [];
  var lastActiveIndex = -1;

  function getMenuNav() {
    return document.querySelector(".sticky-nav");
  }

  function getCategoryRail() {
    var nav = getMenuNav();

    if (!nav) {
      return null;
    }

    return (
      nav.querySelector(".chips") ||
      nav.querySelector(".category-rail") ||
      nav.querySelector(".category-nav")
    );
  }

  function getMenuSections() {
    return Array.prototype.slice.call(
      document.querySelectorAll("main .menu-section")
    );
  }

  function getButtons() {
    var rail = getCategoryRail();

    if (!rail) {
      return [];
    }

    return Array.prototype.slice.call(
      rail.querySelectorAll("button")
    );
  }

  function getSectionId(button) {
    if (!button) {
      return "";
    }

    return (
      button.getAttribute("data-target") ||
      button.getAttribute("data-section") ||
      button.getAttribute("data-category") ||
      button.getAttribute("aria-controls") ||
      ""
    )
      .replace(/^#/, "")
      .trim();
  }

  function findSectionForButton(button) {
    var id = getSectionId(button);

    if (!id) {
      return null;
    }

    return document.getElementById(id);
  }

  function setActive(index) {
    if (index < 0 || index >= buttons.length) {
      return;
    }

    if (index === lastActiveIndex) {
      return;
    }

    lastActiveIndex = index;

    buttons.forEach(function (button, buttonIndex) {
      var active = buttonIndex === index;

      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "true" : "false");
    });

    /*
     * Only move the horizontal category rail.
     *
     * IMPORTANT:
     * behavior is "auto",     * IMPORTANT:
     * This uses immediate scroll instead of smooth scrolling.
     * Therefore the active-pill synchronization cannot create
     * continuous animation or jitter.
     */
    const showActiveButton = (button) => {
      if (!button || userInteractingWithRail) {
        return;
      }

      const buttonLeft = button.offsetLeft;
      const buttonWidth = button.offsetWidth;
      const railWidth = chips.clientWidth;

      const desiredLeft =
        buttonLeft - ((railWidth - buttonWidth) / 2);

      const maxScroll =
        Math.max(0, chips.scrollWidth - railWidth);

      const nextScroll =
        Math.max(0, Math.min(maxScroll, desiredLeft));

      /*
       * Only change the rail if it actually needs to move.
       */
      if (Math.abs(chips.scrollLeft - nextScroll) > 2) {
        chips.scrollLeft = nextScroll;
      }
    };

    /*
     * Determine which section is currently above the
     * category-navigation reference line.
     */
    const updateActiveCategory = () => {
      animationFrame = 0;

      const navBottom = nav.getBoundingClientRect().bottom;

      /*
       * A small reference area below the navigation.
       */
      const referenceLine = navBottom + 24;

      let nextId = 'all';

      for (const section of sections) {
        const rect = section.getBoundingClientRect();

        if (rect.top <= referenceLine) {
          nextId = section.id;
        } else {
          break;
        }
      }

      /*
       * Nothing changed.
       */
      if (nextId === activeId) {
        return;
      }

      activeId = nextId;

      const activeButton =
        buttons.find(
          button => button.dataset.categoryId === nextId
        ) || buttons[0];

      /*
       * Update only the visual active state.
       */
      buttons.forEach(button => {
        button.classList.toggle(
          'active',
          button === activeButton
        );
      });

      /*
       * Horizontal rail synchronization only.
       * NEVER scroll the page here.
       */
      showActiveButton(activeButton);
    };

    const scheduleUpdate = () => {
      if (animationFrame) {
        return;
      }

      animationFrame =
        window.requestAnimationFrame(updateActiveCategory);
    };

    /*
     * Page scrolling only updates the active pill.
     * It does NOT trigger vertical scrolling.
     */
    window.addEventListener(
      'scroll',
      scheduleUpdate,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      scheduleUpdate,
      { passive: true }
    );

    /*
     * Category buttons.
     *
     * This is an explicit user action.
     * Therefore clicking a category is allowed to move the page,
     * but it uses instant positioning — no smooth animation.
     */
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const id = button.dataset.categoryId;

        /*
         * React already handles the active state.
         * We only handle positioning here.
         */
        userInteractingWithRail = false;

        if (!id || id === 'all') {
          window.scrollTo({
            top: 0,
            behavior: 'auto'
          });

          return;
        }

        const section = document.getElementById(id);

        if (!section) {
          return;
        }

        const sectionTop =
          section.getBoundingClientRect().top +
          window.scrollY;

        const offset =
          nav.getBoundingClientRect().height;

        const destination =
          Math.max(0, sectionTop - offset);

        window.scrollTo({
          top: destination,
          behavior: 'auto'
        });
      });
    });

    /*
     * Initial synchronization.
     */
    updateActiveCategory();

    return true;
  };

  /*
   * Wait until React has rendered the menu.
   */
  const boot = () => {
    if (init()) {
      return;
    }

    window.setTimeout(boot, INIT_DELAY);
  };

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      boot,
      { once: true }
    );
  } else {
    boot();
  }
})();
