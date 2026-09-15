(() => {
  // Lightweight scroll spy only. It updates the active category chip without
  // calling scrollIntoView(), preventing horizontal nav movement/jitter while scrolling.
  const init = () => {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    const sections = [...document.querySelectorAll('.menu-section')];
    if (!nav || !chips || !sections.length) return false;

    const buttons = [...chips.querySelectorAll('button')];
    buttons.forEach((button, index) => {
      button.dataset.categoryId = index === 0 ? 'all' : (sections[index - 1]?.id || '');
    });

    let activeId = '';
    let raf = 0;

    const update = () => {
      raf = 0;
      const offset = nav.getBoundingClientRect().bottom + 20;
      let nextId = 'all';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) nextId = section.id;
        else break;
      }
      if (nextId === activeId) return;
      activeId = nextId;
      const active = buttons.find(button => button.dataset.categoryId === nextId) || buttons[0];
      buttons.forEach(button => button.classList.toggle('active', button === active));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
    return true;
  };

  const boot = () => init() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
