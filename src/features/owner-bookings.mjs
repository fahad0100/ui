import {ownerReservations, reservationLabels, reservationStatus} from '../domain/reservation-status.mjs?v=stud-options2';

export function createOwnerBookingsUI(ctx) {
  const {state, esc, ar, icon, layout, formatDay, stud, UI, date} = ctx;
  const S = ctx.models.studs;
  const records = tab => ownerReservations(state.reservations, state.auth?.phone, stud, tab);
  const statusPill = b => {
    const status = reservationStatus(b);
    return `<span class="pill reservation-state is-${status}">${icon(status === 'active' ? 'calendar' : status === 'completed' ? 'check' : 'close')}${reservationLabels[status]}</span>`;
  };
  const period = b => b.slot==='day'?'اليوم كاملًا':S.slots.find(s => s.id === b.slot)?.label || 'لم تحدد';
  const field = (label, value, className = '') => `<div class="spec-row"><dt>${label}</dt><dd class="${className}">${esc(value)}</dd></div>`;

  function list(tab) {
    tab = tab === 'past' ? 'past' : 'current';
    const current = records('current'), past = records('past'), items = tab === 'past' ? past : current;
    const enabled = S.items.filter(s => s.ownerPhone === state.auth?.phone && s.available && !s.deleted).length;
    return layout(`<section class="subpage owner-bookings">
      <a class="settings-back" href="#/settings">${icon('arrow')}العودة للإعدادات</a>
      ${UI.pageHeader('طلبات الحجز', 'الحجوزات الواردة على فحول الإبل المملوكة لي.')}
      <p class="notice">التأكيد فوري دون انتظار موافقتك. تظهر الحجوزات السابقة والمؤكدة حتى عند إيقاف حجز الفحل.</p>
      <div class="owner-booking-count"><span>الفحول المفعّل عليها الحجز</span><strong>${ar(enabled)}</strong></div>
      ${UI.tabs('طلبات الحجز', [['current', 'الحالية'], ['past', 'السابقة']], tab, 'booking-requests')}
      <div class="booking-tab-summary"><span>${tab === 'past' ? 'السابقة' : 'الحالية'}</span><strong>${ar(items.length)}</strong></div>
      <div role="tabpanel" id="booking-requests-panel" aria-labelledby="booking-requests-tab-${tab}" tabindex="0">
      ${items.length ? `<div class="stack">${items.map(b => {
        const s = stud(b.studId);
        return `<article class="card owner-booking-card">
          <div class="row between">${statusPill(b)}<span class="tiny muted ltr">${esc(b.reference || b.id)}</span></div>
          <div class="owner-booking-stud"><img src="${esc(s.image)}" alt="${esc(s.name)}"><div><h2><a href="#/booking-request/${encodeURIComponent(b.id)}">${esc(s.name)}</a></h2><p>${formatDay(b.date)}</p><small>${period(b)}</small></div>${icon('forward')}</div>
          <div class="owner-booking-person">${UI.avatar(b.userName || 'لم يحدد')}<div><strong data-i18n-ignore>${ctx.services.members.link(b.userName,b.userPhone)}</strong><small>${ar(b.count)} نوق · ${esc(b.female || 'لم يحدد')}</small></div><a class="text-link" href="#/booking-request/${encodeURIComponent(b.id)}">تفاصيل الحجز</a></div>
        </article>`;
      }).join('')}</div>` : UI.empty(tab === 'past' ? 'لا توجد حجوزات سابقة' : 'لا توجد طلبات حجز حالية', tab === 'past' ? 'تظهر هنا الحجوزات المكتملة والملغاة.' : 'ستظهر هنا الحجوزات الجديدة على فحولك عند تأكيدها.', UI.button('فحول الإبل المملوكة لي', {href: '#/my-studs', kind: 'outline'}))}
      </div>
    </section>`, 'طلبات الحجز');
  }

  function details(id) {
    const b = state.reservations.find(record => record.id === id);
    const s = b && stud(b.studId);
    if (!state.auth || !s || s.ownerPhone !== state.auth.phone) return ctx.notFound('لم يتم العثور على طلب الحجز.');
    const tab = reservationStatus(b) === 'active' ? 'current' : 'past';
    const mask = b.cardMask || (b.cardNumber ? S.maskCard(b.cardNumber) : 'غير مسجل');
    return layout(`<section class="subpage owner-booking-details">
      <a class="settings-back" href="#/booking-requests/${tab}">${icon('arrow')}العودة لطلبات الحجز</a>
      ${UI.pageHeader('تفاصيل طلب الحجز', 'بيانات الموعد والحاجز في مكان واحد.')}
      <div class="owner-booking-heading">${statusPill(b)}<span class="tiny muted ltr">${esc(b.reference || b.id)}</span></div>
      ${ctx.related(s)}
      <section class="detail-section"><h2 class="section-title">تفاصيل الموعد</h2><dl class="spec-grid">
        ${field('تاريخ الموعد', formatDay(b.date))}${field(b.slot==='day'?'مدة الحجز':'الفترة', period(b))}
        ${field('عدد النوق', ar(b.count))}${b.female?field('نوع النوق',b.female):''}
        ${field('تاريخ إنشاء الحجز', b.created ? date(b.created) : 'غير مسجل')}
        ${field('الموافقة على شروط الحجز', b.accepted ? 'تمت الموافقة' : 'غير مسجل')}
      </dl><p class="small muted">يصبح الحجز مكتملًا تلقائيًا بعد نهاية يوم الموعد بتوقيت الرياض.</p></section>
      <section class="detail-section"><h2 class="section-title">تفاصيل الحاجز</h2>
        <div class="owner-booker-profile">${UI.avatar(b.userName || 'لم يحدد')}<strong data-i18n-ignore>${ctx.services.members.link(b.userName,b.userPhone)}</strong></div>
        <dl class="spec-grid">${field('رقم الجوال', b.userPhone ? `+966 ${b.userPhone}` : 'غير مسجل', 'ltr')}${field('بطاقة الحاجز', mask, 'ltr')}</dl>
        <p class="small muted">يظهر آخر أربعة أرقام من البطاقة فقط. هذه محاكاة محلية ولا يتم التحقق من الهوية.</p>
      </section>
      <section class="detail-section"><h2 class="section-title">ملاحظات الحاجز</h2><p class="detail-description" data-i18n-ignore>${esc(b.notes || 'لا توجد ملاحظات من الحاجز.')}</p></section>
    </section>`, 'تفاصيل طلب الحجز');
  }

  return {list, details, count: () => records('current').length};
}
