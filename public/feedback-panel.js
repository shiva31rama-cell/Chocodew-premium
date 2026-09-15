(() => {
  const PHONE = '+918886233333';
  const STORAGE_KEY = 'chocodew-feedback-draft';
  const esc = (value) => String(value).replace(/[&<>\"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
  const safeGet = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const safeRemove = (key) => { try { localStorage.removeItem(key); } catch {} };

  const style = document.createElement('style');
  style.textContent = `
    .feedback-fab{position:fixed;right:18px;bottom:18px;z-index:650;display:flex;align-items:center;gap:8px;padding:11px 15px;border-radius:999px;background:#2a1008;color:#fff;border:1px solid rgba(232,181,111,.35);box-shadow:0 12px 30px rgba(42,16,8,.26);font:800 12px 'DM Sans',sans-serif;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}
    .feedback-fab:hover{transform:translateY(-2px);box-shadow:0 16px 38px rgba(42,16,8,.3)}
    .feedback-fab span{color:#efbd82}.feedback-fab small{color:#ead8c8}
    .feedback-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(20,8,5,.7);backdrop-filter:blur(10px)}
    .feedback-modal{width:min(520px,100%);max-height:min(760px,calc(100vh - 32px));overflow:auto;background:#fffaf3;border:1px solid #ead9c8;border-radius:24px;padding:24px;box-shadow:0 30px 90px rgba(0,0,0,.3);color:#2b1710}
    .feedback-head{display:flex;align-items:flex-start;justify-content:space-between;gap:15px}.feedback-head h2{font:700 30px/1.05 'Playfair Display',serif;margin:5px 0 7px}.feedback-head p{font-size:12px;color:#806d60;margin:0;line-height:1.6}.feedback-close{width:38px;height:38px;border-radius:50%;background:#f1e3d7;color:#472315;font-size:22px;cursor:pointer;border:0}
    .feedback-stars{display:flex;gap:7px;margin:22px 0 8px}.feedback-star{width:48px;height:44px;border-radius:12px;background:#f5eee6;color:#b7a79c;font-size:24px;cursor:pointer;border:1px solid #ead9c8}.feedback-star.active{background:#fff0dd;color:#b9652f;border-color:#e8b56f}.feedback-rating-label{font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#8a6a56}
    .feedback-field{margin-top:17px}.feedback-field label{display:block;font-size:11px;font-weight:800;margin-bottom:7px}.feedback-field textarea{box-sizing:border-box;width:100%;min-height:110px;resize:vertical;border:1px solid #ead9c8;border-radius:14px;background:#fff;padding:12px;outline:0;font:500 13px/1.55 'DM Sans',sans-serif;color:#2b1710}.feedback-field textarea:focus{border-color:#c98242;box-shadow:0 0 0 3px rgba(201,130,66,.12)}
    .feedback-actions{display:flex;gap:9px;margin-top:18px}.feedback-submit{flex:1;padding:12px 15px;border-radius:13px;background:#2a1008;color:#fff;font-weight:800;cursor:pointer;border:0}.feedback-submit:hover{background:#40180b}.feedback-secondary{padding:12px 15px;border-radius:13px;background:#f1e3d7;color:#713b1e;font-weight:800;cursor:pointer;border:0}.feedback-note{font-size:10px;color:#978980;margin:12px 0 0;line-height:1.55}.feedback-thanks{text-align:center;padding:24px 8px 10px}.feedback-thanks .check{font-size:40px}.feedback-thanks h3{font:700 28px 'Playfair Display',serif;margin:10px 0 5px}.feedback-thanks p{font-size:12px;color:#806d60;line-height:1.6}
    @media(max-width:700px){.feedback-fab{left:14px;right:auto;bottom:calc(92px + env(safe-area-inset-bottom));z-index:650;padding:10px 13px;min-height:40px}.feedback-fab small{display:none}.feedback-modal{border-radius:20px;padding:19px;max-height:calc(100dvh - 24px)}.feedback-stars{gap:5px}.feedback-star{flex:1;width:auto}.feedback-actions{flex-direction:column}}
  `;
  document.head.appendChild(style);

  const button = document.createElement('button');
  button.className = 'feedback-fab';
  button.type = 'button';
  button.setAttribute('aria-label', 'Share feedback');
  button.innerHTML = '★ <span>Feedback</span><small>Share your experience</small>';
  document.body.appendChild(button);

  let modal = null;
  let rating = 0;

  function close() { modal?.remove(); modal = null; document.body.style.overflow = ''; }

  function open() {
    if (modal) return;
    rating = Number(safeGet(STORAGE_KEY + '-rating')) || 0;
    const draft = safeGet(STORAGE_KEY) || '';
    modal = document.createElement('div');
    modal.className = 'feedback-backdrop';
    modal.innerHTML = `<section class="feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
      <div class="feedback-head"><div><span class="overline">Chocodew experience</span><h2 id="feedback-title">How was your visit?</h2><p>Your feedback helps the team improve the menu and service.</p></div><button class="feedback-close" type="button" aria-label="Close">×</button></div>
      <div class="feedback-stars" role="radiogroup" aria-label="Rating">
        ${[1,2,3,4,5].map(n => `<button class="feedback-star ${n <= rating ? 'active' : ''}" type="button" data-rating="${n}" role="radio" aria-checked="${n === rating}">${n <= rating ? '★' : '☆'}</button>`).join('')}
      </div>
      <div class="feedback-rating-label" data-rating-label>${rating ? `${rating}/5 selected` : 'Tap a star to rate'}</div>
      <div class="feedback-field"><label for="feedback-text">Tell us what you think</label><textarea id="feedback-text" maxlength="600" placeholder="Food, menu, service, or anything you would like us to improve…">${esc(draft)}</textarea></div>
      <div class="feedback-actions"><button class="feedback-submit" type="button">Send feedback</button><button class="feedback-secondary" type="button" data-cancel>Cancel</button></div>
      <p class="feedback-note">Your message is prepared for WhatsApp. Nothing is sent until you confirm it in WhatsApp.</p>
    </section>`;
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    const updateStars = () => {
      modal.querySelectorAll('[data-rating]').forEach((star) => {
        const n = Number(star.dataset.rating);
        star.classList.toggle('active', n <= rating);
        star.textContent = n <= rating ? '★' : '☆';
        star.setAttribute('aria-checked', String(n === rating));
      });
      modal.querySelector('[data-rating-label]').textContent = rating ? `${rating}/5 selected` : 'Tap a star to rate';
      safeSet(STORAGE_KEY + '-rating', String(rating));
    };
    modal.querySelectorAll('[data-rating]').forEach((star) => star.addEventListener('click', () => { rating = Number(star.dataset.rating); updateStars(); }));
    modal.querySelector('.feedback-close').addEventListener('click', close);
    modal.querySelector('[data-cancel]').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#feedback-text').addEventListener('input', (e) => safeSet(STORAGE_KEY, e.target.value));
    modal.querySelector('.feedback-submit').addEventListener('click', () => {
      const text = modal.querySelector('#feedback-text').value.trim();
      if (!rating) { modal.querySelector('[data-rating-label]').textContent = 'Please select a rating first'; return; }
      const message = `Chocodew feedback\nRating: ${rating}/5\n${text || 'No written comment.'}`;
      safeRemove(STORAGE_KEY); safeRemove(STORAGE_KEY + '-rating');
      const url = `https://wa.me/${PHONE.replace(/\D/g,'')}?text=${encodeURIComponent(message)}`;
      modal.querySelector('.feedback-modal').innerHTML = `<div class="feedback-thanks"><div class="check">✓</div><h3>Thanks for the feedback!</h3><p>Your message is ready in WhatsApp. Review it and press Send to share it with Chocodew.</p><div class="feedback-actions"><a class="feedback-submit" href="${url}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">Open WhatsApp</a><button class="feedback-secondary" type="button" data-done>Close</button></div></div>`;
      modal.querySelector('[data-done]').addEventListener('click', close);
    });
    modal.querySelector('.feedback-close').focus();
  }

  button.addEventListener('click', open);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal) close(); });
})();
