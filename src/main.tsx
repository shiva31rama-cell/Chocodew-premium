import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Clock3, Heart, Languages, Search, X } from 'lucide-react';
import { categories, type MenuItem } from './data/menu';
import './styles.css';

type Lang = 'en' | 'te';
type Variant = { label: string; price: number };
type SelectedDish = { item: MenuItem; categoryId: string; categoryName: string };

const WAIT_TIMES: Record<string, string> = {
  appetizers: '10–15 min', salads: '5–10 min', omlet: '8–12 min', maggi: '8–12 min',
  'fried-chicken': '15–20 min', 'white-pasta': '15–20 min', 'red-pasta': '15–20 min',
  burger: '15–20 min', sandwich: '10–15 min', subs: '10–15 min', wraps: '10–15 min',
  pizza: '20–25 min', 'fruit-juices': '5–10 min', 'ice-creams': '5–10 min',
  desserts: '8–12 min', mocktails: '5–10 min', beverages: '5–10 min', 'stone-base': '10–15 min',
};

const teWords: Record<string, string> = {
  chocodew:'చోకోడ్యూ', the:'ది', bakeshop:'బేక్‌షాప్', appetizers:'అపెటైజర్స్', salads:'సలాడ్స్',
  omlet:'ఆమ్లెట్', maggi:'మ్యాగీ', fried:'ఫ్రైడ్', chicken:'చికెన్', white:'వైట్', sauce:'సాస్',
  pasta:'పాస్తా', red:'రెడ్', burger:'బర్గర్', sandwich:'సాండ్‌విచ్', subs:'సబ్స్', wraps:'వ్రాప్స్',
  rolls:'రోల్స్', pizza:'పిజ్జా', fruit:'ఫ్రూట్', juices:'జ్యూసెస్', ice:'ఐస్', creams:'క్రీమ్స్',
  milk:'మిల్క్', shakes:'షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్', beverages:'బెవరేజెస్',
  stone:'స్టోన్', base:'బేస్', thick:'థిక్', shake:'షేక్', corn:'కార్న్', samosa:'సమోసా', roll:'రోల్',
  garlic:'గార్లిక్', bread:'బ్రెడ్', french:'ఫ్రెంచ్', fries:'ఫ్రైస్', salt:'సాల్ట్', masala:'మసాలా',
  periperi:'పెరి పెరి', cheese:'చీజ్', veg:'వెజ్', fresh:'ఫ్రెష్', exotic:'ఎగ్జాటిక్', sweet:'స్వీట్',
  plain:'ప్లెయిన్', egg:'ఎగ్', boiled:'బాయిల్డ్', boild:'బాయిల్డ్', creamy:'క్రీమీ', mushroom:'మష్రూమ్',
  double:'డబుల్', arabita:'అరబియాటా', sausage:'సాసేజ్', paneer:'పనీర్', panner:'పనీర్', crispy:'క్రిస్పీ',
  butter:'బట్టర్', fish:'ఫిష్', mutton:'మటన్', grilled:'గ్రిల్డ్', hot:'హాట్', dog:'డాగ్', american:'అమెరికన్',
  shawarma:'షావర్మా', margarita:'మార్గరిటా', baby:'బేబీ', hawaiian:'హవాయియన్', spicy:'స్పైసీ', bbq:'బీబీక్యూ',
  supreme:'సుప్రీమ్', schezwan:'షెజ్వాన్', europa:'యూరోపా', tikka:'టిక్కా', keema:'కీమా', banana:'బనానా',
  cashew:'కాజూ', grape:'గ్రేప్', muskmelon:'మస్క్‌మెలన్', watermelon:'వాటర్‌మెలన్', pineapple:'పైన్‌యాపిల్',
  apple:'యాపిల్', pomegranate:'పోమెగ్రనేట్', lime:'లైమ్', mosambi:'మోసంబి', orange:'ఆరెంజ్', avocado:'అవకాడో',
  dragon:'డ్రాగన్', kiwi:'కివీ', green:'గ్రీన్', pear:'పియర్', dry:'డ్రై', strawberry:'స్ట్రాబెర్రీ', sapota:'సపోటా',
  chikoo:'చిక్కూ', seethaphal:'సీతాఫల్', mango:'మ్యాంగో', standard:'స్టాండర్డ్', regular:'రెగ్యులర్', large:'లార్జ్',
  scoop:'స్కూప్', option:'ఆప్షన్', extra:'ఎక్స్‌ట్రా', 'milk-shake':'మిల్క్ షేక్', 'thick-shake':'థిక్ షేక్',
};

