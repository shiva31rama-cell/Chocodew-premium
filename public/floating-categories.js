(() => {
  const ICONS = ['🍽️','🥗','🍳','🍜','🍗','🍝','🍝','🍔','🥪','🌯','🍕','🧃','🍨','🍰','🥤','☕','🥛'];
  const MAX_VISIBLE = 5;
  let mounted = false;
  let raf = 0;
  let activeIndex = 0;
  let buttons = [];
  let sections = [];
  let wheel = null;

  const getLabel = button => (button?.textContent || '').trim();

  function mount() {
    const nav = document.querySelector('.sticky-nav');
    const sourceButtons = nav ? [...nav.querySelectorAll('.chips button')] : [];
    if (!sourceButtons.length) return false;
    if (mounted) return true;

    buttons = sourceButtons.map(button => ({
      label: getLabel(button),
      id: button.dataset.categoryId || '',
    })).filter(item => item.label);

    // The new floating wheel replaces the old horizontal category/search/filter strip.
    nav.remove();
    sections = buttons
      .map(item => document.getElementById(item.id))
      .filter(Boolean);

    wheel = document.createElement('nav');
    wheel.className = 'floating-category-wheel';
    wheel.setAttribute('aria-label', 'Menu categories');
    wheel.innerHTML = '<div class="floating-category-track" aria-hidden="true"></div><div class="floating-category-orbit"></div>';
    document.body.appendChild(wheel);

    render();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    schedule();
    mounted = true;
    return true;
  }

  function getCurrentIndex() {
    if (!sections.length) return 0;
    const threshold = Math.min(window.innerHeight * 0.34, 260) + 24;
    let next = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) next = index;
    });
    return next;
  }

  function render() {
    if (!wheel) return;
    const orbit = wheel.querySelector('.floating-category-orbit');
    orbit.innerHTML = '';
    const count = buttons.length;
    if (!count) return;

    for (let slot = -2; slot <= 2; slot += 1) {
      const index = (activeIndex + slot + count) % count;
      const item = buttons[index];
      const target = document.getElementById(item.id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `floating-category-button ${slot === 0 ? 'active' : ''}`;
      button.style.setProperty('--slot', String(slot));
      button.setAttribute('aria-label', item.label);
      button.title = item.label;
      button.innerHTML = `<span class="floating-category-icon" aria-hidden="true">${ICONS[index] || '•'}</span><span class="floating-category-label">${item.label}</span>`;
      button.addEventListener('click', () => {
        if (!target) return;
        const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 8);
        window.scrollTo({ top: y, behavior: 'auto' });
        activeIndex = index;
        render();
      });
      orbit.appendChild(button);
    }

    wheel.classList.toggle('is-near-top', window.scrollY < 120);
    wheel.classList.toggle('is-at-footer', window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 360);
  }

  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      const next = getCurrentIndex();
      if (next !== activeIndex) {
        activeIndex = next;
        render();
      } else if (wheel) {
        wheel.classList.toggle('is-near-top', window.scrollY < 120);
        wheel.classList.toggle('is-at-footer', window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 360);
      }
    });
  }

  const boot = () => mount() || window.setTimeout(boot, 160);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
