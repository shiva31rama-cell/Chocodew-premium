(() => {
  function harden() {
    const input = document.querySelector('.hero-search input');
    if (!input || input.dataset.hardened === '1') return;
    input.dataset.hardened = '1';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocapitalize', 'none');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('inputmode', 'search');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('name', 'chocodew-menu-search');
    input.setAttribute('data-form-type', 'other');
  }

  const root = document.getElementById('root');
  if (root) new MutationObserver(harden).observe(root, {childList:true, subtree:true});
  harden();
  [300,800,1600].forEach(delay => setTimeout(harden, delay));
})();
