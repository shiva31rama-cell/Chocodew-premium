(() => {
  const presets = {
    3: [
      'Tasty overall, with a little room to improve.',
      'Good experience, though a few details could be smoother.'
    ],
    4: [
      'Really enjoyed the food and the overall experience.',
      'Great quality, service, and presentation.'
    ],
    5: [
      'Exceptional food and a memorable experience.',
      'Everything felt thoughtfully prepared and delicious.'
    ]
  };

  const esc = (value) => String(value).replace(/[&<>\"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));

  function render() {
    const modal = document.querySelector('.feedback-modal');
    if (!modal) return;

    const stars = modal.querySelectorAll('.feedback-star.active');
    const rating = stars.length;
    let box = modal.querySelector('.feedback-presets');

    if (!box) {
      box = document.createElement('div');
      box.className = 'feedback-presets';
      const field = modal.querySelector('.feedback-field');
      if (!field) return;
      field.parentNode.insertBefore(box, field);
    }

    const choices = presets[rating] || [];
    box.innerHTML = choices.length
      ? `<div class="feedback-presets-label">Quick feedback</div><div class="feedback-presets-list">${choices.map((text, i) => `<button type="button" class="feedback-preset" data-preset-index="${i}">${esc(text)}</button>`).join('')}</div>`
      : '';
    box.hidden = !choices.length;

    box.querySelectorAll('.feedback-preset').forEach((chip) => {
      chip.addEventListener('click', () => {
        const text = choices[Number(chip.dataset.presetIndex)];
        const textarea = modal.querySelector('#feedback-text');
        if (!textarea) return;
        textarea.value = text;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        box.querySelectorAll('.feedback-preset').forEach((item) => item.classList.remove('selected'));
        chip.classList.add('selected');
      });
    });
  }

  const style = document.createElement('style');
  style.textContent = `
    .feedback-presets{margin-top:14px}
    .feedback-presets[hidden]{display:none!important}
    .feedback-presets-label{font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#8a6a56;margin-bottom:8px}
    .feedback-presets-list{display:flex;gap:7px;flex-wrap:wrap}
    .feedback-preset{flex:1 1 210px;text-align:left;padding:10px 11px;border:1px solid #ead9c8;border-radius:12px;background:#f7eadb;color:#542817;font:600 11px/1.35 'DM Sans',sans-serif;cursor:pointer;transition:.18s ease}
    .feedback-preset:hover{border-color:#c98242;background:#fff0dd;transform:translateY(-1px)}
    .feedback-preset.selected{border-color:#b9652f;background:#fff0dd;box-shadow:inset 0 0 0 1px #b9652f;color:#6e2e17}
    @media(max-width:700px){.feedback-presets-list{display:grid;grid-template-columns:1fr}.feedback-preset{width:100%;min-height:42px}}
  `;
  document.head.appendChild(style);

  document.addEventListener('click', (event) => {
    if (event.target.closest('.feedback-fab') || event.target.closest('.feedback-star')) {
      window.setTimeout(render, 0);
    }
  });

  // Do not observe the entire body here. render() itself changes the preset box,
  // which would recursively retrigger a body observer and freeze the page.
  window.setTimeout(render, 0);
})();
