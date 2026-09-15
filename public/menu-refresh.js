(() => {
  const LABELS = { en: 'Refresh menu', te: 'మెనూ రిఫ్రెష్' };

  function addRefresh() {
    if (document.querySelector('.menu-refresh-control')) return true;
    const search = document.querySelector('.hero-search');
    if (!search) return false;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-refresh-control';
    button.setAttribute('aria-label', LABELS.en);
    button.innerHTML = '<span class="menu-refresh-icon" aria-hidden="true">↻</span><span class="menu-refresh-label">Refresh</span>';
    button.addEventListener('click', () => {
      button.classList.add('is-refreshing');
      button.setAttribute('aria-busy', 'true');
      window.setTimeout(() => window.location.reload(), 180);
    });

    search.insertAdjacentElement('afterend', button);
    updateLanguage();
    return true;
  }

  function updateLanguage() {
    const button = document.querySelector('.menu-refresh-control');
    if (!button) return;
    const te = document.documentElement.lang === 'te';
    const label = button.querySelector('.menu-refresh-label');
    if (label) label.textContent = te ? 'రిఫ్రెష్' : 'Refresh';
    button.setAttribute('aria-label', te ? LABELS.te : LABELS.en);
    button.title = te ? LABELS.te : LABELS.en;
  }

  const observer = new MutationObserver(updateLanguage);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  const boot = () => addRefresh() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
