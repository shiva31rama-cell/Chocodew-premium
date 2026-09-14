import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, ChevronRight, Heart, Minus, Plus, Search, ShoppingBag, X, Languages } from 'lucide-react';
import { categories, type MenuItem } from './data/menu';
import './styles.css';

type Lang = 'en' | 'te';
type CartItem = MenuItem & { qty: number; category: string };

const firstPrice = (price: string) => {
  const match = price.match(/\d+/);
  return match ? Number(match[0]) : 0;
};
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

// Telugu here is a phonetic script version of the existing English menu names,
// not a translation of the dish names. This keeps the restaurant's original naming.
const teWords: Record<string, string> = {
  chocodew:'చోకోడ్యూ', the:'ది', bakeshop:'బేక్‌షాప్', appetizers:'అపెటైజర్స్', salads:'సలాడ్స్', omlet:'ఆమ్లెట్', maggi:'మ్యాగీ',
  'fried':'ఫ్రైడ్', chicken:'చికెన్', white:'వైట్', sauce:'సాస్', pasta:'పాస్తా', red:'రెడ్', burger:'బర్గర్', sandwich:'సాండ్‌విచ్',
  subs:'సబ్స్', wraps:'వ్రాప్స్', rolls:'రోల్స్', pizza:'పిజ్జా', fruit:'ఫ్రూట్', juices:'జ్యూసెస్', ice:'ఐస్', creams:'క్రీమ్స్',
  milk:'మిల్క్', shakes:'షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్', beverages:'బెవరేజెస్', stone:'స్టోన్', base:'బేస్',
  thick:'థిక్', shake:'షేక్', corn:'కార్న్', samosa:'సమోసా', roll:'రోల్', garlic:'గార్లిక్', bread:'బ్రెడ్', french:'ఫ్రెంచ్', fries:'ఫ్రైస్',
  salt:'సాల్ట్', masala:'మసాలా', periperi:'పెరి పెరి', cheese:'చీజ్', veg:'వెజ్', fresh:'ఫ్రెష్', exotic:'ఎగ్జాటిక్', sweet:'స్వీట్',
  plain:'ప్లెయిన్', egg:'ఎగ్', boiled:'బాయిల్డ్', boild:'బాయిల్డ్', '1pc':'1 పీసీ', '2pc':'2 పీసీ', creamy:'క్రీమీ', mushroom:'మష్రూమ్',
  double:'డబుల్', arabita:'అరబియాటా', sausage:'సాసేజ్', paneer:'పనీర్', crispy:'క్రిస్పీ', butter:'బట్టర్', fish:'ఫిష్', mutton:'మటన్',
  grilled:'గ్రిల్డ్', hot:'హాట్', dog:'డాగ్', american:'అమెరికన్', panner:'పనీర్', '65':'65', shawarma:'షావర్మా', margarita:'మార్గరిటా',
  baby:'బేబీ', hawaiian:'హవాయియన్', spicy:'స్పైసీ', mushroom:'మష్రూమ్', bbq:'బీబీక్యూ', supreme:'సుప్రీమ్', schezwan:'షెజ్వాన్',
  europa:'యూరోపా', tikka:'టిక్కా', keema:'కీమా', banana:'బనానా', cashew:'కాజూ', grape:'గ్రేప్', muskmelon:'మస్క్‌మెలన్', watermelon:'వాటర్‌మెలన్',
  pineapple:'పైన్‌యాపిల్', apple:'యాపిల్', pomegranate:'పోమెగ్రనేట్', lime:'లైమ్', mosambi:'మోసంబి', orange:'ఆరెంజ్', avocado:'అవకాడో',
  dragon:'డ్రాగన్', kiwi:'కివీ', green:'గ్రీన్', pear:'పియర్', dry:'డ్రై', strawberry:'స్ట్రాబెర్రీ', sapota:'సపోటా', chikoo:'చిక్కూ',
  seethaphal:'సీతాఫల్', mango:'మ్యాంగో', anjeer:'అంజీర్', badam:'బాదం', caramel:'క్యారమెల్', nut:'నట్', nuts:'నట్స్', temptation:'టెంప్టేషన్',
  pista:'పిస్తా', honey:'హనీ', almond:'ఆల్మండ్', kaju:'కాజూ', kismis:'కిస్మిస్', kesar:'కేసర్', nutty:'నట్టి', delight:'డిలైట్', belgium:'బెల్జియం',
  dark:'డార్క్', chocolate:'చాక్లెట్', choco:'చోకో', chips:'చిప్స్', rocco:'రొక్కో', black:'బ్లాక్', forest:'ఫారెస్ట్', butterscotch:'బటర్‌స్కాచ్',
  honeymoon:'హనీమూన్', vanilla:'వెనిల్లా', blackcurrant:'బ్లాక్‌కరెంట్', litchi:'లిచీ', 'mango-pineapple':'మ్యాంగో పైన్‌యాపిల్', pina:'పినా',
  chikki:'చిక్కీ', tutty:'టుట్టీ', fruity:'ఫ్రూటీ', american:'అమెరికన్', mania:'మానియా', fried:'ఫ్రైడ్', brownie:'బ్రౌనీ', with:'విత్',
  lava:'లావా', pie:'పై', salad:'సలాడ్', berry:'బెర్రీ', punch:'పంచ్', blue:'బ్లూ', angle:'యాంగిల్', lagoon:'లగూన్', temptation:'టెంప్టేషన్',
  beer:'బీర్', fantasy:'ఫ్యాంటసీ', colada:'కొలాడా', gingerly:'జింజర్లీ', shirley:'షిర్లీ', temple:'టెంపుల్', triple:'ట్రిపుల్', player:'ప్లేయర్',
  virgin:'వర్జిన్', mojito:'మోజిటో', sunset:'సన్‌సెట్', rose:'రోజ్', punch:'పంచ్', falooda:'ఫలూదా', coffee:'కాఫీ', lassi:'లస్సీ', buttermilk:'బటర్‌మిల్క్',
  chocoholic:'చోకోహాలిక్', snicker:'స్నికర్', kicker:'కిక్కర్', oreo:'ఓరియో', chocolava:'చోకోలావా', break:'బ్రేక్', devil:'డెవిల్', bite:'బైట్',
  ferror:'ఫెర్రో', rocher:'రోచర్', rocherlicks:'రోచర్‌లిక్స్', overload:'ఓవర్‌లోడ్', monkey:'మంకీ', lover:'లవర్', 'ferror-rocher':'ఫెర్రో రోచర్',
  'freshly':'ఫ్రెష్‌గా', prepared:'ప్రిపేర్డ్', 'fruit':'ఫ్రూట్', 'dry':'డ్రై', 'dryfruit':'డ్రై ఫ్రూట్', 'chicken':'చికెన్'
};

