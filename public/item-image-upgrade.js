(() => {
  const images = {
    pizza: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
    burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
    pasta: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85',
    chicken: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=85',
    salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
    fries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',
    // Correct garlic-bread photo; the previous Unsplash URL returned a portrait.
    garlic: 'https://images.unsplash.com/photo-1556008531-57e6eefc7be4?auto=format&fit=crop&w=900&q=85',
    samosa: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
    wrap: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85',
    shawarma: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85',
    egg: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=85',
    juice: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=85',
    ice: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=900&q=85',
    shake: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85',
    dessert: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85',
    coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',
    chocolate: 'https://images.unsplash.com/photo-1575377427642-087cf684f04d?auto=format&fit=crop&w=900&q=85',
    bread: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=85',
    fruit: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=85',
    mocktail: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85'
  };

  const rules = [
    [['pizza','margarita','hawaiian','corn pizza','mushroom pizza','paneer pizza','supreme','schezwan pizza','bbq pizza','keema'], images.pizza],
    [['burger'], images.burger],
    [['pasta','arabita','maggi'], images.pasta],
    [['chicken','kabab','kabah','wings','poppers','strips','lolypop','crispy chicken'], images.chicken],
    [['salad','corn (sweet'], images.salad],
    [['fries','french fries'], images.fries],
    [['garlic bread'], images.garlic],
    [['samosa'], images.samosa],
    [['shawarma'], images.shawarma],
    [['roll','wrap','sub','hot dog'], images.wrap],
    [['omlet','omelet','egg'], images.egg],
    [['juice','banana','grape','muskmelon','watermelon','pineapple','pomegranate','mosambi','orange','avocado','dragon fruit','kiwi','apple','pear','strawberry','mango','sapota','seethaphal'], images.juice],
    [['ice cream','ice-creams','scoop'], images.ice],
    [['shake','falooda','lassi'], images.shake],
    [['dessert','brownie','lava','pie','fried ice'], images.dessert],
    [['coffee'], images.coffee],
    [['choco','chocolate','chocoholic','snicker','oreo','rocher'], images.chocolate],
    [['bread'], images.bread],
    [['mocktail','mojito','lagoon','punch','temple','colada'], images.mocktail],
    [['fruit'], images.fruit]
  ];

  function choose(name) {
    const value = String(name || '').toLowerCase();
    for (const [terms, url] of rules) if (terms.some(term => value.includes(term))) return url;
    return null;
  }

  function apply() {
    document.querySelectorAll('.card').forEach(card => {
      const title = card.querySelector('.card-info h3')?.textContent || '';
      const url = choose(title);
      const image = card.querySelector('.card-image img');
      if (url && image && image.src !== url) image.src = url;
    });
  }

  // Observe only React's root. Updating an image src should never cause this
  // enhancement script to observe and repeatedly rewrite its own DOM.
  const root = document.getElementById('root');
  if (root) {
    const observer = new MutationObserver(apply);
    observer.observe(root, { childList: true, subtree: true });
  }
  setTimeout(apply, 300);
  setTimeout(apply, 1000);
})();
