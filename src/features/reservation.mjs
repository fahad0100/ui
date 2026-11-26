import {dayBookingRules} from '../domain/day-booking.mjs?v=stud-options2';
import {calendar,shiftMonth} from '../ui/calendar.mjs?v=stud-options2';
/* Immediate local confirmation; complete card numbers stay in memory only. */ export function createReservationUI(ctx) {
  'use strict';
  const {
    state,
    esc,
    ar,
    icon,
    layout,
    related,
    head,
    formatDay,
    stud,
    requireAuth,
    save,
    toast
  } = ctx;
  const S = dayBookingRules(ctx.models.studs);
  let month=S.todayKey().slice(0,7);
  state.bookingWeek = 0;
  const periodLabel = id => id==='day'?'اليوم كاملًا':S.slots.find(s => s.id === id)?.label || 'لم تحدد';
  const weekday = key => new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB': 'ar-SA', {
    weekday: 'long', timeZone: 'Asia/Riyadh'
  }).format(new Date(key + 'T12:00:00Z'));
  const shortDate = key => new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB': 'ar-SA', {
    calendar: 'gregory', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh'
  }).format(new Date(key + 'T12:00:00Z'));
  const until = key => {
    const n = S.daysUntil(key);
    return n === 1 ? 'غدًا': n === 2 ? 'بعد يومين': n > 2 ? 'بعد ' + ar(n) +(n <= 10 ? ' أيام': ' يومًا'): n === 0 ? 'اليوم': 'موعد سابق';
  };
  const activeReservations =() => state.reservations;
  function days(s,selected){return calendar({month,selected:selected?[selected]:[],action:'booking-day',id:s.id,disabled:key=>S.daysUntil(key)<1||S.daysUntil(key)>90||S.dayState(s,key,state.reservations).booked,caption:key=>S.daysUntil(key)<1||S.daysUntil(key)>90?'':S.dayState(s,key,state.reservations).label});}
  function ownerTerms(s) {
    return `<details class="booking-terms">
<summary>${icon('shield')}<strong>شروط المالك وملاحظاته</strong>
<span>${s.conditions.length} شروط</span>
</summary>
<div class="booking-terms-content">
<ul>${s.conditions.map(c =>`<li>${esc(c)}</li>`).join('')}</ul>${s.notes ?`<div class="booking-owner-note">
<strong>ملاحظة المالك</strong>
<p>${esc(s.notes)}</p>
</div>`: ''}</div>
</details>`;
  }
  function steps(review = false) {
    return `<div class="reservation-steps">
<span class="${review ? '': 'current'}">١ <small>بيانات الحجز</small>
</span>
<i>
</i>
<span class="${review ? 'current': ''}">٢ <small>المراجعة والتأكيد</small>
</span>
</div>`;
  }
  function reserve(s) {
    if (! s.available) return layout(`${head('الحجز',`#/stud/${s.id}`)}<div class="empty">${icon('calendar')}<h1>الفحل غير متاح للإضراب</h1>
<p>يمكنك سؤال المالك عن موعد فتح الحجوزات.</p>
<button class="primary" data-action="chat" data-id="${s.id}">محادثة المالك</button>
</div>`, 'الحجز');
    const d = state.bookingDraft?.studId === s.id ? state.bookingDraft: {showBookerName:ctx.read('bookerNameByAccount',{})[state.auth?.phone]===true};
    return layout(`<section class="subpage">${head('بيانات الحجز',`#/stud/${s.id}`)}<div class="page-head">
<div>
<h1>حجز عند ${esc(s.name)}</h1>
<p>اختر يومك، ثم راجع بياناتك وأكّد مباشرةً.</p>
</div>${icon('calendar')}</div>${related(s)}${steps()}<form id="reservation-form" data-id="${s.id}" class="card reservation-form">
<section>
<div class="schedule-title">
<h2>الأيام المتاحة</h2>
</div>
<p class="tiny muted">حجز فوري · الأيام المكتملة غير قابلة للاختيار</p>
<input type="hidden" id="booking-date" name="date" value="${esc(d.date || '')}">
<div id="booking-days" class="booking-days" role="group" aria-label="الأيام المتاحة">${days(s, d.date)}</div>
<p class="selected-day-summary" id="selected-day" aria-live="polite">${d.date ? formatDay(d.date) + ' · ' + until(d.date): 'اختر يومًا من الجدول'}</p>
</section>
<div class="field"><label for="booking-count">عدد النوق</label><select id="booking-count" name="count">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(d.count)===n?'selected':''}>${ar(n)}</option>`).join('')}</select></div>
<fieldset class="publish-choices"><legend>هل توافق بعرض اسمك في صفحة الفحل لدى المالك؟</legend><div><label><input type="radio" name="showBookerName" value="yes" ${d.showBookerName?'checked':''}><span>نعم</span></label><label><input type="radio" name="showBookerName" value="no" ${d.showBookerName?'':'checked'}><span>لا</span></label></div></fieldset><p class="tiny muted">يتحكم هذا الخيار بظهور اسمك ضمن أصحاب الإضراب بعد اكتمال الحجز. تبقى بيانات الطلب متاحة للمالك لإدارة موعدك.</p>
<div class="field">
<label for="booking-notes">ملاحظات الحاجز (اختياري)</label>
<textarea id="booking-notes" name="notes" maxlength="500" placeholder="أضف التفاصيل التي تريد إبلاغ المالك بها…">${esc(d.notes || '')}</textarea>
</div>
<div class="field">
<label for="booking-card">رقم بطاقة الحاجز</label>
<input id="booking-card" name="cardNumber" inputmode="numeric" autocomplete="off" maxlength="19" value="${esc(d.cardNumber || '')}" placeholder="رقم تجريبي من ٨ إلى ١٦ رقمًا" aria-describedby="card-help" required>
<small id="card-help" class="card-help">${icon('lock')}للتصميم فقط: استخدم رقمًا وهميًا. لا يتم التحقق من الهوية، ولا يُحفظ الرقم الكامل.</small>
</div>${ownerTerms(s)}<label class="terms booking-acceptance">
<input type="checkbox" name="accepted" ${d.accepted ? 'checked': ''} required>
<span>أوافق على شروط الحجز وألتزم بشروط المالك وملاحظاته والموعد المحدد.</span>
</label>
<label class="terms booking-acceptance"><input type="checkbox" name="pledge" ${d.pledge?'checked':''} required><span>أتعهد أمام الله على مصداقيتي في الحجز.</span></label>
<p class="notice">بعد مراجعتك وتأكيدك، يُعتمد الحجز مباشرةً دون موافقة لاحقة من المالك. هذه محاكاة محلية وليست حجزًا فعليًا.</p>
<p class="form-error" id="reservation-error" role="alert"></p>
<button class="primary wide" type="submit">مراجعة تفاصيل الحجز ${icon('forward')}</button>
</form>
</section>`, 'بيانات الحجز');
  }
  function summary(s, b) {
    return `<dl class="spec-grid booking-review-fields">
<div class="spec-row">
<dt>الفحل</dt>
<dd>${esc(s.name)}</dd>
</div>
<div class="spec-row">
<dt>المالك</dt>
<dd>${ctx.services.members.link(s.owner,s.ownerPhone)}</dd>
</div>
<div class="spec-row">
<dt>تاريخ الموعد</dt>
<dd>${formatDay(b.date)}</dd>
</div>
<div class="spec-row">
<dt>المدة المتبقية</dt>
<dd>${until(b.date)}</dd>
</div>
<div class="spec-row">
<dt>${b.slot==='day'?'مدة الحجز':'الفترة'}</dt>
<dd>${periodLabel(b.slot)}</dd>
</div>
<div class="spec-row">
<dt>عدد النوق</dt>
<dd>${ar(b.count)}</dd>
</div>
<div class="spec-row">
<dt>بطاقة الحاجز</dt>
<dd class="ltr">${esc(b.cardMask ||(b.cardNumber ? S.maskCard(b.cardNumber): 'غير مسجل'))}</dd>
</div>
</dl>${b.notes ?`<section class="review-notes">
<h3>ملاحظات الحاجز</h3>
<p>${esc(b.notes)}</p>
</section>`: ''}`;
  }
  function review(s) {
    const d = state.bookingDraft;
    if (! d || d.studId !== s.id) return layout(`<div class="empty">
<h1>أكمل بيانات الحجز أولًا</h1>
<p class="small muted">بيانات المراجعة مؤقتة ولا تُحفظ قبل تأكيدك.</p>
<a class="primary" href="#/reserve/${s.id}">العودة للحجز</a>
</div>`, 'مراجعة الحجز');
    return layout(`<section class="subpage">
<div class="detail-topline">
<a href="#/reserve/${s.id}">${icon('arrow')}تعديل بيانات الحجز</a>
<span class="small muted">مراجعة الحجز</span>
</div>
<div class="page-head">
<div>
<h1>راجع حجزك وأكّده</h1>
<p>خطوة أخيرة، ويتأكد موعدك مباشرةً.</p>
</div>
</div>${related(s)}${steps(true)}<section class="card stack">
<div class="row between">
<h2 class="section-title">تفاصيل الحجز</h2>
<a class="text-link" href="#/reserve/${s.id}">تعديل البيانات</a>
</div>${summary(s, d)}<div class="notice">${icon('shield')}لم يتم التحقق من هوية الحاجز في النموذج. يُعرض آخر ٤ أرقام فقط من البطاقة.</div>
</section>
<div style="margin-top:18px">${ownerTerms(s)}</div>
<div class="booking-confirm-note">${icon('check')}موافق على الشروط والالتزام بها · التأكيد فوري دون انتظار المالك</div>
<p class="form-error" id="confirm-booking-error" role="alert"></p>
<button class="primary wide" data-action="confirm-reservation" data-id="${s.id}">${icon('calendar')}تأكيد الحجز الآن</button>
</section>`, 'مراجعة وتأكيد الحجز');
  }
  function reservation(b) {
    if (! state.auth || b.userPhone !== state.auth.phone) return layout(`<div class="empty">
<h1>سجّل دخولك لعرض حجزك</h1>
<button class="primary" data-action="booking-login">تسجيل الدخول</button>
</div>`, 'تفاصيل الحجز');
    const s = stud(b.studId);
    return layout(`<section class="subpage">${head('تفاصيل الحجز')}<div class="reservation-success">
<div>${icon(b.status === 'cancelled' ? 'close': 'check')}</div>
<h1>${b.status === 'cancelled' ? 'تم إلغاء الحجز': 'تم تأكيد حجزك'}</h1>
<p>${b.status === 'cancelled' ? 'يمكنك اختيار موعد آخر من الجدول.': 'تأكيد مباشر؛ لا يحتاج الحجز إلى موافقة لاحقة من المالك.'}</p>
<span class="pill">${b.status === 'cancelled' ? 'ملغي': 'مؤكد'}</span>
</div>${related(s)}<section class="card">
<div class="row between">
<h2 class="section-title">تفاصيل الحجز</h2>
<span class="tiny muted ltr">${esc(b.reference)}</span>
</div>${summary(s, b)}<div class="notice">محاكاة محلية: لم يُحجز موعد فعلي ولم يتم التحقق من الهوية. الرقم الكامل للبطاقة غير محفوظ.</div>
<button class="primary wide" style="margin-top:18px" data-action="chat" data-id="${s.id}">${icon('chat')}محادثة المالك</button>${b.status !== 'cancelled' ?`<button class="text-link cancel-reservation" data-action="cancel-reservation" data-id="${b.id}">إلغاء الحجز</button>`: ''}</section>
<a class="outline wide" style="margin-top:16px" href="#/my-bookings">عرض حجوزاتي</a>
</section>`, 'حجز مؤكد');
  }
  function refreshSchedule(s){const key=document.querySelector('#booking-date').value;document.querySelector('#booking-days').innerHTML=days(s,key);document.querySelector('#selected-day').textContent=key?formatDay(key)+' · '+until(key):'اختر يومًا من التقويم';}
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-action]');
    if (! el) return;
    const s = stud(el.dataset.id);
    if (el.dataset.action === 'booking-day' && s) {
      document.querySelector('#booking-date').value = el.dataset.date;
      refreshSchedule(s);
    }
    else if (el.dataset.action === 'booking-day-month' && s) {
      month=shiftMonth(month,Number(el.dataset.step));
      refreshSchedule(s);
    }
    else if (el.dataset.action === 'confirm-reservation' && s) {
      const d = state.bookingDraft;
      if (! d || d.studId !== s.id) return;
      if (! requireAuth('#/booking-review/' + s.id)) return;
      let latest = ctx.read('reservations', state.reservations);
      if (! Array.isArray(latest)) latest = state.reservations;
      const error = S.validateReservation(s, d, latest);
      if (error) {
        document.querySelector('#confirm-booking-error').textContent = error;
        return;
      }
      const id = 'r-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      const b = {
        id, studId: s.id, date: d.date, slot: 'day', pledge: true,showBookerName:d.showBookerName===true, count: d.count, notes: d.notes, accepted: true, cardMask: S.maskCard(d.cardNumber), reference: 'BD-' + Date.now().toString().slice(- 7), userPhone: state.auth.phone, userName: state.auth.name, status: 'confirmed', created: new Date().toISOString()
      };
      state.reservations = [b, ... latest];
      if(!save('reservations',state.reservations)){state.reservations=latest;document.querySelector('#confirm-booking-error').textContent='تعذر حفظ الحجز. حاول مرة أخرى.';return;}
      state.bookingDraft = null;
      location.hash = '#/reservation/' + id;
      toast('تم تأكيد الحجز مباشرةً في التجربة.');
    }
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id !== 'reservation-form') return;
    event.preventDefault();
    const s = stud(form.dataset.id), data = new FormData(form);
    const d = {
      studId: s.id, date: String(data.get('date') || ''), slot: 'day', pledge: data.has('pledge'),showBookerName:data.get('showBookerName')==='yes', count: Number(data.get('count')), notes: String(data.get('notes') || '').trim(), cardNumber: S.normalizeCard(data.get('cardNumber')), accepted: data.get('accepted') === 'on'
    };
    state.bookingDraft = d;
    const error = S.validateReservation(s, d, state.reservations);
    if (error) {
      document.querySelector('#reservation-error').textContent = error;
      return;
    }
    if (! requireAuth('#/reserve/' + s.id)) return;
    location.hash = '#/booking-review/' + s.id;
  });
  return {
    reserve,
    review,
    reservation
  };
};
