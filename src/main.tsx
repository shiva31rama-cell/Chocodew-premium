import React, {useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Search, ShoppingBag, X, ChevronRight, Heart, Minus, Plus, ArrowUp} from 'lucide-react';
import {categories} from './data/menu';
import './styles.css';

type CartItem = {id:string; name:string; price:number; qty:number; image?:string};
const money=(n:number)=>`₹${n.toLocaleString('en-IN')}`;
const numeric=(s:string)=>Number((s.match(/\d+/)?.[0]||0));

function App(){
 const [query,setQuery]=useState(''); const [active,setActive]=useState('all'); const [cart,setCart]=useState<CartItem[]>([]); const [selected,setSelected]=useState<any>(null); const [cartOpen,setCartOpen]=useState(false); const [liked,setLiked]=useState<string[]>([]);
 const filtered=useMemo(()=>categories.map(c=>({...c,items:c.items.filter(i=>!query || i.name.toLowerCase().includes(query.toLowerCase()))})).filter(c=>active==='all'||c.id===active).filter(c=>c.items.length),[query,active]);
 const add=(item:any)=>setCart(prev=>{const p=prev.find(x=>x.id===item.id); if(p)return prev.map(x=>x.id===item.id?{...x,qty:x.qty+1}:x); return [...prev,{id:item.id,name:item.name,price:numeric(item.price),qty:1,image:item.image}]});
 const total=cart.reduce((a,b)=>a+b.price*b.qty,0); const count=cart.reduce((a,b)=>a+b.qty,0);
 return <div className="app">
  <header className="hero">
   <div className="grain"/><nav><div className="brand"><span className="brand-mark">C</span><div><strong>Chocodew</strong><small>THE BAKESHOP</small></div></div><button className="cart-pill" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/><span>Bag</span>{count>0&&<b>{count}</b>}</button></nav>
   <div className="hero-copy"><p className="overline">BAKED WITH LOVE · SERVED WITH STYLE</p><h1>Little moments,<br/><em>sweetly made.</em></h1><p>Explore our handcrafted bakes, indulgent shakes, comfort food and café favourites.</p></div>
   <div className="hero-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your craving…"/><kbd>⌘ K</kbd></div>
  </header>
  <div className="sticky-nav"><div className="chips"><button className={active==='all'?'active':''} onClick={()=>setActive('all')}>All</button>{categories.map(c=><button key={c.id} className={active===c.id?'active':''} onClick={()=>setActive(c.id)}>{c.icon} {c.name}</button>)}</div></div>
  <main>{filtered.map((cat,ci)=><section className="menu-section" id={cat.id} key={cat.id}><div className="section-head"><div><span>{String(ci+1).padStart(2,'0')} · {cat.eyebrow}</span><h2>{cat.name}</h2></div><img src={cat.image} alt=""/><ChevronRight className="section-arrow"/></div><div className="grid">{cat.items.map((item,ii)=><article className={`card ${ii===0?'featured':''}`} key={item.id} onClick={()=>setSelected({...item,category:cat.name})}><div className="card-image"><img src={item.image||cat.image} alt="" loading="lazy"/><button className="like" onClick={e=>{e.stopPropagation();setLiked(x=>x.includes(item.id)?x.filter(y=>y!==item.id):[...x,item.id])}}><Heart size={16} fill={liked.includes(item.id)?'currentColor':'none'}/></button></div><div className="card-info"><div><h3>{item.name}</h3><p>{cat.name} · freshly prepared</p></div><div className="price">{money(numeric(item.price))}</div></div><button className="add" onClick={e=>{e.stopPropagation();add(item)}}><Plus size={17}/> Add</button></article>)}</div></section>)}</main>
  <footer><div><span className="brand-mark">C</span><h2>Chocodew</h2><p>The Bakeshop</p></div><p>Good food. Warm memories. ✦</p></footer>
  <button className="top" onClick={()=>scrollTo({top:0,behavior:'smooth'})}><ArrowUp size={17}/></button>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><img src={selected.image} alt=""/><div className="detail-copy"><span>{selected.category}</span><h2>{selected.name}</h2><p>Prepared fresh at Chocodew with carefully selected ingredients. A delicious pick for your next café moment.</p><strong>{money(numeric(selected.price))}</strong><button className="primary" onClick={()=>{add(selected);setSelected(null);setCartOpen(true)}}><ShoppingBag size={18}/> Add to bag</button></div></div></div>}
  {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span>Your order</span><h2>Your Bag</h2></div><button className="close" onClick={()=>setCartOpen(false)}><X/></button></div>{cart.length===0?<div className="empty"><ShoppingBag size={38}/><h3>Your bag is waiting</h3><p>Add something delicious from the menu.</p></div>:<><div className="cart-list">{cart.map(i=><div className="cart-row" key={i.id}><img src={i.image} alt=""/><div><h3>{i.name}</h3><strong>{money(i.price)}</strong><div className="qty"><button onClick={()=>setCart(c=>c.flatMap(x=>x.id===i.id?(x.qty>1?[{...x,qty:x.qty-1}]:[]):[x]))}><Minus size={13}/></button><span>{i.qty}</span><button onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x))}><Plus size={13}/></button></div></div></div>)}</div><div className="checkout"><div><span>Total</span><strong>{money(total)}</strong></div><button className="primary">Place order <ChevronRight size={18}/></button></div></>}</aside></div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
