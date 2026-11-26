export function createDetailViews(ctx) {
  const {
    state,
    M,
    esc,
    ar,
    money,
    date,
    time,
    icon,
    services,
    detailHref,
    detailBack,
    activity,
    comments,
    bids,
    price,
    negotiation,
    layout,
    commentItem,
    bidItem,
    seller,
    locationSection,
    related,
    notFound
  } = ctx;
  function details(ad) {
    const isSaved = ! ! state.auth && state.saved.includes(ad.id);
    return layout(`<div class="detail-topline">${detailBack(ad)}<div class="row">
<button class="icon-btn" data-action="listing-report" data-id="${ad.id}" aria-label="بلاغ عن الإعلان">${icon('flag')}</button><button class="icon-btn" data-action="share" data-id="${ad.id}" aria-label="مشاركة الإعلان">${icon('share')}</button>
<button class="icon-btn" data-action="save" data-id="${ad.id}" aria-label="حفظ الإعلان" aria-pressed="${isSaved}">${icon('bookmark', isSaved ? 'saved': '')}</button>
</div>
</div>${services.content.controls(ad)}<div class="detail-layout">
<div class="detail-main">
<button class="detail-gallery" data-action="gallery" data-id="${ad.id}" aria-label="فتح صور الإعلان">
<img src="${ad.image}" alt="${esc(ad.title)}">
<span class="gallery-expand">${icon('expand')}</span>
<span class="gallery-count">١ / ${ar(ad.gallery.length)}</span>
</button>
<section class="detail-summary">${ad.sold ? '<div class="sold-notice">' + icon('check') + 'تم البيع — هذا الإعلان غير متاح للبيع حاليًا</div>': ''}<div class="detail-category">${esc(ad.category)} <span> / </span> ${esc(ad.sub)}</div>
<h1 data-i18n-ignore>${esc(ad.title)}</h1>${services.enhancements.counts(ad)}
<div class="summary-price-row">
<div>
<div class="detail-price">${money(price(ad))}${ad.unit ? ' <small>/ ' + esc(ad.unit) + '</small>': ''}</div>
<span class="small muted">${ad.priceType === 'bid' ?(bids(ad).length ? 'آخر سومة • ': 'بداية السوم • '): ''}${negotiation(ad)}</span>
</div>
<span class="pill">${ad.priceType === 'bid' ? 'على السوم': 'سعر ثابت'}</span>
</div>
<div class="summary-meta">
<span>${icon('pin')}${esc(ad.region)}</span>
<span>نُشر: ${date(ad.created)}</span>
<span>آخر تعديل: ${date(ad.updated)}</span>
</div>
</section>
<div class="inline-mobile">${seller(ad)}</div>
<section class="detail-section">
<div class="section-head">
<h2>وصف الإعلان</h2>
</div>
<p class="detail-description" data-i18n-ignore>${esc(services.enhancements.description(ad))}</p>
</section>${services.content.videoSection(ad)}<div class="inline-mobile">${locationSection(ad)}</div>
<section class="detail-section">
<div class="section-head">
<h2>التعليقات <span class="section-count">(${ar(comments(ad).length)})</span>
</h2>
<a class="text-link" href="#/comments/${ad.id}">عرض المزيد</a>
</div>
<div class="tiny muted">أحدث ٣ تعليقات</div>${comments(ad).slice(0, 3).map(commentItem).join('')}<a class="outline wide small" style="margin-top:20px" href="#/comments/${ad.id}">أضف تعليقك ${icon('chat')}</a>
</section>${ad.priceType === 'bid' ?`<section class="detail-section">
<div class="section-head">
<h2>المساومات <span class="section-count">(${ar(bids(ad).length)})</span>
</h2>
<a class="text-link" href="#/bids/${ad.id}">عرض المزيد</a>
</div>
<div class="tiny muted">أحدث ٣ مساومات • بالريال السعودي</div>${bids(ad).slice(0, 3).map(bidItem).join('')}<a class="primary wide small" style="margin-top:20px" href="#/bids/${ad.id}">${icon('gavel')}${ad.sold ? 'عرض المساومات': 'أضف سومتك'}</a>
</section>`: ''}</div>
<aside class="detail-side">${seller(ad)}${locationSection(ad)}<p class="ad-number">رقم الإعلان: BD–${10241 + M.seed.indexOf(ad)}</p>
</aside>
</div>`, 'تفاصيل الإعلان', true);
  }
  function listPage(ad, type) {
    const isBid = type === 'bids';
    if (isBid && ad.priceType !== 'bid') return notFound('هذا الإعلان بسعر ثابت ولا يستقبل مساومات.');
    return layout(`<section class="subpage">
<div class="page-head">
<div class="back-title">
<a href="${detailHref(ad)}" class="icon-btn" aria-label="العودة للإعلان">${icon('arrow')}</a>
<h1>${isBid ? 'المساومات': 'التعليقات'}</h1>
</div>
<span class="pill">الأحدث أولاً</span>
</div>${related(ad)}${isBid ?`<div class="bid-summary">
<p>${bids(ad).length ? 'أعلى سومة': 'بداية السوم'}</p>
<strong>${money(price(ad))}</strong>
<p>${bids(ad).length ? esc(bids(ad) [0].name) + ' • ' + date(bids(ad) [0].at): 'لا توجد مساومات حتى الآن'}</p>
</div>`: ''}<section class="card">
<div class="row between">
<h2 class="section-title">${isBid ? 'سجل المساومات': 'جميع التعليقات'}</h2>
<span class="small muted">${ar(isBid ? bids(ad).length: comments(ad).length)} ${isBid ? 'مساومة': 'تعليق'}</span>
</div>${(isBid ? bids(ad): comments(ad)).map(isBid ? bidItem: commentItem).join('')}</section>${isBid && ad.sold ? '<p class="notice">تم البيع. لا يستقبل هذا الإعلان مساومات جديدة.</p>':`<form class="entry-form" id="${isBid ? 'bid': 'comment'}-form" data-id="${ad.id}">
<label class="sr-only" hidden for="entry">${isBid ? 'قيمة السومة': 'تعليقك'}</label>
<input id="entry" name="entry" ${isBid ? 'inputmode="decimal"': 'maxlength="500"'} autocomplete="off" placeholder="${isBid ? 'سومتك بالريال السعودي': 'اكتب تعليقك…'}" aria-label="${isBid ? 'قيمة السومة بالريال': 'تعليقك'}" required>
<button class="primary" type="submit">${isBid ? 'إرسال السومة': 'إرسال'}</button>
</form>`}<p id="entry-error" class="form-error" role="alert"></p>
<p class="entry-hint">${isBid ?(ad.sold ? 'سجل المساومات السابقة محفوظ بعد البيع.':`يلزم أن تكون السومة أعلى من ${ar(price(ad))} ريال.`): 'التعليقات متاحة للأعضاء، وتُحفظ محليًا في هذا المتصفح.'}</p>
</section>`, isBid ? 'المساومات': 'التعليقات');
  }
  function chatPage(ad) {
    const items = activity(ad).messages;
    return layout(`<section class="subpage">
<div class="page-head">
<div class="back-title">
<a class="icon-btn" href="${detailHref(ad)}" aria-label="العودة للإعلان">${icon('arrow')}</a>
<div>
<h1 style="margin:0">${services.members.link(ad.owner,ad.ownerPhone)}</h1>
<p>محادثة الناشر</p>
</div>
</div>${icon('chat')}</div>${related(ad)}<div class="notice">المحادثة هنا تجربة محلية. الرسائل لا تُرسل إلى شخص حقيقي.</div>
<div class="chat-area" id="chat-messages">${items.length ? items.map(m =>`<div class="message">
<div>${esc(m.body)}</div>
<time>${time(m.at)} • محفوظة محليًا</time>
</div>`).join(''):`<div class="chat-empty">${icon('chat')}<h2>ابدأ الحديث مع ${esc(ad.owner.split(' ') [0])}</h2>
<p>اسأل عن الإعلان، واتفق على التفاصيل.</p>
</div>`}</div>
<form class="entry-form" id="chat-form" data-id="${ad.id}">
<input name="message" maxlength="1000" placeholder="اكتب رسالتك…" aria-label="رسالتك للناشر" autocomplete="off" required>
<button class="primary" type="submit">إرسال</button>
</form>
</section>`, 'المحادثة');
  }
  function mapPage(ad) {
    if (! ad.map) return notFound('لم يفعّل الناشر عرض هذا الإعلان على الخريطة.');
    return layout(`<section class="subpage map-page">
<div class="page-head">
<div class="back-title">
<a href="${detailHref(ad)}" class="icon-btn" aria-label="العودة للإعلان">${icon('arrow')}</a>
<h1>موقع الإعلان</h1>
</div>
</div>${related(ad)}${locationSection(ad)}
<div class="card">
<button class="primary wide" style="margin-top:18px" data-action="chat" data-id="${ad.id}">${icon('chat')}اسأل الناشر عن الموقع</button>
</div>
</section>`, 'الموقع');
  }
  return {
    details,
    listPage,
    chatPage,
    mapPage
  };
}
