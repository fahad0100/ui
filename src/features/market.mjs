export function createMarketViews(ctx) {
  const {
    state,
    M,
    models,
    UI,
    esc,
    ar,
    icon,
    services,
    dialog,
    activeRoute,
    layout,
    card,
    i18n
  } = ctx;
  function favorites(tab) {
    const isStud = tab === 'studs',
    items =(isStud ? models.studs.items: M.seed).filter(item => state.saved.includes(item.id)&&!item.hidden);
    return layout(`<section class="subpage">${UI.pageHeader('المفضلة', 'كل ما حفظته، في مكان واحد.')}${UI.tabs('المفضلة', [['market', 'مفضلة السوق'], ['studs', 'مفضلة الحجز']], isStud ? 'studs': 'market', 'favorites')}<div role="tabpanel" id="favorites-panel" aria-labelledby="favorites-tab-${isStud ? 'studs': 'market'}" tabindex="0">${items.length ?`<div class="${isStud ? 'stud-grid': 'ad-list'}">${items.map(isStud ? services.booking.card: card).join('')}</div>`: UI.empty(isStud ? 'ما حفظت أي فحل بعد': 'ما حفظت أي إعلان بعد', 'اضغط علامة الحفظ لإضافته إلى المفضلة.', UI.button(isStud ? 'تصفّح الفحول': 'تصفّح السوق', {
      href: isStud ? '#/booking': '#/market', kind: 'outline'
    }))}</div>
</section>`, 'المفضلة');
  }
  function market(favorite = false) {
    return layout(`<div class="page-head">
<div>
<h1>${favorite ? 'حلال حفظته لوقتٍ ثاني': 'السوق'}</h1>
<p>${favorite ? 'كل الإعلانات اللي عجبتك، في مكان واحد.': 'حلال، ومستلزمات مراحك، في مكان واحد.'}</p>
</div>
<a class="primary compact-button" href="#/new-ad">${icon('plus')}إضافة إعلان جديد</a>
</div>
<div class="market-grid">
<section class="market-main" aria-label="إعلانات السوق">${favorite ? '':`<div class="hero">
<img src="assets/camel.jpg" alt="قعود مجاهيم في مراح بالبادية">
<span class="hero-badge">${icon('shield')} بيعة على الثقة</span>
<div class="hero-copy">
<div class="eyebrow">من أهل الحلال، لأهل الحلال</div>
<h2>حلالك قريب من كل طيب</h2>
<p>بيع، سوم، وتواصل مع أهل الحلال.</p>
</div>
</div>`}<div class="search-row">${UI.search({
      id: 'search', label: 'البحث في الإعلانات', placeholder: 'ابحث عن حلال، معدات أو أعلاف', value: state.filters.q
    })}<button class="icon-btn filter-button" data-action="filters" aria-label="تصفية الإعلانات">${icon('filter')}${state.filters.region || state.filters.priceType || state.filters.sub ? '<span class="filter-dot"></span>': ''}</button>
</div>
<div class="filter-summary" id="filter-summary">
</div>
<div class="results-head">
<h2>الإعلانات <span class="section-count" id="result-count">
</span>
</h2>
<label>
<span class="tiny muted">الترتيب</span> <select id="sort" aria-label="ترتيب الإعلانات">
<option value="newest">الأحدث أولاً</option>
<option value="price-asc" ${state.filters.sort === 'price-asc' ? 'selected': ''}>الأقل سعرًا</option>
<option value="price-desc" ${state.filters.sort === 'price-desc' ? 'selected': ''}>الأعلى سعرًا</option>
</select>
</label>
</div>
<div id="results" class="ad-list">
</div>
</section>
</div>`, favorite ? 'المفضلة': 'السوق');
  }
  function updateResults() {
    const holder = document.querySelector('#results');
    if (! holder) return;
    const favorite = activeRoute() === 'favorites';
    const result = M.filterAds(M.seed.filter(item=>!item.hidden), {
      ... state.filters, savedOnly: favorite, saved: state.saved
    });
    holder.innerHTML = result.length ? result.map(card).join(''):`<div class="empty">${icon(favorite ? 'bookmark': 'search')}<h3>${favorite && ! state.saved.length ? 'ما حفظت أي إعلان بعد': 'ما لقينا إعلان بهذه المواصفات'}</h3>
<p class="muted small">${favorite && ! state.saved.length ? 'اضغط علامة الحفظ على أي إعلان يعجبك.': 'جرّب كلمات أخرى أو وسّع نطاق الفلاتر.'}</p>
<button class="outline" data-action="${favorite && ! state.saved.length ? 'go-market': 'clear-filters'}">${favorite && ! state.saved.length ? 'تصفّح السوق': 'مسح الفلاتر'}</button>
</div>`;
    document.querySelector('#result-count').textContent =`(${ar(result.length)})`;
    document.querySelector('#filter-summary').innerHTML = ['region',
    'sub',
    'priceType'].filter(k => state.filters [k]).map(k =>`<button data-action="remove-filter" data-key="${k}">${esc(k === 'priceType' ?(state.filters [k] === 'bid' ? 'على السوم': 'سعر ثابت'): state.filters [k])} ×</button>`).join('');
    i18n?.apply(document.querySelector('.market-main'));
  }
  function filtersDialog() {
    const f = state.filters;
    dialog('تصفية الإعلانات',`<form id="filter-form" class="filter-fields">
<div class="field">
<label for="f-category">القسم الرئيسي</label>
<select name="category" id="f-category">${categories.map(c =>`<option value="${c}" ${f.category === c ? 'selected': ''}>${c || 'كل الأقسام'}</option>`).join('')}</select>
</div>
<div class="field">
<label for="f-sub">القسم الفرعي</label>
<select id="f-sub" name="sub">
</select>
</div>
<div class="field">
<label for="f-region">المنطقة</label>
<select id="f-region" name="region">${['', ... new Set(M.seed.map(ad => ad.region))].map(r =>`<option value="${r}" ${f.region === r ? 'selected': ''}>${r || 'كل المناطق'}</option>`).join('')}</select>
</div>
</form>`,`<button class="outline" data-action="reset-filter-form">مسح الكل</button>
<button class="primary" form="filter-form" type="submit">عرض النتائج</button>`);
    updateSubcategories(f.sub);
  }
  function updateSubcategories(selected = '') {
    const cat = document.querySelector('#f-category').value;
    const subs = [... new Set(cat ?(models.content.sections [cat] || []): Object.values(models.content.sections).flat())];
    document.querySelector('#f-sub').innerHTML =`<option value="">جميع الأنواع</option>`+ subs.map(s =>`<option ${s === selected ? 'selected': ''}>${esc(s)}</option>`).join('');
  }
  const categories = ['',
  ... Object.keys(models.content.sections)];
  return {
    favorites,
    market,
    updateResults,
    filtersDialog,
    updateSubcategories
  };
}
