(() => {
  const ICONS = {
    appetizers:'fork', salads:'leaf', omlet:'egg', maggi:'bowl', 'fried-chicken':'drumstick',
    'white-pasta':'pasta', 'red-pasta':'pasta', burger:'burger', sandwich:'sandwich', subs:'sub',
    wraps:'wrap', pizza:'pizza', 'fruit-juices':'juice', 'ice-creams':'ice', desserts:'cake',
    mocktails:'glass', beverages:'cup', 'stone-base':'shake'
  };
  const SVG = {
    fork:'<path d="M8 3v8M5.5 3v5.5M10.5 3v5.5M8 8.5V21M16 3c-2.2 3-2.2 7 0 9v9M16 12V3"/>',
    leaf:'<path d="M20 4C10 4 4 8 4 15c0 3 2 5 5 5 7 0 11-6 11-16Z"/><path d="M4 20c3-4 7-7 12-9"/>',
    egg:'<path d="M12 21c4 0 7-2.7 7-6.7C19 9.8 15.5 3 12 3S5 9.8 5 14.3C5 18.3 8 21 12 21Z"/>',
    bowl:'<path d="M4 11h16M6 11c.6 6 3 9 6 9s5.4-3 6-9M8 7h8"/>',
    drumstick:'<path d="M8 15 16 7"/><path d="M7 16c-2 1-3 3-2 4s3 0 4-2M8 15c-1-2 0-4 2-6 2-2 4-3 6-2 2 1 2 3 1 5-1 2-3 3-5 3"/>',
    pasta:'<path d="M4 7c4 2 12 2 16 0M6 7c0 7 2 11 6 14M18 7c0 7-2 11-6 14M9 8c.3 4 1.3 7 3 10M15 8c-.3 4-1.3 7-3 10"/>',
    burger:'<path d="M5 10c0-4 3-6 7-6s7 2 7 6M4 11h16M5 14h14M6 18h12M7 14l1 4M17 14l-1 4"/>',
    sandwich:'<path d="m4 7 16 7-3 7L5 14 4 7Z"/><path d="m6 10 12 5M8 8l-2 6M16 13l-2 6"/>',
    sub:'<path d="M4 9c4-4 12-4 16 0l-2 7H6L4 9Z"/><path d="M6 12h12M8 16v3M16 16v3"/>',
    wrap:'<path d="M7 4c7 1 10 6 10 12 0 2-1 4-3 5-2-5-5-9-10-12 0-2 1-4 3-5Z"/><path d="M7 8c3 1 6 4 8 7"/>',
    pizza:'<path d="m4 4 16 16-5 1-5-5-5-5-1-7Z"/><circle cx="10" cy="10" r="1"/><circle cx="15" cy="15" r="1"/>',
    juice:'<path d="M7 7h10l-1 14H8L7 7Z"/><path d="M9 4h6M13 4l3-2"/>',
    ice:'<path d="M6 11h12l-1 9H7l-1-9Z"/><path d="M7 11c0-4 2-7 5-7s5 3 5 7M9 7c1-2 2-3 3-3"/>',
    cake:'<path d="M4 13h16v7H4zM6 13c0-3 2-5 4-5 1 0 2 .5 2 2 0-2 1-3 3-3 2 0 3 2 3 6"/><path d="M7 17h10"/>',
    glass:'<path d="M5 5h14l-2 16H7L5 5Z"/><path d="M7 11h10M12 5v4"/>',
    cup:'<path d="M5 7h12v9a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V7Z"/><path d="M17 10h2a3 3 0 0 1 0 6h-2M8 3c0 1-1 1-1 2M12 3c0 1-1 1-1 2"/>',
    shake:'<path d="M7 8h10l-1 13H8L7 8Z"/><path d="M8 4h8l1 4H7l1-4ZM10 4V2M14 4V2"/>'
  };
  let wheel=null, buttons=[], sections=[], activeIndex=0, hidden=false, raf=0, startY=0, moved=false;
  const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[ICONS[id]]||SVG.fork}</svg>`;
  const currentIndex=()=>{const threshold=Math.min(innerHeight*.34,240)+20;let n=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=threshold)n=i});return n;};
  const scrollToSection=index=>{const s=sections[index];if(s)window.scrollTo({top:Math.max(0,s.getBoundingClientRect().top+scrollY-6),behavior:'auto'});};
  const render=()=>{
    if(!wheel)return;
    const orbit=wheel.querySelector('.floating-category-orbit');orbit.replaceChildren();const count=buttons.length;
    for(let slot=-2;slot<=2;slot++){
      const index=(activeIndex+slot+count)%count,item=buttons[index],b=document.createElement('button');
      b.type='button';b.className=`floating-category-button ${slot===0?'active':''}`;b.style.setProperty('--slot',slot);b.setAttribute('aria-label',item.label);b.title=item.label;
      b.innerHTML=`<span class="floating-category-icon">${icon(item.id)}</span><span class="floating-category-label">${item.label}</span>`;
      b.addEventListener('click',()=>{if(moved){moved=false;return;}activeIndex=index;render();scrollToSection(index);});orbit.appendChild(b);
    }
  };
  const setActiveFromScroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const next=currentIndex();if(next!==activeIndex){activeIndex=next;render();}});};
  const step=d=>{if(!buttons.length)return;activeIndex=(activeIndex+d+buttons.length)%buttons.length;render();scrollToSection(activeIndex);};
  const mount=()=>{
    if(wheel)return true;
    const nav=document.querySelector('.sticky-nav'),source=[...(nav?.querySelectorAll('.chips button')||[])],sourceSections=[...document.querySelectorAll('.menu-section')];
    if(!sourceSections.length)return false;
    buttons=sourceSections.map((s,i)=>({id:s.id,label:(source[i+1]?.textContent||s.querySelector('h2')?.textContent||'').trim()})).filter(x=>x.id&&x.label);
    sections=buttons.map(x=>document.getElementById(x.id)).filter(Boolean);if(!buttons.length)return false;
    nav?.remove();wheel=document.createElement('nav');wheel.className='floating-category-wheel';wheel.setAttribute('aria-label','Menu categories');
    wheel.innerHTML='<button class="floating-category-toggle" type="button" aria-label="Hide categories" title="Hide categories">‹</button><div class="floating-category-orbit"></div>';document.body.appendChild(wheel);
    const toggle=wheel.querySelector('.floating-category-toggle');
    toggle.addEventListener('click',e=>{e.stopPropagation();hidden=!hidden;wheel.classList.toggle('is-hidden',hidden);toggle.textContent=hidden?'›':'‹';toggle.setAttribute('aria-label',hidden?'Show categories':'Hide categories');toggle.setAttribute('title',hidden?'Show categories':'Hide categories');});
    wheel.addEventListener('wheel',e=>{if(hidden||Math.abs(e.deltaY)<4)return;e.preventDefault();step(e.deltaY>0?1:-1);},{passive:false});
    wheel.addEventListener('touchstart',e=>{if(hidden)return;startY=e.touches[0].clientY;moved=false;},{passive:true});
    wheel.addEventListener('touchmove',e=>{if(hidden)return;if(Math.abs(e.touches[0].clientY-startY)>12)moved=true;},{passive:true});
    wheel.addEventListener('touchend',e=>{if(hidden)return;const dy=e.changedTouches[0].clientY-startY;if(Math.abs(dy)>18){e.preventDefault();step(dy<0?1:-1);}},{passive:false});
    render();addEventListener('scroll',setActiveFromScroll,{passive:true});addEventListener('resize',setActiveFromScroll,{passive:true});return true;
  };
  const boot=()=>mount()||setTimeout(boot,180);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
