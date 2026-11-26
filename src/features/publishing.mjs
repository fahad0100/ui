import {regions} from '../domain/presentation.mjs?v=stud-options2';
import {toggleVisibility} from '../domain/member-stats.mjs?v=stud-options2';
import {publishingRules} from '../domain/publishing-rules.mjs?v=stud-options2';
import {calendar,shiftMonth} from '../ui/calendar.mjs?v=stud-options2';
import {createMapPicker} from '../ui/map-picker.mjs?v=stud-options2';
/* Mobile publishing wizard. User content and compressed photos stay in this browser. */ export function createContentUI(ctx) {
  'use strict';
  const {
    state,
    esc,
    icon,
    UI,
    layout,
    dialog,
    toast,
    save,
    read,
    requireAuth
  } = ctx,
  M = publishingRules(ctx.models.content);
  const mapPicker=createMapPicker(ctx);
  let calendarMonth=ctx.models.studs.todayKey().slice(0,7);
  let records = read('content', []);
  if (! Array.isArray(records)) records = [];
  records = records.filter(r => r && r.custom && typeof r.id === 'string' && typeof r.ownerPhone === 'string' && Array.isArray(r.gallery) && r.gallery.length && r.formData);
  records = records.map(M.normalizeRecord);
  let draft = null,
  step = 0,
  editorKey = '',
  busy = false,
  mediaURL = '',
  draftStatus = '',
  draftTimer = null,
  baseUpdated = 'new';
  function sync() {
    ctx.models.market.seed.splice(0, ctx.models.market.seed.length, ... ctx.models.market.seed.filter(r => ! r.custom), ... records.filter(r => ! r.stud && ! r.deleted));
    ctx.models.studs.items.splice(0, ctx.models.studs.items.length, ... ctx.models.studs.items.filter(r => ! r.custom), ... records.filter(r => r.stud && ! r.deleted));
  }
  sync();
  const find = id => records.find(r => r.id === id && ! r.deleted);
  function field(key, label, value = '', type = 'text', extra = '') {
    return `<div class="field">
<label for="publish-${key}">${esc(label)}</label>
<input id="publish-${key}" name="${esc(key)}" type="${type}" value="${esc(value)}" ${extra}>
</div>`;
  }
  function textarea(key, label, value = '', extra = '') {
    return `<div class="field">
<label for="publish-${key}">${esc(label)}</label>
<textarea id="publish-${key}" name="${esc(key)}" maxlength="3000" ${extra}>${esc(value)}</textarea>
</div>`;
  }
  function select(key, label, values, value = '', empty = true) {
    return `<div class="field">
<label for="publish-${key}">${esc(label)}</label>
<select id="publish-${key}" name="${esc(key)}">${empty ? '<option value="">اختر</option>': ''}${values.map(v =>`<option value="${esc(v)}" ${v === value ? 'selected': ''}>${esc(v)}</option>`).join('')}</select>
</div>`;
  }
  function choices(key, label, values, value, multi = false) {
    return `<fieldset class="publish-choices">
<legend>${esc(label)}</legend>
<div>${values.map(v =>`<label>
<input type="${multi ? 'checkbox': 'radio'}" name="${esc(key)}" value="${esc(v)}" ${(multi ?(value || []).includes(v): value === v) ? 'checked': ''}>
<span>${esc(v)}</span>
</label>`).join('')}</div>
</fieldset>`;
  }
  function check(key, label, value) {
    return `<label class="publish-check">
<input type="checkbox" name="${key}" ${value ? 'checked': ''}>
<span>${esc(label)}</span>
</label>`;
  }
  function section(title, content) {
    return UI.section(title, content, {className:'card publish-section'});
  }
  function initial(kind) {
    return {
      kind,
      title: '',
      description: '',
      photos: [],
      category: 'حلال البدو',
      sub: 'الإبل',
      details: {
      },
      priceType: 'fixed',
      price: '',
      negotiable: false,
      region: '',
      city: '',
      address: '',
      map: false,
      contact: 'none',
      available: true,
      showStudPrice:false,showBookerName:false,
      type: '',
      studAge: '',
      father: '',
      mother: '',
      conditions: '',
      notes: '',
      achievements: '',
      location: null, availableDates: [], pledge: false,
      videoKey: ''
    };
  }
  function media() {
    return `<div class="publish-media-head">
<span>الصور <b>${draft.photos.length}/٥</b>
</span>
<small>الصورة الأولى هي غلاف العرض</small>
</div>
<div class="publish-photos">${draft.photos.map((src, i) =>`<div class="publish-photo">
<img src="${src}" alt="الصورة ${i + 1}">
<button type="button" class="photo-delete" data-action="publish-remove-photo" data-index="${i}" aria-label="حذف الصورة ${i + 1}">${icon('close')}</button>${i ?`<button type="button" class="photo-cover" data-action="publish-cover" data-index="${i}">اجعلها الغلاف</button>`: '<span class="photo-cover">الغلاف</span>'}</div>`).join('')}${draft.photos.length < 5 ?`<button type="button" class="publish-upload" data-action="publish-photos">${icon('camera')}<span>إضافة صور</span>
</button>`: ''}</div>
<input hidden type="file" id="publish-camera-file" accept="image/*" capture="environment">
<input hidden type="file" id="publish-photo-files" accept="image/jpeg,image/png,image/webp" multiple>
<p class="tiny muted">حتى ٥ صور بصيغة JPG أو PNG أو WebP، بحد أقصى ٨ ميجابايت للصورة.</p>${draft.kind === 'ad' ?`<div class="publish-video">
<strong>فيديو الإعلان <small class="muted">(اختياري)</small>
</strong>${draft.videoKey ? '<p class="small">تم إرفاق فيديو واحد.</p><button class="text-link" type="button" data-action="publish-remove-video">إزالة الفيديو</button>':`<button type="button" class="outline wide" data-action="publish-video">${icon('plus')}إرفاق فيديو واحد</button>`}<input hidden type="file" id="publish-video-file" accept="video/mp4,video/webm,video/quicktime">
<p class="tiny muted">MP4 أو WebM أو MOV، حتى ٣٠ ميجابايت. يُحفظ على جهازك فقط.</p>
</div>`: ''}`;
  }
  function listEditor(key,label){const entries=String(draft[key]||'').split('\n').filter(Boolean);return `<fieldset class="list-editor"><legend>${label}</legend><div class="row"><input aria-label="${label}" id="list-${key}" maxlength="200" placeholder="اكتب ثم اضغط إضافة"><button class="outline" type="button" data-action="publish-list-add" data-key="${key}">إضافة</button></div><input type="hidden" name="${key}" value="${esc(draft[key]||'')}"><ol>${entries.map((value,i)=>`<li><span>${esc(value)}</span><button class="icon-btn" type="button" data-action="publish-list-remove" data-key="${key}" data-index="${i}" aria-label="حذف ${esc(value)}">${icon('close')}</button></li>`).join('')}</ol></fieldset>`;}
  function specifications() {
    if(draft.kind==='stud')return section('بيانات الفحل',select('type','نوع الفحل',['مجهم','أوضح','أشعل','أصفر','أحمر','أخرى'],draft.type))+section('أيام إتاحة الحجز',calendar({month:calendarMonth,selected:draft.availableDates||[],action:'publish-day',multiple:true,disabled:key=>ctx.models.studs.daysUntil(key)<1||ctx.models.studs.daysUntil(key)>90})+`<p class="small">الأيام المحددة: ${(draft.availableDates||[]).length}</p>`)+section('الإنجازات وشروط الحجز',listEditor('achievements','الإنجازات (اختياري)')+listEditor('conditions','شروط الحجز')+textarea('notes','ملاحظات المالك (اختياري)',draft.notes));
    return section('القسم والتصنيف',select('category','القسم الرئيسي',Object.keys(M.sections),draft.category,false)+select('sub','القسم الفرعي',M.sections[draft.category],draft.sub,false))+'<p class="notice">اكتب جميع المواصفات والتفاصيل في وصف الإعلان.</p>';
  }
  function terms() {
    return section(draft.kind === 'stud' ? 'سوم الفحل': 'تفاصيل السعر', draft.kind === 'stud' ?`${field('price', 'سوم الفحل (ر.س)', draft.price, 'text', 'inputmode="decimal"')}${check('showStudPrice','عرض سوم الفحل في التفاصيل',draft.showStudPrice)}<p class="tiny muted">عند عدم الموافقة يظهر «السوم غير معلن». تُدار إتاحة الحجز من تفاصيل الفحل.</p>`:`${choices('priceType', 'نوع البيع', ['fixed', 'bid'].map(v => v), draft.priceType).replace('>fixed<', '>سعر ثابت<').replace('>bid<', '>على السوم<')}${field('price', draft.priceType === 'bid' ? 'بداية السوم (ر.س)': draft.category === 'أعلاف' && draft.details.unit ? 'سعر المفرد (ر.س)': 'السعر (ر.س)', draft.price, 'text', 'inputmode="decimal"')}${draft.priceType === 'fixed' ? check('negotiable', 'السعر قابل للتفاوض', draft.negotiable): ''}`) + section('الموقع',`${select('region','المنطقة',regions,draft.region)}${textarea('address', 'الموقع التفصيلي كتابةً', draft.address, 'maxlength="500"')}<button type="button" class="outline wide" data-action="publish-location">${draft.location?'تغيير الموقع المحدد':'تحديد الموقع على الخريطة'}</button>${draft.location?`<p class="tiny ltr">${draft.location.lat.toFixed(5)}, ${draft.location.lng.toFixed(5)}</p>`:''}<label class="publish-check"><input type="checkbox" name="map" ${draft.map&&draft.location?'checked':''} ${draft.location?'':'disabled'}><span>السماح بعرض الموقع على الخريطة</span></label><p class="tiny muted">حدد الموقع أولًا، ثم اختر السماح بعرضه.</p>`) +(draft.kind === 'ad' ? section('وسائل التواصل',`${field('phone', 'رقم الجوال المرتبط بحسابك', '+966 ' + state.auth.phone, 'tel', 'readonly aria-readonly="true" dir="ltr"')}${select('contact', 'ظهور الجوال ووسائل التواصل', ['none', 'both', 'call', 'whatsapp'], draft.contact, false).replace('>none<', '>إخفاء الجوال — محادثة فقط<').replace('>both<', '>إظهار الجوال — اتصال وواتساب<').replace('>call<', '>إظهار الجوال — اتصال فقط<').replace('>whatsapp<', '>إظهار الجوال — واتساب فقط<')}<p class="tiny muted">وسائل التواصل تظهر للأعضاء بعد تسجيل الدخول فقط.</p>`): '');
  }
  function review() {
    const rows=draft.kind==='stud'?[['نوع الفحل',draft.type],['الأيام المتاحة',(draft.availableDates||[]).length+' يوم — '+(draft.availableDates?.[0]||'')+' إلى '+(draft.availableDates?.at(-1)||'')],['عرض السوم',draft.showStudPrice?'نعم':'السوم غير معلن']]:[['القسم',draft.category+' / '+draft.sub],['نوع البيع',draft.priceType==='bid'?'على السوم':'سعر ثابت'],['التفاوض',draft.negotiable?'قابل للتفاوض':'غير قابل للتفاوض']];
    return section('راجع البيانات قبل الحفظ',`<img class="publish-review-image" src="${draft.photos [0]}" alt="غلاف ${esc(draft.title)}">
<h3 data-i18n-ignore>${esc(draft.title)}</h3>
<p class="detail-description" data-i18n-ignore>${esc(draft.description)}</p>
<dl class="spec-grid">${[... rows, ['السعر', draft.price + ' ر.س'], ['المنطقة',draft.region], ['العنوان', draft.address], ['عرض الخريطة', draft.map ? 'مفعّل': 'غير مفعّل']].map(([k, v]) =>`<div class="spec-row">
<dt>${esc(k)}</dt>
<dd>${esc(v)}</dd>
</div>`).join('')}</dl>${draft.kind === 'stud' ?`<details class="booking-terms"><summary>عرض جميع الأيام المحددة</summary><p class="small">${esc((draft.availableDates||[]).join('، '))}</p></details><h3>الإنجازات</h3><ul>${String(draft.achievements||'').split('\n').filter(Boolean).map(value=>`<li>${esc(value)}</li>`).join('')}</ul><h3>شروط الحجز</h3>
<p class="detail-description">${esc(draft.conditions)}</p>
<h3>ملاحظات المالك</h3>
<p class="detail-description">${esc(draft.notes || 'لا توجد ملاحظات')}</p>`: ''}<p class="notice">تُحفظ البيانات والصور محليًا في هذا المتصفح للتجربة.</p>${check('pledge', draft.kind==='ad'?'أتعهد أمام الله بإرسال 1% من قيمة البيع إلى صاحب التطبيق.':'اتعهد امام الله بمصداقيتي امام الله باتاحة هذا الحجز',draft.pledge)}${draft.kind==='ad'?check('publishingTerms','أوافق على الشروط والأحكام الخاصة بالتطبيق للإعلان والنشر.',draft.publishingTerms)+`<button type="button" class="text-link" data-action="publish-policy">قراءة شروط الإعلان والنشر</button>`:''}`);
  }
  function storeDraft() {
    if (! draft || ! editorKey) return;
    try {
      sessionStorage.setItem('badawah.design3.draft.' + editorKey, JSON.stringify({
        baseUpdated, draft, step
      }));
      draftStatus = 'مسودة محفوظة لهذه الجلسة';
    }
    catch {
      draftStatus = 'تقدمك محفوظ مؤقتًا حتى تحديث الصفحة';
    }
    const status = document.querySelector('.draft-status');
    if (status) status.textContent = draftStatus;
  }
  function editor(kind, id) {
    const item = id ? find(id): null;
    if (id &&(! item || ! M.owns(item, state.auth) || ! ! item.stud !==(kind === 'stud'))) return ctx.notFound(kind === 'ad' ? 'الإعلان غير موجود أو لا تملك صلاحية تعديله.': 'الفحل غير موجود أو لا تملك صلاحية تعديله.');
    const key = state.auth.phone + ':' + kind + ':' +(id || 'new');
    if (editorKey !== key) {
      if (editorKey && draft) {
        capture();
        storeDraft();
      }
      editorKey = key;
      baseUpdated = item?.updated || 'new';
      let restored = null;
      try {
        restored = M.resumeDraft(JSON.parse(sessionStorage.getItem('badawah.design3.draft.' + key)), kind, baseUpdated);
      }
      catch {
      }
      draft = restored?.draft ||(item ? JSON.parse(JSON.stringify(item.formData)): initial(kind));
      if(item&&!item.stud)draft.description=ctx.services.enhancements.description(item);
      draft.showStudPrice ??= item?.showStudPrice!==false;
      draft.showBookerName ??= false;
      draft.availableDates ||= item?.availableDates || [];
      draft.location ||= item?.location || null;
      step = restored?.step || 0;
      draftStatus = restored ? 'تمت استعادة مسودتك': 'يحفظ تقدمك تلقائيًا لهذه الجلسة';
    }
    const editing = ! ! item,
    title = kind === 'ad' ?(editing ? 'تعديل الإعلان': 'إعلان جديد'): editing ? 'تعديل بيانات الفحل': 'إضافة فحل إبل';
    return layout(`<section class="subpage publish-page">
<div class="detail-topline">
<a href="${editing ?(kind === 'ad' ? '#/ad/': '#/stud/') + id: kind === 'ad' ? '#/market': '#/my-studs'}">${icon('arrow')}العودة</a>
<span class="tiny muted">${editing ? 'تعديل بياناتك': 'إضافة جديدة'}</span>
</div>${UI.pageHeader(title, 'بيانات واضحة، وعرض يليق بحلالك.')}<ol class="publish-progress" aria-label="خطوات الإضافة">${['الصور والبيانات', kind === 'ad' ? 'التصنيف': 'بيانات الفحل', 'السعر والموقع', 'المراجعة'].map((t, i) =>`<li class="${i === step ? 'current': i < step ? 'complete': ''}" ${i === step ? 'aria-current="step"': ''}>
<button type="button" data-action="publish-jump" data-step="${i}" ${i > step ? 'disabled': ''} aria-label="${esc(t)}">
<span>${i < step ? icon('check'): i + 1}</span>
<small>${t}</small>
</button>
</li>`).join('')}</ol>
<p class="draft-status" role="status">${esc(draftStatus)}</p>
<form id="publish-form" data-kind="${kind}" data-id="${esc(id || '')}" novalidate>${step === 0 ? section('صور ' +(kind === 'ad' ? 'الإعلان': 'الفحل'), media()) + section('البيانات الأساسية', field('title', kind === 'ad' ? 'عنوان الإعلان': 'اسم الفحل', draft.title, 'text', 'maxlength="100"') + textarea('description', kind === 'ad' ? 'وصف الإعلان': 'وصف الفحل', draft.description)): step === 1 ? specifications(): step === 2 ? terms():`<div class="review-edit-links">
<strong>كل شيء جاهز؟</strong>
<div>${['الصور والبيانات', draft.kind === 'ad' ? 'التصنيف': 'بيانات الفحل', 'السعر والموقع'].map((label, i) =>`<button type="button" class="text-link" data-action="publish-jump" data-step="${i}">${icon('listing')}${label}</button>`).join('')}</div>
</div>${review()}`}<p class="form-error" id="publish-error" role="alert" tabindex="-1"></p>
<div class="publish-actions">${step ? '<button type="button" class="outline" data-action="publish-back">السابق</button>': ''}<button type="submit" class="primary" ${busy ? 'disabled': ''}>${step === 3 ?(editing ? 'حفظ التعديلات': kind === 'ad' ? 'نشر الإعلان': 'إضافة الفحل'): 'التالي'}${icon(step === 3 ? 'check': 'arrow')}</button>
</div>
</form>
</section>`, title);
  }
  function capture() {
    const form = document.querySelector('#publish-form');
    if (! form || ! draft) return;
    const data = new FormData(form);
    if (step === 0) {
      draft.title = String(data.get('title') || '');
      draft.description = String(data.get('description') || '');
    }
    if(step===1&&draft.kind==='stud')for(const k of ['type','achievements','conditions','notes'])draft[k]=String(data.get(k)||'');
    if(step===3){draft.pledge=data.has('pledge');draft.publishingTerms=data.has('publishingTerms');}
    if (step === 2) {
      for (const k of ['price', 'region', 'address']) draft [k] = String(data.get(k) || '');
      draft.map = data.has('map');
      if (draft.kind === 'stud') draft.showStudPrice=data.has('showStudPrice');
      else {
        draft.priceType = String(data.get('priceType'));
        draft.negotiable = data.has('negotiable');
        draft.contact = String(data.get('contact'));
        if (draft.category === 'أعلاف' && draft.details.unitPrice) draft.details.unitPrice = draft.price;
      }
    }
  }
  function error(message) {
    const el = document.querySelector('#publish-error');
    if (el) {
      el.textContent = message;
      el.focus();
    }
  }
  function paint(scrollTop = false) {
    storeDraft();
    ctx.render({
      scrollTop
    });
    feedTotal();
  }
  function feedTotal() {
    const target = document.querySelector('#feed-total');
    if (! target) return;
    const n = M.number(document.querySelector('[name="detail-count"]')?.value),
    price = M.number(document.querySelector('[name="detail-unitPrice"]')?.value);
    target.textContent = n > 0 && price > 0 ? 'السعر الكلي: ' + new Intl.NumberFormat('ar-SA').format(n * price) + ' ر.س': 'السعر الكلي يظهر بعد إدخال العدد وسعر المفرد.';
  }
  function persist(next) {
    if (! save('content', next)) return false;
    records = next;
    sync();
    return true;
  }
  function controls(s) {
    if (! M.owns(s, state.auth) || ! s.custom) return '';
    const isStud = ! ! s.stud;
    return `<section class="card owner-controls ${isStud ? 'stud-owner-controls': 'ad-owner-controls'}" aria-label="${isStud ? 'إدارة الفحل': 'إدارة الإعلان'}">
<div class="owner-control-header">
<h2>${icon('user')}<span>${isStud ? 'هذا الفحل مملوك لك': 'هذا الإعلان مملوك لك'}</span>
</h2>${s.hidden?'<span class="owner-booking-state">مخفي عن الجمهور</span>':''}${isStud ?`<span class="owner-booking-state">${s.available ? 'الحجز مفعّل': 'الحجز متوقف'}</span>`: s.sold ? '<span class="owner-booking-state">تم البيع</span>': ''}</div>
<div class="owner-control-buttons"><button class="outline owner-visibility" data-action="owned-visibility" data-id="${s.id}" aria-label="${s.hidden?'إظهار':'إخفاء'} ${isStud?'الفحل':'هذا الإعلان'}">${s.hidden?'إظهار':'إخفاء'}</button>
<a class="outline owner-edit" href="#/${isStud ? 'edit-stud': 'edit-ad'}/${s.id}" aria-label="${isStud ? 'تعديل بيانات الفحل': 'تعديل الإعلان'}">${icon('listing')}<span>تعديل</span>
</a>${isStud ?`<button class="outline" data-action="owned-stud-toggle" data-id="${s.id}">${icon('calendar')}<span>${s.available ? 'إيقاف الحجز': 'تفعيل الحجز'}</span>
</button>
<button class="icon-btn danger-text owner-delete" data-action="owned-stud-delete" data-id="${s.id}" aria-label="حذف الفحل" title="حذف الفحل">${icon('close')}<span>حذف</span></button>`:`<button class="outline" data-action="owned-ad-sold" data-id="${s.id}">${icon(s.sold ? 'listing': 'check')}<span>${s.sold ? 'إتاحة الإعلان': 'تم البيع'}</span>
</button>
<button class="outline danger-text" data-action="owned-ad-delete" data-id="${s.id}" aria-label="حذف الإعلان">${icon('close')}<span>حذف</span>
</button>`}</div>
</section>`;
  }
  function render(route, id) {
    if (route === 'new-ad') return editor('ad');
    if (route === 'new-stud') return editor('stud');
    if (route === 'edit-stud') return editor('stud', id);
    if (route === 'edit-ad') return editor('ad', id);
    if (editorKey) {
      capture();
      storeDraft();
      editorKey = '';
      draft = null;
      step = 0;
    }
    return null;
  }
  function photo(file) {
    return new Promise((resolve, reject) => {
      const invalid = ctx.primitives.photoError(file);
      if (invalid) {
        reject(new Error(invalid));
        return;
      }
      const url = URL.createObjectURL(file), img = new Image();
      img.onload =() => {
        try {
          if (img.naturalWidth * img.naturalHeight > 40000000) throw new Error('أبعاد الصورة كبيرة جدًا.');
          const scale = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight)), canvas = document.createElement('canvas');
          canvas.width = Math.round(img.naturalWidth * scale);
          canvas.height = Math.round(img.naturalHeight * scale);
          const c = canvas.getContext('2d');
          c.fillStyle = '#fff';
          c.fillRect(0, 0, canvas.width, canvas.height);
          c.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        }
        catch (e) {
          reject(e);
        }
        finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror =() => {
        URL.revokeObjectURL(url);
        reject(new Error('تعذّر قراءة الصورة.'));
      };
      img.src = url;
    });
  }
  function db() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('badawah-media', 1);
      request.onupgradeneeded =() => request.result.createObjectStore('videos');
      request.onsuccess =() => resolve(request.result);
      request.onerror =() => reject(new Error('تعذّر فتح مساحة حفظ الفيديو.'));
    });
  }
  async function videoStore(key, value) {
    const database = await db();
    return new Promise((resolve, reject) => {
      const t = database.transaction('videos', value ? 'readwrite': 'readonly'), store = t.objectStore('videos'), request = value ? store.put(value, key): store.get(key);
      t.oncomplete =() => {
        database.close();
        resolve(request.result);
      };
      t.onerror =() => {
        database.close();
        reject(new Error('تعذّر حفظ الفيديو في هذا الجهاز.'));
      };
    });
  }
  function videoSection(ad) {
    return ad.videoKey ?`<section class="detail-section">
<h2 class="section-title">فيديو الإعلان</h2>
<video class="listing-video" controls playsinline preload="metadata" data-video-key="${esc(ad.videoKey)}" aria-label="فيديو الإعلان">
</video>
<p class="tiny muted video-status">جارٍ تجهيز الفيديو المحفوظ على جهازك…</p>
</section>`: '';
  }
  async function afterRender() {
    feedTotal();
    const el = document.querySelector('[data-video-key]');
    if (mediaURL) {
      URL.revokeObjectURL(mediaURL);
      mediaURL = '';
    }
    if (! el) return;
    try {
      const file = await videoStore(el.dataset.videoKey);
      if (! el.isConnected) return;
      if (! file) throw new Error();
      mediaURL = URL.createObjectURL(file);
      el.src = mediaURL;
      el.nextElementSibling.textContent = 'فيديو محفوظ محليًا في هذا المتصفح.';
    }
    catch {
      if (el.isConnected) el.nextElementSibling.textContent = 'الفيديو غير متاح على هذا الجهاز.';
    }
  }
  document.addEventListener('input', e => {
    if (e.target.closest('#publish-form')) {
      feedTotal();
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => {
        if (document.querySelector('#publish-form') && draft) {
          capture();
          storeDraft();
        }
      }, 350);
    }
  });
  document.addEventListener('change', async e => {
    if (! document.querySelector('#publish-form') || ! state.auth) return;
    const el = e.target;
    if (['category', 'sub'].includes(el.name)) {
      capture();
      const category = document.querySelector('[name=category]').value, sub = el.name === 'category' ?(draft.specLastSub?.[category] || M.sections [category] [0]): el.value;
      draft = M.switchSpecification(draft, category, sub);
      paint();
    }
    else if (el.name === 'priceType') {
      capture();
      paint();
    }
    else if (['publish-photo-files','publish-camera-file'].includes(el.id)) {
      capture();
      const files = [... el.files], ref = draft;
      if (files.length + draft.photos.length > 5) {
        error('يمكنك إضافة ٥ صور كحد أقصى.');
        return;
      }
      busy = true;
      document.querySelector('#publish-form button[type=submit]').disabled = true;
      try {
        const images = await Promise.all(files.map(photo));
        if (ref !== draft || ! document.querySelector('#publish-form')) return;
        draft.photos.push(... images);
        paint();
      }
      catch (err) {
        error(err.message);
      }
      finally {
        busy = false;
        const b = document.querySelector('#publish-form button[type=submit]');
        if (b) b.disabled = false;
        el.value = '';
      }
    }
    else if (el.id === 'publish-video-file') {
      capture();
      const file = el.files [0];
      if (! file) return;
      if (! ['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type) || file.size > 30 * 1024 * 1024 || ! file.size) {
        error('اختر فيديو MP4 أو WebM أو MOV بحجم لا يتجاوز ٣٠ ميجابايت.');
        return;
      }
      const ref = draft;
      busy = true;
      try {
        const key = 'video-' + crypto.randomUUID();
        await videoStore(key, file);
        if (ref !== draft) return;
        draft.videoKey = key;
        paint();
      }
      catch (err) {
        error(err.message);
      }
      finally {
        busy = false;
        const button = document.querySelector('#publish-form button[type=submit]');
        if (button) button.disabled = false;
      }
    }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (! b) return;
    const action = b.dataset.action;
    if (action.startsWith('publish-')) {
      if (! state.auth || ! draft || busy) return;
      capture();
      if(action==='publish-policy')dialog('شروط الإعلان والنشر','<p>يلتزم الناشر بصحة الوصف والصور، وامتلاك حق عرض المحتوى، وعدم نشر إعلانات مضللة أو مخالفة أو خارجة عن نشاط الحلال وأهل البادية.</p><p>يلتزم الناشر بتحديث حالة الإعلان عند البيع، وبإرسال رسوم التطبيق البالغة 1% من قيمة البيع الفعلية.</p><p>هذه شروط عرض توضيحية للنموذج وليست وثيقة قانونية نهائية.</p>');
      else if(action==='publish-photos')dialog('إضافة صور','<p>اختر التصوير بالكاميرا أو صورًا من الاستديو.</p>','<button class="outline" data-action="publish-gallery">الاستديو</button><button class="primary" data-action="publish-camera">الكاميرا</button>');
      else if(action==='publish-gallery'||action==='publish-camera'){ctx.modal.close();document.querySelector(action==='publish-camera'?'#publish-camera-file':'#publish-photo-files').click();}
      else if(action==='publish-location')mapPicker.open(point=>{draft.location=point;paint();},draft.location);
      else if(action==='publish-day-month'){calendarMonth=shiftMonth(calendarMonth,Number(b.dataset.step));paint();}
      else if(action==='publish-day'){const days=new Set(draft.availableDates||[]);days.has(b.dataset.date)?days.delete(b.dataset.date):days.add(b.dataset.date);draft.availableDates=[...days].sort();paint();}
      else if(action==='publish-list-add'){const key=b.dataset.key,value=document.querySelector('#list-'+key).value.trim(),items=String(draft[key]||'').split('\n').filter(Boolean);if(value&&items.length<20){items.push(value);draft[key]=items.join('\n');paint();}}
      else if(action==='publish-list-remove'){const key=b.dataset.key,items=String(draft[key]||'').split('\n').filter(Boolean);items.splice(Number(b.dataset.index),1);draft[key]=items.join('\n');paint();}
      else if (action === 'publish-video') document.querySelector('#publish-video-file').click();
      else if (action === 'publish-remove-video') {
        draft.videoKey = '';
        paint();
      }
      else if (action === 'publish-remove-photo') {
        draft.photos.splice(Number(b.dataset.index), 1);
        paint();
      }
      else if (action === 'publish-cover') {
        draft.photos.unshift(draft.photos.splice(Number(b.dataset.index), 1) [0]);
        paint();
      }
      else if (action === 'publish-back') {
        step = Math.max(0, step - 1);
        paint(true);
      }
      else if (action === 'publish-jump') {
        const next = Number(b.dataset.step);
        if (Number.isInteger(next) && next >= 0 && next <= step) {
          step = next;
          paint(true);
        }
      }
    }
    else if(action==='owned-visibility'){const item=find(b.dataset.id);try{const next=toggleVisibility(item,state.auth);if(persist(records.map(r=>r.id===item.id?next:r))){ctx.render();toast(next.hidden?'تم إخفاء المحتوى عن الجمهور. يمكنك إظهاره من إدارة محتواك.':'أصبح المحتوى ظاهرًا للجمهور.');}}catch(err){toast(err.message);}}
    else if (action.startsWith('owned-ad-')) {
      const ad = find(b.dataset.id);
      if (! ad || ad.stud || ! M.owns(ad, state.auth)) return;
      if (action === 'owned-ad-sold') {
        dialog(ad.sold ? 'إتاحة الإعلان من جديد؟': 'تحديد الإعلان كمباع؟',`<p>${ad.sold ? 'ستُزال علامة تم البيع ويعود الإعلان لاستقبال المساومات.': 'ستظهر علامة تم البيع على الإعلان في السوق وتفاصيله، وسيتوقف استقبال المساومات الجديدة.'}</p>`,`<button class="outline" data-action="close-modal">رجوع</button>
<button class="primary" data-action="owned-ad-confirm-${ad.sold ? 'reopen': 'sold'}" data-id="${ad.id}">${ad.sold ? 'إتاحة الإعلان': 'تم البيع'}</button>`);
      }
      else if (action === 'owned-ad-delete') {
        dialog('حذف الإعلان؟',`<p>سيُزال الإعلان من السوق وإعلاناتك. يمكنك التراجع عن الحذف من صفحة إعلاناتي في السوق.</p>`,`<button class="outline" data-action="close-modal">رجوع</button>
<button class="primary" data-action="owned-ad-confirm-delete" data-id="${ad.id}">حذف الإعلان</button>`);
      }
      else if (['owned-ad-confirm-sold', 'owned-ad-confirm-reopen', 'owned-ad-confirm-delete'].includes(action)) {
        const operation = action.replace('owned-ad-confirm-', '');
        try {
          const changed = M.changeAd(ad, state.auth, operation);
          if (persist(records.map(r => r.id === ad.id ? changed: r))) {
            if (operation === 'delete') location.hash = '#/my-ads';
            ctx.render();
            if(operation==='sold')ctx.services.enhancements.fees();
            toast(operation === 'delete' ? 'تم حذف الإعلان. يمكنك التراجع من صفحة إعلاناتك.': changed.sold ? 'تم تحديد الإعلان كمباع.': 'تمت إتاحة الإعلان من جديد.');
          }
        }
        catch (err) {
          toast(err.message);
        }
      }
    }
    else if (action.startsWith('owned-stud-')) {
      const s = find(b.dataset.id);
      if (! s || ! M.owns(s, state.auth)) return;
      if (action === 'owned-stud-toggle') {
        dialog(s.available ? 'إيقاف الحجز؟': 'تفعيل الحجز؟',`<p>${s.available ? 'سيبقى الفحل ظاهرًا في دليل الحجز بحالة غير متاح للإضراب. الحجوزات المؤكدة السابقة تبقى كما هي.': 'سيصبح الفحل متاحًا لاستقبال طلبات الحجز.'}</p>`,`<button class="outline" data-action="close-modal">رجوع</button>
<button class="primary" data-action="owned-stud-confirm-toggle" data-id="${s.id}">${s.available ? 'إيقاف الحجز': 'تفعيل الحجز'}</button>`);
      }
      else if (action === 'owned-stud-confirm-toggle') {
        const next = records.map(r => r.id === s.id ? {
          ... r, available: ! r.available, updated: new Date().toISOString(), formData: {
            ... r.formData, available: ! r.available
          }
        }
        : r);
        if (persist(next)) {
          ctx.render();
          toast('تم تحديث حالة الحجز.');
        }
      }
      else if (action === 'owned-stud-delete') {
        const pending = state.reservations.some(r => r.studId === s.id && r.status !== 'cancelled' && r.date >= ctx.models.studs.todayKey());
        if (pending) {
          dialog('يوجد حجز مؤكد',`<p>لا يمكن حذف الفحل لوجود حجوزات قادمة مؤكدة. يمكنك إيقاف الحجوزات الجديدة مع الاحتفاظ بالمواعيد السابقة.</p>`,`<button class="primary" data-action="close-modal">فهمت</button>`);
          return;
        }
        dialog('حذف الفحل؟',`<p>سيُزال ${esc(s.name)} من فحولك ودليل الحجز. يمكنك التراجع بعد الحذف من صفحة فحولك.</p>`,`<button class="outline" data-action="close-modal">رجوع</button>
<button class="primary" data-action="owned-stud-confirm-delete" data-id="${s.id}">حذف الفحل</button>`);
      }
      else if (action === 'owned-stud-confirm-delete') {
        if (state.reservations.some(r => r.studId === s.id && r.status !== 'cancelled' && r.date >= ctx.models.studs.todayKey())) return;
        if (persist(records.map(r => r.id === s.id ? {
          ... r, deleted: true, available: false
        }
        : r))) {
          location.hash = '#/my-studs';
          ctx.render();
          toast('تم حذف الفحل. يمكنك التراجع من صفحة فحولك.');
        }
      }
    }
    else if (action === 'restore-owned-ad') {
      const ad = records.find(r => r.id === b.dataset.id && r.deleted && ! r.stud && M.owns(r, state.auth));
      if (ad) {
        const changed = M.changeAd(ad, state.auth, 'restore');
        if (persist(records.map(r => r.id === ad.id ? changed: r))) {
          ctx.render();
          toast('تمت استعادة الإعلان.');
        }
      }
    }
    else if (action === 'restore-owned-stud') {
      const s = records.find(r => r.id === b.dataset.id && r.deleted && M.owns(r, state.auth));
      if (s && persist(records.map(r => r.id === s.id ? {
        ... r, deleted: false, available: false, formData: {
          ... r.formData, available: false
        }
      }
      : r))) {
        ctx.render();
        toast('تمت استعادة الفحل والحجز متوقف.');
      }
    }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'publish-form') return;
    e.preventDefault();
    if (busy || ! requireAuth(location.hash)) return;
    capture();
    const message = M.validate(draft, step, draft.kind === 'stud');
    if (message) {
      error(message);
      return;
    }
    if (step < 3) {
      step ++;
      paint(true);
      return;
    }
    try {
      const existing = e.target.dataset.id ? find(e.target.dataset.id): null;
      if (e.target.dataset.id && ! existing) throw new Error('هذا المحتوى غير متاح للتعديل.');
      const record = M.build(draft, state.auth, existing);
      const next = existing ? records.map(r => r.id === existing.id ? record: r): [record, ... records];
      if (! persist(next)) {
        error('تعذّر الحفظ. جرّب صورًا أصغر أو حرّر مساحة في المتصفح.');
        return;
      }
      try {
        sessionStorage.removeItem('badawah.design3.draft.' + editorKey);
      }
      catch {
      }
      editorKey = '';
      draft = null;
      location.hash = record.stud ? '#/stud/' + record.id: '#/ad/' + record.id;
      toast(existing ? 'تم حفظ التعديلات.': record.stud ? 'تمت إضافة الفحل.': 'تم نشر الإعلان في السوق.');
    }
    catch (err) {
      error(err.message);
    }
  });
  function deletedNotice(kind = 'stud') {
    const isStud = kind === 'stud',
    item = records.find(r => ! ! r.stud === isStud && r.deleted && M.owns(r, state.auth));
    return item ?`<div class="notice deleted-notice">
<span>حذفت <span data-i18n-ignore>${esc(item.name || item.title)}</span>.</span>
<button class="text-link" data-action="restore-owned-${isStud ? 'stud': 'ad'}" data-id="${item.id}">تراجع عن الحذف</button>
</div>`: '';
  }
  function reset() {
    try {
      Object.keys(sessionStorage).filter(k => k.startsWith('badawah.design3.draft.')).forEach(k => sessionStorage.removeItem(k));
    }
    catch {
    }
    records = [];
    sync();
    editorKey = '';
    draft = null;
    db().then(database => {
      const t = database.transaction('videos', 'readwrite');
      t.objectStore('videos').clear();
      t.oncomplete =() => database.close();
    }).catch (() => {
    });
  }
  return {
    render,
    controls,
    afterRender,
    videoSection,
    deletedNotice,
    reset,
    archived: id => records.find(r => r.id === id && r.deleted)
  };
};
