(() => {
  const VERSION = '20260915-2';
  const seen = new WeakSet();

  function cacheBust(url) {
    if (!url || !/^https?:/i.test(url) || url.includes('data:image')) return url;
    try {
      const parsed = new URL(url, window.location.href);
      parsed.searchParams.set('chocodew', VERSION);
      return parsed.href;
    } catch { return url; }
  }

  function fallbackFor(image) {
    const section = image.closest('.menu-section');
    const id = section?.id || '';
    const fallbacks = {
      appetizers:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=88',
      salads:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=88',
      omlet:'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=88',
      maggi:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=88',
      'fried-chicken':'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=88',
      'white-pasta':'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=88',
      'red-pasta':'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=88',
      burger:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88',
      sandwich:'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=88',
      subs:'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=900&q=88',
      wraps:'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=88',
      pizza:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88',
      'fruit-juices':'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=88',
      'ice-creams':'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=900&q=88',
      desserts:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=88',
      mocktails:'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=88',
      beverages:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=88',
      'stone-base':'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=88'
    };
    return fallbacks[id] || fallbacks.desserts;
  }

  function wire(image) {
    if (seen.has(image)) return;
    seen.add(image);
    const original = image.currentSrc || image.getAttribute('src') || '';
    if (original) image.src = cacheBust(original);
    image.addEventListener('error', () => {
      if (image.dataset.chocodewFallbackUsed === '1') return;
      image.dataset.chocodewFallbackUsed = '1';
      image.src = cacheBust(fallbackFor(image));
    }, { once:false });
  }

  function apply() {
    document.querySelectorAll('img').forEach(wire);
  }

  const root = document.getElementById('root');
  if (root) new MutationObserver(() => requestAnimationFrame(apply)).observe(root, { childList:true, subtree:true });
  apply();
  setTimeout(apply, 500);
  setTimeout(apply, 1500);
  setTimeout(apply, 3000);
})();
