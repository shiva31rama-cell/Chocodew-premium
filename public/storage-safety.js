(() => {
  // React reads localStorage during its first render. Some browsers/privacy modes
  // expose localStorage but throw from getItem/setItem. Wrap the storage API before
  // the React module loads so a storage problem can never produce a blank menu.
  const fallbackMemory = Object.create(null);
  const hasOwn = (key) => Object.prototype.hasOwnProperty.call(fallbackMemory, key);
  const fallback = {
    get length() { return Object.keys(fallbackMemory).length; },
    key(index) { return Object.keys(fallbackMemory)[index] ?? null; },
    getItem(key) { const k = String(key); return hasOwn(k) ? fallbackMemory[k] : null; },
    setItem(key, value) { fallbackMemory[String(key)] = String(value); },
    removeItem(key) { delete fallbackMemory[String(key)]; },
    clear() { Object.keys(fallbackMemory).forEach(key => delete fallbackMemory[key]); },
  };

  let native = null;
  try {
    native = window.localStorage;
    // Verify the methods, not just the getter. Privacy modes can throw here.
    const probe = '__chocodew_storage_probe__';
    native.setItem(probe, '1');
    native.removeItem(probe);
  } catch {
    native = null;
  }

  if (!native) {
    try {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        enumerable: true,
        value: fallback,
      });
    } catch {
      // If the browser prevents redefining the property, there is nothing more
      // to do here; application reads are still guarded by the boot recovery.
    }
    return;
  }

  // Preserve normal browser persistence, but fall back to memory whenever a
  // single storage operation is blocked or quota-limited.
  const safeStorage = {
    get length() {
      try { return native.length; } catch { return fallback.length; }
    },
    key(index) {
      try { return native.key(index); } catch { return fallback.key(index); }
    },
    getItem(key) {
      try {
        const value = native.getItem(key);
        if (value !== null) fallback.setItem(key, value);
        return value;
      } catch {
        return fallback.getItem(key);
      }
    },
    setItem(key, value) {
      try {
        native.setItem(key, value);
        fallback.setItem(key, value);
      } catch {
        fallback.setItem(key, value);
      }
    },
    removeItem(key) {
      try { native.removeItem(key); } catch {}
      try { fallback.removeItem(key); } catch {}
    },
    clear() {
      try { native.clear(); } catch {}
      fallback.clear();
    },
  };

  try {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      enumerable: true,
      value: safeStorage,
    });
  } catch {
    // Some engines expose an unconfigurable Storage property. In that case the
    // verified native storage is left untouched and React can use it normally.
  }

  // Sanitize legacy cart data before React computes totals.
  try {
    const raw = window.localStorage.getItem('chocodew-cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        window.localStorage.setItem('chocodew-cart', '[]');
      } else {
        const valid = parsed.filter(row =>
          row && typeof row === 'object' &&
          row.item && typeof row.item === 'object' &&
          row.variant && typeof row.variant === 'object' &&
          Number.isFinite(Number(row.variant.price)) &&
          Number.isFinite(Number(row.quantity)) && Number(row.quantity) > 0
        );
        if (valid.length !== parsed.length) {
          window.localStorage.setItem('chocodew-cart', JSON.stringify(valid));
        }
      }
    }
  } catch {
    try { window.localStorage.setItem('chocodew-cart', '[]'); } catch {}
  }
})();
