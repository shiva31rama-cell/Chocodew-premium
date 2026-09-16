(() => {
  const FALLBACK_ICONS = {
    appetizers:'🍴', salads:'🥗', omlet:'🍳', maggi:'🍜', 'fried-chicken':'🍗',
    'white-pasta':'🍝', 'red-pasta':'🍝', burger:'🍔', sandwich:'🥪', subs:'🌭',
    wraps:'🌯', pizza:'🍕', 'fruit-juices':'🧃', 'ice-creams':'🍨', desserts:'🍰',
    mocktails:'🍹', beverages:'☕', 'stone-base':'🥤'
  };
  let mounted=false, raf=0, activeIndex=0, buttons=[], sections=[], wheel=null;
  let hidden=false, touchStartY=0, touchMoved=false, menuVisible=false;

  function mount(){
    const nav=document.querySelector('.sticky-nav');
    const sourceButtons=nav?[...nav.querySelectorAll('.chips button')]:[];
    const sourceSections=[...document.querySelectorAll('main .menu-section, .menu-section')];
    if(!sourceSections.length) return false;
    if(mounted) return true;
    buttons=sourceSections.map((section,index)=>({
      label:(sourceButtons[index+1]?.textContent||section.querySelector('.section-head h2')?.textContent||'').trim(),
      id:section.id,
      image:section.querySelector('.section-head img')?.currentSrc||section.querySelector('.section-head img')?.src||''
    })).filter(item=>item.label&&item.id);
    if(!buttons.length) return false;
    if(nav) nav.remove();
    sections=buttons.map(item=>document.getElementById(item.id)).filter(Boolean);

    wheel=document.createElement('nav');
    wheel.className='floating-category-wheel';
    wheel.setAttribute('aria-label','Menu categories');
    wheel.innerHTML='<button class="floating-category-toggle" type="button" aria-label="Hide categories" title="Hide categories">‹</button><div class="floating-category-orbit"></div>';
    document.body.appendChild(wheel);
    wheel.querySelector('.floating-category-toggle').addEventListener('click',()=>{
      hidden=!hidden;
      wheel.classList.toggle('is-hidden',hidden);
      wheel.querySelector('.floating-category-toggle').textContent=hidden?'›':'‹';
      wheel.querySelector('.floating-category-toggle').setAttribute('aria-label',hidden?'Show categories':'Hide categories');
    });
    wheel.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<4)return;e.preventDefault();step(e.deltaY>0?1:-1);},{passive:false});
    wheel.addEventListener('touchstart',e=>{touchStartY=e.touches[0].clientY;touchMoved=false;},{passive:true});
    wheel.addEventListener('touchmove',e=>{if(Math.abs(e.touches[0].clientY-touchStartY)>12) touchMoved=true;},{passive:true});
    wheel.addEventListener('touchend',e=>{const dy=e.changedTouches[0].clientY-touchStartY;if(Math.abs(dy)>18){e.preventDefault();step(dy<0?1:-1);}},{passive:false});
    render();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    schedule(); mounted=true; return true;
  }

  function step(delta){
    if(!buttons.length)return;
    activeIndex=(activeIndex+delta+buttons.length)%buttons.length;
    render();
    const target=document.getElementById(buttons[activeIndex].id);
    if(target) window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-8),behavior:'auto'});
  }

  function updateMenuVisibility(){
    if(!wheel || !sections.length)return;
    const viewportHeight=window.innerHeight||document.documentElement.clientHeight;
    const nextVisible=sections.some(section=>{
      if(!section || section.hidden)return false;
      const rect=section.getBoundingClientRect();
      return rect.top < viewportHeight * 0.82 && rect.bottom > viewportHeight * 0.18;
    });

    if(nextVisible!==menuVisible){
      menuVisible=nextVisible;
      wheel.classList.toggle('is-menu-visible',menuVisible);
      if(!menuVisible){
        hidden=false;
        wheel.classList.remove('is-hidden');
        const toggle=wheel.querySelector('.floating-category-toggle');
        if(toggle){toggle.textContent='‹';toggle.setAttribute('aria-label','Hide categories');}
      }
    }
  }

  function currentIndex(){
    const threshold=Math.min(window.innerHeight*.34,260)+24; let next=0;
    sections.forEach((section,index)=>{if(section.getBoundingClientRect().top<=threshold) next=index;}); return next;
  }

  function render(){
    if(!wheel)return;
    const orbit=wheel.querySelector('.floating-category-orbit'); orbit.innerHTML='';
    const count=buttons.length;
    for(let slot=-2;slot<=2;slot++){
      const index=(activeIndex+slot+count)%count,item=buttons[index],target=document.getElementById(item.id);
      const button=document.createElement('button');
      button.type='button'; button.className=`floating-category-button ${slot===0?'active':''}`;
      button.style.setProperty('--slot',slot); button.setAttribute('aria-label',item.label); button.title=item.label;
      const visual=item.image ? `<img class="floating-category-image" src="${item.image}" alt="" loading="lazy" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'floating-category-fallback',textContent:'${FALLBACK_ICONS[item.id]||'•'}'}))">` : `<span class="floating-category-fallback" aria-hidden="true">${FALLBACK_ICONS[item.id]||'•'}</span>`;
      button.innerHTML=`<span class="floating-category-icon" aria-hidden="true">${visual}</span><span class="floating-category-label">${item.label}</span>`;
      button.addEventListener('click',()=>{if(touchMoved){touchMoved=false;return;} if(!target)return;activeIndex=index;render();window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-8),behavior:'auto'});});
      orbit.appendChild(button);
    }
    wheel.classList.toggle('is-at-footer',window.scrollY+window.innerHeight>document.documentElement.scrollHeight-360);
    updateMenuVisibility();
  }

  function schedule(){
    if(raf)return;
    raf=window.requestAnimationFrame(()=>{
      raf=0;
      updateMenuVisibility();
      if(!menuVisible)return;
      const next=currentIndex();
      if(next!==activeIndex){activeIndex=next;render();}
    });
  }

  const boot=()=>mount()||window.setTimeout(boot,180);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
