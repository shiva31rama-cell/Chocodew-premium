import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Clock3, Facebook, Heart, Instagram, Languages, Mail, MapPin, Minus, Phone, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { categories, type MenuItem } from './data/menu';
import './styles.css';

type Lang = 'en' | 'te';
type Variant = { label: string; price: number };
type SelectedDish = { item: MenuItem; categoryId: string; categoryName: string };
type CartItem = { key: string; item: MenuItem; categoryId: string; categoryName: string; variant: Variant; quantity: number };

const RESTAURANT_PHONE = '+918886233333';
const SUPPORT_PHONE = '+918985579991';
const EMAIL = 'chocodew@outlook.com';
const ADDRESS = '3-1-45, Undi Road, Balusumoodi, Somavaram, Bhimavaram, Andhra Pradesh 534202.';
const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Chocodew%20the%20bakeshop%2C%203-1-45%2C%20Undi%20Road%2C%20Balusumoodi%2C%20Bhimavaram%2C%20Andhra%20Pradesh%20534202';
const FACEBOOK_URL = 'https://www.facebook.com/chocodew.in/';
const INSTAGRAM_URL = 'https://www.instagram.com/chocodew_bvrm/';

const WAIT_TIMES: Record<string, string> = {
  appetizers: '10–15 min', salads: '5–10 min', omlet: '8–12 min', maggi: '8–12 min',
  'fried-chicken': '15–20 min', 'white-pasta': '15–20 min', 'red-pasta': '15–20 min',
  burger: '15–20 min', sandwich: '10–15 min', subs: '10–15 min', wraps: '10–15 min',
  pizza: '20–25 min', 'fruit-juices': '5–10 min', 'ice-creams': '5–10 min', desserts: '8–12 min',
  mocktails: '5–10 min', beverages: '5–10 min', 'stone-base': '10–15 min',
};

const teWords: Record<string, string> = {
  appetizers:'అపెటైజర్స్', salads:'సలాడ్స్', omlet:'ఆమ్లెట్', maggi:'మ్యాగీ', fried:'ఫ్రైడ్', chicken:'చికెన్', white:'వైట్', sauce:'సాస్', pasta:'పాస్తా', red:'రెడ్', burger:'బర్గర్', sandwich:'సాండ్‌విచ్', subs:'సబ్స్', wraps:'వ్రాప్స్', rolls:'రోల్స్', pizza:'పిజ్జా', fruit:'ఫ్రూట్', juices:'జ్యూసెస్', ice:'ఐస్', creams:'క్రీమ్స్', milk:'మిల్క్', shakes:'షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్', beverages:'బెవరేజెస్', stone:'స్టోన్', base:'బేస్', thick:'థిక్', shake:'షేక్', corn:'కార్న్', samosa:'సమోసా', roll:'రోల్', garlic:'గార్లిక్', bread:'బ్రెడ్', french:'ఫ్రెంచ్', fries:'ఫ్రైస్', salt:'సాల్ట్', masala:'మసాలా', periperi:'పెరి పెరి', cheese:'చీజ్', veg:'వెజ్', fresh:'ఫ్రెష్', exotic:'ఎగ్జాటిక్', sweet:'స్వీట్', plain:'ప్లెయిన్', egg:'ఎగ్', boiled:'బాయిల్డ్', boild:'బాయిల్డ్', creamy:'క్రీమీ', mushroom:'మష్రూమ్', double:'డబుల్', arabita:'అరబియాటా', sausage:'సాసేజ్', paneer:'పనీర్', panner:'పనీర్', crispy:'క్రిస్పీ', butter:'బట్టర్', fish:'ఫిష్', mutton:'మటన్', grilled:'గ్రిల్డ్', hot:'హాట్', dog:'డాగ్', american:'అమెరికన్', shawarma:'షావర్మా', margarita:'మార్గరిటా', baby:'బేబీ', hawaiian:'హవాయియన్', spicy:'స్పైసీ', bbq:'బీబీక్యూ', supreme:'సుప్రీమ్', schezwan:'షెజ్వాన్', europa:'యూరోపా', tikka:'టిక్కా', keema:'కీమా', banana:'బనానా', cashew:'కాజూ', grape:'గ్రేప్', muskmelon:'మస్క్‌మెలన్', watermelon:'వాటర్‌మెలన్', pineapple:'పైన్‌యాపిల్', apple:'యాపిల్', pomegranate:'పోమెగ్రనేట్', lime:'లైమ్', mosambi:'మోసంబి', orange:'ఆరెంజ్', avocado:'అవకాడో', dragon:'డ్రాగన్', kiwi:'కివీ', green:'గ్రీన్', pear:'పియర్', dry:'డ్రై', strawberry:'స్ట్రాబెర్రీ', sapota:'సపోటా', chikoo:'చిక్కూ', seethaphal:'సీతాఫల్', mango:'మ్యాంగో', standard:'స్టాండర్డ్', regular:'రెగ్యులర్', large:'లార్జ్', scoop:'స్కూప్', option:'ఆప్షన్', extra:'ఎక్స్‌ట్రా', 'milk-shake':'మిల్క్ షేక్', 'thick-shake':'థిక్ షేక్'
};

