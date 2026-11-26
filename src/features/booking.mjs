import {contentCard} from '../ui/content-card.mjs';
import {regions,publicStudPrice,publicBookers,completedBookerCount} from '../domain/presentation.mjs?v=ux-review1';
import { createReservationUI } from './reservation.mjs?v=account-actions1';
import { createOwnerBookingsUI } from './owner-bookings.mjs?v=account-actions1';
import {reservationLabels, reservationStatus} from '../domain/reservation-status.mjs?v=ux-review1';
/* Booking screens compose the same Arabic, monochrome application shell. */ export function createBookingUI(ctx) {
  'use strict';
  const {
    state,
    esc,
    ar,
    money,
    icon,
    layout,
    dialog,
    toast,
    save,
    requireAuth,
    seller,
    locationSection,
    related
  } = ctx;
  const S = ctx.models.studs;
  state.reservations = ctx.read('reservations', []);
  if (! Array.isArray(state.reservations)) state.reservations = [];
  state.reports = ctx.read('reports', []);
  if (! Array.isArray(state.reports)) state.reports = [];
  state.reservations = state.reservations.map(b =>({
    ... b, status: b.status === 'cancelled' ? 'cancelled': b.status === 'completed' ? 'completed': 'confirmed', slot: b.slot === 'afternoon' ? 'evening': b.slot === 'noon' ? 'morning': b.slot
  }));
  state.studFilters = {
    q: '',
    type: '',
    city: '',
    available: false,
    verified: false
  };
  const stud = id => S.items.find(s => s.id === id) || ctx.archived(id);
  const people=s=>publicBookers(state.reservations,s.id);
  const available = s =>`<span class="availability ${s.available ? 'is-available': ''}">
<span>
</span>${s.available ? 'متاح للإضراب': 'غير متاح للإضراب'}</span>`;
  const formatDay = value => new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB': 'ar-SA', {
    calendar: 'gregory', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh'
  }).format(new Date(value + 'T12:00:00Z'));
  const ownBookings =() => state.reservations.filter(b => state.auth && b.userPhone === state.auth.phone);
  const head =(title, back = '#/booking') =>`<div class="detail-topline">
<a href="${back}">${icon('arrow')}العودة ${back === '#/booking' ? 'للحجز': 'لتفاصيل الفحل'}</a>
<span class="small muted">${esc(title)}</span>
</div>`;
  function card(s) {
    const created=s.created,updated=s.updated||s.created;
    const meta=`<span title="${esc(ctx.date(created))}">نُشر ${ctx.compactAgo(created)}</span><span title="${esc(ctx.date(updated))}">تحديث ${ctx.compactAgo(updated)}</span><span>الزيارات ${ctx.ar(ctx.services.enhancements.views(s))}</span>`;
    return contentCard({kind:'stud',href:`#/stud/${s.id}`,title:esc(s.name),image:esc(s.image),save:ctx.saveButton(s),badges:s.hidden?'<span class="pill">مخفي عن الجمهور</span>':'',
      body:`<div class="content-card-owner">${icon('user')}${ctx.services.members.link(s.owner,s.ownerPhone)}</div><div class="content-card-category">${esc(s.type)}</div><div class="content-card-location">${icon('pin')}${esc(s.city||s.region)}</div>`,meta,
      footer:`<div class="content-card-price"><span>سوم البعير</span><strong>${publicStudPrice(s)===null?'السوم غير معلن':money(s.price)}</strong></div><div class="content-card-status">${available(s)}<a class="content-card-details" href="#/stud/${s.id}" aria-label="عرض تفاصيل ${esc(s.name)}">${icon('forward')}</a></div>`});
  }
  function directory() {
    return layout(`${ctx.UI.pageHeader('فحول الحجز', 'اختر الفحل المناسب واحجز يومك من التقويم.')}<div class="stud-toolbar">${ctx.UI.search({
      id: 'stud-search', label: 'البحث عن فحل', placeholder: 'اسم الفحل، المالك أو المنطقة', value: state.studFilters.q
    })}<button class="icon-btn filter-button" data-action="stud-filters" aria-label="تصفية الفحول">${icon('filter')}${state.studFilters.type || state.studFilters.city ? '<span class="filter-dot"></span>': ''}</button>
</div>
<div class="stud-list-heading">
<h2 class="section-title">الفحول <span id="stud-count" class="section-count">
</span>
</h2>
<div class="stud-toggles">
<label>
<input type="checkbox" id="stud-available" ${state.studFilters.available ? 'checked': ''}>المتاح فقط</label>

</div>
</div>
<div id="stud-results" class="stud-grid">
</div>
<p class="booking-demo-note">الفحول والإنجازات والحسابات المعروضة أمثلة توضيحية للتصميم.</p>`, 'الحجز');
  }
  function studFiltersDialog() {
    const f = state.studFilters,
    cities = regions;
    dialog('تصفية الفحول',`<form id="stud-filter-form" class="filter-fields">
<div class="field">
<label for="stud-filter-type">نوع الفحل</label>
<select id="stud-filter-type" name="type">
<option value="">كل الأنواع</option>${[... new Set(S.items.map(s => s.type))].map(t =>`<option value="${t}" ${f.type === t ? 'selected': ''}>${t}</option>`).join('')}</select>
</div>
<div class="field">
<label for="stud-filter-city">المنطقة</label>
<select id="stud-filter-city" name="city">
<option value="">كل المناطق</option>${cities.map(c =>`<option value="${c}" ${f.city === c ? 'selected': ''}>${c}</option>`).join('')}</select>
</div>
</form>`, '<button class="outline" data-action="reset-stud-filters">مسح الكل</button><button class="primary" type="submit" form="stud-filter-form">عرض النتائج</button>');
  }
  function updateDirectory() {
    const target = document.querySelector('#stud-results');
    if (! target) return;
    const f=state.studFilters;
    const result=S.items.filter(item=>!item.hidden&&(!f.q||[item.name,item.owner,item.region,item.type].join(' ').includes(f.q))&&(!f.type||item.type===f.type)&&(!f.city||item.region===f.city)&&(!f.available||item.available));
    target.innerHTML = result.length ? result.map(card).join(''):`<div class="empty">
<h3>ما لقينا فحل بهذه المواصفات</h3>
<p class="small muted">جرّب توسيع البحث أو تغيير النوع.</p>
<button class="outline" data-action="stud-clear">مسح الفلاتر</button>
</div>`;
    document.querySelector('#stud-count').textContent =`(${ar(result.length)})`;
    ctx.i18n?.apply(target);
  }
  function membersSection(s){const members=people(s);return `<section class="detail-section"><h2 class="section-title">أصحاب الإضراب عند ${esc(s.name)}</h2><p class="small muted">تظهر الأسماء بعد اكتمال الحجز وبموافقة أصحابها فقط.</p>${members.length?`<div class="stud-members">${members.map(m=>`<div class="stud-member">${ctx.UI.avatar(m.name,state.profiles[m.phone]?.avatar||'')}<strong>${ctx.services.members.link(m.name,m.phone)}</strong></div>`).join('')}</div>`:'<p class="notice">لا توجد أسماء وافق أصحابها على العرض بعد.</p>'}</section>`;}
  function bookingLink(s, wide = false) {
    return `<a class="primary ${wide ? 'wide': ''}" href="#/reserve/${s.id}" ${s.available ? '': 'aria-disabled="true" tabindex="-1"'}>${icon('calendar')}${s.available ? 'الانتقال إلى الحجز': 'غير متاح للحجز حاليًا'}</a>`;
  }
  function details(s) {
    return layout(`<div class="detail-topline">${ctx.detailBack(s)}<span class="small muted">تفاصيل الفحل</span>
</div>${ctx.ownerControls(s)}<div class="stud-detail-tools">${ctx.saveButton(s)}<button class="outline small" data-action="share" data-id="${s.id}">${icon('share')}مشاركة</button>
<button class="outline small" data-action="listing-report" data-id="${s.id}">${icon('flag')}بلاغ</button>
</div>
<div class="detail-layout">
<div class="detail-main">
<button class="detail-gallery" data-action="gallery" data-id="${s.id}" aria-label="صور الفحل ${esc(s.name)}">
<img src="${s.image}" alt="الفحل ${esc(s.name)}">
<span class="gallery-expand">${icon('expand')}</span>
<span class="gallery-count">١ / ${ar(s.gallery.length)}</span>
</button>
<section class="detail-summary">
<div class="row between">
<div class="detail-category">فحول الحجز والإضراب / ${esc(s.type)}</div></div>
<h1>${esc(s.name)}</h1>${ctx.services.enhancements.counts(s)}
<div class="summary-price-row">
<div>
<span class="tiny muted">سوم الفحل</span>
<div class="detail-price">${publicStudPrice(s)===null?'السوم غير معلن':money(s.price)}</div>
</div>${available(s)}</div>
<p class="tiny muted" style="margin:8px 0 0">السوم المعروض لقيمة الفحل، وتفاصيل الإضراب تُناقش مع المالك.</p>
<div class="summary-meta">
<span>${icon('pin')}${esc(s.region || s.city)}</span>
<span>تاريخ الإضافة: ${ctx.date(s.created)}</span>
<span>${ar(completedBookerCount(state.reservations,s.id))} أشخاص أضربوا عنده</span>
</div>
</section>
<div class="inline-mobile">${seller(s)}</div>
<section class="detail-section">
<div class="section-head">
<h2>الوصف</h2>
</div>
<p class="detail-description" data-i18n-ignore>${esc(s.description)}</p>
<dl class="spec-grid">
<div class="spec-row">
<dt>نوع الفحل</dt>
<dd>${esc(s.type)}</dd>
</div>

<div class="spec-row">
<dt>حالة الإضراب</dt>
<dd>${s.available ? 'متاح للإضراب': 'غير متاح للإضراب'}</dd>
</div>
</dl>
</section><section class="detail-section">
<div class="section-head">
<h2>الإنجازات</h2>${icon('award')}</div>${s.achievements.length ?`<ul class="stud-bullets achievements">${s.achievements.map(a =>`<li>${icon('award')}<span>${esc(a)}</span>
</li>`).join('')}</ul>`:`<p class="small muted" style="margin:0">لم يضف المالك إنجازات لهذا الفحل.</p>`}</section>
<section class="detail-section" id="stud-conditions">
<div class="section-head">
<h2>شروط الحجز</h2>${icon('shield')}</div>
<ol class="stud-conditions">${s.conditions.map(c =>`<li>${esc(c)}</li>`).join('')}</ol>
</section>
<section class="detail-section">
<div class="section-head">
<h2>ملاحظات المالك</h2>
</div>
<p class="detail-description" data-i18n-ignore>${esc(s.notes)}</p>
</section>
<div class="inline-mobile">${locationSection(s)}</div>${membersSection(s)}</div>
<aside class="detail-side">${seller(s)}<section class="detail-section stud-reservation-card">
<div class="section-head">
<h2>حجز الإضراب</h2>
</div>${available(s)}<p class="small muted" style="margin-top:16px">${s.available ? 'اختر يومًا وفترة متاحة، وراجع التفاصيل ثم أكّد حجزك مباشرةً.': 'الحجز مغلق حاليًا. تواصل مع المالك لمعرفة موعد الإتاحة.'}</p>${bookingLink(s, true)}</section>${locationSection(s)}</aside>
</div>
<div class="detail-actions-mobile">${bookingLink(s)}</div>`, 'تفاصيل الفحل', true);
  }
  function reserve(s) {
    return Flow.reserve(s);
  }
  function status(b) {
    return reservationLabels[reservationStatus(b)];
  }
  function reservation(b) {
    return Flow.reservation(b);
  }
  function myBookings() {
    return layout(`<section class="subpage">
<div class="page-head">
<div>
<h1>حجوزاتي</h1>
<p>طلباتك ومواعيدك في مكان واحد.</p>
</div>
<a class="outline small" href="#/booking">تصفّح الفحول</a>
</div>${! state.auth ?`<div class="empty">${icon('calendar')}<h2>سجّل دخولك لعرض حجوزاتك</h2>
<button class="primary" data-action="booking-login">تسجيل الدخول</button>
</div>`: ! ownBookings().length ?`<div class="empty">${icon('calendar')}<h2>ما عندك طلبات حجز بعد</h2>
<p class="small muted">اختر الفحل المناسب ونسّق موعدك مع مالكه.</p>
<a class="primary" href="#/booking">تصفّح الفحول</a>
</div>`:`<div class="stack">${ownBookings().map(b => {
      const s = stud(b.studId);
      return s ?`<a class="card reservation-list-card" href="#/reservation/${b.id}">
<img src="${s.image}" alt="${esc(s.name)}">
<div>
<span class="pill">${status(b)}</span>
<h2>${esc(s.name)}</h2>
<p>${formatDay(b.date)} · ${b.slot==='day'?'اليوم كاملًا':S.slots.find(t => t.id === b.slot)?.label || ''}</p>
<small>${esc(b.reference)} · ${ar(b.count)} نوق</small>
</div>${icon('forward')}</a>`: '';
    }).join('')}</div>`}</section>`, 'حجوزاتي');
  }
  function memberPage(member) {
    return layout(`<section class="subpage">${head('حساب من أهل الحلال')}<div class="card member-profile">${ctx.UI.avatar(member.name)}<h1>${esc(member.name)}</h1>
<p class="muted small">${icon('pin')}${esc(member.city)} · عضو منذ ${esc(member.since)}</p>
<p>${esc(member.bio)}</p>
<span class="pill">حساب توضيحي</span>
</div>
<h2 class="section-title" style="margin:25px 0 16px">سبق له الإضراب عند</h2>
<div class="stack">${member.studIds.map(id => related(stud(id))).join('')}</div>
</section>`, 'حساب المستخدم');
  }
  const Flow = createReservationUI({
    ... ctx, stud, head, formatDay
  });
  const OwnerBookings = createOwnerBookingsUI({...ctx, stud, formatDay});
  function render(route, id) {
    if (route === 'booking-requests') return OwnerBookings.list(id);
    if (route === 'booking-request') return OwnerBookings.details(id);
    if (route === 'booking-review') {
      const s = stud(id);
      return s && ! s.deleted ? Flow.review(s): ctx.notFound('الفحل غير موجود.');
    }
    if (route === 'booking') return directory();
    if (route === 'my-bookings') return myBookings();
    if (route === 'member') {
      const m = S.members.find(m => m.id === id);
      return m ? memberPage(m): ctx.notFound('الحساب غير متاح.');
    }
    if (route === 'reservation') {
      const b = state.reservations.find(b => b.id === id);
      return b ? reservation(b): ctx.notFound('لم يتم العثور على طلب الحجز.');
    }
    if (route === 'stud' || route === 'reserve') {
      const s = stud(id);
      return s && ! s.deleted ?(route === 'stud' ? details(s): reserve(s)): ctx.notFound('الفحل غير موجود.');
    }
    return null;
  }
  document.addEventListener('input', event => {
    if (event.target.id === 'stud-search') {
      state.studFilters.q = event.target.value;
      updateDirectory();
    }
  });
  document.addEventListener('change', event => {
    const el = event.target;
    if (el.id === 'stud-type') state.studFilters.type = el.value;
    else if (el.id === 'stud-available') state.studFilters.available = el.checked;

    else return;
    updateDirectory();
  });
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-action]');
    if (! el) return;
    const s = stud(el.dataset.id);
    if (el.dataset.action === 'stud-filters') studFiltersDialog();
    else if (el.dataset.action === 'reset-stud-filters') {
      document.querySelector('#stud-filter-form').querySelectorAll('select').forEach(s => s.selectedIndex = 0);
    }
    else if (el.dataset.action === 'stud-clear') {
      state.studFilters = {
        q: '', type: '', city: '', available: false, verified: false
      };
      ctx.render();
    }
    else if (el.dataset.action === 'booking-login') requireAuth(location.hash);
    else if (el.dataset.action === 'cancel-reservation') {
      const b = state.reservations.find(b => b.id === el.dataset.id);
      if (! b || ! state.auth || b.userPhone !== state.auth.phone) return;
      dialog('إلغاء الحجز',`<p>هل تريد إلغاء حجزك عند ${esc(stud(b.studId).name)} بتاريخ ${formatDay(b.date)}؟</p>`,`<button class="outline" data-action="close-modal">الاحتفاظ بالحجز</button>
<button class="primary" data-action="confirm-cancel-reservation" data-id="${b.id}">إلغاء الحجز</button>`);
    }
    else if (el.dataset.action === 'confirm-cancel-reservation') {
      const b = state.reservations.find(b => b.id === el.dataset.id);
      if (! b || ! state.auth || b.userPhone !== state.auth.phone) return;
      b.status = 'cancelled';
      save('reservations', state.reservations);
      ctx.render();
      toast('تم إلغاء الحجز المحلي.');
    }
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'stud-filter-form') {
      event.preventDefault();
      const d = new FormData(form);
      state.studFilters.type = String(d.get('type') || '');
      state.studFilters.city = String(d.get('city') || '');
      ctx.modal.close();
      ctx.render();
    }
  });
  return {
    render,
    updateDirectory,
    incomingCount: OwnerBookings.count,
    card
  };
};
