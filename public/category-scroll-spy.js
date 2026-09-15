(() => {
  // Keep the category rail fixed and readable while the active pill follows
  // the section currently in view. The page never moves by itself.
  const init = () => {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    const sections = [...document.querySelectorAll('.menu-section')];
    if (!nav || !chips || !sections.length) return false;

    const buttons = [...chips.querySelectorAll('button')];
    if (!buttons.length) return false;
    buttons.forEach((button, index) => {
      button.dataset.categoryId = index === 0 ? 'all' : (sections[index - 1]?.id || '');
    });

    let activeId = '';
    let raf = 0;
    let userScrollingRail = false;
    let releaseTimer = 0;

    const startRailInteraction = () => {
      userScrollingRail = true;
      window.clearTimeout(releaseTimer);
    };
    const releaseRail = () => {
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => { userScrollingRail = false; }, 180);
    };
    chips.addEventListener('touchstart', startRailInteraction, { passive:true });
    chips.addEventListener('pointerdown', startRailInteraction, { passive:true });
    chips.addEventListener('touchend', releaseRail, { passive:true });
    chips.addEventListener('pointerup', releaseRail, { passive:true });
    chips.addEventListener('pointercancel', releaseRail, { passive:true });

    const centerActive = button => {
      if (!button || userScrollingRail) return;
      const target = button.offsetLeft - (chips.clientWidth - button.offsetWidth) / 2;
      chips.scrollLeft = Math.max(0, Math.min(chips.scrollWidth - chips.clientWidth, target));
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

    // Category taps are explicit user actions. Jump directly to the section;
    // there is no animated page scroll or delayed motion.
    buttons.forEach(button => button.addEventListener('click', () => {
      userScrollingRail = false;
      const id = button.dataset.categoryId;
      if (id === 'all') {
        window.scrollTo({ top:0, behavior:'auto' });
        return;
      }
      const section = document.getElementById(id);
      if (section) window.scrollTo({ top: Math.max(0, section.offsetTop - nav.offsetHeight), behavior:'auto' });
    }));

    update();
    return true;
  };
  const boot = () => init() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
