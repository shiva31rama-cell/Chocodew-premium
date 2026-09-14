(() => {
  // Set the restaurant's WhatsApp number in international format, digits only.
  // Example: 919876543210
  const RESTAURANT_WHATSAPP = '';

  const style = document.createElement('style');
  style.textContent = `
    .order-overlay{position:fixed;inset:0;z-index:100;background:#160a07b8;backdrop-filter:blur(8px);display:grid;place-items:center;padding:18px;font-family:'DM Sans',sans-serif}
    .order-modal{width:min(680px,100%);max-height:min(88vh,760px);overflow:auto;background:#fffdf9;border:1px solid #e6ddd3;border-radius:24px;box-shadow:0 30px 90px #0007;color:#24130d}
    .order-head{padding:26px 26px 16px;display:flex;justify-content:space-between;align-items:start;border-bottom:1px solid #e6ddd3}
    .order-head small{font-size:10px;letter-spacing:2px;color:#a86737;text-transform:uppercase}
    .order-head h2{font:700 34px/1 'Playfair Display',serif;margin:7px 0 0}
    .order-close{width:36px;height:36px;border-radius:50%;background:#f1e7de;color:#382016;display:grid;place-items:center;font-size:20px}
    .order-body{padding:22px 26px 26px}
    .order-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px}
    .order-field{display:grid;gap:6px}.order-field.full{grid-column:1/-1}
    .order-field label{font-size:11px;font-weight:700;color:#76685f}
    .order-field input,.order-field select{width:100%;border:1px solid #e0d5ca;border-radius:12px;background:#fff;padding:11px 12px;outline:none;color:#24130d}
    .order-field input:focus,.order-field select:focus{border-color:#9b5d2c;box-shadow:0 0 0 3px #9b5d2c18}
    .order-items{border:1px solid #e6ddd3;border-radius:15px;overflow:hidden;margin-bottom:18px}
    .order-item{display:flex;justify-content:space-between;gap:14px;padding:12px 14px;border-bottom:1px solid #eee5dd;font-size:12px}.order-item:last-child{border-bottom:0}
    .order-item strong{color:#985a2d;white-space:nowrap}.order-item span{color:#76685f;font-size:10px;display:block;margin-top:2px}
    .order-total{display:flex;justify-content:space-between;padding:5px 2px 18px;font-size:13px}.order-total strong{font-size:21px;color:#985a2d}
    .order-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}.order-actions button{padding:13px;border-radius:12px;font-weight:700}
    .order-primary{background:#24130d;color:#fff}.order-secondary{background:#f0e5db;color:#6b391c}
    .order-help{font-size:10px;color:#978980;margin:12px 2px 0;line-height:1.5}
    .order-success{text-align:center;padding:45px 25px}.order-success .mark{width:52px;height:52px;border-radius:50%;background:#f0e5db;color:#8a542d;display:grid;place-items:center;margin:0 auto 15px;font-size:25px}.order-success h3{font:700 28px 'Playfair Display';margin:0 0 7px}.order-success p{color:#76685f;font-size:12px;margin:0 0 20px}
    @media(max-width:560px){.order-grid,.order-actions{grid-template-columns:1fr}.order-field.full{grid-column:auto}.order-head{padding:21px 18px 14px}.order-body{padding:18px}.order-head h2{font-size:29px}}
  `;
  document.head.appendChild(style);

  const text = (selector, root = document) => root.querySelector(selector)?.textContent?.trim() || '';
  const esc = (value) => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function getCart() {
    return [...document.querySelectorAll('.cart-row')].map(row => {
      const name = text('h3', row);
      const variant = text('.cart-variant', row);
      const amount = text('strong', row);
      const qtyText = text('.qty span', row);
      const qty = Number(qtyText) || 1;
      return { name, variant, amount, qty };
    }).filter(item => item.name);
  }

  function getTotal() {
    const total = text('.checkout strong');
    return total || '₹0';
  }

  function closeOverlay() {
    document.querySelector('.order-overlay')?.remove();
  }

  function buildMessage(form, cart, total) {
    const orderType = form.querySelector('[name="orderType"]').value;
    const table = form.querySelector('[name="table"]').value.trim();
    const customer = form.querySelector('[name="customer"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const lines = cart.map(item => `• ${item.name} — ${item.variant} — ${item.amount} × ${item.qty}`);
    return [
      '🍰 CHOCODEW — THE BAKESHOP',
      'New menu order',
      '',
      `Order type: ${orderType}`,
      table ? `Table: ${table}` : '',
      customer ? `Name: ${customer}` : '',
      phone ? `Phone: ${phone}` : '',
      '',
      'Items:',
      ...lines,
      '',
      `Total: ${total}`
    ].filter(Boolean).join('\n');
  }

  function openOrderFlow() {
    if (document.querySelector('.order-overlay')) return;
    const cart = getCart();
    if (!cart.length) return;
    const total = getTotal();

    const overlay = document.createElement('div');
    overlay.className = 'order-overlay';
    overlay.innerHTML = `
      <div class="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
        <div class="order-head"><div><small>CHECKOUT</small><h2 id="order-title">Complete your order</h2></div><button class="order-close" type="button" aria-label="Close">×</button></div>
        <div class="order-body">
          <form id="chocodew-order-form">
            <div class="order-grid">
              <div class="order-field"><label>Order type</label><select name="orderType"><option>Dine-in</option><option>Takeaway</option></select></div>
              <div class="order-field"><label>Table number</label><input name="table" inputmode="numeric" placeholder="e.g. 12" /></div>
              <div class="order-field"><label>Your name <span>(optional)</span></label><input name="customer" autocomplete="name" placeholder="Name" /></div>
              <div class="order-field"><label>Phone <span>(optional)</span></label><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Phone number" /></div>
            </div>
            <div class="order-items">${cart.map(item => `<div class="order-item"><div><b>${esc(item.name)}</b><span>${esc(item.variant)}</span></div><strong>${esc(item.amount)} × ${item.qty}</strong></div>`).join('')}</div>
            <div class="order-total"><span>Total</span><strong>${esc(total)}</strong></div>
            <div class="order-actions"><button type="button" class="order-secondary" data-copy>Copy order</button><button type="submit" class="order-primary">${RESTAURANT_WHATSAPP ? 'Send on WhatsApp' : 'Prepare order'}</button></div>
            <p class="order-help">Your selected items and total are carried into the order message. The restaurant WhatsApp number can be configured in <b>public/order-flow.js</b>.</p>
          </form>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const form = overlay.querySelector('#chocodew-order-form');
    const orderType = form.querySelector('[name="orderType"]');
    const table = form.querySelector('[name="table"]');
    const syncTable = () => { table.required = orderType.value === 'Dine-in'; table.placeholder = orderType.value === 'Dine-in' ? 'e.g. 12' : 'Not needed'; };
    orderType.addEventListener('change', syncTable); syncTable();

    overlay.querySelector('.order-close').onclick = closeOverlay;
    overlay.addEventListener('click', e => { if (e.target === overlay) closeOverlay(); });
    overlay.querySelector('[data-copy]').onclick = async () => {
      const message = buildMessage(form, cart, total);
      try { await navigator.clipboard.writeText(message); } catch { const area = document.createElement('textarea'); area.value = message; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove(); }
      showSuccess(overlay, 'Order copied', 'The order summary is on your clipboard. You can paste it into the restaurant chat.');
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const message = buildMessage(form, cart, total);
      if (RESTAURANT_WHATSAPP) {
        window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      } else {
        try { navigator.clipboard.writeText(message); } catch {}
        showSuccess(overlay, 'Order prepared', 'The order message has been copied. Add the restaurant WhatsApp number in public/order-flow.js to enable one-tap sending.');
      }
    };
    form.querySelector('[name="customer"]').focus();
  }

  function showSuccess(overlay, title, description) {
    const modal = overlay.querySelector('.order-modal');
    modal.innerHTML = `<div class="order-success"><div class="mark">✓</div><h3>${esc(title)}</h3><p>${esc(description)}</p><button class="order-primary" style="padding:13px 24px;border-radius:12px;font-weight:700" type="button">Done</button></div>`;
    modal.querySelector('button').onclick = closeOverlay;
  }

  // Capture phase runs before React's click handler, so the old demo alert is bypassed.
  document.addEventListener('click', event => {
    const target = event.target.closest?.('.checkout .primary');
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    openOrderFlow();
  }, true);
})();
