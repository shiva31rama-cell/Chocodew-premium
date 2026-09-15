(() => {
  const sync = () => {
    const source = document.querySelector('.cart-pill b');
    const target = document.querySelector('.nav-order-badge');
    if (!source || !target) return;
    const count = source.textContent?.trim() || '0';
    target.textContent = count;
    target.hidden = count === '0';
  };

  const observe = () => {
    const source = document.querySelector('.cart-pill b');
    if (!source || source.dataset.liveSync === '1') return false;
    source.dataset.liveSync = '1';
    new MutationObserver(sync).observe(source, { childList: true, characterData: true, subtree: true });
    sync();
    return true;
  };

  const boot = () => { if (!observe()) window.setTimeout(boot, 250); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
