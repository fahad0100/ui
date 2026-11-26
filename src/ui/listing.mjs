import {contentCard} from './content-card.mjs';
export function createListingUI(ctx) {
  const {
    state,
    M,
    UI,
    esc,
    ar,
    money,
    date,
    compactAgo,
    ago,
    icon,
    detailHref,
    comments,
    bids,
    price
  } = ctx;
  function card(ad) {
    const href=detailHref(ad);
    const meta=`<span title="${esc(date(ad.created))}">نُشر ${compactAgo(ad.created)}</span><span title="${esc(date(ad.updated))}">تحديث ${compactAgo(ad.updated)}</span><span>الزيارات ${ar(ctx.services.enhancements.views(ad))}</span><a href="#/comments/${ad.id}" aria-label="${ar(comments(ad).length)} تعليقات">${icon('chat')}${ar(comments(ad).length)}</a>${ad.priceType==='bid'?`<a href="#/bids/${ad.id}" aria-label="${ar(bids(ad).length)} مساومات">${icon('gavel')}${ar(bids(ad).length)}</a>`:`<span aria-label="${ar(bids(ad).length)} مساومات">${icon('gavel')}${ar(bids(ad).length)}</span>`}`;
    return contentCard({href,title:esc(ad.title),image:esc(ad.image),save:saveButton(ad),
      badges:`${ad.sold?'<span class="pill">تم البيع</span>':''}${ad.hidden?'<span class="pill">مخفي عن الجمهور</span>':''}`,
      body:`<div class="content-card-owner">${icon('user')}${ctx.services.members.link(ad.owner,ad.ownerPhone)}</div><div class="content-card-category">${esc(ad.category)} / ${esc(ad.sub)}</div><div class="content-card-location">${icon('pin')}${esc(ad.city||ad.region)}</div>`,meta,
      footer:`<div class="content-card-sale"><div class="content-card-price"><strong>${money(price(ad))}${ad.unit?` <small>/ ${esc(ad.unit)}</small>`:''}</strong>${ad.priceType==='bid'?`<span>${bids(ad).length?'آخر سومة':'بداية السوم'}</span>`:''}</div><span class="content-card-sale-type">${ad.priceType==='bid'?'على السوم':'سعر ثابت'}</span>${ad.priceType==='fixed'?`<span class="content-card-negotiable">${ad.negotiable?'قابل للتفاوض':'غير قابل للتفاوض'}</span>`:''}</div><a class="content-card-details" href="${href}" aria-label="عرض تفاصيل ${esc(ad.title)}">تفاصيل ${icon('forward')}</a>`});
  }
  function saveButton(item) {
    const selected = ! ! state.auth && state.saved.includes(item.id);
    return `<button class="icon-btn favorite-toggle ${selected ? 'saved': ''}" data-action="save" data-id="${item.id}" aria-label="${selected ? 'إزالة من المفضلة': 'حفظ في المفضلة'}" aria-pressed="${selected}">${icon('bookmark')}</button>`;
  }
  function commentItem(c) {
    return `<div class="comment-item">${UI.avatar(c.name,c.avatar || (state.auth?.phone===c.userPhone?state.auth.avatar:''))}<div class="comment-content">
<div class="comment-title">
<strong>${ctx.services.members.link(c.name,c.userPhone)}</strong>
<time datetime="${esc(c.at)}" title="${date(c.at)}">${ago(c.at)}</time>
</div>
<p data-i18n-ignore>${esc(c.body)}</p>
</div>
</div>`;
  }
  function bidItem(b) {
    return `<div class="bid-row">
<div>
<h3>${ctx.services.members.link(b.name,b.userPhone)}</h3>
<time datetime="${esc(b.at)}">${date(b.at)}</time>
</div>
<strong>${money(b.amount)}</strong>
</div>`;
  }
  function seller(ad) {
    const methods = [['call',
    'phone',
    'اتصال'],
    ['whatsapp',
    'whatsapp',
    'واتساب']].filter(([method]) => M.canContact(ad, method));
    return `<section class="detail-section seller-card" aria-label="${ad.stud ? 'مالك الفحل': 'صاحب الإعلان'}">
<div class="seller-compact-head">
<div class="seller-identity">${UI.avatar(ad.owner,ad.ownerAvatar || (state.auth?.phone===ad.ownerPhone?state.auth.avatar:''))}<div>
<span class="seller-caption">${ad.stud ? 'مالك الفحل': 'صاحب الإعلان'}</span>
<h3>${ctx.services.members.link(ad.owner,ad.ownerPhone)}</h3>
</div>
</div>
<button class="seller-chat" aria-label="${ad.stud ? 'محادثة مالك الفحل': 'محادثة الناشر'}" data-action="chat" data-id="${ad.id}">${icon('chat')}<span>محادثة</span>
</button>
</div>${! state.auth ?`<div class="seller-private">${icon('lock')}<button class="text-link" data-action="contact-login" data-id="${ad.id}">سجّل دخولك لعرض وسائل التواصل</button>
</div>`: ad.publicPhone ?`<div class="seller-contact-row">
<div class="seller-contact-info">
<span class="seller-number ltr">${esc(ad.phone ? '+966 ' + ad.phone: '050 123 4567')}</span>
<span class="seller-channel-label">الجوال ظاهر · ${esc(contactText(ad).replace('يقبل ', ''))}</span>
</div>
<div class="seller-quick-actions">${methods.map(([method, glyph, label]) =>`<button class="icon-btn" data-action="contact" data-method="${method}" data-id="${ad.id}" aria-label="${label} بالناشر" title="${label}">${icon(glyph)}</button>`).join('')}</div>
</div>`:`<div class="seller-private">${icon('lock')}<span>رقم الجوال مخفي · التواصل بالمحادثة فقط</span>
</div>`}</section>`;
  }
  function contactText(ad) {
    if (! ad.publicPhone) return 'التواصل عبر المحادثة فقط';
    return {
      both: 'يقبل واتساب واتصال',
      call: 'يقبل الاتصال فقط',
      whatsapp: 'يقبل واتساب فقط'
    }
    [ad.contact] || 'التواصل عبر المحادثة فقط';
  }
  function contactButtons(ad) {
    if (! state.auth) return '';
    return `${M.canContact(ad, 'call') ?`<button class="outline" data-action="contact" data-method="call" data-id="${ad.id}">${icon('phone')}اتصال</button>`: ''}${M.canContact(ad, 'whatsapp') ?`<button class="outline" data-action="contact" data-method="whatsapp" data-id="${ad.id}">${icon('whatsapp')}واتساب</button>`: ''}`;
  }
  function locationSection(ad) {
    const point=ad.location;
    const coordinates=point&&Number.isFinite(point.lat)&&Number.isFinite(point.lng)&&Math.abs(point.lat)<=90&&Math.abs(point.lng)<=180;
    const query=coordinates?`${point.lat},${point.lng}`:[ad.address,ad.region||ad.city].filter(Boolean).join('، ');
    const link=ad.map&&query?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`:null;
    return `<section class="detail-section">
<div class="section-head"><h2>الموقع</h2>${icon('pin')}</div>
<h3 class="small">${esc(ad.region || ad.city)}</h3>
<p class="location-text">${esc(ad.address)}</p>${link?`<a class="outline wide small" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${icon('pin')}فتح في Google Maps</a>`:`<div class="map-disabled">${icon('lock')}${ad.map?'لم يحدد الناشر موقعًا':'مشاركة الموقع غير مفعّلة'}</div>`}</section>`;
  }

  function related(ad) {
    return `<div class="related-ad"><a href="${detailHref(ad)}"><img src="${ad.image}" alt="${esc(ad.title)}"></a><div><a href="${detailHref(ad)}"><h3 data-i18n-ignore>${esc(ad.title)}</h3></a><p>${ctx.services.members.link(ad.owner,ad.ownerPhone)} • ${esc(ad.region || ad.city)}</p></div></div>`;
  }
  return {
    card,
    saveButton,
    commentItem,
    bidItem,
    seller,
    contactText,
    contactButtons,
    locationSection,
    related
  };
}
