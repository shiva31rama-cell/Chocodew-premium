(() => {
  // Set the restaurant's WhatsApp number in international format, digits only.
  // Example: 919876543210
  const RESTAURANT_WHATSAPP = '';
  const RESTAURANT_NAME = 'CHOCODEW — THE BAKESHOP';
  const ORDER_PREFIX = 'CDW';
  const LAST_ORDER_KEY = 'chocodew-last-order';

  const style = document.createElement('style');
  style.textContent = `
    .order-overlay{position:fixed;inset:0;z-index:100;background:#160a07b8;backdrop-filter:blur(8px);display:grid;place-items:center;padding:18px;font-family:'DM Sans',sans-serif}
    .order-modal{width:min(680px,100%);max-height:min(88vh,760px);overflow:auto;background:#fffdf9;border:1px solid #e6ddd3;border-radius:24px;box-shadow:0 30px 90px #0007;color:#24130d}
    .order-head{padding:26px 26px 16px;display:flex;justify-content:space-between;align-items:start;border-bottom:1px solid #e6ddd3}
    .order-head small{font-size:10px;letter-spacing:2px;color:#a86737;text-transform:uppercase}
    .order-head h2{font:700 34px/1 'Playfair Display',serif;margin:7px 0 0}
    .order-close{width:36px;height:36px;border-radius:50%;background:#f1e7de;color:#382016;display:grid;place-items:center;font-size:20px}
    .order-body{padding:22px 26px 26px}
    .order-meta{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:0 0 18px}
    .order-meta div{padding:10px 12px;background:#f8f1eb;border:1px solid #eadfd6;border-radius:12px}.order-meta small{display:block;color:#8b7b70;font-size:9px;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}.order-meta strong{font-size:12px;color:#422317}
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
    .order-success{text-align:center;padding:45px 25px}.order-success .mark{width:52px;height:52px;border-radius:50%;background:#f0e5db;color:#8a542d;display:grid;place-items:center;margin:0 auto 15px;font-size:25px}.order-success h3{font:700 28px 'Playfair Display';margin:0 0 7px}.order-success p{color:#76685f;font-size:12px;margin:0 0 20px}.order-id{display:inline-block;padding:9px 13px;border-radius:10px;background:#f8f1eb;color:#8a542d;font-weight:800;letter-spacing:1px;font-size:12px;margin-bottom:18px}
    @media(max-width:560px){.order-meta,.order-grid,.order-actions{grid-template-columns:1fr}.order-field.full{grid-column:auto}.order-head{padding:21px 18px 14px}.order-body{padding:18px}.order-head h2{font-size:29px}}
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

  function makeOrderId(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(date).reduce((acc, part) => (acc[part.type] = part.value, acc), {});
    const stamp = `${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}`;
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${ORDER_PREFIX}-${stamp}-${random}`;
  }

  function getTimestamp(date = new Date()) {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short'
    }).format(date);
  }

  function closeOverlay() { document.querySelector('.order-overlay')?.remove(); }

  function buildOrder(form, cart, total) {
    const createdAt = new Date();
    const orderId = makeOrderId(createdAt);
    const orderType = form.querySelector('[name="orderType"]').value;
    const table = form.querySelector('[name="table"]').value.trim();
    const customer = form.querySelector('[name="customer"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    return { orderId, timestamp: getTimestamp(createdAt), orderType, table, customer, phone, cart, total };
  }

  function buildMessage(order) {
    const lines = order.cart.map(item => `• ${item.name} — ${item.variant} — ${item.amount} × ${item.qty}`);
    return [
      `🍰 ${RESTAURANT_NAME}`,
      'New menu order',
      '',
      `Order ID: ${order.orderId}`,
      `Time: ${order.timestamp} IST`,
      `Order type: ${order.orderType}`,
      order.table ? `Table: ${order.table}` : '',
      order.customer ? `Name: ${order.customer}` : '',
      order.phone ? `Phone: ${order.phone}` : '',
      '', 'Items:', ...lines, '', `Total: ${order.total}`
    ].filter(Boolean).join('\n');
  }

  function saveLastOrder(order, message) {
    try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...order, message, savedAt: Date.now() })); } catch {}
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
          <div class="order-meta"><div><small>Order ID</small><strong>${esc(makeOrderId())}</strong></div><div><small>Time</small><strong>${esc(getTimestamp())} IST</strong></div></div>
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
            <p class="order-help">Order ID and time are generated automatically. Your cart is not sent anywhere until you choose to send/copy the order.</p>
          </form>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const form = overlay.querySelector('#chocodew-order-form');
    const metaId = overlay.querySelector('.order-meta strong');
    const orderId = metaId.textContent;
    const timestamp = overlay.querySelectorAll('.order-meta strong')[1].textContent.replace(/ IST$/, '');
    const orderType = form.querySelector('[name="orderType"]');
    const table = form.querySelector('[name="table"]');
    const syncTable = () => { table.required = orderType.value === 'Dine-in'; table.placeholder = orderType.value === 'Dine-in' ? 'e.g. 12' : 'Not needed'; };
    orderType.addEventListener('change', syncTable); syncTable();

    const collect = () => ({ orderId, timestamp, orderType: orderType.value, table: table.value.trim(), customer: form.querySelector('[name="customer"]').value.trim(), phone: form.querySelector('[name="phone"]').value.trim(), cart, total });

    overlay.querySelector('.order-close').onclick = closeOverlay;
    overlay.addEventListener('click', e => { if (e.target === overlay) closeOverlay(); });
    overlay.querySelector('[data-copy]').onclick = async () => {
      const order = collect();
      const message = buildMessage(order);
      saveLastOrder(order, message);
      try { await navigator.clipboard.writeText(message); } catch { const area = document.createElement('textarea'); area.value = message; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove(); }
      showSuccess(overlay, 'Order copied', 'Your order summary is ready to paste into the restaurant chat.', order.orderId);
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const order = collect();
      const message = buildMessage(order);
      saveLastOrder(order, message);
      if (RESTAURANT_WHATSAPP) {
        window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
        showSuccess(overlay, 'Order ready', 'WhatsApp has been opened with your complete order message.', order.orderId);
      } else {
        try { navigator.clipboard.writeText(message); } catch {}
        showSuccess(overlay, 'Order prepared', 'The order message has been copied. Add the restaurant WhatsApp number in public/order-flow.js to enable one-tap sending.', order.orderId);
      }
    };
    form.querySelector('[name="customer"]').focus();
  }

  function showSuccess(overlay, title, description, orderId) {
    const modal = overlay.querySelector('.order-modal');
    modal.innerHTML = `<div class="order-success"><div class="mark">✓</div><h3>${esc(title)}</h3><div class="order-id">${esc(orderId)}</div><p>${esc(description)}</p><button class="order-primary" style="padding:13px 24px;border-radius:12px;font-weight:700" type="button">Done</button></div>`;
    modal.querySelector('button').onclick = closeOverlay;
  }

  document.addEventListener('click', event => {
    const target = event.target.closest?.('.checkout .primary');
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    openOrderFlow();
  }, true);
})();