const categoryTe: Record<string, string> = {
  appetizers:'అపెటైజర్స్', salads:'సలాడ్స్', omlet:'ఆమ్లెట్', maggi:'మ్యాగీ', 'fried-chicken':'ఫ్రైడ్ చికెన్', 'white-pasta':'వైట్ సాస్ పాస్తా',
  'red-pasta':'రెడ్ సాస్ పాస్తా', burger:'బర్గర్', sandwich:'సాండ్‌విచ్', subs:'సబ్స్', wraps:'వ్రాప్స్ & రోల్స్', pizza:'పిజ్జా',
  'fruit-juices':'ఫ్రూట్ జ్యూసెస్', 'ice-creams':'ఐస్ క్రీమ్స్ & మిల్క్ షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్',
  beverages:'బెవరేజెస్', 'stone-base':'స్టోన్ బేస్ & థిక్ షేక్'
};

const transliterate = (text: string) => text.split(/(\s+|\/|·|\(|\)|\+|-)/).map((part) => {
  const key = part.toLowerCase();
  if (!part.trim() || /^[\/·()+-]$/.test(part) || /^\d/.test(part)) return part;
  return teWords[key] || part;
}).join('');

const displayName = (name: string, lang: Lang) => lang === 'te' ? transliterate(name) : name;
const displayCategory = (category: { id: string; name: string }, lang: Lang) => lang === 'te' ? (categoryTe[category.id] || transliterate(category.name)) : category.name;

