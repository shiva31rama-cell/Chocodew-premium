(() => {
  // Error-only image safety layer. Do not rewrite healthy images during scroll
  // or React updates; replacing src repeatedly was a source of visual flashing.
  const VERSION = '20260915-4';
  const wired = new WeakSet();

  const known = {
    food:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=88',
    chicken:'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=88',
    pasta:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=88',
    burger:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88',
    salad:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=88',
    dessert:'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=88',
    juice:'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=88',
    juice2:'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=900&q=88',
    shake:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=88'
  };

  const exact = {
    'ferror rocher':known.dessert,
    'belgium dark chocolate':known.dessert,
    'choco chips':known.dessert,
    'choco rocco':known.dessert,
    chocolate:known.dessert,
    'snicker kicker':known.dessert,
    'oreo shot':known.dessert,
    'periperi chicken':known.chicken,
    'chicken sub':known.chicken,
    'chicken shawarma':known.chicken,
    'chicken sausage sub':known.chicken,
    falooda:known.shake,
    banana:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=88',
    'cashew banana':'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=88',
    grape:'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=88',
    muskmelon:'https://images.unsplash.com/photo-1571590069950-5e4f8f0d2c67?auto=format&fit=crop&w=900&q=88',
    watermelon:'https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=900&q=88',
    pineapple:'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=88',
    apple:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=88',
    pomegranate:'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=900&q=88',
    'sweet lime / mosambi':'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=900&q=88',
    orange:'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=900&q=88',
    avocado:'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=88',
    'dragon fruit':'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=900&q=88',
    kiwi:'https://images.unsplash.com/photo-1585059895524-72359e06133a?auto=format&fit=crop&w=900&q=88',
    'green apple':'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=88',
    pear:'https://images.unsplash.com/photo-1514756331096-242fdeb70d4a?auto=format&fit=crop&w=900&q=88',
    strawberry:'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=88',
    'sapota / chikoo':'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=88',
    seethaphal:'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=88',
    mango:'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=88'
  };

  const sectionFallback = {
    appetizers:[known.food,known.chicken], salads:[known.salad], omlet:['https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=88'],
    maggi:[known.pasta], 'fried-chicken':[known.chicken], 'white-pasta':[known.pasta], 'red-pasta':[known.pasta], burger:[known.burger],
    sandwich:[known.burger], subs:[known.chicken], wraps:[known.chicken], pizza:['https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88'],
    'fruit-juices':[known.juice,known.juice2], 'ice-creams':[known.shake,known.dessert], desserts:[known.dessert], mocktails:[known.juice2], beverages:[known.shake], 'stone-base':[known.shake,known.dessert]
  };

  const bust = url => {
    try { const u = new URL(url); u.searchParams.set('chocodew', VERSION); return u.href; } catch { return url; }
  };

  const fallbackSvg = (name) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560"><defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#2a1008"/><stop offset="1" stop-color="#8b512a"/></linearGradient></defs><rect width="900" height="560" fill="url(#g)"/><text x="450" y="285" fill="#f8dfbd" font-family="sans-serif" font-size="30" text-anchor="middle">${String(name || 'Chocodew').replace(/[<&>]/g,'')}</text></svg>`)}`;

  function wire(image) {
    if (!image || wired.has(image)) return;
    wired.add(image);
    image.removeAttribute('srcset');
    const card = image.closest('.card');
    const name = (card?.querySelector('.card-info h3')?.textContent || '').trim().toLowerCase();
    const section = card?.closest('.menu-section')?.id || '';
    const candidates = [exact[name], ...(sectionFallback[section] || [known.food])].filter(Boolean).map(bust);
    let failed = false;
    image.addEventListener('error', () => {
      if (failed) return;
      failed = true;
      const current = bust(image.currentSrc || image.src || '');
      const next = candidates.find(url => url !== current);
      image.src = next || fallbackSvg(name || 'Chocodew');
      image.removeAttribute('srcset');
    }, { once:false });

    // Handle an image that failed before this listener was attached.
    if (image.complete && image.naturalWidth === 0) image.dispatchEvent(new Event('error'));
  }

  const apply = () => document.querySelectorAll('.card-image img').forEach(wire);
  const root = document.getElementById('root');
  if (root) new MutationObserver(() => requestAnimationFrame(apply)).observe(root, { childList:true, subtree:true });
  apply();
})();
