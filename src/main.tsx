import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, ChevronRight, Heart, Minus, Plus, Search, ShoppingBag, X, Languages } from 'lucide-react';
import { categories, type MenuItem } from './data/menu';
import './styles.css';

type Lang = 'en' | 'te';
type Variant = { label: string; price: number };
type CartItem = MenuItem & { qty: number; categoryId: string; category: string; variantLabel: string; unitPrice: number };

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const pricesFrom = (price: string) => (price.match(/\d+(?:\.\d+)?/g) || []).map(Number);

const variantLabels = (categoryId: string, count: number): string[] => {
  if (count <= 1) return ['Standard'];
  if (categoryId === 'pizza' || categoryId === 'burger' || categoryId === 'sandwich' || categoryId === 'desserts') return count === 2 ? ['Regular', 'Large'] : ['Regular', 'Large', 'Extra'];
  if (categoryId === 'ice-creams') return count === 3 ? ['Scoop', 'Milk Shake', 'Thick Shake'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
  if (categoryId === 'stone-base') return count === 3 ? ['Regular', 'Large', 'Thick Shake'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
  return count === 2 ? ['Regular', 'Large'] : Array.from({ length: count }, (_, i) => `Option ${i + 1}`);
};

const getVariants = (item: MenuItem, categoryId: string): Variant[] => {
  const values = pricesFrom(item.price);
  return values.map((price, index) => ({ label: variantLabels(categoryId, values.length)[index], price }));
};

const teWords: Record<string, string> = {
  chocodew:'చోకోడ్యూ',the:'ది',bakeshop:'బేక్‌షాప్',appetizers:'అపెటైజర్స్',salads:'సలాడ్స్',omlet:'ఆమ్లెట్',maggi:'మ్యాగీ',fried:'ఫ్రైడ్',chicken:'చికెన్',white:'వైట్',sauce:'సాస్',pasta:'పాస్తా',red:'రెడ్',burger:'బర్గర్',sandwich:'సాండ్‌విచ్',subs:'సబ్స్',wraps:'వ్రాప్స్',rolls:'రోల్స్',pizza:'పిజ్జా',fruit:'ఫ్రూట్',juices:'జ్యూసెస్',ice:'ఐస్',creams:'క్రీమ్స్',milk:'మిల్క్',shakes:'షేక్స్',desserts:'డెజర్ట్స్',mocktails:'మాక్‌టెయిల్స్',beverages:'బెవరేజెస్',stone:'స్టోన్',base:'బేస్',thick:'థిక్',shake:'షేక్',corn:'కార్న్',samosa:'సమోసా',roll:'రోల్',garlic:'గార్లిక్',bread:'బ్రెడ్',french:'ఫ్రెంచ్',fries:'ఫ్రైస్',salt:'సాల్ట్',masala:'మసాలా',periperi:'పెరి పెరి',cheese:'చీజ్',veg:'వెజ్',fresh:'ఫ్రెష్',exotic:'ఎగ్జాటిక్',sweet:'స్వీట్',plain:'ప్లెయిన్',egg:'ఎగ్',boiled:'బాయిల్డ్',boild:'బాయిల్డ్',creamy:'క్రీమీ',mushroom:'మష్రూమ్',double:'డబుల్',arabita:'అరబియాటా',sausage:'సాసేజ్',paneer:'పనీర్',panner:'పనీర్',crispy:'క్రిస్పీ',butter:'బట్టర్',fish:'ఫిష్',mutton:'మటన్',grilled:'గ్రిల్డ్',hot:'హాట్',dog:'డాగ్',american:'అమెరికన్',shawarma:'షావర్మా',margarita:'మార్గరిటా',baby:'బేబీ',hawaiian:'హవాయియన్',spicy:'స్పైసీ',bbq:'బీబీక్యూ',supreme:'సుప్రీమ్',schezwan:'షెజ్వాన్',europa:'యూరోపా',tikka:'టిక్కా',keema:'కీమా',banana:'బనానా',cashew:'కాజూ',grape:'గ్రేప్',muskmelon:'మస్క్‌మెలన్',watermelon:'వాటర్‌మెలన్',pineapple:'పైన్‌యాపిల్',apple:'యాపిల్',pomegranate:'పోమెగ్రనేట్',lime:'లైమ్',mosambi:'మోసంబి',orange:'ఆరెంజ్',avocado:'అవకాడో',dragon:'డ్రాగన్',kiwi:'కివీ',green:'గ్రీన్',pear:'పియర్',dry:'డ్రై',strawberry:'స్ట్రాబెర్రీ',sapota:'సపోటా',chikoo:'చిక్కూ',seethaphal:'సీతాఫల్',mango:'మ్యాంగో',anjeer:'అంజీర్',badam:'బాదం',caramel:'క్యారమెల్',nut:'నట్',nuts:'నట్స్',temptation:'టెంప్టేషన్',pista:'పిస్తా',honey:'హనీ',almond:'ఆల్మండ్',kaju:'కాజూ',kismis:'కిస్మిస్',kesar:'కేసర్',nutty:'నట్టి',delight:'డిలైట్',belgium:'బెల్జియం',dark:'డార్క్',chocolate:'చాక్లెట్',choco:'చోకో',chips:'చిప్స్',rocco:'రొక్కో',black:'బ్లాక్',forest:'ఫారెస్ట్',butterscotch:'బటర్‌స్కాచ్',honeymoon:'హనీమూన్',vanilla:'వెనిల్లా',blackcurrant:'బ్లాక్‌కరెంట్',litchi:'లిచీ',pina:'పినా',chikki:'చిక్కీ',tutty:'టుట్టీ',fruity:'ఫ్రూటీ',mania:'మానియా',brownie:'బ్రౌనీ',with:'విత్',lava:'లావా',pie:'పై',salad:'సలాడ్',berry:'బెర్రీ',punch:'పంచ్',blue:'బ్లూ',angle:'యాంగిల్',lagoon:'లగూన్',beer:'బీర్',fantasy:'ఫ్యాంటసీ',colada:'కొలాడా',gingerly:'జింజర్లీ',shirley:'షిర్లీ',temple:'టెంపుల్',triple:'ట్రిపుల్',player:'ప్లేయర్',virgin:'వర్జిన్',mojito:'మోజిటో',sunset:'సన్‌సెట్',rose:'రోజ్',falooda:'ఫలూదా',coffee:'కాఫీ',lassi:'లస్సీ',buttermilk:'బటర్‌మిల్క్',chocoholic:'చోకోహాలిక్',snicker:'స్నికర్',kicker:'కిక్కర్',oreo:'ఓరియో',chocolava:'చోకోలావా',break:'బ్రేక్',devil:'డెవిల్',bite:'బైట్',ferror:'ఫెర్రో',rocher:'రోచర్',rocherlicks:'రోచర్‌లిక్స్',overload:'ఓవర్‌లోడ్',monkey:'మంకీ',lover:'లవర్',standard:'స్టాండర్డ్',regular:'రెగ్యులర్',large:'లార్జ్',scoop:'స్కూప్','milk-shake':'మిల్క్ షేక్','thick-shake':'థిక్ షేక్',option:'ఆప్షన్',extra:'ఎక్స్‌ట్రా',single:'సింగిల్','double-decker':'డబుల్ డెక్కర్'
};
const categoryTe: Record<string,string> = { appetizers:'అపెటైజర్స్',salads:'సలాడ్స్',omlet:'ఆమ్లెట్',maggi:'మ్యాగీ','fried-chicken':'ఫ్రైడ్ చికెన్','white-pasta':'వైట్ సాస్ పాస్తా','red-pasta':'రెడ్ సాస్ పాస్తా',burger:'బర్గర్',sandwich:'సాండ్‌విచ్',subs:'సబ్స్',wraps:'వ్రాప్స్ & రోల్స్',pizza:'పిజ్జా','fruit-juices':'ఫ్రూట్ జ్యూసెస్','ice-creams':'ఐస్ క్రీమ్స్ & మిల్క్ షేక్స్',desserts:'డెజర్ట్స్',mocktails:'మాక్‌టెయిల్స్',beverages:'బెవరేజెస్','stone-base':'స్టోన్ బేస్ & థిక్ షేక్' };
const transliterate = (text:string) => text.split(/(\s+|\/|·|\(|\)|\+|-)/).map(part => { const key=part.toLowerCase(); if(!part.trim() || /^[\/·()+-]$/.test(part) || /^\d/.test(part)) return part; return teWords[key] || part; }).join('');
const displayName = (name:string, lang:Lang) => lang === 'te' ? transliterate(name) : name;
const displayCategory = (category:{id:string;name:string}, lang:Lang) => lang === 'te' ? (categoryTe[category.id] || transliterate(category.name)) : category.name;

const variantCss = `
.variant-picker{margin:22px 0 4px}.variant-picker label{display:block;font-size:11px;font-weight:700;color:var(--muted);margin-bottom:9px;text-transform:uppercase;letter-spacing:1.3px}.variant-options{display:grid;gap:8px}.variant-options button{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 13px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);text-align:left}.variant-options button:hover{border-color:#c98242}.variant-options button.selected{border-color:#9b5d2c;background:#f5e9df;box-shadow:inset 0 0 0 1px #9b5d2c}.variant-options span{font-size:12px;font-weight:600}.variant-options strong{margin:0!important;font-size:13px!important;color:#985a2d!important}.cart-variant{font-size:10px;color:var(--muted);margin:1px 0 4px}.card .price{display:flex;flex-direction:column;align-items:flex-end;gap:1px}.card .price small{display:block}.detail-copy>strong{margin:18px 0 15px}.detail-copy .primary{margin-top:2px}@media(max-width:600px){.variant-options button{padding:12px}.variant-picker{margin-top:18px}}
`;

function App(){
  const [lang,setLang]=useState<Lang>(() => (localStorage.getItem('chocodew-lang') as Lang) || 'en');
  const [query,setQuery]=useState('');
  const [active,setActive]=useState('all');
  const [selected,setSelected]=useState<{item:MenuItem;categoryId:string;categoryName:string}|null>(null);
  const [variantIndex,setVariantIndex]=useState(0);
  const [cart,setCart]=useState<CartItem[]>([]);
  const [favourites,setFavourites]=useState<string[]>(() => JSON.parse(localStorage.getItem('chocodew-favourites') || '[]'));
  const [cartOpen,setCartOpen]=useState(false);

  useEffect(()=>{ localStorage.setItem('chocodew-lang',lang); document.documentElement.lang=lang; },[lang]);
  useEffect(()=>{ localStorage.setItem('chocodew-favourites',JSON.stringify(favourites)); },[favourites]);
  useEffect(()=>{ const handler=(e:KeyboardEvent)=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.querySelector<HTMLInputElement>('.hero-search input')?.focus();} }; window.addEventListener('keydown',handler); return ()=>window.removeEventListener('keydown',handler); },[]);

  const filtered = useMemo(()=>categories.filter(c=>active==='all'||c.id===active).map(c=>({...c,items:c.items.filter(i=>{ const q=query.trim().toLowerCase(); return !q || i.name.toLowerCase().includes(q) || transliterate(i.name).toLowerCase().includes(q); })})).filter(c=>c.items.length),[active,query]);
  const cartCount=cart.reduce((sum,item)=>sum+item.qty,0);
  const cartTotal=cart.reduce((sum,item)=>sum+item.unitPrice*item.qty,0);
  const openDetail=(item:MenuItem,categoryId:string,categoryName:string)=>{setSelected({item,categoryId,categoryName});setVariantIndex(0);};
  const addToCart=(item:MenuItem,categoryId:string,categoryName:string,index=0)=>{
    const variants=getVariants(item,categoryId); const variant=variants[index] || variants[0];
    setCart(current=>{ const key=`${item.id}::${variant.label}`; const found=current.find(c=>`${c.id}::${c.variantLabel}`===key); if(found) return current.map(c=>c===found?{...c,qty:c.qty+1}:c); return [...current,{...item,qty:1,categoryId,category:categoryName,variantLabel:variant.label,unitPrice:variant.price}]; });
  };
  const changeQty=(item:CartItem,delta:number)=>setCart(current=>current.flatMap(c=>c===item ? (c.qty+delta>0 ? [{...c,qty:c.qty+delta}] : []) : [c]));
  const toggleFavourite=(id:string)=>setFavourites(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id]);

  return <div className="app">
    <style>{variantCss}</style>
    <header className="hero"><div className="grain"/>
      <nav><div className="brand"><div className="brand-mark">C</div><div><strong>Chocodew</strong><small>THE BAKESHOP</small></div></div>
        <div className="nav-actions"><button className="lang-switch" onClick={()=>setLang(lang==='en'?'te':'en')} aria-label="Switch language"><Languages size={14}/><span className={lang==='en'?'selected':''}>EN</span><i>/</i><span className={lang==='te'?'selected':''}>తెలుగు</span></button><button className="cart-pill" onClick={()=>setCartOpen(true)}><ShoppingBag size={17}/><span>{lang==='te'?'బ్యాగ్':'Bag'}</span><b>{cartCount}</b></button></div>
      </nav>
      <div className="hero-copy"><p className="overline">BAKED WITH LOVE · SERVED WITH STYLE</p><h1>Little moments,<br/><em>sweetly made.</em></h1><p>{lang==='te'?'హ్యాండ్‌క్రాఫ్టెడ్ బేక్స్, ఇండల్జెంట్ షేక్స్, కంఫర్ట్ ఫుడ్ మరియు కేఫే ఫేవరెట్స్‌ను ఎక్స్‌ప్లోర్ చేయండి.':'Explore handcrafted bakes, indulgent shakes, comfort food and café favourites.'}</p></div>
      <div className="hero-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={lang==='te'?'మీ క్రేవింగ్‌ను వెతకండి…':'Search your craving…'} aria-label="Search menu"/><kbd>⌘ K</kbd></div>
    </header>

    <div className="sticky-nav"><div className="chips"><button className={active==='all'?'active':''} onClick={()=>setActive('all')}>{lang==='te'?'అన్నీ':'All'}</button>{categories.map(c=><button key={c.id} className={active===c.id?'active':''} onClick={()=>setActive(c.id)}>{displayCategory(c,lang)}</button>)}</div></div>

    <main>{filtered.length ? filtered.map((category,sectionIndex)=><section className="menu-section" key={category.id} id={category.id}><div className="section-head"><div><span>{lang==='te'?transliterate(category.eyebrow):category.eyebrow}</span><h2>{displayCategory(category,lang)}</h2></div><img src={category.image} alt="" loading="lazy"/><ChevronRight className="section-arrow"/></div><div className="grid">{category.items.map((item,itemIndex)=>{ const variants=getVariants(item,category.id); const multi=variants.length>1; return <article className={`card ${sectionIndex===0&&itemIndex===0?'featured':''}`} key={item.id} onClick={()=>openDetail(item,category.id,category.name)}><div className="card-image"><img src={item.image || category.image} alt={item.name} loading="lazy"/><button className="like" onClick={e=>{e.stopPropagation();toggleFavourite(item.id)}} aria-label="Favourite"><Heart size={16} fill={favourites.includes(item.id)?'currentColor':'none'}/></button></div><div className="card-info"><div><h3>{displayName(item.name,lang)}</h3>{item.note&&<p>{item.note}</p>}</div><div className="price">{multi ? `${money(variants[0].price)}+` : money(variants[0].price)} {multi&&<small>{variants.length===3?(lang==='te'?'3 ఆప్షన్స్':'3 options'):(lang==='te'?'2 ఆప్షన్స్':'2 options')}</small>}</div></div><button className="add" onClick={e=>{e.stopPropagation();multi?openDetail(item,category.id,category.name):addToCart(item,category.id,category.name)}}><Plus size={14}/>{lang==='te'?'జోడించు':'Add'}{multi?' · '+(lang==='te'?'ఎంచుకోండి':'Choose'):''}</button></article>})}</div></section>) : <div className="no-results"><Search size={30}/><h2>{lang==='te'?'ఏమీ కనబడలేదు':'Nothing found'}</h2><p>{lang==='te'?'మరొక డిష్ పేరు ప్రయత్నించండి.':'Try another dish or category.'}</p></div>}</main>

    <footer><div><p>CHOCODEW · THE BAKESHOP</p><h2>{lang==='te'?'మీ క్రేవింగ్‌ను ఎంచుకోండి.':'Make your craving count.'}</h2></div><p>{lang==='te'?'తెలుగు · ఫోనెటిక్ మెనూ':'English · Telugu phonetic menu'}</p></footer>
    <button className="top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top"><ArrowUp size={18}/></button>

    {selected && <div className="overlay" onClick={()=>setSelected(null)}><div className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)} aria-label="Close"><X size={18}/></button><img src={selected.item.image || categories.find(c=>c.id===selected.categoryId)?.image} alt={selected.item.name}/><div className="detail-copy"><span>{displayCategory({id:selected.categoryId,name:selected.categoryName},lang)}</span><h2>{displayName(selected.item.name,lang)}</h2>{selected.item.note&&<p>{selected.item.note}</p>}{getVariants(selected.item,selected.categoryId).length>1&&<div className="variant-picker"><label>{lang==='te'?'సైజ్ / ఆప్షన్ ఎంచుకోండి':'Choose size / option'}</label><div className="variant-options">{getVariants(selected.item,selected.categoryId).map((variant,index)=><button key={variant.label} className={variantIndex===index?'selected':''} onClick={()=>setVariantIndex(index)}><span>{lang==='te'?transliterate(variant.label):variant.label}</span><strong>{money(variant.price)}</strong></button>)}</div></div>}<strong>{money(getVariants(selected.item,selected.categoryId)[variantIndex]?.price || 0)}</strong><button className="primary" onClick={()=>{addToCart(selected.item,selected.categoryId,selected.categoryName,variantIndex);setSelected(null);setCartOpen(true)}}><ShoppingBag size={17}/>{lang==='te'?'బ్యాగ్‌లో జోడించండి':'Add to bag'}</button></div></div></div>}

    {cartOpen && <div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span>{lang==='te'?'మీ ఎంపిక':'YOUR SELECTION'}</span><h2>{lang==='te'?'బ్యాగ్':'Your bag'}</h2></div><button className="close" onClick={()=>setCartOpen(false)} aria-label="Close"><X size={18}/></button></div>{cart.length ? <><div className="cart-list">{cart.map(item=><div className="cart-row" key={`${item.id}::${item.variantLabel}`}><img src={item.image || categories.find(c=>c.id===item.categoryId)?.image} alt=""/><div style={{flex:1}}><h3>{displayName(item.name,lang)}</h3><p className="cart-variant">{lang==='te'?transliterate(item.variantLabel):item.variantLabel} · {money(item.unitPrice)}</p><strong>{money(item.unitPrice*item.qty)}</strong><div className="qty"><button onClick={()=>changeQty(item,-1)}><Minus size={12}/></button><span>{item.qty}</span><button onClick={()=>changeQty(item,1)}><Plus size={12}/></button></div></div></div>)}</div><div className="checkout"><div><span>{lang==='te'?'మొత్తం':'Total'}</span><strong>{money(cartTotal)}</strong></div><button className="primary" onClick={()=>alert(lang==='te'?'ఆర్డర్ ప్లేస్‌మెంట్ త్వరలో అందుబాటులో ఉంటుంది.':'Order placement can be connected here.')}>{lang==='te'?'ఆర్డర్ కొనసాగించండి':'Continue to order'}</button></div></> : <div className="empty"><ShoppingBag size={38}/><h3>{lang==='te'?'మీ బ్యాగ్ ఖాళీగా ఉంది':'Your bag is empty'}</h3><p>{lang==='te'?'మెనూ నుంచి మీకు నచ్చినది ఎంచుకోండి.':'Choose something you love from the menu.'}</p></div>}</aside></div>}
  </div>
}

export default App;
