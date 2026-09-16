(function () {
  "use strict";

  /*
   * Shows floating category navigation only while the user
   * is actually browsing the menu.
   *
   * Home / hero:
   *     hidden
   *
   * Menu:
   *     visible
   *
   * No automatic scrolling.
   */

  var sections = [];
  var active = false;

  function refreshSections() {
    sections = Array.prototype.slice.call(
      document.querySelectorAll("main .menu-section")
    );
  }

  function updateVisibility() {
    if (!sections.length) {
      document.body.classList.remove(
        "menu-category-mode"
      );

      active = false;
      return;
    }

    var viewportHeight =
      window.innerHeight ||
      document.documentElement.clientHeight;

    /*
     * Menu mode begins when the first menu section
     * reaches the upper-middle area of the screen.
     */
    var menuVisible = sections.some(
      function (section) {
        if (!section || section.hidden) {
          return false;
        }

        var rect =
          section.getBoundingClientRect();

        /*
         * Consider the menu active once a section is
         * actually inside the viewport.
         */
        return (
          rect.top < viewportHeight * 0.72 &&
          rect.bottom > viewportHeight * 0.12
        );
      }
    );

    if (menuVisible !== active) {
      active = menuVisible;

      document.body.classList.toggle(
        "menu-category-mode",
        menuVisible
      );
    }
  }

  var ticking = false;

  function scheduleUpdate() {
    if (ticking) {
      return;
    }

    ticking = true;

    window.requestAnimationFrame(
      function () {
        ticking = false;

        refreshSections();
        updateVisibility();
      }
    );
  }

  window.addEventListener(
    "scroll",
    scheduleUpdate,
    {
      passive: true
    }
  );

  window.addEventListener(
    "resize",
    scheduleUpdate,
    {
      passive: true
    }
  );

  var attempts = 0;

  var timer = window.setInterval(
    function () {
      attempts += 1;

      refreshSections();
      updateVisibility();

      if (sections.length || attempts >= 40) {
        window.clearInterval(timer);
      }
    },
    250
  );
})();
