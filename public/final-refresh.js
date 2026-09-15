(() => {
  const mount = () => {
    if (document.querySelector('.final-refresh-button')) return true;
    const search = document.querySelector('.hero-search');
    if (!search) return false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'final-refresh-button';
    button.setAttribute('aria-label', 'Refresh menu');
    button.title = 'Refresh menu';
    button.innerHTML = '<span aria-hidden="true">↻</span>';
    button.addEventListener('click', () => window.location.reload());
    search.insertAdjacentElement('afterend', button);
    return true;
  };
  const boot = () => mount() || window.setTimeout(boot, 180);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