const categoryTe: Record<string, string> = {
  appetizers:'అపెటైజర్స్', salads:'సలాడ్స్', omlet:'ఆమ్లెట్', maggi:'మ్యాగీ', 'fried-chicken':'ఫ్రైడ్ చికెన్',
  'white-pasta':'వైట్ సాస్ పాస్తా', 'red-pasta':'రెడ్ సాస్ పాస్తా', burger:'బర్గర్', sandwich:'సాండ్‌విచ్',
  subs:'సబ్స్', wraps:'వ్రాప్స్ & రోల్స్', pizza:'పిజ్జా', 'fruit-juices':'ఫ్రూట్ జ్యూసెస్',
  'ice-creams':'ఐస్ క్రీమ్స్ & మిల్క్ షేక్స్', desserts:'డెజర్ట్స్', mocktails:'మాక్‌టెయిల్స్', beverages:'బెవరేజెస్',
  'stone-base':'స్టోన్ బేస్ & థిక్ షేక్స్',
};

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const pricesFrom = (price: string) => (price.match(/\d+(?:\.\d+)?/g) || []).map(Number);

function transliterate(text: string) {
  return text.split(/(\s+|\/|·|\(|\)|\+|-)/).map((part) => {
    if (!part.trim() || /^[\/·()+-]$/.test(part) || /^\d/.test(part)) return part;
    return teWords[part.toLowerCase()] || part;
  }).join('');
}

