(() => {
  // Keep suggestions short, neutral, and generic so they work for any visit.
  const presets = {
    1: [
      'The experience could be improved.',
      'I was not fully satisfied with the experience.',
      'There are several areas that could be better.'
    ],
    2: [
      'The experience was okay, but could be improved.',
      'A few things could have been better.',
      'There is some room for improvement.'
    ],
    3: [
      'The experience was good overall.',
      'I enjoyed the experience overall.',
      'Overall, it was a satisfactory experience.'
    ],
    4: [
      'I had a good experience overall.',
      'I enjoyed my visit.',
      'Everything was good overall.'
    ],
    5: [
      'I had a very good experience.',
      'I really enjoyed my visit.',
      'Everything was great overall.'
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

    box.className = `feedback-presets feedback-presets-rating-${rating}`;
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
    .feedback-presets-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .feedback-preset{width:100%;min-width:0;text-align:left;padding:10px 11px;border:1px solid #ead9c8;border-radius:12px;background:#f7eadb;color:#542817;font:600 11px/1.35 'DM Sans',sans-serif;cursor:pointer;transition:.18s ease;box-sizing:border-box}
    .feedback-preset:hover{border-color:#c98242;background:#fff0dd;transform:translateY(-1px)}
    .feedback-preset.selected{border-color:#b9652f;background:#fff0dd;box-shadow:inset 0 0 0 1px #b9652f;color:#6e2e17}
    .feedback-presets-rating-4 .feedback-presets-list,
    .feedback-presets-rating-5 .feedback-presets-list{grid-template-columns:repeat(3,minmax(0,1fr))}
    .feedback-presets-rating-4 .feedback-preset,
    .feedback-presets-rating-5 .feedback-preset{text-align:center;display:flex;align-items:center;justify-content:center;min-height:46px}
    @media(max-width:700px){
      .feedback-presets-list,.feedback-presets-rating-4 .feedback-presets-list,.feedback-presets-rating-5 .feedback-presets-list{grid-template-columns:1fr}
      .feedback-preset{min-height:42px;text-align:left}
      .feedback-presets-rating-4 .feedback-preset,.feedback-presets-rating-5 .feedback-preset{text-align:center}
    }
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
