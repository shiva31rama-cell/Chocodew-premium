(() => {
  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => [...root.querySelectorAll(s)];

  function build() {
    const main = q('main');
    const sticky = q('.sticky-nav');
    const cards = qa('.menu-section .card');
    if (!main || !sticky || cards.length < 4) return false;

    let strip = q('.chef-picks');
    if (!strip) {
      strip = document.createElement('section');
      strip.className = 'chef-picks';
      sticky.insertAdjacentElement('afterend', strip);
    }

    const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
    const title = lang === 'te' ? 'ఈరోజు మా ఎంపికలు' : "Chef's Picks";
    const copy = lang === 'te' ? 'మొదట వీటిని ప్రయత్నించండి' : 'Start with something special';
    const view = lang === 'te' ? 'డిష్ చూడండి' : 'View dish';

    strip.innerHTML = `<div class="chef-picks-head"><div><span>CHOCODEW SELECT</span><h2>${title}</h2><p>${copy}</p></div><span class="chef-picks-spark">✦</span></div><div class="chef-picks-track"></div>`;
    const track = q('.chef-picks-track', strip);

    cards.slice(0, 6).forEach((card) => {
      const image = q('.card-image img', card);
      const name = q('.card-copy h3', card);
      const price = q('.price strong', card);
      if (!image || !name || !price) return;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'chef-pick';
      const imageSrc = image.currentSrc || image.src || image.getAttribute('src') || '';
      item.innerHTML = `<img src="${imageSrc}" alt="" loading="lazy"><span class="chef-pick-copy"><strong>${name.textContent}</strong><small>${price.textContent}</small><em>${view} →</em></span>`;
      item.addEventListener('click', () => {
        card.scrollIntoView({ behavior:'smooth', block:'center' });
        setTimeout(() => card.focus({ preventScroll:true }), 350);
      });
      track.appendChild(item);
    });
    return true;
  }

  let tries = 0;
  const wait = () => { if (!build() && tries++ < 40) setTimeout(wait, 120); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();

  let refreshTimer = 0;
  const scheduleBuild = () => {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => build(), 350);
  };
  new MutationObserver((mutations) => {
    const meaningful = mutations.some(m => m.type === 'attributes' || m.addedNodes.length || m.removedNodes.length);
    if (meaningful) scheduleBuild();
  }).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['lang','src','data-chocodew-image'] });
})();
