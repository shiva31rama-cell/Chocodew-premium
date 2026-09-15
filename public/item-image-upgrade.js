(() => {
  // Curated food-only image pools. A stable name hash picks a different image
  // for each dish so large categories do not look like duplicated cards.
  const pools = {
    pizza: [
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=88'
    ],
    burger: [
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=900&q=88'
    ],
    pasta: [
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=88'
    ],
    chicken: [
      'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1562967916-eb82221dfb36?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=88'
    ],
    salad: [
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=88'
    ],
    bread: [
      'https://images.unsplash.com/photo-1556008531-57e6eefc7be4?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=88'
    ],
    samosa: [
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=88'
    ],
    wrap: [
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=900&q=88'
    ],
    egg: [
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=900&q=88'
    ],
    fries: [
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=88'
    ],
    rice: [
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=88'
    ],
    juice: [
      'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=900&q=88'
    ],
    ice: [
      'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=88'
    ],
    shake: [
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=88'
    ],
    dessert: [
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=88'
    ],
    chocolate: [
      'https://images.unsplash.com/photo-1575377427642-087cf684f04d?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1548907040-4d42bfcf6b93?auto=format&fit=crop&w=900&q=88'
    ],
    coffee: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=88'
    ],
    mocktail: [
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=900&q=88'
    ],
    fruit: [
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=88',
      'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=88'
    ]
  };

  const rules = [
    [['pizza','margarita','hawaiian','corn pizza','mushroom pizza','paneer pizza','supreme','schezwan pizza','bbq pizza','keema pizza'], 'pizza'],
    [['burger'], 'burger'],
    [['white sauce pasta','red sauce pasta','pasta','arabita','maggi','noodles'], 'pasta'],
    [['fried rice','rice'], 'rice'],
    [['chicken','kabab','kabah','wings','poppers','strips','lolypop','crispy chicken','fried chicken'], 'chicken'],
    [['salad','corn (sweet'], 'salad'],
    [['fries','french fries'], 'fries'],
    [['garlic bread','bread'], 'bread'],
    [['samosa'], 'samosa'],
    [['shawarma','roll','wrap','sub','hot dog','sandwich'], 'wrap'],
    [['omlet','omelet','egg'], 'egg'],
    [['juice','banana','grape','muskmelon','watermelon','pineapple','pomegranate','mosambi','orange','avocado','dragon fruit','kiwi','apple','pear','strawberry','mango','sapota','seethaphal'], 'juice'],
    [['ice cream','ice-creams','scoop'], 'ice'],
    [['shake','falooda','lassi','milk shake','thick shake'], 'shake'],
    [['dessert','brownie','lava','pie','fried ice','cake'], 'dessert'],
    [['coffee','tea'], 'coffee'],
    [['choco','chocolate','chocoholic','snicker','oreo','rocher'], 'chocolate'],
    [['mocktail','mojito','lagoon','punch','temple','colada'], 'mocktail'],
    [['fruit'], 'fruit']
  ];

  function hash(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
    return Math.abs(h >>> 0);
  }

  function choose(name) {
    const value = String(name || '').toLowerCase();
    const match = rules.find(([terms]) => terms.some(term => value.includes(term)));
    if (!match) return null;
    const pool = pools[match[1]] || pools.dessert;
    return pool[hash(value) % pool.length];
  }

  function apply() {
    document.querySelectorAll('.card').forEach(card => {
      const title = card.querySelector('.card-info h3')?.textContent || '';
      const url = choose(title);
      const image = card.querySelector('.card-image img');
      if (!url || !image) return;
      if (!image.dataset.chocodewImage || image.dataset.chocodewImage !== url) {
        image.dataset.chocodewImage = url;
        image.src = url;
        image.loading = 'lazy';
        image.decoding = 'async';
      }
    });
  }

  const root = document.getElementById('root');
  if (root) {
    const observer = new MutationObserver(() => window.requestAnimationFrame(apply));
    observer.observe(root, { childList: true, subtree: true });
  }
  setTimeout(apply, 250);
  setTimeout(apply, 900);
})();
