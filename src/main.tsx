import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, ChevronRight, Heart, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { categories, type MenuItem } from './data/menu';
import './styles.css';

type CartItem = MenuItem & { qty: number; category: string };

const firstPrice = (price: string) => {
  const match = price.match(/\d+/);
  return match ? Number(match[0]) : 0;
};
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

function App() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selected, setSelected] = useState<(MenuItem & { category: string }) | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.hero-search input')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => !term || item.name.toLowerCase().includes(term)),
      }))
      .filter((category) => active === 'all' || category.id === active)
      .filter((category) => category.items.length > 0);
  }, [active, query]);

  const add = (item: MenuItem, category: string) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) return current.map((entry) => entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry);
      return [...current, { ...item, category, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((current) => current.flatMap((item) => {
      if (item.id !== id) return [item];
      const qty = item.qty + delta;
      return qty > 0 ? [{ ...item, qty }] : [];
    }));
  };

  const total = cart.reduce((sum, item) => sum + firstPrice(item.price) * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="app">
      <header className="hero">
        <div className="grain" />
        <nav>
          <div className="brand">
            <span className="brand-mark">C</span>
            <div><strong>Chocodew</strong><small>THE BAKESHOP</small></div>
          </div>
          <button className="cart-pill" onClick={() => setCartOpen(true)} aria-label="Open bag">
            <ShoppingBag size={18} /><span>Bag</span>{count > 0 && <b>{count}</b>}
          </button>
        </nav>
        <div className="hero-copy">
          <p className="overline">BAKED WITH LOVE · SERVED WITH STYLE</p>
          <h1>Little moments,<br /><em>sweetly made.</em></h1>
          <p>Explore handcrafted bakes, indulgent shakes, comfort food and café favourites.</p>
        </div>
        <div className="hero-search">
          <Search size={19} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your craving…" aria-label="Search menu" />
          <kbd>⌘ K</kbd>
        </div>
      </header>

      <div className="sticky-nav">
        <div className="chips">
          <button className={active === 'all' ? 'active' : ''} onClick={() => setActive('all')}>All</button>
          {categories.map((category) => (
            <button key={category.id} className={active === category.id ? 'active' : ''} onClick={() => setActive(category.id)}>
              {category.icon} {category.name}
            </button>
          ))}
        </div>
      </div>

      <main>
        {filtered.map((category, categoryIndex) => (
          <section className="menu-section" id={category.id} key={category.id}>
            <div className="section-head">
              <div><span>{String(categoryIndex + 1).padStart(2, '0')} · {category.eyebrow}</span><h2>{category.name}</h2></div>
              <img src={category.image} alt="" loading="lazy" />
            </div>
            <div className="grid">
              {category.items.map((item, itemIndex) => (
                <article className={`card ${itemIndex === 0 ? 'featured' : ''}`} key={item.id} onClick={() => setSelected({ ...item, category: category.name })}>
                  <div className="card-image">
                    <img src={item.image || category.image} alt="" loading="lazy" />
                    <button className="like" aria-label={`Favourite ${item.name}`} onClick={(event) => {
                      event.stopPropagation();
                      setLiked((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]);
                    }}>
                      <Heart size={16} fill={liked.includes(item.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="card-info">
                    <div><h3>{item.name}</h3><p>{item.note || `${category.name} · freshly prepared`}</p></div>
                    <div className="price">{money(firstPrice(item.price))}{item.price.includes('/') && <small> from</small>}</div>
                  </div>
                  <button className="add" onClick={(event) => { event.stopPropagation(); add(item, category.name); }}><Plus size={17} /> Add</button>
                </article>
              ))}
            </div>
          </section>
        ))}
        {filtered.length === 0 && <div className="no-results"><Search size={28} /><h2>No cravings found</h2><p>Try a different dish, drink or dessert.</p></div>}
      </main>

      <footer>
        <div><span className="brand-mark">C</span><h2>Chocodew</h2><p>The Bakeshop</p></div>
        <p>Good food. Warm memories. ✦</p>
      </footer>
      <button className="top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={17} /></button>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="detail" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)} aria-label="Close"><X /></button>
            <img src={selected.image} alt="" />
            <div className="detail-copy">
              <span>{selected.category}</span><h2>{selected.name}</h2>
              <p>{selected.note || 'Prepared fresh at Chocodew with carefully selected ingredients. A delicious pick for your next café moment.'}</p>
              <strong>{selected.price.includes('/') ? `${money(firstPrice(selected.price))} · see sizes` : money(firstPrice(selected.price))}</strong>
              <button className="primary" onClick={() => { add(selected, selected.category); setSelected(null); setCartOpen(true); }}><ShoppingBag size={18} /> Add to bag</button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-head"><div><span>Your order</span><h2>Your Bag</h2></div><button className="close" onClick={() => setCartOpen(false)} aria-label="Close"><X /></button></div>
            {cart.length === 0 ? <div className="empty"><ShoppingBag size={38} /><h3>Your bag is waiting</h3><p>Add something delicious from the menu.</p></div> : <>
              <div className="cart-list">{cart.map((item) => <div className="cart-row" key={item.id}>
                <img src={item.image} alt="" /><div><h3>{item.name}</h3><strong>{money(firstPrice(item.price))}</strong>
                  <div className="qty"><button onClick={() => changeQty(item.id, -1)} aria-label="Decrease"><Minus size={13} /></button><span>{item.qty}</span><button onClick={() => changeQty(item.id, 1)} aria-label="Increase"><Plus size={13} /></button></div>
                </div>
              </div>)}</div>
              <div className="checkout"><div><span>Total</span><strong>{money(total)}</strong></div><button className="primary">Place order <ChevronRight size={18} /></button></div>
            </>}
          </aside>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
