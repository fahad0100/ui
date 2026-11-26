export function bindAppEvents(ctx) {
  const {
    state,
    M,
    primitives,
    esc,
    ar,
    icon,
    modal,
    save,
    services,
    render,
    detailHref,
    getAd,
    activity,
    comments,
    bids,
    price,
    toast,
    dialog,
    requireAuth,
    showGallery,
    updateResults,
    filtersDialog,
    updateSubcategories,
    setPending,
    updateTimer,
    updateLogin,
    updateOtp
  } = ctx;
  document.addEventListener('click', async event => {
    if (event.target.closest('.skip')) {
      event.preventDefault();
      document.querySelector('#main')?.focus();
      document.querySelector('#main')?.scrollIntoView();
      return;
    }
    const button = event.target.closest('[data-action]');
    if (! button) return;
    const action = button.dataset.action, id = button.dataset.id, ad = getAd(id);
    if (action === 'clear-search') {
      const field = document.getElementById(button.dataset.target);
      if (field) {
        field.value = '';
        field.dispatchEvent(new Event('input', {
          bubbles: true
        }));
        field.focus();
      }
    }
    else if (action === 'close-modal') modal.close();
    else if (action === 'go-market') location.hash = '#/market';
    else if (action === 'category') {
      state.filters.category = button.dataset.value;
      state.filters.sub = '';
      render();
    }
    else if (action === 'filters') filtersDialog();
    else if (action === 'remove-filter') {
      state.filters [button.dataset.key] = '';
      render();
    }
    else if (action === 'clear-filters') {
      state.filters = {
        q: '', category: '', sub: '', region: '', priceType: '', sort: 'newest'
      };
      render();
    }
    else if (action === 'reset-filter-form') {
      const f = document.querySelector('#filter-form');
      f.reset();
      f.querySelectorAll('select').forEach(s => s.selectedIndex = 0);
      updateSubcategories();
    }
    else if (action === 'save' && ad) {
      if (! requireAuth(location.hash)) return;
      state.saved = state.saved.includes(id) ? state.saved.filter(x => x !== id): [... state.saved, id];
      state.savedByAccount [state.auth.phone] = state.saved;
      save('savedByAccount', state.savedByAccount);
      const scroll = scrollY;
      render();
      window.scrollTo(0, scroll);
      toast(state.saved.includes(id) ? 'تم الحفظ في المفضلة.': 'تمت الإزالة من المفضلة.');
    }
    else if (action === 'gallery' && ad) showGallery(ad);
    else if (action === 'gallery-prev' && ad) showGallery(ad, Math.max(0, state.gallery - 1));
    else if (action === 'gallery-next' && ad) showGallery(ad, Math.min(ad.gallery.length - 1, state.gallery + 1));
    else if (action === 'chat' && ad) {
      if (requireAuth('#/chat/' + id)) location.hash = '#/chat/' + id;
    }
    else if (action === 'contact-login' && ad) {
      requireAuth(detailHref(ad));
    }
    else if (action === 'contact' && ad) {
      if (! requireAuth(detailHref(ad))) return;
      const method = button.dataset.method;
      if (! M.canContact(ad, method)) return;
      dialog(method === 'call' ? 'الاتصال بالناشر': 'التواصل بالواتساب',`<div class="contact-demo">${icon(method === 'call' ? 'phone': 'whatsapp')}<h3>${services.members.link(ad.owner,ad.ownerPhone)}</h3>
<strong class="ltr">${esc(ad.phone ? '+966 ' + ad.phone: '050 123 4567')}</strong>
<p class="notice">هذا رقم توضيحي في النموذج التجريبي. لم يبدأ اتصال ولم تُرسل رسالة واتساب.</p>
<button class="primary" data-action="close-modal">فهمت</button>
</div>`);
    }
    else if (action === 'share' && ad) {
      const link = location.href.split('#') [0] + detailHref(ad);
      try {
        await navigator.clipboard.writeText(link);
        toast('نُسخ رابط الإعلان.');
      }
      catch {
        dialog('مشاركة الإعلان',`<label class="small" for="share-url">انسخ الرابط</label>
<input id="share-url" class="ltr" value="${esc(link)}" readonly>`);
      }
    }
    else if (action === 'fill-code') {
      document.querySelectorAll('.otp-digit').forEach((el, i) => el.value = M.DEMO_CODE [i]);
      updateOtp();
      document.querySelector('#verify-submit').focus();
    }
    else if (action === 'resend') {
      if (! state.pending || M.remainingSeconds(state.pending.sentAt + 60000)) return;
      setPending({
        ... state.pending, sentAt: Date.now(), attempts: 0, lockedUntil: 0
      });
      document.querySelectorAll('.otp-digit').forEach(el => el.value = '');
      updateOtp();
      updateTimer();
      document.querySelector('.otp-digit')?.focus();
      toast('تمت محاكاة إعادة الإرسال. رمز التجربة: 123456');
    }
    else if (action === 'legal') {
      const names = {
        terms: 'الشروط والأحكام', usage: 'سياسة الاستخدام', privacy: 'سياسة الخصوصية'
      };
      dialog(names [button.dataset.type] || 'الخصوصية',`<div class="legal-text">
<p class="notice">محتوى توضيحي للنموذج، وليس وثيقة قانونية منشورة للخدمة.</p>
<h3>تجربة بداوة</h3>
<p>الإعلانات والمستخدمون ووسائل التواصل هنا بيانات تجريبية. لا تتم عمليات شراء أو إرسال رسائل فعلية.</p>
<h3>بياناتك في هذا النموذج</h3>
<p>تُحفظ المفضلة والاسم والتعليقات والمساومات ورسائل التجربة في متصفحك فقط. ويمكن مسحها من الإعدادات. لا تضع بيانات شخصية حساسة في التجربة.</p>
<h3>الاستخدام</h3>
<p>احرص على الوصف الواضح والتعامل المحترم، وتحقّق من تفاصيل الإعلان قبل أي اتفاق حقيقي.</p>
</div>`);
    }
    else if (action === 'about') dialog('عن تجربة بداوة',`<div class="legal-text">
<p>نموذج HTML وCSS وJavaScript محلي يشمل الدخول والتحقق والسوق وتفاصيل الحلال والمعدات والسيارات والأعلاف.</p>
<p>الأزرار والبحث والفلاتر والمفضلة والتعليقات والمساومات والمحادثات تعمل للتجربة. الدخول ليس مصادقة حقيقية، ولا يُرسل SMS أو اتصال أو واتساب، ولا تُنفّذ مدفوعات.</p>
<p class="notice">رمز التحقق التجريبي: <strong class="ltr">123456</strong>. إعادة الإرسال متاحة بعد ٦٠ ثانية.</p>
</div>`);
    else if (action === 'tips') dialog('لبيعة على الثقة',`<div class="stack">
<p>١. راجع الوصف والمواصفات والصور بعناية.</p>
<p>٢. اسأل الناشر عن التفاصيل وحدّد وقتًا مناسبًا للمعاينة.</p>
<p>٣. اتفق على السعر والتسليم بوضوح قبل الدفع.</p>
</div>`);
    else if (action === 'notifications') services.settings.notifications();
    else if (action === 'add-ad') {
      if (requireAuth('#/new-ad')) location.hash = '#/new-ad';
    }
    else if (action === 'logout' && state.auth) {
      dialog('تسجيل الخروج؟','<p>هل تريد تسجيل الخروج من حسابك؟ يمكنك العودة بتسجيل الدخول مجددًا.</p>','<button class="outline" data-action="close-modal">إلغاء</button><button class="primary" data-action="confirm-logout">تسجيل الخروج</button>');
    }
    else if (action === 'delete-account' && state.auth) {
      dialog('حذف الحساب؟','<p>هل أنت متأكد من رغبتك في حذف حسابك؟</p><p class="notice">هذا نموذج تجريبي؛ التأكيد يحاكي حذف الحساب ويسجّل خروجك دون حذف بياناتك المحفوظة.</p>','<button class="outline" data-action="close-modal">الاحتفاظ بحسابي</button><button class="primary account-delete-confirm" data-action="confirm-delete-account">تأكيد حذف الحساب</button>');
    }
    else if (['confirm-logout','confirm-delete-account'].includes(action) && state.auth) {
      if(!save('user',null))return;
      state.bookingDraft = null;
      state.auth = null;
      state.saved = [];
      modal.close();
      location.hash = '#/market';
      render();
      toast(action==='confirm-delete-account'?'تمت محاكاة حذف الحساب وتسجيل الخروج. بيانات التجربة محفوظة.':'تم تسجيل الخروج.');
    }
    else if (action === 'reset-demo') {
      dialog('إعادة ضبط التجربة',`<p>سيتم مسح الاسم والمفضلة والتعليقات والمساومات والحجوزات والبلاغات ورسائل التجربة المحفوظة في هذا المتصفح.</p>`,`<button class="outline" data-action="close-modal">إلغاء</button>
<button class="primary" data-action="confirm-reset">مسح بيانات التجربة</button>`);
    }
    else if (action === 'confirm-reset') {
      services.content.reset();
      state.auth = null;
      state.profiles = {
      };
      state.saved = [];
      state.savedByAccount = {
      };
      state.activity = {
      };
      state.reservations = [];
      state.reports = [];
      state.supportRequests = [];
      state.preferences = {
        language: 'ar', notifications: false
      };
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
      state.bookingDraft = null;
      setPending(null);
      ['user', 'profiles', 'saved', 'savedByAccount', 'activity', 'reservations', 'reports', 'support', 'preferences', 'content'].forEach(k => {
        try {
          localStorage.removeItem('badawah.design3.' + k);
        }
        catch {
        }
      });
      modal.close();
      location.hash = '#/market';
      render();
      toast('تمت إعادة ضبط التجربة.');
    }
  });
  document.addEventListener('keydown', event => {
    const tab = event.target.closest('[role="tab"]');
    if (! tab || ! ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = [... tab.parentElement.querySelectorAll('[role="tab"]')], index = tabs.indexOf(tab), rtl = document.documentElement.dir === 'rtl';
    let next = event.key === 'Home' ? 0: event.key === 'End' ? tabs.length - 1:(index +(event.key === 'ArrowRight' ?(rtl ? - 1: 1):(rtl ? 1: - 1)) + tabs.length) % tabs.length;
    event.preventDefault();
    tabs [next].focus();
    tabs [next].click();
    requestAnimationFrame(() => document.getElementById(tabs [next].id)?.focus());
  });
  document.addEventListener('input', event => {
    const el = event.target;
    if (el.matches('input[type=search]')) {
      const clear = el.closest('.searchbox')?.querySelector('.search-clear');
      if (clear) clear.hidden = ! el.value;
    }
    if (el.id === 'search') {
      state.filters.q = el.value;
      updateResults();
    }
    if (el.id === 'phone') updateLogin();
    if (el.classList.contains('otp-digit')) {
      const digits = M.normalizeDigits(el.value).replace(/\D/g, '');
      const inputs = [... document.querySelectorAll('.otp-digit')];
      const index = Number(el.dataset.index);
      if (digits.length > 1) {
        inputs.slice(index).forEach((input, i) => input.value = digits [i] || '');
        inputs [Math.min(5, index + digits.length)]?.focus();
      }
      else {
        el.value = digits.slice(- 1);
        if (el.value) inputs [index + 1]?.focus();
      }
      updateOtp();
    }
  });
  document.addEventListener('paste', event => {
    if (! event.target.classList.contains('otp-digit')) return;
    event.preventDefault();
    const text = M.normalizeDigits(event.clipboardData.getData('text')).replace(/\D/g, '').slice(0, 6);
    const inputs = [... document.querySelectorAll('.otp-digit')];
    inputs.forEach((el, i) => el.value = text [i] || '');
    inputs [Math.min(5, text.length)]?.focus();
    updateOtp();
  });
  document.addEventListener('keydown', event => {
    if (! event.target.classList.contains('otp-digit')) return;
    const inputs = [... document.querySelectorAll('.otp-digit')], index = Number(event.target.dataset.index);
    if (event.key === 'Backspace' && ! event.target.value && index > 0) {
      inputs [index - 1].focus();
      inputs [index - 1].value = '';
      updateOtp();
    }
    if (event.key === 'ArrowLeft' && index > 0) inputs [index - 1].focus();
    if (event.key === 'ArrowRight' && index < 5) inputs [index + 1].focus();
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'terms') updateLogin();
    if (event.target.id === 'sort') {
      state.filters.sort = event.target.value;
      updateResults();
    }
    if (event.target.id === 'f-category') updateSubcategories();
  });
  document.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target, data = new FormData(form);
    if (form.id === 'login-form') {
      const phone = M.normalizePhone(data.get('phone'));
      const error = document.querySelector('#login-error');
      if (! phone) {
        error.textContent = 'أدخل رقم جوال سعودي صحيحًا يبدأ بـ ٥ ويتكوّن من ٩ أرقام.';
        return;
      }
      if (! document.querySelector('#terms').checked) {
        error.textContent = 'يلزم قبول الشروط وسياسات الاستخدام والخصوصية.';
        return;
      }
      const now = Date.now();
      const same = state.pending?.phone === phone && M.remainingSeconds(state.pending.sentAt + 60000) > 0;
      setPending(same ? state.pending: {
        phone, sentAt: now, attempts: 0, lockedUntil: 0
      });
      location.hash = '#/verify';
    }
    else if (form.id === 'verify-form') {
      if (! state.pending) {
        location.hash = '#/login';
        return;
      }
      const code = [... document.querySelectorAll('.otp-digit')].map(i => i.value).join(''), error = document.querySelector('#verify-error');
      if (state.pending.lockedUntil > Date.now()) {
        error.textContent = 'محاولات كثيرة. انتظر انتهاء المهلة وأعد إرسال الرمز.';
        return;
      }
      if (Date.now() - state.pending.sentAt > 300000) {
        error.textContent = 'انتهت صلاحية الرمز. أعد إرساله وحاول مرة أخرى.';
        return;
      }
      if (code !== M.DEMO_CODE) {
        const attempts =(state.pending.attempts || 0) + 1;
        setPending({
          ... state.pending, attempts, lockedUntil: attempts >= 5 ? Date.now() + 60000: 0
        });
        error.textContent = attempts >= 5 ? 'محاولات كثيرة. انتظر دقيقة ثم أعد إرسال الرمز.': 'الرمز غير صحيح. تأكد منه وحاول مرة أخرى.';
        document.querySelector('#otp-inputs').classList.add('invalid');
        return;
      }
      const profile = state.profiles[state.pending.phone] || {joined:new Date().toISOString(),memberId:'BD-'+crypto.randomUUID().slice(0,8).toUpperCase(),accountStatus:'نشط'};
      state.profiles[state.pending.phone]=profile;save('profiles',state.profiles);
      state.auth = {
        phone: state.pending.phone, name: typeof profile.name === 'string' && profile.name.trim() ? profile.name: 'عضو بداوة', email: typeof profile.email === 'string' ? profile.email: '', avatar: primitives.isAvatar(profile.avatar) ? profile.avatar: ''
      };
      state.saved = Array.isArray(state.savedByAccount [state.auth.phone]) ? state.savedByAccount [state.auth.phone]: [];
      state.savedByAccount [state.auth.phone] = state.saved;
      save('savedByAccount', state.savedByAccount);
      save('user', state.auth);
      setPending(null);
      location.hash = state.returnTo || '#/market';
      state.returnTo = '#/market';
      toast('يا هلا بك، تم الدخول إلى تجربة بداوة.');
    }
    else if (form.id === 'filter-form') {
      for (const key of ['category', 'sub', 'region']) state.filters [key] = String(data.get(key) || '');
      state.filters.priceType = '';
      modal.close();
      render();
    }
    else if (form.id === 'comment-form' || form.id === 'bid-form') {
      const ad = getAd(form.dataset.id);
      if (! ad || ! requireAuth(location.hash)) return;
      const error = document.querySelector('#entry-error');
      if (form.id === 'comment-form') {
        const body = String(data.get('entry') || '').trim();
        if (! body || body.length > 500) {
          error.textContent = 'اكتب تعليقًا من ١ إلى ٥٠٠ حرف.';
          return;
        }
        activity(ad).comments.unshift({
          name: state.auth.name, userPhone: state.auth.phone, body, at: new Date().toISOString()
        });
      }
      else {
        if (ad.sold) {
          error.textContent = 'تم البيع. لا يمكن إضافة مساومة جديدة.';
          return;
        }
        const amount = M.parseBid(data.get('entry'), price(ad));
        if (! amount) {
          error.textContent =`أدخل مبلغًا صحيحًا أعلى من ${ar(price(ad))} ريال.`;
          return;
        }
        activity(ad).bids.unshift({
          name: state.auth.name, userPhone: state.auth.phone, amount, at: new Date().toISOString()
        });
      }
      save('activity', state.activity);
      render();
      toast(form.id === 'bid-form' ? 'تم حفظ سومتك في التجربة.': 'تمت إضافة تعليقك.');
    }
    else if (form.id === 'chat-form') {
      const ad = getAd(form.dataset.id);
      if (! ad || ! requireAuth('#/chat/' + ad.id)) return;
      const body = String(data.get('message') || '').trim();
      if (! body || body.length > 1000) return;
      activity(ad).messages.push({
        body, userPhone: state.auth.phone, at: new Date().toISOString()
      });
      save('activity', state.activity);
      render();
      document.querySelector('#chat-form input')?.focus();
      document.querySelector('#chat-form')?.scrollIntoView({
        block: 'nearest'
      });
    }
    else if (form.id === 'profile-form') {
      const name = String(data.get('name') || '').trim();
      if (! state.auth || ! name || name.length > 40) return;
      state.auth.name = name;
      state.auth.email = String(data.get('email') || '').trim().slice(0, 254);
      state.profiles [state.auth.phone] = {
        name: state.auth.name, email: state.auth.email, avatar: state.auth.avatar || ''
      };
      save('profiles', state.profiles);
      save('user', state.auth);
      location.hash='#/account-info';
      render();
      toast('تم حفظ التعديلات.');
    }
  });
}
