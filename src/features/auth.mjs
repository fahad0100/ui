export function createAuthViews(ctx) {
  const {
    state,
    M,
    esc,
    ar,
    icon,
    logo
  } = ctx;
  function authArt() {
    return '';
  }
  function loginPage() {
    return `<main class="auth-page" id="main">
<section class="auth-form-side">
<a href="#/market" class="auth-skip">تصفّح كزائر ${icon('forward')}</a>
<div class="auth-inner fade-in">
<div class="auth-brand">${logo()}<span class="brand-word">بداوة</span>
<p>حلالك قريب من كل طيب</p>
</div>${state.returnTo && state.returnTo !== '#/market' ?`<div class="auth-context">${icon('lock')}<span>${state.returnTo.includes('reserve') || state.returnTo.includes('booking') ? 'سجّل دخولك لإكمال الحجز': state.returnTo.includes('new-') ? 'سجّل دخولك لإضافة محتواك': state.returnTo.includes('chat') ? 'سجّل دخولك لبدء المحادثة': 'سجّل دخولك للمتابعة إلى صفحتك'}</span>
</div>`: ''}<h1>يا هلا ومسهلا</h1>
<p>سجّل دخولك، ولقّ الطيب اللي تدوّره.</p>
<form id="login-form" class="auth-form" novalidate>
<div class="field">
<label for="phone">رقم الجوال</label>
<div class="phone-input">
<span class="country-code">+966</span>
<input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="5X XXX XXXX" maxlength="20" value="${esc(state.pending?.phone || '')}" aria-describedby="phone-hint login-error" required>
</div>
<div id="phone-hint" class="tiny muted">سنحاكي إرسال رمز التحقق في هذه النسخة التجريبية.</div>
</div>
<div class="terms">
<input id="terms" name="terms" type="checkbox" required>
<label for="terms">أوافق على <button type="button" data-action="legal" data-type="terms">الشروط والأحكام</button> و<button type="button" data-action="legal" data-type="usage">سياسة الاستخدام</button> و<button type="button" data-action="legal" data-type="privacy">سياسة الخصوصية</button>.</label>
</div>
<p id="login-error" class="form-error" role="alert"></p>
<button class="primary wide" id="login-submit" type="submit" disabled>تسجيل الدخول ${icon('forward')}</button>
</form>
<a class="guest-link" href="#/market">تصفّح السوق كزائر</a>
<div class="auth-safe">${icon('shield')}رقمك لا يظهر في الإعلانات دون اختيارك.</div>
<div class="auth-demo">نموذج للتجربة فقط. لا يتم إرسال SMS أو إنشاء حساب فعلي.</div>
</div>
</section>${authArt()}</main>`;
  }
  function verifyPage() {
    if (! state.pending) {
      location.replace('#/login');
      return '';
    }
    return `<main class="auth-page" id="main">
<section class="auth-form-side otp-side">
<div class="auth-inner fade-in">
<div class="otp-top">
<a class="icon-btn" href="#/login" aria-label="تعديل رقم الجوال">${icon('arrow')}</a>
</div>
<div class="otp-illustration">${icon('shield')}</div>
<div class="otp-head">
<h1>تأكيد رقم الجوال</h1>
<p class="small muted">خطوة بسيطة، وتصير من أهل بداوة.</p>
</div>
<p class="small muted">تمت محاكاة إرسال رمز التحقق المكوّن من ٦ أرقام إلى</p>
<div class="otp-number ltr">+966 ${esc(state.pending.phone)}</div>
<div>
<a href="#/login" class="text-link">تعديل رقم الجوال</a>
</div>
<form id="verify-form" novalidate>
<div class="otp-inputs" id="otp-inputs">${Array.from({
      length: 6
    },(_, i) =>`<input class="otp-digit" data-index="${i}" inputmode="numeric" pattern="[0-9]*" ${i === 0 ? 'autocomplete="one-time-code"': 'autocomplete="off"'} aria-label="الرقم ${i + 1} من رمز التحقق" maxlength="6" placeholder="—">`).join('')}</div>
<p class="tiny muted">أدخل الرمز من اليسار إلى اليمين.</p>
<p id="verify-error" class="form-error" role="alert"></p>
<button id="verify-submit" class="primary wide" type="submit" disabled>التحقق</button>
</form>
<button class="resend" id="resend" data-action="resend" disabled>
</button>
<div class="auth-demo">رمز التجربة: <strong class="ltr">123456</strong> <button class="demo-code-button" data-action="fill-code">تعبئة الرمز التجريبي</button>
</div>
<div class="auth-safe">${icon('shield')}لا تشارك رمز التحقق الحقيقي مع أي شخص.</div>
</div>
</section>${authArt()}</main>`;
  }
  function setPending(p) {
    state.pending = p;
    try {
      p ? sessionStorage.setItem('badawah.design3.pending', JSON.stringify(p)): sessionStorage.removeItem('badawah.design3.pending');
    }
    catch {
    }
  }
  function updateTimer() {
    const button = document.querySelector('#resend');
    if (! button || ! state.pending) return;
    const seconds = M.remainingSeconds(state.pending.sentAt + 60000);
    button.disabled = seconds > 0;
    button.textContent = seconds ?`إعادة إرسال الرمز خلال ${ar(Math.floor(seconds / 60)).padStart(2, '٠')}:${ar(seconds % 60).padStart(2, '٠')}`: 'إعادة إرسال رمز التحقق';
  }
  function updateLogin() {
    const btn = document.querySelector('#login-submit');
    if (btn) btn.disabled = !(M.normalizePhone(document.querySelector('#phone').value) && document.querySelector('#terms').checked);
  }
  function updateOtp() {
    const inputs = [... document.querySelectorAll('.otp-digit')];
    const button = document.querySelector('#verify-submit');
    if (button) button.disabled = inputs.some(i => ! /^\d$/.test(i.value));
    document.querySelector('#otp-inputs')?.classList.remove('invalid');
    const error = document.querySelector('#verify-error');
    if (error) error.textContent = '';
  }
  return {
    authArt,
    loginPage,
    verifyPage,
    setPending,
    updateTimer,
    updateLogin,
    updateOtp
  };
}
