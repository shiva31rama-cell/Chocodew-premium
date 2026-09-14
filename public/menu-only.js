(() => {
  const selectors = ['.cart-pill','.checkout','.drawer','.cart-row','.add','[data-order]','[data-checkout]'];
  const clean = () => {
    selectors.forEach(selector => document.querySelectorAll(selector).forEach(el => el.remove()));
    document.querySelectorAll('.overlay').forEach(overlay => {
      if (overlay.querySelector('.drawer,.checkout,.cart-row')) overlay.remove();
    });
  };
  const style = document.createElement('style');
  style.textContent = '.cart-pill,.checkout,.add,[data-order],[data-checkout]{display:none!important}.card{cursor:pointer}';
  document.head.appendChild(style);
  new MutationObserver(clean).observe(document.body,{childList:true,subtree:true});
  clean();
})();
