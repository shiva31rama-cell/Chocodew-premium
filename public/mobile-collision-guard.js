(() => {
  const nav = () => document.querySelector('.mobile-bottom-nav');
  const rail = () => document.querySelector('.sticky-nav');
  const modal = () => document.querySelector('.overlay.open, .overlay[aria-hidden="false"], .favourites-panel.open, .order-drawer.open');

  function update() {
    const n = nav();
    const r = rail();
    if (!n || !r) return;
    const nr = n.getBoundingClientRect();
    const rr = r.getBoundingClientRect();
    const collision = rr.bottom > nr.top - 8 && rr.top < nr.bottom + 8;
    document.documentElement.classList.toggle('category-nav-collision', collision);
    n.classList.toggle('nav-collision-hidden', collision || !!modal());
  }

  const tick = () => requestAnimationFrame(update);
  window.addEventListener('scroll', tick, { passive:true });
  window.addEventListener('resize', tick);
  new MutationObserver(tick).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['class','aria-hidden'] });
  setTimeout(tick, 400);
  setTimeout(tick, 1200);
})();