const categoryTe: Record<string, string> = {
  appetizers:'అపెటైజర్స్', salads:'సలాడ్స్', omlet:'ఆమ్లెట్', maggi:'మ్యాగీ', 'fried-chicken':'ఫ్రైడ్ చికెన్', 'white-pasta':'వైట్ సాస్ పాస్తా', 'red-pasta':'రెడ్ సాస్ పాస్తా', burger:'బర్గర్', sandwich:'సాండ్‌విచ్', subs:'సబ్స్', wraps:'వ్రాప్స్ & రోల్స్', pizza:'పిజ్జా', 'fruit-juices':'ఫ్రూట్ జ్యూసెస్', 'ice-creams':'ఐస్ క్రీమ్స్ & మిల్క్ షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్', beverages:'బెవరేజెస్', 'stone-base':'స్టోన్ బేస్ & థిక్ షేక్స్'
};

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const pricesFrom = (price: string) => (price.match(/\d+(?:\.\d+)?/g) || []).map(Number);

function transliterate(text: string) {
  return text.split(/(\s+|\/|·|\(|\)|\+|-)/).map((part) => {
    if (!part.trim() || /^[\/·()+-]$/.test(part) || /^\d/.test(part)) return part;
    return teWords[part.toLowerCase()] || part;
  }).join('');
}

