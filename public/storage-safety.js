(() => {
  // Keep the menu usable when browser privacy/storage settings make localStorage unavailable.
  try {
    void window.localStorage;
  } catch {
    const memory = Object.create(null);
    const fallbackStorage = {
      get length() { return Object.keys(memory).length; },
      key(index) { return Object.keys(memory)[index] ?? null; },
      getItem(key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
      setItem(key, value) { memory[String(key)] = String(value); },
      removeItem(key) { delete memory[String(key)]; },
      clear() { Object.keys(memory).forEach(key => delete memory[key]); },
    };
    try {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        enumerable: true,
        value: fallbackStorage,
      });
    } catch {}
  }

  // A broken stored cart should never be able to prevent the menu from mounting.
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
