(() => {
  const init = () => {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    const sections = [...document.querySelectorAll('.menu-section')];
    if (!nav || !chips || !sections.length) return false;

    const chipButtons = [...chips.querySelectorAll('button')];
    chipButtons.forEach((button, index) => {
      // React renders All first, then categories in the same order as sections.
      button.dataset.categoryId = index === 0 ? 'all' : (sections[index - 1]?.id || '');
    });

    let ticking = false;
    let currentId = '';
    let suppressUntil = 0;

    const setActive = (id, center = true) => {
      const button = chipButtons.find(b => b.dataset.categoryId === id) || chipButtons[0];
      chipButtons.forEach(b => b.classList.toggle('active', b === button));
      if (center && button && id !== currentId) {
        button.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
      currentId = id;
    };

    chipButtons.forEach(button => {
      button.addEventListener('click', () => {
        const id = button.dataset.categoryId;
        if (!id || id === 'all') {
          suppressUntil = performance.now() + 650;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        suppressUntil = performance.now() + 900;
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, { capture: true });
    });

    const update = () => {
      ticking = false;
      if (performance.now() < suppressUntil) return;
      const offset = nav.getBoundingClientRect().bottom + 18;
      let active = 'all';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) active = section.id;
        else break;
      }
      setActive(active);
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    return true;
  };

  const boot = () => init() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
