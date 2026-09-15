(() => {
  const FALLBACKS = [
    { image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=88', en: 'Freshly baked pizza', te: 'ఫ్రెష్ బేక్డ్ పిజ్జా' },
    { image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=88', en: 'Loaded burgers', te: 'లోడెడ్ బర్గర్స్' },
    { image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=88', en: 'Creamy pasta', te: 'క్రీమీ పాస్తా' },
    { image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1200&q=88', en: 'Crispy favourites', te: 'క్రిస్పీ ఫేవరెట్స్' },
    { image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=88', en: 'Cold creamy shakes', te: 'కోల్డ్ క్రీమీ షేక్స్' },
    { image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=88', en: 'A sweet finish', te: 'స్వీట్ ఫినిష్' }
  ];

  const uniqueMenuImages = () => {
    const unique = [];
    const seen = new Set();
    document.querySelectorAll('.card-image img').forEach(img => {
      const image = img.currentSrc || img.src || img.getAttribute('src') || '';
      if (!image || !/^https?:/i.test(image) || seen.has(image)) return;
      seen.add(image);
      const title = img.alt || img.closest('.card')?.querySelector('h3')?.textContent?.trim() || 'ChocoDew favourite';
      unique.push({ image, en: title, te: title });
    });
    return unique.slice(0, 6);
  };

  function mount() {
    if (document.querySelector('.hero-food-carousel')) return true;
    const wordmark = document.querySelector('.hero-wordmark');
    const cards = document.querySelectorAll('.card-image img');
    if (!wordmark || cards.length < 4) return false;

    const menuSlides = uniqueMenuImages();
    const slides = menuSlides.length >= 4 ? menuSlides : FALLBACKS;
    const wrap = document.createElement('section');
    wrap.className = 'hero-food-carousel';
    wrap.setAttribute('aria-label', 'Chocodew food highlights');
    wrap.innerHTML = '<div class="hero-food-track"></div><div class="hero-food-caption"><span></span><div class="hero-food-dots"></div></div>';
    wordmark.insertAdjacentElement('afterend', wrap);

    const track = wrap.querySelector('.hero-food-track');
    const caption = wrap.querySelector('.hero-food-caption > span');
    const dots = wrap.querySelector('.hero-food-dots');
    let index = 0;
    let timer = 0;

    slides.forEach((slide, i) => {
      const figure = document.createElement('figure');
      figure.className = 'hero-food-slide';
      const image = document.createElement('img');
      image.src = slide.image;
      image.alt = slide.en;
      image.loading = 'eager';
      image.decoding = 'async';
      image.onerror = () => {
        image.src = FALLBACKS[i % FALLBACKS.length].image;
      };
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
      caption.textContent = slides[index][lang] || slides[index].en;
      dots.querySelectorAll('.hero-food-dot').forEach((dot, i) => dot.classList.toggle('active', i === index));
    }
    function next() { index = (index + 1) % slides.length; show(); }
    function restart() { window.clearInterval(timer); timer = window.setInterval(next, 3000); }

    const langObserver = new MutationObserver(show);
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    wrap.addEventListener('mouseenter', () => window.clearInterval(timer));
    wrap.addEventListener('mouseleave', restart);
    wrap.addEventListener('focusin', () => window.clearInterval(timer));
    wrap.addEventListener('focusout', restart);
    show();
    restart();

    // item-image-upgrade.js can refine card images just after React paints.
    // Re-sync the horizontal showcase so it always reflects the final menu imagery.
    const syncFromMenu = () => {
      const fresh = uniqueMenuImages();
      if (fresh.length < 4) return;
      fresh.forEach((slide, i) => {
        const img = track.querySelectorAll('.hero-food-slide img')[i];
        if (!img || img.src === slide.image) return;
        img.src = slide.image;
        img.alt = slide.en;
        slides[i] = slide;
      });
      show();
    };
    window.setTimeout(syncFromMenu, 700);
    window.setTimeout(syncFromMenu, 1500);
    window.setTimeout(syncFromMenu, 2500);
    return true;
  }

  const boot = () => mount() || window.setTimeout(boot, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