function variantLabels(categoryId: string, count: number): string[] {
  if (count <= 1) return ['Standard'];
  if (categoryId === 'ice-creams') return count === 3 ? ['Scoop', 'Milk Shake', 'Thick Shake'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
  if (categoryId === 'stone-base') return count === 3 ? ['Regular', 'Large', 'Thick Shake'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
  if (categoryId === 'pizza' || categoryId === 'burger' || categoryId === 'sandwich' || categoryId === 'desserts') return count === 2 ? ['Regular', 'Large'] : ['Regular', 'Large', 'Extra'];
  return count === 2 ? ['Regular', 'Large'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
}

function getVariants(item: MenuItem, categoryId: string): Variant[] {
  const values = pricesFrom(item.price);
  const labels = variantLabels(categoryId, values.length);
  return values.map((price, index) => ({ price, label: labels[index] || `Option ${index + 1}` }));
}

function displayName(name: string, lang: Lang) { return lang === 'te' ? transliterate(name) : name; }
function displayCategory(category: { id: string; name: string }, lang: Lang) { return lang === 'te' ? categoryTe[category.id] || transliterate(category.name) : category.name; }

function readStorage(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch {}
}

function readJsonArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = readStorage(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed as T[] : fallback;
  } catch { return fallback; }
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<CartItem>;
  return Boolean(
    typeof row.key === 'string' &&
    typeof row.categoryId === 'string' &&
    typeof row.categoryName === 'string' &&
    row.item && typeof row.item.name === 'string' &&
    row.variant && typeof row.variant.label === 'string' &&
    Number.isFinite(row.variant.price) &&
    typeof row.quantity === 'number' && Number.isInteger(row.quantity) && row.quantity > 0
  );
}

function App() {
  const [lang, setLang] = useState<Lang>(() => readStorage('chocodew-lang') === 'te' ? 'te' : 'en');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState<SelectedDish | null>(null);
  const [variantIndex, setVariantIndex] = useState(0);
  const [favourites, setFavourites] = useState<string[]>(() => readJsonArray<unknown>('chocodew-favourites', []).filter((value): value is string => typeof value === 'string'));
  const [cart, setCart] = useState<CartItem[]>(() => readJsonArray<unknown>('chocodew-cart', []).filter(isCartItem));
  const [cartOpen, setCartOpen] = useState(false);
  const [waiterView, setWaiterView] = useState(false);

  useEffect(() => { writeStorage('chocodew-lang', lang); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { writeStorage('chocodew-favourites', JSON.stringify(favourites)); }, [favourites]);
  useEffect(() => { writeStorage('chocodew-cart', JSON.stringify(cart)); }, [cart]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector<HTMLInputElement>('.hero-search input')?.focus(); }
      if (event.key === 'Escape') { setSelected(null); setCartOpen(false); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter(c => active === 'all' || c.id === active).map(c => ({ ...c, items: c.items.filter(i => !q || i.name.toLowerCase().includes(q) || transliterate(i.name).toLowerCase().includes(q)) })).filter(c => c.items.length > 0);
  }, [active, query]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);

  const toggleFavourite = (id: string) => setFavourites(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);

  const addToCart = (item: MenuItem, categoryId: string, categoryName: string, variantIndexToAdd = 0) => {
    const variants = getVariants(item, categoryId);
    const variant = variants[variantIndexToAdd] || variants[0];
    if (!variant) return;
    const key = `${categoryId}:${item.id}:${variant.label}:${variant.price}`;
    setCart(current => {
      const existing = current.find(row => row.key === key);
      if (existing) return current.map(row => row.key === key ? { ...row, quantity: row.quantity + 1 } : row);
      return [...current, { key, item, categoryId, categoryName, variant, quantity: 1 }];
    });
  };

  const changeQuantity = (key: string, delta: number) => setCart(current => current.map(row => row.key === key ? { ...row, quantity: row.quantity + delta } : row).filter(row => row.quantity > 0));
  const removeCartItem = (key: string) => setCart(current => current.filter(row => row.key !== key));

  const openDish = (item: MenuItem, categoryId: string, categoryName: string) => { setSelected({ item, categoryId, categoryName }); setVariantIndex(0); };
  const addSelected = () => { if (!selected) return; addToCart(selected.item, selected.categoryId, selected.categoryName, variantIndex); setSelected(null); setCartOpen(true); };

  return (
    <div className="app">
      <style>{`.variant-picker{margin:20px 0}.variant-picker label{display:block;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);margin-bottom:9px}.variant-options{display:grid;gap:8px}.variant-options button{display:flex;align-items:center;justify-content:space-between;padding:12px 13px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);text-align:left}.variant-options button.selected{border-color:var(--caramel);background:#f7eadc;box-shadow:inset 0 0 0 1px var(--caramel)}.variant-options strong{margin:0!important;font-size:13px!important;color:var(--caramel)!important}`}</style>

      <header className="hero">
        <div className="grain" />
        <nav>
          <a className="brand-logo" href="#top" aria-label="Chocodew The Bakeshop">
            <img src="/chocodew-logo.svg" alt="Chocodew the bakeshop" />
          </a>
          <div className="nav-actions">
            <button className="lang-switch" onClick={() => setLang(lang === 'en' ? 'te' : 'en')} aria-label="Switch language">
              <Languages size={14}/><span className={lang === 'en' ? 'selected' : ''}>EN</span><i>/</i><span className={lang === 'te' ? 'selected' : ''}>తెలుగు</span>
            </button>
            <button className="cart-pill" onClick={() => { setCartOpen(true); setWaiterView(false); }} aria-label="Open my order">
              <ShoppingBag size={16}/><span>{lang === 'te' ? 'నా ఆర్డర్' : 'My Order'}</span><b>{cartCount}</b>
            </button>
          </div>
        </nav>

        <div className="hero-copy" id="top">
          <span className="overline">{lang === 'te' ? 'ప్రీమియం డిజిటల్ మెనూ' : 'Premium Digital Menu'}</span>
          <div className="hero-wordmark"><img src="/chocodew-logo.svg" alt="Chocodew the bakeshop" /></div>
          <p>{lang === 'te' ? 'మెనూను సులభంగా బ్రౌజ్ చేయండి, మీకు నచ్చినవి ఎంచుకోండి మరియు వెయిటర్ వచ్చినప్పుడు మీ ఆర్డర్ లిస్ట్‌ను చూపించండి.' : 'Browse the menu effortlessly, choose your favourites, and keep a simple order list ready to show your waiter.'}</p>
        </div>

        <div className="hero-search">
          <Search size={18}/>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={lang === 'te' ? 'మెనూలో వెతకండి...' : 'Search dishes, drinks & desserts...'} aria-label="Search menu" />
          {query ? <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><X size={16}/></button> : <kbd>Ctrl K</kbd>}
        </div>
      </header>

      <div className="sticky-nav"><div className="chips">
        <button className={active === 'all' ? 'active' : ''} onClick={() => setActive('all')}>{lang === 'te' ? 'అన్ని' : 'All'}</button>
        {categories.map(category => <button key={category.id} className={active === category.id ? 'active' : ''} onClick={() => setActive(category.id)}>{displayCategory(category, lang)}</button>)}
      </div></div>

      <main>
        {filtered.length ? filtered.map(category => (
          <section className="menu-section" id={category.id} key={category.id}>
            <div className="section-head">
              <div><span>{category.eyebrow}</span><h2>{displayCategory(category, lang)}</h2></div>
              {category.image && <img src={category.image} alt="" loading="lazy"/>}
            </div>
            <div className="grid">
              {category.items.map((item, index) => {
                const variants = getVariants(item, category.id);
                const isFav = favourites.includes(item.id);
                const first = variants[0];
                const wait = WAIT_TIMES[category.id] || '10–15 min';
                return (
                  <article className={index === 0 && category.items.length > 6 ? 'card featured' : 'card'} key={`${category.id}-${item.id}`} tabIndex={0} role="button" onClick={() => openDish(item, category.id, category.name)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDish(item, category.id, category.name); } }}>
                    <div className="card-image">
                      <img src={item.image || category.image || ''} alt={item.name} loading={index < 4 ? 'eager' : 'lazy'}/>
                      <button className={`like ${isFav ? 'liked' : ''}`} onClick={e => { e.stopPropagation(); toggleFavourite(item.id); }} aria-label={isFav ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`} aria-pressed={isFav}><Heart size={16} fill={isFav ? 'currentColor' : 'none'}/></button>
                    </div>
                    <div className="card-info">
                      <div className="card-copy"><h3>{displayName(item.name, lang)}</h3>{item.note && <p>{displayName(item.note, lang)}</p>}<span className="card-wait"><Clock3 size={11}/>{wait}</span></div>
                      <div className="price"><strong>{money(first?.price || 0)}</strong>{variants.length > 1 && <small>{lang === 'te' ? 'నుండి' : 'from'}</small>}</div>
                    </div>
                    <button className="add" onClick={e => { e.stopPropagation(); addToCart(item, category.id, category.name); }}><Plus size={14}/>{lang === 'te' ? 'ఆర్డర్ లిస్ట్‌కి యాడ్' : 'Add to my order'}</button>
                  </article>
                );
              })}
            </div>
          </section>
        )) : <div className="no-results"><Search size={30}/><h2>{lang === 'te' ? 'ఏ డిష్ దొరకలేదు' : 'No dishes found'}</h2><p>{lang === 'te' ? 'వేరే పేరు లేదా కేటగిరీతో ప్రయత్నించండి.' : 'Try another dish name or category.'}</p></div>}
      </main>

      <footer>
        <div className="footer-brand"><img src="/chocodew-logo.svg" alt="Chocodew the bakeshop"/><p>{lang === 'te' ? 'మీ టేబుల్ వద్ద సులభమైన డిజిటల్ మెనూ అనుభవం.' : 'A simpler digital menu experience for your table.'}</p></div>
        <div className="footer-grid">
          <div><span className="footer-label"><MapPin size={13}/> Address</span><p>{ADDRESS}</p><a href={MAP_URL} target="_blank" rel="noreferrer">{lang === 'te' ? 'మ్యాప్‌లో చూడండి' : 'Open in Maps'} <span>↗</span></a></div>
          <div><span className="footer-label"><Phone size={13}/> Contact</span><a href={`tel:${RESTAURANT_PHONE}`}>{RESTAURANT_PHONE}</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
          <div><span className="footer-label">Social</span><div className="socials"><a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17}/></a><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17}/></a></div></div>
        </div>
        <a className="support-button" href={`tel:${SUPPORT_PHONE}`}><Phone size={16}/><span>{lang === 'te' ? 'సపోర్ట్‌కు కాల్ చేయండి' : 'Call Support'}</span><strong>{SUPPORT_PHONE}</strong></a>
      </footer>

      <button className="top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top"><ArrowUp size={18}/></button>

      {selected && <div className="overlay" onClick={() => setSelected(null)}><div className="detail" role="dialog" aria-modal="true" aria-labelledby="dish-title" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={() => setSelected(null)} aria-label="Close"><X size={18}/></button>
        <img src={selected.item.image || categories.find(c => c.id === selected.categoryId)?.image || ''} alt={selected.item.name}/>
        <div className="detail-copy"><span>{displayCategory({id:selected.categoryId,name:selected.categoryName},lang)}</span><h2 id="dish-title">{displayName(selected.item.name,lang)}</h2>{selected.item.note && <p>{displayName(selected.item.note,lang)}</p>}
          <div className="detail-wait"><Clock3 size={14}/><span>{lang === 'te' ? 'అంచనా తయారీ సమయం' : 'Expected preparation time'}: <strong>{WAIT_TIMES[selected.categoryId] || '10–15 min'}</strong></span></div>
          {getVariants(selected.item,selected.categoryId).length > 1 ? <div className="variant-picker"><label>{lang === 'te' ? 'సైజ్ / ఆప్షన్ ఎంచుకోండి' : 'Choose size / option'}</label><div className="variant-options">{getVariants(selected.item,selected.categoryId).map((variant,index)=><button key={`${variant.label}-${variant.price}`} className={variantIndex===index?'selected':''} onClick={()=>setVariantIndex(index)}><span>{lang==='te'?transliterate(variant.label):variant.label}</span><strong>{money(variant.price)}</strong></button>)}</div></div> : null}
          <div className="detail-bottom"><strong>{money(getVariants(selected.item,selected.categoryId)[variantIndex]?.price || getVariants(selected.item,selected.categoryId)[0]?.price || 0)}</strong><button className="primary" onClick={addSelected}><Plus size={16}/>{lang === 'te' ? 'నా ఆర్డర్‌కి యాడ్ చేయండి' : 'Add to my order'}</button></div>
        </div>
      </div></div>}

      {cartOpen && <div className="cart-overlay" onClick={() => setCartOpen(false)}><aside className={`drawer ${waiterView ? 'waiter-view' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="drawer-head"><div><span>{waiterView ? 'READY FOR WAITER' : 'YOUR TABLE LIST'}</span><h2>{waiterView ? (lang === 'te' ? 'వెయిటర్‌కి చూపించండి' : 'Show to waiter') : (lang === 'te' ? 'నా ఆర్డర్' : 'My Order')}</h2></div><button className="close" onClick={() => setCartOpen(false)} aria-label="Close"><X size={18}/></button></div>
        {waiterView ? <div className="waiter-sheet"><div className="waiter-note">{lang === 'te' ? 'ఇది ఆన్‌లైన్ ఆర్డర్ కాదు. వెయిటర్ వచ్చినప్పుడు ఈ లిస్ట్‌ను చూపించండి.' : 'This is not an online checkout. Show this list to your waiter when they arrive.'}</div>{cart.length ? <div className="waiter-items">{cart.map(row => <div key={row.key}><span>{row.quantity} × {displayName(row.item.name,lang)} <small>{row.variant.label}</small></span><strong>{money(row.variant.price * row.quantity)}</strong></div>)}</div> : <div className="empty"><ShoppingBag size={34}/><h3>{lang === 'te' ? 'మీ లిస్ట్ ఖాళీగా ఉంది' : 'Your list is empty'}</h3></div>}<div className="waiter-total"><span>{lang === 'te' ? 'మొత్తం' : 'Estimated total'}</span><strong>{money(cartTotal)}</strong></div><button className="primary" onClick={() => setWaiterView(false)}>{lang === 'te' ? 'లిస్ట్ మార్చండి' : 'Edit my list'}</button></div> : <>{cart.length ? <div className="cart-list">{cart.map(row => <div className="cart-row" key={row.key}><img src={row.item.image || categories.find(c=>c.id===row.categoryId)?.image || ''} alt=""/><div className="cart-row-copy"><h3>{displayName(row.item.name,lang)}</h3><small>{row.variant.label} · {money(row.variant.price)}</small><div className="qty"><button onClick={() => changeQuantity(row.key,-1)} aria-label="Decrease"><Minus size={13}/></button><span>{row.quantity}</span><button onClick={() => changeQuantity(row.key,1)} aria-label="Increase"><Plus size={13}/></button><button className="remove" onClick={() => removeCartItem(row.key)} aria-label="Remove"><Trash2 size={13}/></button></div></div></div>)}</div> : <div className="empty"><ShoppingBag size={34}/><h3>{lang === 'te' ? 'మీ ఆర్డర్ లిస్ట్ ఖాళీగా ఉంది' : 'Your order list is empty'}</h3><p>{lang === 'te' ? 'మెనూ నుంచి మీకు నచ్చినవి యాడ్ చేయండి.' : 'Add dishes from the menu as you browse.'}</p></div>}<div className="checkout"><div><span>{lang === 'te' ? 'అంచనా మొత్తం' : 'Estimated total'}</span><strong>{money(cartTotal)}</strong></div><button className="primary" disabled={!cart.length} onClick={() => setWaiterView(true)}><ShoppingBag size={16}/>{lang === 'te' ? 'వెయిటర్‌కి చూపించండి' : 'Show order to waiter'}</button><small>{lang === 'te' ? 'ఆన్‌లైన్ పేమెంట్ లేదా ఆటోమేటిక్ ఆర్డర్ పంపడం లేదు.' : 'No online payment or automatic order submission.'}</small></div></>}
      </aside></div>}

      {cartCount > 0 && <button className="mobile-order-bar" onClick={() => {setCartOpen(true);setWaiterView(false)}}><span><ShoppingBag size={16}/>{lang === 'te' ? 'నా ఆర్డర్' : 'My Order'} <b>{cartCount}</b></span><strong>{money(cartTotal)}</strong><span>→</span></button>}
    </div>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root was not found.');
createRoot(rootElement).render(<React.StrictMode><App /></React.StrictMode>);
export default App;