function variantLabels(categoryId: string, count: number) {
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

function displayName(name: string, lang: Lang) {
  return lang === 'te' ? transliterate(name) : name;
}

function displayCategory(category: { id: string; name: string }, lang: Lang) {
  return lang === 'te' ? categoryTe[category.id] || transliterate(category.name) : category.name;
}

const variantCss = `
.variant-picker{margin:22px 0 4px}.variant-picker label{display:block;font-size:11px;font-weight:700;color:var(--muted);margin-bottom:9px;text-transform:uppercase;letter-spacing:1.3px}.variant-options{display:grid;gap:8px}.variant-options button{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 13px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);text-align:left}.variant-options button:hover{border-color:#c98242}.variant-options button.selected{border-color:#9b5d2c;background:#f5e9df;box-shadow:inset 0 0 0 1px #9b5d2c}.variant-options span{font-size:12px;font-weight:600}.variant-options strong{margin:0!important;font-size:13px!important;color:#985a2d!important}.card .price{display:flex;flex-direction:column;align-items:flex-end;gap:1px}.card .price small{display:block}.detail-copy>strong{display:block;margin:18px 0 15px}.detail-wait{display:inline-flex;align-items:center;gap:7px;width:max-content;margin:14px 0 2px;padding:7px 10px;border:1px solid #ead8c8;border-radius:999px;background:#fbf4ee;color:#8a542d;font:700 11px/1.1 'DM Sans',sans-serif}.detail-wait strong{color:#5d3019}@media(max-width:600px){.variant-options button{padding:12px}.variant-picker{margin-top:18px}}
`;

function readArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function App() {
  const [lang, setLang] = useState<Lang>(() => localStorage.getItem('chocodew-lang') === 'te' ? 'te' : 'en');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState<SelectedDish | null>(null);
  const [variantIndex, setVariantIndex] = useState(0);
  const [favourites, setFavourites] = useState<string[]>(() => readArray('chocodew-favourites'));

  useEffect(() => {
    localStorage.setItem('chocodew-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('chocodew-favourites', JSON.stringify(favourites));
  }, [favourites]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.hero-search input')?.focus();
      }
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((category) => active === 'all' || category.id === active)
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => !q || item.name.toLowerCase().includes(q) || transliterate(item.name).toLowerCase().includes(q)),
      }))
      .filter((category) => category.items.length > 0);
  }, [active, query]);

  const toggleFavourite = (id: string) => {
    setFavourites((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };

  const openDish = (item: MenuItem, categoryId: string, categoryName: string) => {
    setSelected({ item, categoryId, categoryName });
    setVariantIndex(0);
  };

  return (
    <div className="app">
      <style>{variantCss}</style>

      <header className="hero">
        <div className="grain" />
        <nav>
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">C</div>
            <div><strong>Chocodew</strong><small>THE BAKESHOP</small></div>
          </div>
          <button type="button" className="lang-switch" onClick={() => setLang(lang === 'en' ? 'te' : 'en')} aria-label="Switch language">
            <Languages size={14} /><span className={lang === 'en' ? 'selected' : ''}>EN</span><i>/</i><span className={lang === 'te' ? 'selected' : ''}>తెలుగు</span>
          </button>
        </nav>

        <div className="hero-copy">
          <span className="overline">{lang === 'te' ? 'ప్రీమియం డిజిటల్ మెనూ' : 'Premium Digital Menu'}</span>
          <h1>{lang === 'te' ? <><em>చోకోడ్యూ</em><br />ది బేక్‌షాప్</> : <><em>Chocodew</em><br />The Bakeshop</>}</h1>
          <p>{lang === 'te' ? 'మీకు ఇష్టమైన ఫుడ్, డ్రింక్స్ మరియు డెజర్ట్స్‌ను అందంగా బ్రౌజ్ చేయండి.' : 'Explore our food, drinks and desserts through a premium digital menu experience.'}</p>
        </div>

        <div className="hero-search">
          <Search size={18} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={lang === 'te' ? 'మెనూలో వెతకండి...' : 'Search the menu...'} aria-label={lang === 'te' ? 'మెనూలో వెతకండి' : 'Search the menu'} />
          {query ? <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button> : <kbd>Ctrl K</kbd>}
        </div>
      </header>

      <div className="sticky-nav">
        <div className="chips">
          <button type="button" className={active === 'all' ? 'active' : ''} onClick={() => setActive('all')}>{lang === 'te' ? 'అన్ని' : 'All'}</button>
          {categories.map((category) => <button type="button" key={category.id} className={active === category.id ? 'active' : ''} onClick={() => setActive(category.id)}>{displayCategory(category, lang)}</button>)}
        </div>
      </div>

      <main>
        {filtered.length ? filtered.map((category) => (
          <section className="menu-section" id={category.id} key={category.id}>
            <div className="section-head">
              <div><span>{lang === 'te' ? 'మెనూ' : 'Menu'}</span><h2>{displayCategory(category, lang)}</h2></div>
              {category.image && <img src={category.image} alt="" loading="lazy" />}
            </div>

            <div className="grid">
              {category.items.map((item, index) => {
                const variants = getVariants(item, category.id);
                const favourite = favourites.includes(item.id);
                return (
                  <article
                    key={`${category.id}-${item.id}`}
                    className={index === 0 && category.items.length > 5 ? 'card featured' : 'card'}
                    role="button"
                    tabIndex={0}
                    onClick={() => openDish(item, category.id, category.name)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDish(item, category.id, category.name); } }}
                    aria-label={`View ${item.name}`}
                  >
                    <div className="card-image">
                      <img src={item.image || category.image} alt={item.name} loading={index < 4 ? 'eager' : 'lazy'} />
                      <button type="button" className="like" onClick={(e) => { e.stopPropagation(); toggleFavourite(item.id); }} aria-label={favourite ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`} aria-pressed={favourite}>
                        <Heart size={16} fill={favourite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="card-info">
                      <div>
                        <h3>{displayName(item.name, lang)}</h3>
                        {item.note && <p>{displayName(item.note, lang)}</p>}
                        <p className="card-wait"><Clock3 size={11} /> {WAIT_TIMES[category.id] || '10–15 min'}</p>
                      </div>
                      <div className="price">
                        <strong>{money(variants[0]?.price || 0)}</strong>
                        {variants.length > 1 && <small>{lang === 'te' ? 'నుండి' : 'from'}</small>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )) : (
          <div className="no-results"><Search size={30} /><h2>{lang === 'te' ? 'ఏ ఫలితాలు లేవు' : 'No dishes found'}</h2><p>{lang === 'te' ? 'వేరే పేరు లేదా కేటగిరీతో ప్రయత్నించండి.' : 'Try another dish name or category.'}</p></div>
        )}
      </main>

      <footer>
        <div><span className="overline">CHOCODEW</span><h2>{lang === 'te' ? 'ది బేక్‌షాప్' : 'The Bakeshop'}</h2><p>{lang === 'te' ? 'మెనూను బ్రౌజ్ చేయండి మరియు మీకు నచ్చినవి ఎంచుకోండి.' : 'Browse the menu and discover your favourites.'}</p></div>
        <p>{lang === 'te' ? 'ప్రీమియం డిజిటల్ మెనూ' : 'Premium Digital Menu'}</p>
      </footer>

      <button type="button" className="top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={18} /></button>

      {selected && (() => {
        const variants = getVariants(selected.item, selected.categoryId);
        const current = variants[variantIndex] || variants[0];
        return (
          <div className="overlay" onClick={() => setSelected(null)}>
            <div className="detail" role="dialog" aria-modal="true" aria-labelledby="dish-title" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="close" onClick={() => setSelected(null)} aria-label="Close"><X size={18} /></button>
              <img src={selected.item.image || categories.find((c) => c.id === selected.categoryId)?.image || ''} alt={selected.item.name} />
              <div className="detail-copy">
                <span>{displayCategory({ id: selected.categoryId, name: selected.categoryName }, lang)}</span>
                <h2 id="dish-title">{displayName(selected.item.name, lang)}</h2>
                {selected.item.note && <p>{displayName(selected.item.note, lang)}</p>}
                <div className="detail-wait"><Clock3 size={14} /><span>{lang === 'te' ? 'అంచనా తయారీ సమయం' : 'Expected preparation time'}: <strong>{WAIT_TIMES[selected.categoryId] || '10–15 min'}</strong></span></div>
                {variants.length > 1 && <div className="variant-picker"><label>{lang === 'te' ? 'సైజ్ / ఆప్షన్ ఎంచుకోండి' : 'Choose size / option'}</label><div className="variant-options">{variants.map((variant, index) => <button type="button" key={`${variant.label}-${variant.price}`} className={variantIndex === index ? 'selected' : ''} onClick={() => setVariantIndex(index)}><span>{lang === 'te' ? transliterate(variant.label) : variant.label}</span><strong>{money(variant.price)}</strong></button>)}</div></div>}
                <strong>{money(current?.price || 0)}</strong>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root was not found.');
createRoot(rootElement).render(<React.StrictMode><App /></React.StrictMode>);

export default App;
