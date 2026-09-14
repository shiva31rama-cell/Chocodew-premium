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

  let recovered = false;
  try { recovered = sessionStorage.getItem('chocodew-boot-recovered') === '1'; } catch {}

  const showRecoveryMessage = () => {
    const root = document.getElementById('root');
    if (!root || root.childElementCount > 0) return;
    root.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#f8f1e9;font-family:system-ui,-apple-system,sans-serif;color:#321408">
        <section style="width:min(520px,100%);padding:32px 24px;text-align:center;background:#fffdfa;border:1px solid #eadbca;border-radius:24px;box-shadow:0 18px 50px rgba(45,20,10,.12)">
          <div style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#c98242">Chocodew · The Bakeshop</div>
          <h1 style="margin:12px 0 8px;font-size:28px">The menu needs one more refresh</h1>
          <p style="margin:0 auto 22px;max-width:420px;line-height:1.6;color:#75675f">We cleared an invalid browser session and tried to recover automatically. Please reload once to open the menu.</p>
          <button id="chocodew-retry" style="border:0;border-radius:12px;padding:12px 18px;background:#54210e;color:#fff7ef;font-weight:800;cursor:pointer">Reload menu</button>
        </section>
      </main>`;
    document.getElementById('chocodew-retry')?.addEventListener('click', () => window.location.reload());
  };

  const recoverIfBlank = () => {
    const root = document.getElementById('root');
    if (root && root.childElementCount === 0 && !recovered) {
      try { sessionStorage.setItem('chocodew-boot-recovered', '1'); } catch {}
      try { localStorage.removeItem('chocodew-cart'); } catch {}
      window.location.reload();
      return;
    }
    if (root && root.childElementCount === 0 && recovered) showRecoveryMessage();
  };

  window.addEventListener('error', () => window.setTimeout(recoverIfBlank, 80));
  window.addEventListener('unhandledrejection', () => window.setTimeout(recoverIfBlank, 80));
  window.setTimeout(recoverIfBlank, 4000);
  window.setTimeout(() => {
    const root = document.getElementById('root');
    if (root && root.childElementCount > 0) {
      try { sessionStorage.removeItem('chocodew-boot-recovered'); } catch {}
    }
  }, 4500);
})();
