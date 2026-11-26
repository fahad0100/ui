export function createSettingsUI(ctx) {
  'use strict';
  const {
    state,
    esc,
    ar,
    icon,
    layout,
    dialog,
    toast,
    save,
    read,
    requireAuth,
    card
  } = ctx;
  const M = ctx.models.settings;
  state.preferences = M.preferences(read('preferences', {
  }));
  state.supportRequests = read('support', []);
  if (! Array.isArray(state.supportRequests)) state.supportRequests = [];
  function setLocale() {
    document.documentElement.lang = state.preferences.language;
    document.documentElement.dir = state.preferences.language === 'en' ? 'ltr': 'rtl';
  }
  setLocale();
  const bookings =() => state.reservations.filter(b => state.auth && b.userPhone === state.auth.phone);
  const ownAds =() => M.owned(ctx.models.market.seed, state.auth?.phone);
  const ownStuds =() => M.owned(ctx.models.studs.items, state.auth?.phone);
  const contributions =() => M.contributions(state.activity, state.auth?.phone);
  const back =() =>`<a class="settings-back" href="#/settings">${icon('arrow')}العودة للإعدادات</a>`;
  function row(title, description, glyph, href, extra = '') {
    return `<a class="settings-row" href="${href}">
<span class="settings-icon">${icon(glyph)}</span>
<span class="settings-row-copy">
<strong>${title}</strong>${description ?`<small>${description}</small>`: ''}</span>${extra}<span class="settings-chevron">${icon('chevron')}</span>
</a>`;
  }
  function home() {
    return layout(`<section class="settings-page">${ctx.UI.pageHeader('الإعدادات', 'حسابك وتفضيلاتك، على راحتك.')}<div class="settings-profile">${ctx.UI.avatar(state.auth?.name || 'زائر بداوة', state.auth?.avatar)}<div>
<strong>${state.auth?ctx.services.members.link(state.auth.name,state.auth.phone):'زائر بداوة'}</strong>
<span>${state.auth ?`<bdi>+966 ${esc(state.auth.phone)}</bdi>`: 'سجّل دخولك لإدارة حسابك ومحتواك.'}</span>
</div>${state.auth ?`<a href="#/account-info" class="text-link">إدارة الحساب</a>`:`<a href="#/login" class="text-link">تسجيل الدخول</a>`}</div>
<section class="settings-group" aria-labelledby="settings-content"><h2 id="settings-content">إدارة محتواك</h2>${state.auth?row('المفضلة','إعلانات وبعارين حفظتها','bookmark','#/favorites',state.saved.length?`<span class="settings-count">${ar(state.saved.length)}</span>`:'')+row('إعلاناتي في السوق','إضافة وتعديل وإدارة البيع','listing','#/my-ads',ownAds().length?`<span class="settings-count">${ar(ownAds().length)}</span>`:''):''}${row('حجوزاتي','مواعيدك وتفاصيل الحجوزات','calendar','#/my-bookings',bookings().length?`<span class="settings-count">${ar(bookings().length)}</span>`:'')}${state.auth?row('مشاركاتي ومساهماتي','مساوماتك وتعليقاتك','chat','#/contributions'):''}</section>
${state.auth?`<section class="settings-group" aria-labelledby="settings-management"><h2 id="settings-management">إدارة</h2>${row('إدارة الحلال','الملاحظات والبعارين المملوكة لي','listing','#/herd')}${row('طلبات الحجز','الحجوزات الواردة على بعارينك','calendar','#/booking-requests/current',ctx.services.booking.incomingCount()?`<span class="settings-count">${ar(ctx.services.booking.incomingCount())}</span>`:'')}</section>`:''}
<section class="settings-group" aria-labelledby="settings-preferences">
<h2 id="settings-preferences">التفضيلات</h2>
<div class="settings-row">
<span class="settings-icon">${icon('bell')}</span>
<span class="settings-row-copy">
<strong>تفعيل الإشعارات</strong>
<small>تنبيهات الحجوزات والمحادثات داخل النموذج</small>
</span>
<button type="button" role="switch" aria-label="تفعيل الإشعارات" aria-checked="${state.preferences.notifications}" class="settings-switch" data-action="settings-notifications">
<span>
</span>
</button>
</div>
<button class="settings-row wide" data-action="settings-language">
<span class="settings-icon">${icon('globe')}</span>
<span class="settings-row-copy">
<strong>تغيير اللغة</strong>
<small>لغة واجهة التطبيق</small>
</span>
<span class="settings-value">${state.preferences.language === 'en' ? 'English': 'العربية'}</span>
<span class="settings-chevron">${icon('chevron')}</span>
</button>
</section>
<section class="settings-group" aria-labelledby="settings-support">
<h2 id="settings-support">الدعم والسياسات</h2>${row('مركز المساعدة', 'إجابات سريعة ومساعدة عند الحاجة', 'help', '#/help')}${row('عن التطبيق', 'تعرّف على بداوة والنسخة الحالية', 'info', '#/about')}${row('الشروط والأحكام', 'شروط استخدام بداوة', 'file', '#/terms')}${row('سياسة الخصوصية', 'بياناتك وكيف تُحفظ في النموذج', 'lock', '#/privacy')}</section><p class="settings-version">الإصدار <bdi>${M.version}</bdi>
</p>
</section>`, 'الإعدادات');
  }
  function loginGate() {
    return `<div class="empty">${icon('user')}<h2>سجّل دخولك لعرض هذه الصفحة.</h2>
<button class="primary" data-action="settings-login">تسجيل الدخول</button>
</div>`;
  }
  function profilePhoto() {
    return `<section class="profile-photo-editor">
<button type="button" class="profile-photo-trigger" data-action="profile-photo-preview" aria-label="تكبير صورة الحساب">${ctx.UI.avatar(state.auth.name, state.auth.avatar, 'profile-avatar')}<span class="photo-camera">${icon('camera')}</span>
</button>
<div class="profile-photo-copy">
<strong>صورة الحساب</strong>
<p>اختر صورة من جهازك. تُحفظ في هذا المتصفح فقط.</p>
<div class="row">${ctx.UI.button(state.auth.avatar ? 'تغيير الصورة': 'إضافة صورة', {
      action: 'profile-photo', kind: 'outline compact-button'
    })}${state.auth.avatar ? ctx.UI.button('إزالة الصورة', {
      action: 'profile-photo-remove', kind: 'photo-remove'
    }): ''}</div>
</div>
<input hidden type="file" id="profile-photo-input" accept="image/jpeg,image/png,image/webp" aria-label="اختيار صورة الحساب">
<p class="form-error photo-error" id="photo-error" role="alert"></p>
</section>`;
  }
  function storePhoto(avatar) {
    if (! state.auth) return;
    const name = document.querySelector('#profile-name')?.value,
    email = document.querySelector('#profile-email')?.value;
    state.auth.avatar = avatar;
    state.profiles [state.auth.phone] = {
      name: state.auth.name,
      email: state.auth.email || '',
      avatar
    };
    const saved = save('profiles', state.profiles) && save('user', state.auth);
    ctx.render();
    if (name !== undefined) document.querySelector('#profile-name').value = name;
    if (email !== undefined) document.querySelector('#profile-email').value = email;
    if (saved) toast(avatar ? 'تم تحديث صورة الحساب.': 'تمت إزالة صورة الحساب.');
  }
  function decodePhoto(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror =() => reject(new Error('تعذّر قراءة الصورة. جرّب ملفًا آخر.'));
      reader.onload =() => {
        const image = new Image();
        image.onerror =() => reject(new Error('الملف ليس صورة صالحة. اختر صورة أخرى.'));
        image.onload =() => {
          if (! image.naturalWidth || ! image.naturalHeight || image.naturalWidth * image.naturalHeight > 40000000) {
            reject(new Error('أبعاد الصورة كبيرة جدًا. اختر صورة أصغر.'));
            return;
          }
          const canvas = document.createElement('canvas');
          canvas.width = 384;
          canvas.height = 384;
          const context = canvas.getContext('2d');
          if (! context) {
            reject(new Error('تعذّر تجهيز الصورة في هذا المتصفح.'));
            return;
          }
          const edge = Math.min(image.naturalWidth, image.naturalHeight);
          context.fillStyle = '#fff';
          context.fillRect(0, 0, 384, 384);
          context.drawImage(image,(image.naturalWidth - edge) / 2,(image.naturalHeight - edge) / 2, edge, edge, 0, 0, 384, 384);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-action]');
    if (! el || ! state.auth) return;
    if (el.dataset.action === 'profile-photo') document.querySelector('#profile-photo-input')?.click();
    else if (el.dataset.action === 'profile-photo-remove') storePhoto('');
  });
  document.addEventListener('change', async event => {
    if (event.target.id !== 'profile-photo-input' || ! state.auth) return;
    const file = event.target.files?.[0];
    if (! file) return;
    const error = ctx.primitives.photoError(file);
    const errorElement = document.querySelector('#photo-error');
    if (error) {
      errorElement.textContent = error;
      event.target.value = '';
      return;
    }
    const phone = state.auth.phone;
    const trigger = document.querySelector('.profile-photo-trigger');
    trigger.disabled = true;
    trigger.setAttribute('aria-busy', 'true');
    try {
      const avatar = await decodePhoto(file);
      if (state.auth?.phone === phone && document.querySelector('#profile-photo-input') === event.target) storePhoto(avatar);
    }
    catch (err) {
      if (document.querySelector('#photo-error')) document.querySelector('#photo-error').textContent = err.message;
    }
    finally {
      event.target.value = '';
      if (trigger.isConnected) {
        trigger.disabled = false;
        trigger.removeAttribute('aria-busy');
      }
    }
  });
  function account() {
    if(!state.auth)return layout(loginGate(),'إدارة الحساب');
    return layout(`<section class="subpage">${back()}${ctx.UI.pageHeader('إدارة الحساب','معلوماتك ونشاطك في بداوة.')}${ctx.services.members.profileSections(state.auth.phone,state.auth.name)}<section class="account-actions card" aria-labelledby="account-actions-title"><h2 id="account-actions-title">خيارات الحساب</h2><a class="settings-row wide" href="#/account-edit"><span class="settings-icon">${icon('user')}</span><span class="settings-row-copy"><strong>تعديل البيانات</strong><small>الصورة والاسم والبريد الإلكتروني</small></span>${icon('chevron')}</a><button class="settings-row wide" type="button" data-action="logout"><span class="settings-icon">${icon('logout')}</span><span class="settings-row-copy"><strong>تسجيل الخروج</strong><small>يمكنك تسجيل الدخول مجددًا في أي وقت</small></span>${icon('chevron')}</button><button class="settings-row wide account-delete" type="button" data-action="delete-account"><span class="settings-icon">${icon('close')}</span><span class="settings-row-copy"><strong>حذف الحساب</strong><small>مراجعة التأكيد قبل حذف الحساب</small></span>${icon('chevron')}</button></section></section>`,'إدارة الحساب');
  }
  function accountEdit() {
    return layout(`<section class="subpage"><a class="settings-back" href="#/account-info">${icon('arrow')}العودة لإدارة الحساب</a>${ctx.UI.pageHeader('تعديل بيانات الحساب', 'حدّث صورتك وبياناتك الشخصية')}${! state.auth ? loginGate():`<form id="profile-form" class="card stack">${profilePhoto()}<div class="field">
<label for="profile-name">الاسم الظاهر</label>
<input name="name" id="profile-name" value="${esc(state.auth.name)}" maxlength="40" autocomplete="name" dir="auto" required>
</div>
<div class="field">
<label for="profile-phone">رقم الجوال</label>
<div class="phone-locked">
<input id="profile-phone" class="ltr" value="+966 ${esc(state.auth.phone)}" readonly aria-readonly="true" aria-describedby="phone-readonly-note">${icon('lock')}</div>
<small id="phone-readonly-note" class="muted tiny">رقم الجوال غير قابل للتعديل.</small>
</div>
<div class="field">
<label for="profile-email">البريد الإلكتروني (اختياري)</label>
<input type="email" id="profile-email" name="email" value="${esc(state.auth.email || '')}" placeholder="name@example.com" autocomplete="email" maxlength="254" dir="ltr">
</div>
<button type="submit" class="primary">حفظ التغييرات</button>
</form>`}</section>`, 'إدارة الحساب');
  }
  function ownedPage(type) {
    const isStud = type === 'studs',
    items = isStud ? ownStuds(): ownAds();
    return layout(`<section class="subpage">${back()}<div class="page-head">
<div>
<h1>${isStud ? 'فحول الإبل المملوكة لي': 'إعلاناتي في السوق'}</h1>
<p>تظهر هنا العناصر المرتبطة بحسابك فقط.</p>
</div>
<a class="primary compact-button" href="${isStud ? '#/new-stud': '#/new-ad'}">${icon('plus')}${isStud ? 'إضافة فحل': 'إعلان جديد'}</a>
</div>${ctx.deletedNotice(isStud ? 'stud': 'ad')}${! state.auth ? loginGate(): items.length ?`<div class="ad-list">${items.map(isStud ? ctx.studCard: card).join('')}</div>`:`<div class="empty">${icon(isStud ? 'award': 'listing')}<h2>${isStud ? 'لا توجد فحول مسجلة باسم حسابك بعد': 'لا توجد إعلانات باسم حسابك بعد'}</h2>
<p class="small muted">تظهر هنا العناصر المرتبطة بحسابك فقط.</p>
<a href="${isStud ? '#/booking': '#/market'}" class="outline">${isStud ? 'تصفّح الفحول': 'تصفّح السوق'}</a>
</div>`}</section>`, isStud ? 'فحول الإبل المملوكة لي': 'إعلاناتي في السوق');
  }
  function activity(tab) {
    const type = tab === 'comments' ? 'comments': 'bids',
    items = M.contributionAds(ctx.models.market.seed, state.activity, state.auth?.phone, type);
    return layout(`<section class="subpage">${back()}${ctx.UI.pageHeader('مشاركاتي ومساهماتي', 'الإعلانات التي علّقت عليها أو ساومت فيها')}${ctx.UI.tabs('مشاركاتي ومساهماتي', [['bids', 'مساوماتي'], ['comments', 'تعليقاتي']], type, 'contributions')}<div role="tabpanel" id="contributions-panel" aria-labelledby="contributions-tab-${type}" tabindex="0">${! state.auth ? loginGate(): items.length ?`<div class="ad-list">${items.map(card).join('')}</div>`: ctx.UI.empty(type === 'bids' ? 'ما عندك مساومات بعد': 'ما عندك تعليقات بعد', 'تظهر هنا الإعلانات التي شاركت فيها من هذا الحساب.', ctx.UI.button('تصفّح السوق', {
      href: '#/market', kind: 'outline'
    }))}</div>
</section>`, 'مشاركاتي ومساهماتي');
  }
  const faqs = [['كيف أسجّل الدخول؟',
  'أدخل رقم جوالك واقبل الشروط، ثم استخدم رمز التجربة 123456.'],
  ['هل يحتاج الحجز موافقة المالك؟',
  'يتأكد الحجز مباشرةً بعد مراجعة بياناتك والضغط على تأكيد الحجز.'],
  ['كيف ألغي حجزي؟',
  'افتح حجوزاتي، ثم تفاصيل الحجز، واختر إلغاء الحجز.'],
  ['هل يتم التحقق من رقم البطاقة؟',
  'في النموذج يتم فحص الصيغة فقط، ولا يُحفظ الرقم الكامل أو يتم التحقق من الهوية.'],
  ['هل تصل الرسائل والبلاغات لأشخاص حقيقيين؟',
  'الرسائل والبلاغات والحجوزات هنا محاكاة محلية في متصفحك.']];
  function help() {
    return layout(`<section class="subpage">${back()}<div class="page-head">
<div>
<h1>مركز المساعدة</h1>
<p>كيف نقدر نساعدك؟</p>
</div>
</div>
<h2 class="section-title" style="margin-bottom:16px">الأسئلة الشائعة</h2>
<div class="help-questions">${faqs.map(([q, a]) =>`<details>
<summary>${q}</summary>
<p>${a}</p>
</details>`).join('')}</div>
<form id="support-form" class="card stack" style="margin-top:24px">
<h2 class="section-title">تواصل مع المساعدة</h2>
<div class="field">
<label for="support-topic">موضوع الطلب</label>
<select id="support-topic" name="topic" required>
<option value="">اختر الموضوع</option>${['الحساب والدخول', 'الحجز والمواعيد', 'الإعلانات والمحتوى', 'استفسار آخر'].map(t =>`<option>${t}</option>`).join('')}</select>
</div>
<div class="field">
<label for="support-message">كيف نساعدك؟</label>
<textarea id="support-message" name="message" maxlength="1000" placeholder="اكتب تفاصيل سؤالك…" required>
</textarea>
</div>
<p class="notice">هذا الطلب يُحفظ محليًا للتجربة، ولا يُرسل لفريق دعم فعلي.</p>
<button type="submit" class="primary">إرسال طلب المساعدة</button>
</form>
</section>`, 'مركز المساعدة');
  }
  function about() {
    return layout(`<section class="subpage">${back()}<div class="page-head">
<h1>عن التطبيق</h1>
</div>
<div class="card about-brand">${ctx.logo()}<div class="brand-word">بداوة</div>
<h2>حلالك قريب من كل طيب</h2>
<p>سوق للحلال والمعدات والسيارات والأعلاف، ودليل فحول للحجز والإضراب.</p>
<span class="pill">الإصدار ${M.version}</span>
</div>
<section class="card stack" style="margin-top:20px">
<h2 class="section-title">عن هذه النسخة</h2>
<p class="small muted">واجهة تفاعلية تعمل بملفات HTML وCSS وJavaScript، مع حفظ بيانات التجربة محليًا.</p>
<p class="notice">لا توجد مصادقة فعلية أو مدفوعات أو إرسال رسائل خارج المتصفح.</p>
<button class="outline" data-action="reset-demo">${icon('clock')}إعادة ضبط بيانات التجربة</button>
</section>
</section>`, 'عن التطبيق');
  }
  function policy(privacy) {
    return layout(`<section class="subpage">${back()}<div class="page-head">
<h1>${privacy ? 'سياسة الخصوصية': 'الشروط والأحكام'}</h1>
</div>
<section class="card legal-text">
<p class="notice">محتوى توضيحي للنموذج، وليس وثيقة قانونية منشورة لخدمة فعلية.</p>${privacy ?`<h2>البيانات المحلية</h2>
<p>تُحفظ تفضيلاتك والمفضلة ومشاركاتك وحجوزاتك ورسائل التجربة في هذا المتصفح فقط.</p>
<h2>بيانات البطاقة</h2>
<p>رقم بطاقة الحاجز الكامل لا يُحفظ؛ يبقى آخر أربعة أرقام فقط في تفاصيل الحجز.</p>
<h2>التحكم ببياناتك</h2>
<p>يمكنك إعادة ضبط بيانات التجربة من صفحة عن التطبيق. لا تُدخل بيانات حساسة أو بطاقة حقيقية.</p>`:`<h2>استخدام النموذج</h2>
<p>البيانات المعروضة أمثلة، ولا تُنفّذ عمليات بيع أو دفع أو حجز فعلية.</p>
<h2>التعامل والمحتوى</h2>
<p>استخدم وصفًا واضحًا وتواصل باحترام، وتحقق من التفاصيل قبل أي اتفاق خارج النموذج.</p>`}</section>
</section>`, privacy ? 'سياسة الخصوصية': 'الشروط والأحكام');
  }
  function notifications() {
    if (! state.preferences.notifications) {
      dialog('الإشعارات متوقفة',`<div class="empty" style="border:0;padding:20px">${icon('bell')}<p class="small muted">فعّل الإشعارات من الإعدادات لعرض تنبيهات الحجوزات.</p>
<a class="primary" href="#/settings">فتح الإعدادات</a>
</div>`);
      return;
    }
    const items = bookings().filter(b => b.status !== 'cancelled');
    dialog('التنبيهات', items.length ?`<div class="stack">${items.map(b =>`<a class="notification-row" href="#/reservation/${b.id}">${icon('calendar')}<div>
<strong>حجز مؤكد</strong>
<small>${esc(ctx.models.studs.items.find(s => s.id === b.studId)?.name || '')} · ${esc(b.date)}</small>
</div>
</a>`).join('')}</div>`:`<div class="empty" style="border:0;padding:20px">${icon('bell')}<p class="small muted">ما عندك تنبيهات جديدة في هذه التجربة.</p>
</div>`);
  }
  function render(route, id) {
    if (route === 'settings' || route === 'account') return home();
    if (route === 'account-info') return account();
    if (route === 'account-edit') return accountEdit();
    if (route === 'my-studs') return ownedPage('studs');
    if (route === 'my-ads') return ownedPage('ads');
    if (route === 'contributions') return activity(id);
    if (route === 'help') return help();
    if (route === 'about') return about();
    if (route === 'terms') return policy(false);
    if (route === 'privacy') return policy(true);
    return null;
  }
  function languageDialog() {
    dialog('اختر لغة الواجهة',`<form id="language-form" class="language-options">
<label>
<input type="radio" name="language" value="ar" ${state.preferences.language === 'ar' ? 'checked': ''}>
<span>العربية</span>
<small>العربية</small>
</label>
<label>
<input type="radio" name="language" value="en" ${state.preferences.language === 'en' ? 'checked': ''}>
<span>الإنجليزية</span>
<small>English</small>
</label>
</form>
<p class="tiny muted" style="margin:15px 0 0">تُحفظ اللغة في هذا المتصفح. محتوى الإعلانات يبقى بلغة كاتبه.</p>`,`<button class="outline" data-action="close-modal">إلغاء</button>
<button class="primary" form="language-form">حفظ</button>`);
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-action]');
    if (! el) return;
    if (el.dataset.action === 'settings-notifications') {
      state.preferences.notifications = ! state.preferences.notifications;
      save('preferences', state.preferences);
      const y = scrollY;
      ctx.render();
      window.scrollTo(0, y);
      toast(state.preferences.notifications ? 'تم تفعيل الإشعارات داخل النموذج.': 'تم إيقاف الإشعارات.');
    }
    else if (el.dataset.action === 'settings-language') languageDialog();
    else if (el.dataset.action === 'settings-login') requireAuth(location.hash);
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'language-form') {
      event.preventDefault();
      state.preferences.language = new FormData(form).get('language') === 'en' ? 'en': 'ar';
      save('preferences', state.preferences);
      setLocale();
      ctx.render();
      toast('تم حفظ اللغة.');
    }
    else if (form.id === 'support-form') {
      event.preventDefault();
      const data = new FormData(form), message = String(data.get('message') || '').trim();
      if (! message || message.length > 1000 || ! data.get('topic')) return;
      state.supportRequests.push({
        topic: String(data.get('topic')), message, userPhone: state.auth?.phone || null, created: new Date().toISOString()
      });
      save('support', state.supportRequests);
      form.reset();
      toast('أُرسل طلب المساعدة محليًا للتجربة.');
    }
  });
  return {
    render,
    notifications,
    apply(root) {
      ctx.i18n.apply(root);
    }
  };
};
