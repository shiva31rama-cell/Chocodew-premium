(() => {
  const init = () => {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    const sections = [...document.querySelectorAll('.menu-section')];
    if (!nav || !chips || !sections.length) return false;

    const buttons = new Map([...chips.querySelectorAll('button')].map(button => [button.textContent?.trim(), button]));
    let ticking = false;
    let current = 'all';

    const setActive = (id) => {
      const button = [...chips.querySelectorAll('button')].find(b => {
        const target = b.getAttribute('data-category-id');
        return target === id || (!target && id === 'all' && b.textContent?.trim().toLowerCase() === 'all');
      });
      chips.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === button));
      if (button && button !== current) {
        current = button;
        button.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    };

    chips.querySelectorAll('button').forEach(button => {
      if (!button.dataset.categoryId) {
        const label = button.textContent?.trim().toLowerCase() || '';
        const match = sections.find(section => section.id && section.id.toLowerCase() === label.replace(/\s+/g, '-'));
        if (match) button.dataset.categoryId = match.id;
      }
      button.addEventListener('click', () => {
        const id = button.dataset.categoryId;
        if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, { capture: true });
    });

    const update = () => {
      ticking = false;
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
