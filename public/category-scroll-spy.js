(() => {
  // Scroll spy: the category rail stays fixed while its active pill follows the
  // section being viewed. Only the rail scrolls horizontally; the page never jumps.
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
    let userScrollingRail = false;
    let railTimer = 0;

    chips.addEventListener('touchstart', () => { userScrollingRail = true; window.clearTimeout(railTimer); }, { passive:true });
    chips.addEventListener('pointerdown', () => { userScrollingRail = true; window.clearTimeout(railTimer); }, { passive:true });
    const releaseRail = () => { window.clearTimeout(railTimer); railTimer = window.setTimeout(() => { userScrollingRail = false; }, 450); };
    chips.addEventListener('touchend', releaseRail, { passive:true });
    chips.addEventListener('pointerup', releaseRail, { passive:true });
    chips.addEventListener('scroll', releaseRail, { passive:true });

    const centerActive = button => {
      if (!button || userScrollingRail) return;
      const target = button.offsetLeft - (chips.clientWidth - button.offsetWidth) / 2;
      chips.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    };

    const update = () => {
      raf = 0;
      const offset = nav.getBoundingClientRect().bottom + 24;
      let nextId = 'all';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) nextId = section.id;
        else break;
      }
      if (nextId === activeId) return;
      activeId = nextId;
      const active = buttons.find(button => button.dataset.categoryId === nextId) || buttons[0];
      buttons.forEach(button => button.classList.toggle('active', button === active));
      centerActive(active);
    };

    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule, { passive:true });
    buttons.forEach(button => button.addEventListener('click', () => { userScrollingRail = false; window.setTimeout(() => centerActive(button), 40); }));
    update();
    return true;
  };
  const boot = () => init() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
