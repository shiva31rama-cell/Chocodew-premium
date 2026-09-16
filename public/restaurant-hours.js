(() => {
  const mount = () => {
    const footer = document.querySelector('footer');
    if (!footer || footer.querySelector('.restaurant-hours')) return !!footer;

    const style = document.createElement('style');
    style.textContent = `
      .restaurant-hours{position:relative;margin:28px 0 22px;padding:22px 24px;border:1px solid rgba(185,101,47,.18);border-radius:22px;background:linear-gradient(135deg,rgba(255,250,243,.96),rgba(248,232,211,.86));box-shadow:0 14px 34px rgba(72,35,21,.08);overflow:hidden}
      .restaurant-hours:before{content:'';position:absolute;inset:0 auto 0 0;width:3px;background:linear-gradient(180deg,#e7aa69,#9c3b20);border-radius:3px}
      .restaurant-hours-head{display:flex;align-items:center;gap:13px;margin-bottom:16px}
      .restaurant-hours-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:#351307;color:#efbd82;box-shadow:0 8px 18px rgba(53,19,7,.16);font-size:19px}
      .restaurant-hours-eyebrow{display:block;margin-bottom:3px;color:#b9652f;font-size:9px;font-weight:800;letter-spacing:1.8px;text-transform:uppercase}
      .restaurant-hours-title{margin:0;color:#2b1710;font:700 24px/1.1 'Playfair Display',serif}
      .restaurant-hours-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
      .restaurant-hours-row{display:flex;flex-direction:column;justify-content:center;gap:5px;min-height:68px;padding:11px 13px;border:1px solid rgba(185,101,47,.12);border-radius:15px;background:rgba(255,255,255,.58);box-sizing:border-box}
      .restaurant-hours-day{color:#806d60;font-size:10px;font-weight:800;letter-spacing:.8px;text-transform:uppercase}
      .restaurant-hours-time{color:#351307;font:700 13px/1.25 'DM Sans',sans-serif;white-space:nowrap}
      @media(max-width:700px){
        .restaurant-hours{margin:22px 0 18px;padding:19px 17px;border-radius:19px}
        .restaurant-hours-head{margin-bottom:13px}
        .restaurant-hours-icon{width:38px;height:38px;border-radius:12px;font-size:17px}
        .restaurant-hours-title{font-size:22px}
        .restaurant-hours-list{grid-template-columns:1fr;gap:7px}
        .restaurant-hours-row{min-height:52px;padding:10px 12px;flex-direction:row;align-items:center;justify-content:space-between;gap:12px}
        .restaurant-hours-time{text-align:right}
      }
    `;
    document.head.appendChild(style);

    const card = document.createElement('section');
    card.className = 'restaurant-hours';
    card.setAttribute('aria-labelledby', 'restaurant-hours-title');
    card.innerHTML = `
      <div class="restaurant-hours-head">
        <div class="restaurant-hours-icon" aria-hidden="true">◷</div>
        <div>
          <span class="restaurant-hours-eyebrow">Visit us</span>
          <h2 class="restaurant-hours-title" id="restaurant-hours-title">Opening Hours</h2>
        </div>
      </div>
      <div class="restaurant-hours-list">
        <div class="restaurant-hours-row"><span class="restaurant-hours-day">Monday – Wednesday</span><span class="restaurant-hours-time">8:00 AM – 11:30 PM</span></div>
        <div class="restaurant-hours-row"><span class="restaurant-hours-day">Thursday</span><span class="restaurant-hours-time">8:00 AM – 11:00 PM</span></div>
        <div class="restaurant-hours-row"><span class="restaurant-hours-day">Friday – Sunday</span><span class="restaurant-hours-time">8:00 AM – 11:30 PM</span></div>
      </div>
    `;

    const grid = footer.querySelector('.footer-grid');
    if (grid) grid.insertAdjacentElement('afterend', card);
    else footer.appendChild(card);
    return true;
  };

  const boot = () => mount() || window.setTimeout(boot, 180);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
