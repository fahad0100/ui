export function createRouter(ctx) {
  const {
    state,
    modal,
    app,
    services,
    getAd,
    requireAuth,
    layout,
    notFound,
    market,
    favorites,
    details,
    listPage,
    chatPage,
    mapPage,
    loginPage,
    verifyPage,
    updateResults,
    updateTimer,
    pagePositions,
    detailOrigins,
    i18n
  } = ctx;
  function render(options = {
  }) {
    const beforeY = scrollY,
    previousHash = state.renderedHash,
    currentHash = location.hash || '#/market';
    if (previousHash && previousHash !== currentHash) pagePositions.set(previousHash, beforeY);
    if (modal.open) modal.close();
    const parts =(location.hash || '#/market').slice(2).split('/');
    const [route,
    id] = parts;
    if (['ad', 'stud'].includes(route) && previousHash && ['market', 'booking', 'my-ads', 'my-studs', 'favorites', 'contributions'].includes(previousHash.slice(2).split('/') [0])) detailOrigins.set(route + '/' + id, previousHash);
    if (! state.auth && ['new-ad', 'edit-ad', 'new-stud', 'edit-stud', 'favorites', 'contributions', 'my-studs', 'my-ads', 'my-bookings', 'herd', 'camel', 'booking-requests', 'booking-request', 'account-info', 'account-edit', 'reserve', 'booking-review', 'reservation', 'chat'].includes(route)) {
      requireAuth(location.hash);
      return;
    }
    state.route = route;
    let html;
    const ad = getAd(id);
    if(['ad','stud'].includes(route)&&ad)services.enhancements.visit(ad);
    const memberHtml=services.members.render(route,id);
    const herdHtml=services.herd.render(route,id);
    if(ad?.hidden&&ad.ownerPhone!==state.auth?.phone&&!['reservation','booking-request'].includes(route)){app.innerHTML=notFound('هذا المحتوى غير متاح حاليًا.');return;}
    const contentHtml = services.content.render(route, id);
    const settingsHtml = services.settings.render(route, id);
    const bookingHtml = services.booking.render(route, id);
    if(memberHtml!==null)html=memberHtml;
    else if(herdHtml!==null)html=herdHtml;
    else if (contentHtml !== null) html = contentHtml;
    else if (settingsHtml !== null) html = settingsHtml;
    else if (bookingHtml !== null) html = bookingHtml;
    else if (route === 'login') html = loginPage();
    else if (route === 'verify') html = verifyPage();
    else if (route === 'market' || ! route) html = market();
    else if (route === 'favorites') html = favorites(id);
    else if (! ad) html = notFound();
    else if (route === 'ad') html = ad.stud ? services.booking.render('stud', id): details(ad);
    else if (route === 'comments' || route === 'bids') html = listPage(ad, route);
    else if (route === 'chat') html = state.auth ? chatPage(ad): layout(`<div class="empty">
<h1>سجّل دخولك لبدء المحادثة</h1>
<button class="primary" data-action="chat" data-id="${ad.id}">تسجيل الدخول</button>
</div>`, 'المحادثة');
    else if (route === 'map') html = mapPage(ad);
    else html = notFound();
    app.innerHTML = html;
    const pageTitles={
      market:'السوق',booking:'الحجز',login:'تسجيل الدخول',verify:'تأكيد رقم الجوال',
      'new-ad':'إعلان جديد','edit-ad':'تعديل الإعلان','new-stud':'إضافة فحل إبل','edit-stud':'تعديل بيانات الفحل',
      reserve:'بيانات الحجز','booking-review':'مراجعة وتأكيد الحجز',reservation:'تفاصيل الحجز','my-bookings':'حجوزاتي',
      'booking-requests':'طلبات الحجز','booking-request':'تفاصيل طلب الحجز',user:'معلومات العضو',herd:'إدارة الحلال',camel:'ملف الناقة',
      comments:'التعليقات',bids:'المساومات',chat:'المحادثة',map:'الموقع',settings:'الإعدادات',account:'الإعدادات',
      'account-info':'إدارة الحساب','account-edit':'تعديل بيانات الحساب','my-studs':'فحول الإبل المملوكة لي','my-ads':'إعلاناتي في السوق',favorites:'المفضلة',
      contributions:'مشاركاتي ومساهماتي',help:'مركز المساعدة',about:'عن التطبيق',terms:'الشروط والأحكام',privacy:'سياسة الخصوصية'
    };
    document.title=i18n.copy(pageTitles[route]||ad?.title||'سوق الحلال')+' | بداوة';
    if (route === 'market') updateResults();
    if (route === 'verify') updateTimer();
    if (route === 'booking') services.booking.updateDirectory();
    services.ux.apply(app,route);
    services.settings.apply(app);
    services.content.afterRender();
    if (document.documentElement.lang === 'en') {
      const label = document.title.split(' | ') [0];
      document.title =(i18n.dictionary [label] || label) + ' | Badawah';
    }
    state.renderedHash = currentHash;
    const targetY = options.scrollTop ? 0: previousHash === currentHash ? beforeY:(pagePositions.get(currentHash) || 0);
    window.scrollTo(0, targetY);
    if (previousHash !== currentHash) document.querySelector('#main')?.focus({
      preventScroll: true
    });
  }
  return {
    render
  };
}
