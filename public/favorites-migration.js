(() => {
  const STORAGE_KEY = 'chocodew-favourites';
  const MIGRATED_KEY = 'chocodew-favourites-v2-migrated';
  const MAX_ATTEMPTS = 30;

  const slugify = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
    } catch {
      return [];
    }
  };

  const write = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('chocodew:favourite-changed'));
    } catch {}
  };

  const migrate = (attempt = 0) => {
    try {
      if (localStorage.getItem(MIGRATED_KEY) === '1') return;
    } catch {}

    const current = read();
    const legacy = current.filter(value => !value.includes(':'));
    if (!legacy.length) {
      try { localStorage.setItem(MIGRATED_KEY, '1'); } catch {}
      return;
    }

    const sections = document.querySelectorAll('.menu-section');
    if (!sections.length) {
      if (attempt < MAX_ATTEMPTS) window.setTimeout(() => migrate(attempt + 1), 100);
      return;
    }

    const migrated = current.filter(value => value.includes(':'));
    const matches = new Map();

    sections.forEach(section => {
      const categoryId = section.id;
      if (!categoryId) return;
      section.querySelectorAll('.card').forEach(card => {
        const like = card.querySelector('.like');
        if (!like) return;
        const label = like.getAttribute('aria-label') || '';
        const match = label.match(/^(?:Add|Remove) (.+) from favourites$/);
        if (!match) return;
        const legacyId = slugify(match[1]);
        const key = `${categoryId}:${legacyId}`;
        const list = matches.get(legacyId) || [];
        list.push(key);
        matches.set(legacyId, list);
      });
    });

    legacy.forEach(value => {
      (matches.get(value) || []).forEach(key => {
        if (!migrated.includes(key)) migrated.push(key);
      });
    });

    write(migrated);
    try { localStorage.setItem(MIGRATED_KEY, '1'); } catch {}
  };

  const scheduleMigration = () => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => migrate()));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleMigration, { once: true });
  } else {
    scheduleMigration();
  }
})();