function App() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('all');
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('chocodew-lang') as Lang) || 'en');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selected, setSelected] = useState<(MenuItem & { category: string }) | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem('chocodew-lang', lang);
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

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
        items: category.items.filter((item) => {
          if (!term) return true;
          const teName = transliterate(item.name).toLowerCase();
          return item.name.toLowerCase().includes(term) || teName.includes(term);
        }),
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
          <div className="nav-actions">
            <button className="lang-switch" onClick={() => setLang((current) => current === 'en' ? 'te' : 'en')} aria-label="Switch language">
              <Languages size={17} /><span className={lang === 'en' ? 'selected' : ''}>EN</span><i>/</i><span className={lang === 'te' ? 'selected' : ''}>తెలుగు</span>
            </button>
            <button className="cart-pill" onClick={() => setCartOpen(true)} aria-label="Open bag">
              <ShoppingBag size={18} /><span>{lang === 'te' ? 'బ్యాగ్' : 'Bag'}</span>{count > 0 && <b>{count}</b>}
            </button>
          </div>
        </nav>
        <div className="hero-copy">
          <p className="overline">BAKED WITH LOVE · SERVED WITH STYLE</p>
          <h1>Little moments,<br /><em>sweetly made.</em></h1>
          <p>{lang === 'te' ? 'హ్యాండ్‌క్రాఫ్టెడ్ బేక్స్, ఇండల్జెంట్ షేక్స్, కంఫర్ట్ ఫుడ్ మరియు కేఫే ఫేవరెట్స్‌ను ఎక్స్‌ప్లోర్ చేయండి.' : 'Explore handcrafted bakes, indulgent shakes, comfort food and café favourites.'}</p>
        </div>
        <div className="hero-search">
          <Search size={19} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={lang === 'te' ? 'మీ క్రేవింగ్‌ను వెతకండి…' : 'Search your craving…'} aria-label="Search menu" />
          <kbd>⌘ K</kbd>
        </div>
      </header>

      <div className="sticky-nav">
        <div className="chips">
          <button className={active === 'all' ? 'active' : ''} onClick={() => setActive('all')}>{lang === 'te' ? 'అన్నీ' : 'All'}</button>
          {categories.map((category) => (
            <button key={category.id} className={active === category.id ? 'active' : ''} onClick={() => setActive(category.id)}>
              {category.icon} {displayCategory(category, lang)}
            </button>
          ))}
        </div>
      </div>

      <main>
        {filtered.map((category, categoryIndex) => (
          <section className="menu-section" id={category.id} key={category.id}>
            <div className="section-head">
              <div><span>{String(categoryIndex + 1).padStart(2, '0')} · {category.eyebrow}</span><h2>{displayCategory(category, lang)}</h2></div>
              <img src={category.image} alt="" loading="lazy" />
            </div>
            <div className="grid">
              {category.items.map((item, itemIndex) => (
                <article className={`card ${itemIndex === 0 ? 'featured' : ''}`} key={item.id} onClick={() => setSelected({ ...item, category: displayCategory(category, lang) })}>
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
                    <div><h3>{displayName(item.name, lang)}</h3><p>{item.note || `${displayCategory(category, lang)} · freshly prepared`}</p></div>
                    <div className="price">{money(firstPrice(item.price))}{item.price.includes('/') && <small> from</small>}</div>
                  </div>
                  <button className="add" onClick={(event) => { event.stopPropagation(); add(item, category.name); }}><Plus size={17} /> {lang === 'te' ? 'జోడించు' : 'Add'}</button>
                </article>
              ))}
            </div>
          </section>
        ))}
        {filtered.length === 0 && <div className="no-results"><Search size={28} /><h2>{lang === 'te' ? 'క్రేవింగ్స్ దొరకలేదు' : 'No cravings found'}</h2><p>{lang === 'te' ? 'మరో డిష్, డ్రింక్ లేదా డెజర్ట్ ప్రయత్నించండి.' : 'Try a different dish, drink or dessert.'}</p></div>}
      </main>

      <footer>
        <div><span className="brand-mark">C</span><h2>Chocodew</h2><p>The Bakeshop</p></div>
        <p>{lang === 'te' ? 'మంచి ఫుడ్. వెచ్చని జ్ఞాపకాలు. ✦' : 'Good food. Warm memories. ✦'}</p>
      </footer>
      <button className="top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={17} /></button>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="detail" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)} aria-label="Close"><X /></button>
            <img src={selected.image} alt="" />
            <div className="detail-copy">
              <span>{selected.category}</span><h2>{displayName(selected.name, lang)}</h2>
              <p>{selected.note || (lang === 'te' ? 'Chocodewలో ఫ్రెష్‌గా ప్రిపేర్ చేయబడుతుంది. మీ తదుపరి కేఫే మోమెంట్‌కు ఒక డెలిషియస్ పిక్.' : 'Prepared fresh at Chocodew with carefully selected ingredients. A delicious pick for your next café moment.')}</p>
              <strong>{selected.price.includes('/') ? `${money(firstPrice(selected.price))} · see sizes` : money(firstPrice(selected.price))}</strong>
              <button className="primary" onClick={() => { add(selected, selected.category); setSelected(null); setCartOpen(true); }}><ShoppingBag size={18} /> {lang === 'te' ? 'బ్యాగ్‌కు జోడించు' : 'Add to bag'}</button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-head"><div><span>{lang === 'te' ? 'మీ ఆర్డర్' : 'Your order'}</span><h2>{lang === 'te' ? 'మీ బ్యాగ్' : 'Your Bag'}</h2></div><button className="close" onClick={() => setCartOpen(false)} aria-label="Close"><X /></button></div>
            {cart.length === 0 ? <div className="empty"><ShoppingBag size={38} /><h3>{lang === 'te' ? 'మీ బ్యాగ్ వెయిటింగ్‌లో ఉంది' : 'Your bag is waiting'}</h3><p>{lang === 'te' ? 'మెనూ నుంచి ఏదైనా డెలిషియస్‌గా యాడ్ చేయండి.' : 'Add something delicious from the menu.'}</p></div> : <>
              <div className="cart-list">{cart.map((item) => <div className="cart-row" key={item.id}>
                <img src={item.image} alt="" /><div><h3>{displayName(item.name, lang)}</h3><strong>{money(firstPrice(item.price))}</strong>
                  <div className="qty"><button onClick={() => changeQty(item.id, -1)} aria-label="Decrease"><Minus size={13} /></button><span>{item.qty}</span><button onClick={() => changeQty(item.id, 1)} aria-label="Increase"><Plus size={13} /></button></div>
                </div>
              </div>)}</div>
              <div className="checkout"><div><span>{lang === 'te' ? 'మొత్తం' : 'Total'}</span><strong>{money(total)}</strong></div><button className="primary">{lang === 'te' ? 'ఆర్డర్ ప్లేస్ చేయండి' : 'Place order'} <ChevronRight size={18} /></button></div>
            </>}
          </aside>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
