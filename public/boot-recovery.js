(() => {
  // Recover gracefully from stale/corrupt browser storage before React mounts.
  // Older menu versions used different cart shapes; invalid rows can crash the first render.
  const safeRead = (key) => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const safeWrite = (key, value) => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  try {
    const cart = safeRead('chocodew-cart');
    if (!Array.isArray(cart)) {
      safeWrite('chocodew-cart', []);
    } else {
      const validCart = cart.filter(row =>
        row && typeof row === 'object' &&
        row.item && typeof row.item === 'object' &&
        row.variant && typeof row.variant === 'object' &&
        Number.isFinite(Number(row.variant.price)) &&
        Number.isFinite(Number(row.quantity)) && Number(row.quantity) > 0
      );
      if (validCart.length !== cart.length) safeWrite('chocodew-cart', validCart);
    }

    const favourites = safeRead('chocodew-favourites');
    if (!Array.isArray(favourites)) safeWrite('chocodew-favourites', []);
    else safeWrite('chocodew-favourites', favourites.filter(value => typeof value === 'string'));
  } catch {}

  // If React fails before mounting, give it one clean recovery attempt instead of leaving a blank page.
  let recovered = false;
  try { recovered = sessionStorage.getItem('chocodew-boot-recovered') === '1'; } catch {}

  const recoverIfBlank = () => {
    const root = document.getElementById('root');
    if (root && root.childElementCount === 0 && !recovered) {
      try { sessionStorage.setItem('chocodew-boot-recovered', '1'); } catch {}
      try { localStorage.removeItem('chocodew-cart'); } catch {}
      window.location.reload();
    }
  };

  window.addEventListener('error', () => window.setTimeout(recoverIfBlank, 80));
  window.addEventListener('unhandledrejection', () => window.setTimeout(recoverIfBlank, 80));
  window.setTimeout(() => {
    const root = document.getElementById('root');
    if (root && root.childElementCount > 0) {
      try { sessionStorage.removeItem('chocodew-boot-recovered'); } catch {}
    }
  }, 2500);
})();
