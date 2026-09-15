(() => {
  // Stable hero showcase: it is intentionally independent from card-image
  // mutation scripts, so menu image loading can never make the carousel jump.
  const SLIDES = [
    { image:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=88', en:'Freshly baked pizza', te:'ఫ్రెష్ బేక్డ్ పిజ్జా' },
    { image:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=88', en:'Loaded burger', te:'లోడెడ్ బర్గర్' },
    { image:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=88', en:'Creamy pasta', te:'క్రీమీ పాస్తా' },
    { image:'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1200&q=88', en:'Crispy chicken', te:'క్రిస్పీ చికెన్' },
    { image:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=88', en:'Cold creamy shake', te:'కోల్డ్ క్రీమీ షేక్' },
    { image:'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=88', en:'A sweet finish', te:'స్వీట్ ఫినిష్' }
  ];

  const safeFallback = name => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500"><rect width="1200" height="500" fill="#2a1008"/><text x="600" y="260" fill="#f8dfbd" font-family="sans-serif" font-size="36" text-anchor="middle">${String(name).replace(/[<&>]/g,'')}</text></svg>`)}`;

  function mount() {
    if (document.querySelector('.hero-food-carousel')) return true;
    const wordmark = document.querySelector('.hero-wordmark');
    if (!wordmark) return false;

    const wrap = document.createElement('section');
    wrap.className = 'hero-food-carousel';
    wrap.setAttribute('aria-label','Chocodew food highlights');
    wrap.innerHTML = '<div class="hero-food-track"></div><div class="hero-food-caption"><span></span><div class="hero-food-dots"></div></div>';
    wordmark.insertAdjacentElement('afterend', wrap);

    const track = wrap.querySelector('.hero-food-track');
    const caption = wrap.querySelector('.hero-food-caption > span');
    const dots = wrap.querySelector('.hero-food-dots');
    let index = 0;
    let timer = 0;

    SLIDES.forEach((slide, i) => {
      const figure = document.createElement('figure');
      figure.className = 'hero-food-slide';
      const image = document.createElement('img');
      image.src = slide.image;
      image.alt = slide.en;
      image.loading = i === 0 ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.onerror = () => { image.onerror = null; image.src = safeFallback(slide.en); };
      figure.appendChild(image);
      track.appendChild(figure);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-food-dot';
      dot.setAttribute('aria-label', `Show ${slide.en}`);
      dot.addEventListener('click', () => { index = i; show(); restart(); });
      dots.appendChild(dot);
    });

    function show() {
      track.style.transform = `translate3d(-${index * 100}%,0,0)`;
      const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
      caption.textContent = SLIDES[index][lang];
      dots.querySelectorAll('.hero-food-dot').forEach((dot, i) => dot.classList.toggle('active', i === index));
    }
    function next() { index = (index + 1) % SLIDES.length; show(); }
    function restart() { window.clearInterval(timer); timer = window.setInterval(next, 4200); }

    const stop = () => window.clearInterval(timer);
    const resume = () => { if (!document.hidden) restart(); };
    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', resume);
    wrap.addEventListener('focusin', stop);
    wrap.addEventListener('focusout', resume);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : resume(), { passive:true });
    new MutationObserver(show).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });

    show();
    restart();
    return true;
  }

  const boot = () => mount() || window.setTimeout(boot, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
