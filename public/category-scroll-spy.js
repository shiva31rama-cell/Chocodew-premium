(() => {
  /*
   * Chocodew Premium - Category Scroll Spy
   *
   * Responsibilities:
   * 1. Keep the category rail synchronized with the visible section.
   * 2. Never automatically scroll the page.
   * 3. Never repeatedly scroll the category rail.
   * 4. Allow normal horizontal touch/swipe interaction.
   * 5. Category clicks are explicit user actions.
   */

  const INIT_DELAY = 150;

  const init = () => {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    const sections = [...document.querySelectorAll('.menu-section')];

    if (!nav || !chips || !sections.length) {
      return false;
    }

    const buttons = [...chips.querySelectorAll('button')];

    if (!buttons.length) {
      return false;
    }

    /*
     * Connect every category button to its real section.
     */
    buttons.forEach((button, index) => {
      const section = sections[index - 1];

      button.dataset.categoryId =
        index === 0
          ? 'all'
          : (section?.id || '');
    });

    let activeId = '';
    let animationFrame = 0;

    /*
     * This flag only protects the horizontal category rail.
     * It does NOT block normal page scrolling.
     */
    let userInteractingWithRail = false;

    let interactionTimer = 0;

    const beginRailInteraction = () => {
      userInteractingWithRail = true;
      window.clearTimeout(interactionTimer);
    };

    const endRailInteraction = () => {
      window.clearTimeout(interactionTimer);

      interactionTimer = window.setTimeout(() => {
        userInteractingWithRail = false;
      }, 250);
    };

    /*
     * Do not use passive:false here.
     * We are not preventing the user's normal page scroll.
     */
    chips.addEventListener(
      'pointerdown',
      beginRailInteraction,
      { passive: true }
    );

    chips.addEventListener(
      'pointerup',
      endRailInteraction,
      { passive: true }
    );

    chips.addEventListener(
      'pointercancel',
      endRailInteraction,
      { passive: true }
    );

    chips.addEventListener(
      'touchstart',
      beginRailInteraction,
      { passive: true }
    );

    chips.addEventListener(
      'touchend',
      endRailInteraction,
      { passive: true }
    );

    chips.addEventListener(
      'touchcancel',
      endRailInteraction,
      { passive: true }
    );

    /*
     * Move the active pill into view.
     *
     * IMPORTANT:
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
