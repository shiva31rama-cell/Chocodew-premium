(() => {
  // Expected kitchen preparation ranges. These are estimates, not guaranteed times.
  const TIMES = {
    appetizers: '10–15 min',
    salads: '5–10 min',
    omlet: '8–12 min',
    maggi: '8–12 min',
    'fried-chicken': '15–20 min',
    'white-pasta': '15–20 min',
    'red-pasta': '15–20 min',
    burger: '15–20 min',
    sandwich: '10–15 min',
    subs: '10–15 min',
    wraps: '10–15 min',
    pizza: '20–25 min',
    'fruit-juices': '5–10 min',
    'ice-creams': '5–10 min',
    desserts: '8–12 min',
    mocktails: '5–10 min',
    beverages: '5–10 min',
    'stone-base': '10–15 min'
  };

  const label = () => document.documentElement.lang === 'te' ? 'అంచనా సమయం' : 'Expected time';

  function addBadge(root, time) {
    if (!root || root.querySelector('.dish-wait-time')) return;
    const badge = document.createElement('div');
    badge.className = 'dish-wait-time';
    badge.innerHTML = `<span aria-hidden="true">⏱</span><span>${label()}: <strong>${time}</strong></span>`;
    const target = root.querySelector('.card-info') || root.querySelector('.detail-copy');
    if (target) target.appendChild(badge);
  }

  function apply() {
    document.querySelectorAll('.menu-section[id]').forEach(section => {
      const time = TIMES[section.id];
      if (!time) return;
      section.querySelectorAll('.card').forEach(card => addBadge(card, time));
    });

    const detail = document.querySelector('.detail');
    if (detail) {
      const image = detail.querySelector('img');
      const section = image?.closest('.overlay')?.previousElementSibling;
      const categoryText = detail.querySelector('.detail-copy > span')?.textContent?.trim().toLowerCase() || '';
      const category = Object.keys(TIMES).find(id => {
        const words = id.replaceAll('-', ' ');
        return categoryText.includes(words) || (id === 'wraps' && categoryText.includes('roll'));
      });
      if (category) addBadge(detail, TIMES[category]);
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .dish-wait-time{display:inline-flex;align-items:center;gap:6px;width:max-content;margin-top:8px;padding:5px 8px;border:1px solid #ead8c8;border-radius:999px;background:#fbf4ee;color:#8a542d;font:700 10px/1.1 'DM Sans',sans-serif;letter-spacing:.1px}
    .dish-wait-time strong{font-weight:800;color:#5d3019}
    .detail-copy .dish-wait-time{margin-top:10px;font-size:11px}
    html[lang="te"] .dish-wait-time{font-family:'Noto Sans Telugu','DM Sans',sans-serif}
  `;
  document.head.appendChild(style);

  const observer = new MutationObserver(apply);
  observer.observe(document.body, { childList: true, subtree: true });
  const languageObserver = new MutationObserver(apply);
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  apply();
})();
