(() => {
  // Horizontal hero showcase: every image is preloaded so off-screen slides
  // cannot appear as empty placeholders. Native horizontal scrolling keeps
  // touch/trackpad gestures working while the timer gently advances the rail.
  const SLIDES = [
    { image:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88', en:'Freshly baked pizza', te:'ఫ్రెష్ బేక్డ్ పిజ్జా' },
    { image:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88', en:'Loaded burger', te:'లోడెడ్ బర్గర్' },
    { image:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=88', en:'Creamy pasta', te:'క్రీమీ పాస్తా' },
    { image:'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=88', en:'Crispy chicken', te:'క్రిస్పీ చికెన్' },
    { image:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=88', en:'Cold creamy shake', te:'కోల్డ్ క్రీమీ షేక్' },
    { image:'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=88', en:'A sweet finish', te:'స్వీట్ ఫినిష్' }
  ];

  const safeFallback = name => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 420"><rect width="900" height="420" fill="#2a1008"/><text x="450" y="220" fill="#f8dfbd" font-family="sans-serif" font-size="30" text-anchor="middle">${String(name).replace(/[<&>]/g,'')}</text></svg>`)}`;

  function mount() {
    if (document.querySelector('.hero-food-carousel')) return true;
    const wordmark = document.querySelector('.hero-wordmark');
    if (!wordmark) return false;

    const wrap = document.createElement('section');
    wrap.className = 'hero-food-carousel';
    wrap.setAttribute('aria-label','Chocodew food highlights');
    wrap.innerHTML = '<div class="hero-food-track" role="region" aria-label="Food highlights"></div><div class="hero-food-caption"><span></span><div class="hero-food-dots"></div></div>';
    wordmark.insertAdjacentElement('afterend', wrap);

    const track = wrap.querySelector('.hero-food-track');
    const caption = wrap.querySelector('.hero-food-caption > span');
    const dots = wrap.querySelector('.hero-food-dots');
    let timer = 0;
    let userInteracting = false;

    SLIDES.forEach((slide, i) => {
      const figure = document.createElement('figure');
      figure.className = 'hero-food-slide';
      const image = document.createElement('img');
      image.src = slide.image;
      image.alt = slide.en;
      image.loading = 'eager';
      image.decoding = 'async';
      image.fetchPriority = i < 3 ? 'high' : 'auto';
      image.onerror = () => { image.onerror = null; image.src = safeFallback(slide.en); };
      figure.appendChild(image);
      track.appendChild(figure);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-food-dot';
      dot.setAttribute('aria-label', `Show ${slide.en}`);
      dot.addEventListener('click', () => { scrollToSlide(i, true); restart(); });
      dots.appendChild(dot);
    });

    const slides = () => Array.from(track.querySelectorAll('.hero-food-slide'));
    const getStep = () => {
      const first = track.querySelector('.hero-food-slide');
      if (!first) return 0;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '0') || 0;
      return first.getBoundingClientRect().width + gap;
    };

    function nearestIndex() {
      const step = getStep();
      return step ? Math.max(0, Math.min(SLIDES.length - 1, Math.round(track.scrollLeft / step))) : 0;
    }

    function updateUI(index = nearestIndex()) {
      const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
      const slide = SLIDES[index];
      if (slide) caption.textContent = slide[lang];
      dots.querySelectorAll('.hero-food-dot').forEach((dot, i) => dot.classList.toggle('active', i === index));
    }

    function scrollToSlide(index, smooth) {
      const step = getStep();
      if (!step) return;
      track.scrollTo({ left: index * step, behavior: smooth ? 'smooth' : 'auto' });
      updateUI(index);
    }

    function next() {
      if (userInteracting) return;
      const current = nearestIndex();
      if (current >= SLIDES.length - 1) {
        track.scrollTo({ left: 0, behavior: 'auto' });
        updateUI(0);
      } else {
        scrollToSlide(current + 1, true);
      }
    }

    function stop() { window.clearInterval(timer); timer = 0; }
    function restart() { stop(); timer = window.setInterval(next, 4200); }

    // Native overflow scrolling gives phones real finger/touch horizontal
    // control. While the user is dragging, autoplay pauses instead of fighting.
    track.addEventListener('pointerdown', () => { userInteracting = true; stop(); }, { passive:true });
    track.addEventListener('pointerup', () => { userInteracting = false; updateUI(); restart(); }, { passive:true });
    track.addEventListener('pointercancel', () => { userInteracting = false; updateUI(); restart(); }, { passive:true });
    track.addEventListener('touchstart', () => { userInteracting = true; stop(); }, { passive:true });
    track.addEventListener('touchend', () => { userInteracting = false; updateUI(); restart(); }, { passive:true });
    track.addEventListener('scroll', () => updateUI(), { passive:true });
    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', restart);
    wrap.addEventListener('focusin', stop);
    wrap.addEventListener('focusout', restart);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : restart(), { passive:true });
    new MutationObserver(() => updateUI()).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });

    requestAnimationFrame(() => { updateUI(0); restart(); });
    return true;
  }

  const boot = () => mount() || window.setTimeout(boot, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();