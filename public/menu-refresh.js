(() => {
  const LABELS = { en: { refresh: 'Refresh menu', search: 'Search menu', filter: 'Filter', all: 'All', veg: 'Veg', nonveg: 'Non-Veg' }, te: { refresh: 'మెనూ రిఫ్రెష్', search: 'మెనూలో వెతకండి', filter: 'ఫిల్టర్', all: 'అన్ని', veg: 'వెజ్', nonveg: 'నాన్-వెజ్' } };
  const NON_VEG = /\b(chicken|mutton|fish|prawn|prawns|sea ?food|sausage|kabab|kabah|wings|poppers|strips|lolypop|lollipop|shawarma|egg|keema|meat|non[ -]?veg)\b/i;
  let dietary = 'all';

  function labels() { return document.documentElement.lang === 'te' ? LABELS.te : LABELS.en; }

  function makeButton(className, icon, aria, title) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = className; b.setAttribute('aria-label', aria); b.title = title;
    b.innerHTML = `<span aria-hidden="true">${icon}</span>`;
    return b;
  }

  function applyDietary() {
    document.querySelectorAll('.menu-section').forEach(section => {
      let visible = 0;
      section.querySelectorAll('.card').forEach(card => {
        const name = card.querySelector('.card-info h3')?.textContent?.trim() || '';
        const isNonVeg = NON_VEG.test(name);
        const show = dietary === 'all' || (dietary === 'nonveg' ? isNonVeg : !isNonVeg);
        card.hidden = !show;
        if (show) visible++;
      });
      section.classList.toggle('dietary-empty', visible === 0);
    });
  }

  function addControls() {
    const nav = document.querySelector('.sticky-nav');
    const chips = nav?.querySelector('.chips');
    if (!nav || !chips) return false;

    if (!nav.querySelector('.premium-nav-actions')) {
      const actions = document.createElement('div'); actions.className = 'premium-nav-actions';
      const search = makeButton('premium-nav-search', '⌕', labels().search, labels().search);
      const refresh = makeButton('menu-refresh-control', '↻', labels().refresh, labels().refresh);
      search.addEventListener('click', () => document.querySelector('.hero-search input')?.focus({ preventScroll: true }));
      refresh.addEventListener('click', () => { refresh.classList.add('is-refreshing'); refresh.setAttribute('aria-busy','true'); window.setTimeout(() => window.location.reload(), 180); });
      actions.append(search, refresh); nav.appendChild(actions);
    }

    if (!nav.querySelector('.premium-dietary-row')) {
      const row = document.createElement('div'); row.className = 'premium-dietary-row';
      const title = document.createElement('span'); title.className = 'premium-filter-title';
      const filterIcon = document.createElement('span'); filterIcon.className = 'premium-filter-icon'; filterIcon.textContent = '☷';
      title.append(filterIcon, document.createTextNode(labels().filter));
      const group = document.createElement('div'); group.className = 'premium-dietary-group';
      const makeFilter = (key, icon, text) => {
        const b = document.createElement('button'); b.type='button'; b.dataset.dietary=key; b.innerHTML=`<span class="dietary-symbol" aria-hidden="true">${icon}</span><span class="dietary-text">${text}</span>`;
        b.addEventListener('click', () => { dietary = key; group.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); applyDietary(); });
        return b;
      };
      const all = makeFilter('all','✦',labels().all), veg = makeFilter('veg','◌',labels().veg), nonveg = makeFilter('nonveg','●',labels().nonveg);
      all.classList.add('active'); group.append(all,veg,nonveg); row.append(title,group); nav.appendChild(row);
    }
    updateLanguage(); applyDietary(); return true;
  }

  function updateLanguage() {
    const l = labels();
    const search = document.querySelector('.premium-nav-search'); if (search) { search.setAttribute('aria-label',l.search); search.title=l.search; }
    const refresh = document.querySelector('.menu-refresh-control'); if (refresh) { refresh.setAttribute('aria-label',l.refresh); refresh.title=l.refresh; }
    const filter = document.querySelector('.premium-filter-title'); if (filter) filter.lastChild.textContent = l.filter;
    const texts = document.querySelectorAll('.premium-dietary-group .dietary-text');
    if (texts.length >= 3) { texts[0].textContent=l.all; texts[1].textContent=l.veg; texts[2].textContent=l.nonveg; }
  }

  const observer = new MutationObserver(() => { addControls(); updateLanguage(); applyDietary(); });
  observer.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  const bodyObserver = new MutationObserver(() => { if (document.querySelector('.menu-section')) applyDietary(); });
  bodyObserver.observe(document.body, { childList:true, subtree:true });
  const boot = () => addControls() || window.setTimeout(boot, 150);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
