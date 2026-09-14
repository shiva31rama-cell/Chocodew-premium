(() => {
  const css = `
    .cart-pill,.add,.checkout,.drawer,.cart-row { display:none !important; }
    .nav-actions { gap:10px; }
    .menu-section .card { cursor:pointer; }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const clean = () => {
    document.querySelectorAll('.cart-pill,.add,.checkout,.drawer').forEach(el => el.remove());
    document.querySelectorAll('.overlay').forEach(el => {
      if (el.querySelector('.drawer') || el.querySelector('.cart-row')) el.remove();
    });
  };

  const observer = new MutationObserver(clean);
  observer.observe(document.body, { childList:true, subtree:true });
  clean();
})();
