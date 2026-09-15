(() => {
  const VERSION = '20260915-3';
  const seen = new WeakSet();

  const known = {
    pasta:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=88',
    burger:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88',
    chicken:'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=88',
    salad:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=88',
    fries:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=88',
    dessert:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=88',
    brownie:'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=88',
    shake:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=88',
    juice:'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=88',
    juice2:'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=900&q=88'
  };

  const exact = {
    'ferror rocher':known.brownie,
    'ferror rocher':known.brownie,
    'belgium dark chocolate':known.brownie,
    'choco chips':known.dessert,
    'choco rocco':known.dessert,
    chocolate:known.brownie,
    'snicker kicker':known.brownie,
    'oreo shot':known.dessert,
    'periperi chicken':known.chicken,
    'chicken sub':known.chicken,
    'chicken shawarma':known.chicken,
    'chicken sausage sub':known.chicken,
    falooda:known.shake,
    muskmelon:known.juice,
    watermelon:known.juice2,
    'dry fruit juice':known.juice,
    strawberry:'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=88',
    pineapple:'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=88',
    apple:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=88',
    'green apple':'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=88',
    pear:'https://images.unsplash.com/photo-1514756331096-242fdeb70d4a?auto=format&fit=crop&w=900&q=88',
    pomegranate:'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=900&q=88'
  };

  const categoryPools = {
    appetizers:[known.fries, known.chicken],
    salads:[known.salad, known.salad],
    omlet:['https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=88'],
    maggi:[known.pasta],
    'fried-chicken':[known.chicken],
    'white-pasta':[known.pasta],
    'red-pasta':[known.pasta],
    burger:[known.burger],
    sandwich:[known.burger],
    subs:[known.chicken],
    wraps:[known.chicken],
    pizza:['https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88'],
    'fruit-juices':[known.juice,known.juice2],
    'ice-creams':[known.shake,known.dessert],
    desserts:[known.dessert,known.brownie],
    mocktails:[known.juice,known.juice2],
    beverages:[known.juice,known.shake],
    'stone-base':[known.shake,known.brownie]
  };

  const cacheBust = url => {
    if (!url || !/^https?:/i.test(url)) return url;
    try { const u = new URL(url, window.location.href); u.searchParams.set('chocodew', VERSION); return u.href; }
    catch { return url; }
  };

  const poolFor = (image, name, section) => {
    const exactUrl = exact[name];
    if (exactUrl) return [exactUrl, ...(categoryPools[section] || [known.dessert])];
    return categoryPools[section] || [known.dessert, known.brownie];
  };

  function wire(image) {
    if (!image || seen.has(image)) return;
    seen.add(image);
    image.removeAttribute('srcset');
    const card = image.closest('.card');
    const name = (card?.querySelector('.card-info h3')?.textContent || '').trim().toLowerCase();
    const section = card?.closest('.menu-section')?.id || '';
    const candidates = poolFor(image, name, section);
    image.dataset.chocodewCandidates = JSON.stringify(candidates.map(cacheBust));

    const preferred = exact[name];
    if (preferred) image.src = cacheBust(preferred);
    else image.src = cacheBust(image.currentSrc || image.getAttribute('src') || candidates[0]);

    image.addEventListener('error', () => {
      let list = [];
      try { list = JSON.parse(image.dataset.chocodewCandidates || '[]'); } catch {}
      const current = cacheBust(image.src);
      const next = list.find(url => url && url !== current);
      image.dataset.chocodewCandidates = JSON.stringify(list.filter(url => url !== next));
      if (next) image.src = next;
    });

    if (image.complete && image.naturalWidth === 0) image.dispatchEvent(new Event('error'));
  }

  function apply() { document.querySelectorAll('.card-image img').forEach(wire); }
  const root = document.getElementById('root');
  if (root) new MutationObserver(() => requestAnimationFrame(apply)).observe(root, {childList:true, subtree:true});
  apply();
  [500,1500,3000].forEach(delay => setTimeout(apply, delay));
})();
