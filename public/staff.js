(() => {
  const KEY = 'chocodew-staff-orders';
  const STATUSES = ['New', 'Accepted', 'Preparing', 'Ready'];
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let filter = 'all';
  let orders = load();

  function load(){ try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
  function save(){ localStorage.setItem(KEY, JSON.stringify(orders)); }
  function parseOrder(raw){
    const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const value = key => lines.find(x => x.toLowerCase().startsWith(key.toLowerCase() + ':'))?.slice(key.length + 1).trim() || '';
    const orderId = value('Order ID') || `MANUAL-${Date.now().toString(36).toUpperCase()}`;
    const time = value('Time');
    const orderType = value('Order type') || 'Dine-in';
    const table = value('Table');
    const name = value('Name');
    const phone = value('Phone');
    const total = value('Total') || '₹0';
    const start = lines.findIndex(x => x.toLowerCase() === 'items:');
    const end = lines.findIndex((x,i) => i > start && x.toLowerCase().startsWith('total:'));
    const itemLines = start >= 0 ? lines.slice(start + 1, end >= 0 ? end : lines.length) : [];
    const items = itemLines.filter(x => x.startsWith('•')).map(line => {
      const clean = line.replace(/^•\s*/, '');
      const parts = clean.split(' — ');
      const quantity = parts.pop() || '';
      const amount = parts.pop() || '';
      return { name: parts.join(' — '), amount, quantity };
    });
    return { id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`, orderId, time, orderType, table, name, phone, total, items, status:'New', createdAt:Date.now() };
  }
  function addOrder(){
    const raw = $('#input').value.trim();
    if(!raw) return;
    const order = parseOrder(raw);
    if(orders.some(o => o.orderId === order.orderId)){ alert('This Order ID is already on the desk.'); return; }
    orders.unshift(order); save(); $('#input').value=''; render();
  }
  function nextStatus(status){ const i=STATUSES.indexOf(status); return STATUSES[Math.min(i+1, STATUSES.length-1)]; }
  function render(){
    const root = $('#orders');
    const visible = filter === 'all' ? orders : orders.filter(o => o.status === filter);
    if(!visible.length){ root.innerHTML='<div class="empty">No orders in this view.</div>'; return; }
    root.innerHTML = visible.map(o => `
      <article class="card">
        <div class="card-head"><div><div class="id">${esc(o.orderId)}</div><div class="meta">${esc(o.time || 'Time not provided')} · ${esc(o.orderType)}${o.table ? ` · Table ${esc(o.table)}` : ''}${o.name ? ` · ${esc(o.name)}` : ''}</div></div><span class="status">${esc(o.status)}</span></div>
        <div class="items">${o.items.length ? o.items.map(i => `<div class="item"><div>${esc(i.name)} <span>${esc(i.quantity)}</span></div><b>${esc(i.amount)}</b></div>`).join('') : '<div class="item"><span>Items could not be parsed — check the original message.</span></div>'}</div>
        <div class="total"><span>Total</span><strong>${esc(o.total)}</strong></div>
        <div class="actions">
          ${o.status !== 'Ready' ? `<button class="next" data-next="${esc(o.id)}">Move to ${esc(nextStatus(o.status))}</button>` : ''}
          ${o.phone ? `<button data-copy-phone="${esc(o.phone)}">Copy phone</button>` : ''}
          <button data-delete="${esc(o.id)}">Remove</button>
        </div>
      </article>`).join('');
  }
  $('#add').onclick = addOrder;
  $('#clearInput').onclick = () => { $('#input').value=''; $('#input').focus(); };
  document.querySelectorAll('.filter').forEach(btn => btn.onclick = () => { filter=btn.dataset.filter; document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active', b===btn)); render(); });
  $('#orders').addEventListener('click', e => {
    const next=e.target.closest('[data-next]'); const del=e.target.closest('[data-delete]'); const cp=e.target.closest('[data-copy-phone]');
    if(next){ const o=orders.find(x=>x.id===next.dataset.next); if(o){o.status=nextStatus(o.status); save(); render();} }
    if(del){ orders=orders.filter(x=>x.id!==del.dataset.delete); save(); render(); }
    if(cp){ navigator.clipboard?.writeText(cp.dataset.copyPhone); }
  });
  setInterval(()=> { $('#clock').textContent = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'medium'}).format(new Date()) + ' IST'; },1000);
  render();
})();
